let token = "";
const $ = id => document.getElementById(id);
$("loginForm").addEventListener("submit", async e => {
 e.preventDefault(); $("loginMsg").textContent = "Signing in...";
 try {
  const r = await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:$("username").value,password:$("password").value})});
  const d = await r.json(); if(!r.ok) throw new Error(d.error);
  token=d.token; $("loginPanel").hidden=true; $("dashPanel").hidden=false; await load();
 } catch(err){$("loginMsg").textContent=err.message;}
});
async function api(url,opts={}){const r=await fetch(url,{...opts,headers:{...(opts.headers||{}),Authorization:"Bearer "+token,"Content-Type":"application/json"}});const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed");return d;}
async function load(){
 try{
  const rows=await api("/api/admin/bookings");
  const counts={Total:rows.length,Pending:0,Confirmed:0,Completed:0};
  rows.forEach(b=>{if(counts[b.status]!==undefined)counts[b.status]++});
  $("stats").innerHTML=Object.entries(counts).map(([k,v])=>`<div class="stat"><strong>${v}</strong><span>${k} bookings</span></div>`).join("");
  $("bookingRows").innerHTML=rows.length?rows.map(b=>`<tr>
   <td><b>${esc(b.id)}</b><br><small>${new Date(b.createdAt).toLocaleString()}</small></td>
   <td>${esc(b.name)}<br>${esc(b.phone)}</td>
   <td>${esc(b.pickup)} → ${esc(b.drop)}<br>${esc(b.date)} • ${esc(b.time)}<br><small>${esc(b.trip)}</small></td>
   <td>${esc(b.cab)}</td>
   <td><input id="fare-${safe(b.id)}" value="${esc(b.fare||"")}" placeholder="Set fare"></td>
   <td><select id="status-${safe(b.id)}">${["Pending","Confirmed","Completed","Cancelled"].map(s=>`<option ${b.status===s?"selected":""}>${s}</option>`).join("")}</select></td>
   <td><button class="action-btn" onclick="saveBooking('${safe(b.id)}')">Save</button></td></tr>`).join(""):`<tr><td colspan="7">No bookings yet.</td></tr>`;
  $("dashMsg").textContent="";
 }catch(err){$("dashMsg").textContent=err.message;}
}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function safe(v){return String(v).replace(/[^a-zA-Z0-9_-]/g,"");}
window.saveBooking=async id=>{try{await api("/api/admin/bookings/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({fare:$("fare-"+safe(id)).value,status:$("status-"+safe(id)).value})});$("dashMsg").textContent="Booking updated.";await load();}catch(e){$("dashMsg").textContent=e.message;}};
$("refresh").onclick=load;
$("logout").onclick=()=>{token="";$("dashPanel").hidden=true;$("loginPanel").hidden=false;$("password").value="";};
