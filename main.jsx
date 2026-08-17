import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter,useNavigate,useLocation} from "react-router-dom";
import "./styles.css";

const initialRooms=[
 {id:1,number:"101",type:"Deluxe",price:3500,status:"Available"},
 {id:2,number:"102",type:"Suite",price:6000,status:"Occupied"},
 {id:3,number:"201",type:"Standard",price:2200,status:"Available"},
 {id:4,number:"202",type:"Deluxe",price:3500,status:"Maintenance"},
 {id:5,number:"301",type:"Suite",price:6500,status:"Available"},
 {id:6,number:"302",type:"Standard",price:2200,status:"Occupied"}
];
const initialGuests=[
 {id:1,name:"Rahul Kumar",phone:"9876543210",email:"rahul@gmail.com",room:"102",status:"Checked-in"},
 {id:2,name:"Priya Sharma",phone:"9123456780",email:"priya@gmail.com",room:"201",status:"Reserved"},
 {id:3,name:"Arun Raj",phone:"9988776655",email:"arun@gmail.com",room:"301",status:"Checked-out"}
];
const initialBookings=[
 {id:1,guest:"Rahul Kumar",room:"102",checkIn:"2026-08-17",checkOut:"2026-08-20",amount:18000,status:"Confirmed"},
 {id:2,guest:"Priya Sharma",room:"201",checkIn:"2026-08-18",checkOut:"2026-08-20",amount:4400,status:"Pending"},
 {id:3,guest:"Arun Raj",room:"301",checkIn:"2026-08-10",checkOut:"2026-08-12",amount:13000,status:"Completed"}
];

function App(){
 const nav=useNavigate(), loc=useLocation();
 const [logged,setLogged]=useState(sessionStorage.getItem("hotelLogin")==="1");
 const [rooms,setRooms]=useState(initialRooms),[guests,setGuests]=useState(initialGuests),[bookings,setBookings]=useState(initialBookings);
 const [menu,setMenu]=useState(false);
 if(!logged) return <Login onLogin={()=>{sessionStorage.setItem("hotelLogin","1");setLogged(true)}}/>;
 const path=loc.pathname;
 const logout=()=>{sessionStorage.removeItem("hotelLogin");setLogged(false)};
 const links=[
  ["/","Dashboard","⌂"],["/rooms","Rooms","▦"],["/guests","Guests","♙"],["/bookings","Bookings","▣"],
  ["/checkin","Check-in","↪"],["/checkout","Check-out","↩"],["/payments","Payments","₹"],["/services","Services","✦"],["/reports","Reports","▤"]
 ];
 return <div className="app">
  <aside className={menu?"sidebar open":"sidebar"}>
   <div className="brand">🏨 <span>StayEase</span></div>
   <div className="role">HOTEL MANAGEMENT</div>
   <nav>{links.map(([to,label,icon])=><button className={path===to?"active":""} onClick={()=>{nav(to);setMenu(false)}} key={to}><b>{icon}</b>{label}</button>)}</nav>
   <button className="logout" onClick={logout}>⇥ Logout</button>
  </aside>
  <main className="main">
   <header><button className="hamb" onClick={()=>setMenu(!menu)}>☰</button><div><h2>{links.find(x=>x[0]===path)?.[1]||"Dashboard"}</h2><small>Welcome back, Administrator</small></div><div className="profile">AD <span>Admin</span></div></header>
   {path==="/rooms"?<Rooms rooms={rooms} setRooms={setRooms}/>:path==="/guests"?<Guests guests={guests} setGuests={setGuests}/>:path==="/bookings"?<Bookings bookings={bookings} setBookings={setBookings}/>:path==="/checkin"?<CheckIn guests={guests} setGuests={setGuests} rooms={rooms} setRooms={setRooms}/>:path==="/checkout"?<CheckOut guests={guests} setGuests={setGuests} rooms={rooms} setRooms={setRooms}/>:path==="/payments"?<Payments bookings={bookings}/>:path==="/services"?<Services/>:path==="/reports"?<Reports bookings={bookings} rooms={rooms}/>:<Dashboard rooms={rooms} guests={guests} bookings={bookings}/>}
  </main>
 </div>
}

