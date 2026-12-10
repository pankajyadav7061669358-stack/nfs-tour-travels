const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
const date = $("date");
date.min = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
$("bookingForm").addEventListener("submit", async e => {
  e.preventDefault();
  const ids = ["name","phone","pickup","drop","date","time","trip","cab","notes"];
  const data = Object.fromEntries(ids.map(id => [id, $(id).value.trim()]));
  const btn = $("submitBtn"), msg = $("message");
  btn.disabled = true; btn.textContent = "SENDING..."; msg.textContent = "";
  try {
    const response = await fetch("/api/bookings", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not submit booking.");
    const b = result.booking;
    const text = `NFS TOUR & TRAVELS - BOOKING REQUEST%0ABooking ID: ${encodeURIComponent(b.id)}%0AName: ${encodeURIComponent(b.name)}%0AMobile: ${encodeURIComponent(b.phone)}%0APickup: ${encodeURIComponent(b.pickup)}%0ADrop: ${encodeURIComponent(b.drop)}%0ADate: ${encodeURIComponent(b.date)}%0ATime: ${encodeURIComponent(b.time)}%0ATrip: ${encodeURIComponent(b.trip)}%0ACab: ${encodeURIComponent(b.cab)}%0ADetails: ${encodeURIComponent(b.notes || "None")}`;
    msg.textContent = "Booking request saved. Opening WhatsApp so you can send the details to NFS.";
    window.open(`https://wa.me/${result.whatsapp}?text=${text}`, "_blank");
    $("bookingForm").reset(); date.min = new Date().toISOString().slice(0,10);
  } catch(err) { msg.textContent = err.message; msg.style.color = "#b42318"; }
  finally { btn.disabled = false; btn.textContent = "SEND BOOKING REQUEST"; }
});