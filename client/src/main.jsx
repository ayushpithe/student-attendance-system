import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = 'http://localhost:5000/api';
const today = new Date().toISOString().slice(0, 10);
const get = path => fetch(API + path).then(r => r.json());

function Login({ setUser }) {
  const [email, setEmail] = useState('admin@school.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  async function login(e) { e.preventDefault(); const r = await fetch(API + '/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email,password}) }); if (r.ok) setUser(await r.json()); else setError('Invalid login details'); }
  return <main className="login"><form onSubmit={login}><h1>Attendance System</h1><p>Student attendance management</p><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><button>Sign in</button>{error && <small>{error}</small>}</form></main>;
}

function App() {
  const [user,setUser] = useState(null), [page,setPage] = useState('attendance');
  if (!user) return <Login setUser={setUser}/>;
  return <div className="app"><aside><h2>Attendify</h2><button onClick={()=>setPage('attendance')}>Mark Attendance</button><button onClick={()=>setPage('students')}>Students</button><button onClick={()=>setPage('report')}>Reports</button><button className="logout" onClick={()=>setUser(null)}>Logout</button></aside><section><header><div><h1>{page === 'attendance' ? 'Mark Attendance' : page === 'students' ? 'Students' : 'Attendance Report'}</h1><span>Welcome, {user.name}</span></div></header>{page==='attendance'&&<Attendance user={user}/>} {page==='students'&&<Students/>} {page==='report'&&<Report/>}</section></div>;
}

function Attendance({user}) {
  const [date,setDate]=useState(today), [rows,setRows]=useState([]), [message,setMessage]=useState('');
  useEffect(()=>{ get('/attendance?date='+date).then(setRows); },[date]);
  const change=(id,status)=>setRows(rows.map(x=>x.id===id?{...x,status}:x));
  async function save(){ await fetch(API+'/attendance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({date,userId:user.id,records:rows.map(x=>({student_id:x.id,status:x.status}))})});setMessage('Attendance saved successfully.'); }
  return <div className="card"><div className="toolbar"><label>Date <input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><button onClick={()=>setRows(rows.map(x=>({...x,status:'Present'})))}>Mark all present</button><button className="primary" onClick={save}>Save attendance</button></div>{message&&<p className="success">{message}</p>}<table><thead><tr><th>Roll No.</th><th>Name</th><th>Class</th><th>Status</th></tr></thead><tbody>{rows.map(s=><tr key={s.id}><td>{s.roll_no}</td><td>{s.name}</td><td>{s.class_name}</td><td><select value={s.status} onChange={e=>change(s.id,e.target.value)}><option>Present</option><option>Absent</option><option>Late</option></select></td></tr>)}</tbody></table></div>;
}

function Students(){ const [rows,setRows]=useState([]), [form,setForm]=useState({roll_no:'',name:'',class_name:'',email:''}); const load=()=>get('/students').then(setRows); useEffect(load,[]); async function add(e){e.preventDefault();await fetch(API+'/students',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});setForm({roll_no:'',name:'',class_name:'',email:''});load();} async function del(id){await fetch(API+'/students/'+id,{method:'DELETE'});load();} return <><form className="card form" onSubmit={add}><input required placeholder="Roll no." value={form.roll_no} onChange={e=>setForm({...form,roll_no:e.target.value})}/><input required placeholder="Student name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input required placeholder="Class" value={form.class_name} onChange={e=>setForm({...form,class_name:e.target.value})}/><input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><button className="primary">Add student</button></form><div className="card"><table><thead><tr><th>Roll No.</th><th>Name</th><th>Class</th><th>Email</th><th></th></tr></thead><tbody>{rows.map(s=><tr key={s.id}><td>{s.roll_no}</td><td>{s.name}</td><td>{s.class_name}</td><td>{s.email}</td><td><button className="danger" onClick={()=>del(s.id)}>Delete</button></td></tr>)}</tbody></table></div></>; }

function Report(){ const [rows,setRows]=useState([]);useEffect(()=>get('/report').then(setRows),[]);return <div className="card"><table><thead><tr><th>Student</th><th>Present</th><th>Absent</th><th>Late</th><th>Total</th><th>Percentage</th></tr></thead><tbody>{rows.map(s=><tr key={s.roll_no}><td>{s.name} <small>({s.roll_no})</small></td><td>{s.present}</td><td>{s.absent}</td><td>{s.late}</td><td>{s.total}</td><td><b>{s.percentage}%</b></td></tr>)}</tbody></table></div>; }
createRoot(document.getElementById('root')).render(<App/>);