function Login({onLogin}){const [u,setU]=useState(""),[p,setP]=useState(""),[err,setErr]=useState("");
 return <div className="login"><div className="login-card"><div className="logo">🏨</div><h1>StayEase</h1><p>Hotel Management System</p><input placeholder="Username" value={u} onChange={e=>setU(e.target.value)}/><input placeholder="Password" type="password" value={p} onChange={e=>setP(e.target.value)}/>{err&&<div className="error">{err}</div>}<button onClick={()=>u==="admin"&&p==="admin123"?onLogin():setErr("Use admin / admin123 for demo login")}>Login</button><small>Demo: admin / admin123</small></div></div>}

function Dashboard({rooms,guests,bookings}){let revenue=bookings.reduce((a,b)=>a+b.amount,0),avail=rooms.filter(r=>r.status==="Available").length,occ=rooms.filter(r=>r.status==="Occupied").length;
 return <section><div className="cards"><Card title="Total Rooms" value={rooms.length} icon="▦"/><Card title="Available" value={avail} icon="✓"/><Card title="Occupied" value={occ} icon="♟"/><Card title="Revenue" value={"₹"+revenue.toLocaleString()} icon="₹"/></div><div className="grid2"><div className="panel"><h3>Recent Bookings</h3><Table headers={["Guest","Room","Check-in","Amount","Status"]} rows={bookings.map(b=>[b.guest,b.room,b.checkIn,"₹"+b.amount.toLocaleString(),<Badge t={b.status}/>])}/></div><div className="panel"><h3>Room Status</h3><div className="room-summary"><div><strong>{avail}</strong><span>Available</span></div><div><strong>{occ}</strong><span>Occupied</span></div><div><strong>{rooms.filter(r=>r.status==="Maintenance").length}</strong><span>Maintenance</span></div></div><div className="progress"><i style={{width:`${rooms.length?occ/rooms.length*100:0}%`}}/></div><p className="muted">{guests.length} guests currently registered in the system.</p></div></div></section>}

