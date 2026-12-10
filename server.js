require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "bookings.json");
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, "[]");

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "30kb" }));
app.use(express.static(path.join(__dirname, "public")));

const bookingLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: true, legacyHeaders: false });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });
const readBookings = () => JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
const writeBookings = (rows) => fs.writeFileSync(DB_FILE, JSON.stringify(rows, null, 2));

function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please sign in again." });
  }
}

app.get("/api/config", (req, res) => res.json({
  businessName: process.env.BUSINESS_NAME || "NFS Tour and Travels",
  whatsapp: process.env.WHATSAPP_NUMBER || "917970852568"
}));

app.post("/api/bookings", bookingLimiter, (req, res) => {
  const fields = ["name", "phone", "pickup", "drop", "date", "time", "trip", "cab"];
  const data = {};
  for (const f of fields) data[f] = String(req.body[f] || "").trim().slice(0, 180);
  data.notes = String(req.body.notes || "").trim().slice(0, 1000);
  if (fields.some(f => !data[f])) return res.status(400).json({ error: "Please complete all required fields." });
  if (!/^[0-9+ ()-]{10,18}$/.test(data.phone)) return res.status(400).json({ error: "Please enter a valid phone number." });
  const rows = readBookings();
  const booking = {
    id: "NFS-" + Date.now().toString(36).toUpperCase(),
    ...data,
    status: "Pending",
    fare: "",
    createdAt: new Date().toISOString()
  };
  rows.unshift(booking);
  writeBookings(rows);
  res.status(201).json({ booking, whatsapp: process.env.WHATSAPP_NUMBER || "917970852568" });
});

app.post("/api/admin/login", loginLimiter, async (req, res) => {
  const username = String(req.body.username || "");
  const password = String(req.body.password || "");
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD || "";
  if (!expectedPass || username !== expectedUser || !(await bcrypt.compare(password, await bcrypt.hash(expectedPass, 10)))) {
    return res.status(401).json({ error: "Incorrect username or password." });
  }
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return res.status(500).json({ error: "Set a strong JWT_SECRET in .env before using admin." });
  const token = jwt.sign({ username }, secret, { expiresIn: "8h" });
  res.json({ token, username });
});

app.get("/api/admin/bookings", auth, (req, res) => res.json(readBookings()));

app.patch("/api/admin/bookings/:id", auth, (req, res) => {
  const allowed = ["Pending", "Confirmed", "Completed", "Cancelled"];
  const rows = readBookings();
  const i = rows.findIndex(b => b.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: "Booking not found." });
  if (req.body.status && allowed.includes(req.body.status)) rows[i].status = req.body.status;
  if (req.body.fare !== undefined) rows[i].fare = String(req.body.fare).trim().slice(0, 40);
  writeBookings(rows);
  res.json(rows[i]);
});

app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));
app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`NFS website running on port ${PORT}`));
