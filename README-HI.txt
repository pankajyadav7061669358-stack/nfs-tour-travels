NFS TOUR & TRAVELS - WEBSITE SETUP (Hindi)

Is package mein:
- Customer taxi booking form
- Booking server par save hoti hai
- Booking WhatsApp number +91 79708 52568 par bhejne ke liye WhatsApp khulta hai
- Admin login aur dashboard
- Admin booking status aur fare update kar sakta hai
- Mobile responsive homepage, services aur contact sections

IMPORTANT:
Yeh website source package hai. Abhi internet par LIVE nahi hai.
Live karne ke liye Node.js support wala hosting/server aur domain chahiye.
Admin password aur secret ko deployment se pehle zaroor badlein.
Online payment gateway abhi connect nahi hai; payment merchant account/API keys aur HTTPS live domain milne ke baad integrate hoga.
WhatsApp booking bhejne ke liye customer ko WhatsApp mein Send dabana hoga.

SETUP:
1. Hosting/server par Node.js 18 ya newer install karein.
2. Is ZIP ko extract karein.
3. Project folder mein terminal kholein aur `npm install` chalayein.
4. `.env.example` ki copy `.env` naam se banayein.
5. `.env` mein ADMIN_PASSWORD aur JWT_SECRET ko strong secret se badlein.
6. `npm start` chalayein.
7. Website root URL par, admin dashboard /admin par milega.
8. Server par `data/` folder writable rehna chahiye; usmein booking records save honge.

Default admin username: admin
Admin password: .env mein aap jo set karenge wahi hoga.
Kisi ko bhi default ya sample password se website live na karein.

Security:
- HTTPS hosting use karein.
- .env file public na karein.
- Regular backups rakhein.
- Production use mein database backups aur proper managed database recommended hai.