function Card({title,value,icon}){return <div className="card"><div><span>{title}</span><strong>{value}</strong></div><em>{icon}</em></div>}
function Badge({t}){return <span className={"badge "+t.toLowerCase().replace(" ","-")}>{t}</span>}
function Table({headers,rows}){return <div className="tablewrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.length?rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>):<tr><td colSpan={headers.length} className="empty">No records found</td></tr>}</tbody></table></div>}

function Rooms({rooms,setRooms}){const [q,setQ]=useState(""),[show,setShow]=useState(false),[form,setForm]=useState({number:"",type:"Standard",price:"",status:"Available"}); const save=()=>{if(!form.number||!form.price)return;setRooms([...rooms,{...form,id:Date.now(),price:+form.price}]);setShow(false);setForm({number:"",type:"Standard",price:"",status:"Available"})}; const del=id=>setRooms(rooms.filter(r=>r.id!==id)); const data=rooms.filter(r=>(r.number+r.type+r.status).toLowerCase().includes(q.toLowerCase()));
 return <section><Toolbar title="Room Management" button="+ Add Room" onClick={()=>setShow(true)} q={q} setQ={setQ}/>{show&&<Modal title="Add Room" close={()=>setShow(false)}><FormRoom form={form} setForm={setForm} save={save}/></Modal>}<div className="roomgrid">{data.map(r=><div className="roomcard" key={r.id}><div className="roomtop"><b>Room {r.number}</b><Badge t={r.status}/></div><h3>{r.type} Room</h3><p>Comfortable stay with modern amenities</p><strong>₹{r.price.toLocaleString()} <small>/ night</small></strong><button className="danger" onClick={()=>del(r.id)}>Delete</button></div>)}</div></section>}
function FormRoom({form,setForm,save}){return <div className="formgrid"><input placeholder="Room number" value={form.number} onChange={e=>setForm({...form,number:e.target.value})}/><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>Standard</option><option>Deluxe</option><option>Suite</option></select><input type="number" placeholder="Price per night" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Available</option><option>Occupied</option><option>Maintenance</option></select><button onClick={save}>Save Room</button></div>}
function Toolbar({title,button,onClick,q,setQ}){return <div className="toolbar"><div><h3>{title}</h3><p className="muted">Manage hotel records</p></div><div className="tools"><input placeholder="Search..." value={q} onChange={e=>setQ(e.target.value)}/><button onClick={onClick}>{button}</button></div></div>}

function Guests({guests,setGuests}){const [q,setQ]=useState(""),[show,setShow]=useState(false),[f,setF]=useState({name:"",phone:"",email:"",room:"",status:"Reserved"}); const save=()=>{if(!f.name||!f.phone)return;setGuests([...guests,{...f,id:Date.now()}]);setShow(false);setF({name:"",phone:"",email:"",room:"",status:"Reserved"})};const data=guests.filter(g=>(g.name+g.phone+g.room).toLowerCase().includes(q.toLowerCase()));
 return <section><Toolbar title="Guest Management" button="+ Add Guest" onClick={()=>setShow(true)} q={q} setQ={setQ}/>{show&&<Modal title="Add Guest" close={()=>setShow(false)}><div className="formgrid"><input placeholder="Full name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><input placeholder="Phone" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/><input placeholder="Email" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/><input placeholder="Room no." value={f.room} onChange={e=>setF({...f,room:e.target.value})}/><select value={f.status} onChange={e=>setF({...f,status:e.target.value})}><option>Reserved</option><option>Checked-in</option></select><button onClick={save}>Save Guest</button></div></Modal>}<div className="panel"><Table headers={["Name","Phone","Email","Room","Status","Action"]} rows={data.map(g=>[g.name,g.phone,g.email||"—",g.room||"—",<Badge t={g.status}/>,<button className="linkbtn" onClick={()=>setGuests(guests.filter(x=>x.id!==g.id))}>Delete</button>])}/></div></section>}

function Bookings({bookings,setBookings}){const [show,setShow]=useState(false),[f,setF]=useState({guest:"",room:"",checkIn:"",checkOut:"",amount:"",status:"Pending"});const save=()=>{if(!f.guest||!f.room)return;setBookings([...bookings,{...f,id:Date.now(),amount:+f.amount||0}]);setShow(false);setF({guest:"",room:"",checkIn:"",checkOut:"",amount:"",status:"Pending"})};return <section><Toolbar title="Booking Management" button="+ New Booking" onClick={()=>setShow(true)} q="" setQ={()=>{}}/>{show&&<Modal title="New Booking" close={()=>setShow(false)}><div className="formgrid"><input placeholder="Guest name" value={f.guest} onChange={e=>setF({...f,guest:e.target.value})}/><input placeholder="Room number" value={f.room} onChange={e=>setF({...f,room:e.target.value})}/><input type="date" value={f.checkIn} onChange={e=>setF({...f,checkIn:e.target.value})}/><input type="date" value={f.checkOut} onChange={e=>setF({...f,checkOut:e.target.value})}/><input type="number" placeholder="Total amount" value={f.amount} onChange={e=>setF({...f,amount:e.target.value})}/><button onClick={save}>Create Booking</button></div></Modal>}<div className="panel"><Table headers={["Guest","Room","Check-in","Check-out","Amount","Status","Action"]} rows={bookings.map(b=>[b.guest,b.room,b.checkIn,b.checkOut,"₹"+b.amount.toLocaleString(),<Badge t={b.status}/>,<button className="linkbtn" onClick={()=>setBookings(bookings.filter(x=>x.id!==b.id))}>Delete</button>])}/></div></section>}

function CheckIn({guests,setGuests,rooms,setRooms}){const list=guests.filter(g=>g.status==="Reserved");const check=g=>{setGuests(guests.map(x=>x.id===g.id?{...x,status:"Checked-in"}:x));setRooms(rooms.map(r=>r.number===g.room?{...r,status:"Occupied"}:r))};return <section><div className="panel"><h3>Pending Check-ins</h3><Table headers={["Guest","Room","Phone","Action"]} rows={list.map(g=>[g.name,g.room,g.phone,<button onClick={()=>check(g)}>Check-in</button>])}/></div></section>}
function CheckOut({guests,setGuests,rooms,setRooms}){const list=guests.filter(g=>g.status==="Checked-in");const out=g=>{setGuests(guests.map(x=>x.id===g.id?{...x,status:"Checked-out"}:x));setRooms(rooms.map(r=>r.number===g.room?{...r,status:"Available"}:r))};return <section><div className="panel"><h3>Current Guests</h3><Table headers={["Guest","Room","Phone","Action"]} rows={list.map(g=>[g.name,g.room,g.phone,<button onClick={()=>out(g)}>Check-out</button>])}/></div></section>}
function Payments({bookings}){return <section><div className="cards"><Card title="Total Billed" value={"₹"+bookings.reduce((a,b)=>a+b.amount,0).toLocaleString()} icon="₹"/><Card title="Paid" value={"₹"+bookings.filter(b=>b.status==="Completed").reduce((a,b)=>a+b.amount,0).toLocaleString()} icon="✓"/><Card title="Pending" value={"₹"+bookings.filter(b=>b.status!=="Completed").reduce((a,b)=>a+b.amount,0).toLocaleString()} icon="!" /></div><div className="panel"><h3>Payment Records</h3><Table headers={["Booking","Guest","Amount","Payment Status"]} rows={bookings.map(b=>[b.id,b.guest,"₹"+b.amount.toLocaleString(),<Badge t={b.status==="Completed"?"Paid":"Pending"}/>])}/></div></section>}
function Services(){const services=[["Room Service","Food and beverages delivered to room","₹500"],["Laundry","Wash, dry and fold service","₹300"],["Spa","Relaxing massage and wellness","₹1,500"],["Airport Pickup","Comfortable airport transfer","₹1,200"],["Breakfast","Daily buffet breakfast","₹350"]];return <section><div className="servicegrid">{services.map(s=><div className="service" key={s[0]}><div className="serviceicon">✦</div><h3>{s[0]}</h3><p>{s[1]}</p><strong>{s[2]}</strong><button>Book Service</button></div>)}</div></section>}
function Reports({bookings,rooms}){const rev=bookings.reduce((a,b)=>a+b.amount,0), occ=rooms.filter(r=>r.status==="Occupied").length;return <section><div className="grid2"><div className="panel"><h3>Revenue Report</h3><div className="bigstat">₹{rev.toLocaleString()}</div><p className="muted">Total booking value</p><div className="bar"><i style={{width:"76%"}}/></div><p>Performance this month: <b>76%</b></p></div><div className="panel"><h3>Occupancy Report</h3><div className="bigstat">{rooms.length?Math.round(occ/rooms.length*100):0}%</div><p className="muted">{occ} of {rooms.length} rooms occupied</p><div className="bar"><i style={{width:`${rooms.length?occ/rooms.length*100:0}%`}}/></div></div></div></section>}
function Modal({title,close,children}){return <div className="overlay"><div className="modal"><div className="modalhead"><h3>{title}</h3><button onClick={close}>×</button></div>{children}</div></div>}
createRoot(document.getElementById("root")).render(<BrowserRouter><App/></BrowserRouter>);