"use client";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, Download, Printer, RefreshCw, Wallet, Users, CalendarCheck, GraduationCap } from "lucide-react";

type Student = {id:string;name:string;course:string;branch:string;batch:string;phone:string;email:string;gender:string;dob:string;admissionDate:string;status:string;paid:number;total:number;address:string;guardian:string;guardianPhone:string};
type Payment = {id:string;studentId:string;studentName:string;branch:string;amount:number;method:string;reference:string;date:string;note:string};
type Attendance = {studentId:string;studentName:string;branch:string;batch:string;course:string;date:string;status:"Present"|"Absent"|"Late"|"Leave";markedAt:string};
type Batch = {id:string;name:string;code:string;course:string;branch:string;instructor:string;classroom:string;days:string;timing:string;capacity:number;status:string};
type Staff = {id:string;name:string;branch:string;status:string;salary:number};
const money=(n:number)=>"₹"+Math.round(n).toLocaleString("en-IN");
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const monthStart=()=>today().slice(0,8)+"01";
const seededPayments:Payment[]=[
{id:"PAY-1001",studentId:"INS-2401",studentName:"Aarav Sharma",branch:"Dumka",amount:5000,method:"UPI",reference:"UPI-DEMO-1001",date:"2026-11-25",note:"First installment"},
{id:"PAY-1002",studentId:"INS-2401",studentName:"Aarav Sharma",branch:"Dumka",amount:3000,method:"Cash",reference:"",date:"2026-11-29",note:"Second installment"},
{id:"PAY-1003",studentId:"INS-2402",studentName:"Priya Kumari",branch:"Ranchi",amount:10000,method:"Cash",reference:"",date:"2026-11-20",note:"Full course fee"},
{id:"PAY-1004",studentId:"INS-2403",studentName:"Rohit Kumar",branch:"Dumka",amount:3000,method:"Cash",reference:"",date:"2026-11-18",note:"Admission payment"},
{id:"PAY-1005",studentId:"INS-2404",studentName:"Sneha Das",branch:"Ranchi",amount:6000,method:"UPI",reference:"UPI-DEMO-1004",date:"2026-11-15",note:"Course installment"},
{id:"PAY-1006",studentId:"INS-2405",studentName:"Aditya Raj",branch:"Dumka",amount:9000,method:"Bank Transfer",reference:"TXN-DEMO-1005",date:"2026-11-12",note:"Full course fee"},
{id:"PAY-1007",studentId:"INS-2406",studentName:"Anjali Singh",branch:"Ranchi",amount:4500,method:"UPI",reference:"UPI-DEMO-1007",date:"2026-11-10",note:"Course installment"},
{id:"PAY-1008",studentId:"INS-2407",studentName:"Vikash Yadav",branch:"Dumka",amount:2000,method:"Cash",reference:"",date:"2026-11-08",note:"Admission payment"},
{id:"PAY-1009",studentId:"INS-2408",studentName:"Neha Kumari",branch:"Ranchi",amount:12000,method:"Bank Transfer",reference:"TXN-DEMO-1009",date:"2026-11-05",note:"First installment"}
];
const read=<T,>(key:string,fallback:T):T=>{try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw) as T:fallback}catch{return fallback}};
const exportCsv=(filename:string,rows:(string|number)[][])=>{const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url)};
export default function ReportsWorkspace({students,branch}:{students:Student[];branch:string}){
 const [payments,setPayments]=useState<Payment[]>(seededPayments),[attendance,setAttendance]=useState<Attendance[]>([]),[batches,setBatches]=useState<Batch[]>([]),[staff,setStaff]=useState<Staff[]>([]);
 const [from,setFrom]=useState(monthStart()),[to,setTo]=useState(today()),[scope,setScope]=useState(branch);
 const refresh=()=>{setPayments(read("instituteos_payments",seededPayments));setAttendance(read("instituteos_attendance",[]));setBatches(read("instituteos_batches",[]));setStaff(read("instituteos_staff_v1",[]))};
 useEffect(()=>{refresh()},[]);
 useEffect(()=>{setScope(branch)},[branch]);
 const inScope=(b:string)=>scope==="All Branches"||b===scope;
 const dateOK=(d:string)=>d>=from&&d<=to;
 const scopedStudents=students.filter(s=>inScope(s.branch));
 const scopedPayments=payments.filter(p=>inScope(p.branch)&&dateOK(p.date));
 const scopedAttendance=attendance.filter(a=>inScope(a.branch)&&dateOK(a.date));
 const collected=scopedPayments.reduce((n,p)=>n+p.amount,0);
 const due=scopedStudents.reduce((n,s)=>n+Math.max(0,s.total-s.paid),0);
 const attendanceCounts={Present:scopedAttendance.filter(a=>a.status==="Present").length,Absent:scopedAttendance.filter(a=>a.status==="Absent").length,Late:scopedAttendance.filter(a=>a.status==="Late").length,Leave:scopedAttendance.filter(a=>a.status==="Leave").length};
 const attendanceRate=scopedAttendance.length?Math.round((attendanceCounts.Present+attendanceCounts.Late)/scopedAttendance.length*100):0;
 const admissions=scopedStudents.filter(s=>dateOK(s.admissionDate));
 const activeBatches=batches.filter(b=>inScope(b.branch)&&b.status==="Active").length;
 const scopedStaff=staff.filter(s=>inScope(s.branch));
 const methods=Array.from(new Set(scopedPayments.map(p=>p.method))).map(method=>({method,total:scopedPayments.filter(p=>p.method===method).reduce((n,p)=>n+p.amount,0),count:scopedPayments.filter(p=>p.method===method).length}));
 const branchRows=["Dumka","Ranchi"].map(name=>{const ss=students.filter(s=>s.branch===name);const ps=payments.filter(p=>p.branch===name&&dateOK(p.date));const aa=attendance.filter(a=>a.branch===name&&dateOK(a.date));return {name,students:ss.length,admissions:ss.filter(s=>dateOK(s.admissionDate)).length,collected:ps.reduce((n,p)=>n+p.amount,0),pending:ss.reduce((n,s)=>n+Math.max(0,s.total-s.paid),0),attendance:aa.length?Math.round(aa.filter(a=>a.status==="Present"||a.status==="Late").length/aa.length*100):0}});
 const courseRows=Array.from(new Set(scopedStudents.map(s=>s.course))).map(course=>({course,count:scopedStudents.filter(s=>s.course===course).length}));
 const downloadStudents=()=>exportCsv("instituteos-student-report.csv",[["Student ID","Name","Course","Batch","Branch","Admission date","Status","Total fee","Paid","Pending"],...scopedStudents.map(s=>[s.id,s.name,s.course,s.batch,s.branch,s.admissionDate,s.status,s.total,s.paid,Math.max(0,s.total-s.paid)])]);
 const downloadFees=()=>exportCsv("instituteos-fee-collection-report.csv",[["Payment ID","Date","Student","Student ID","Branch","Method","Amount","Reference"],...scopedPayments.map(p=>[p.id,p.date,p.studentName,p.studentId,p.branch,p.method,p.amount,p.reference])]);
 const downloadAttendance=()=>exportCsv("instituteos-attendance-report.csv",[["Date","Student","Student ID","Branch","Batch","Status"],...scopedAttendance.map(a=>[a.date,a.studentName,a.studentId,a.branch,a.batch,a.status])]);
 return <div style={{display:"grid",gap:18}}>
  <section className="panel" style={{padding:16}}>
   <div className="table-tools" style={{padding:0}}><div><div className="panel-title">Report filters</div><div className="panel-sub">Select a branch and reporting period. Use Refresh after updating records in another workspace.</div></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button className="secondary-btn" onClick={refresh}><RefreshCw size={13}/> Refresh data</button><button className="secondary-btn" onClick={()=>window.print()}><Printer size={13}/> Print</button></div></div>
   <div className="filter-toolbar" style={{padding:"14px 0 0"}}><select className="filter-select" value={scope} onChange={e=>setScope(e.target.value)}><option>All Branches</option><option>Dumka</option><option>Ranchi</option></select><label className="field-label">From <input className="field" type="date" value={from} max={to} onChange={e=>setFrom(e.target.value)}/></label><label className="field-label">To <input className="field" type="date" value={to} min={from} onChange={e=>setTo(e.target.value)}/></label></div>
  </section>
  <div className="stats">
   <div className="stat-card"><div className="stat-top">Total students <Users size={16}/></div><div className="stat-value">{scopedStudents.length}</div><div className="stat-foot">Current student records</div></div>
   <div className="stat-card"><div className="stat-top">Admissions <GraduationCap size={16}/></div><div className="stat-value">{admissions.length}</div><div className="stat-foot">Admissions in selected period</div></div>
   <div className="stat-card"><div className="stat-top">Fee collected <Wallet size={16}/></div><div className="stat-value">{money(collected)}</div><div className="stat-foot">Recorded payments in period</div></div>
   <div className="stat-card"><div className="stat-top">Pending fees <Wallet size={16}/></div><div className="stat-value">{money(due)}</div><div className="stat-foot">Current outstanding balances</div></div>
   <div className="stat-card"><div className="stat-top">Attendance rate <CalendarCheck size={16}/></div><div className="stat-value">{attendanceRate}%</div><div className="stat-foot">{scopedAttendance.length} attendance records in period</div></div>
   <div className="stat-card"><div className="stat-top">Active batches <BarChart3 size={16}/></div><div className="stat-value">{activeBatches}</div><div className="stat-foot">Saved active batch records</div></div>
  </div>
  <div className="grid-main">
   <section className="panel"><div className="panel-head"><div><div className="panel-title">Fee collection by payment method</div><div className="panel-sub">Based on saved payment entries</div></div></div>{methods.length?methods.map(m=><div key={m.method} style={{display:"grid",gridTemplateColumns:"120px 1fr auto",gap:10,alignItems:"center",margin:"14px 0"}}><b style={{fontSize:13}}>{m.method}</b><div style={{height:9,background:"#edf1f6",borderRadius:9,overflow:"hidden"}}><div style={{height:"100%",width:(collected?m.total/collected*100:0)+"%",background:"#315efb",borderRadius:9}}/></div><span style={{fontSize:13,fontWeight:650}}>{money(m.total)}</span></div>):<div className="empty">No payment entries in this period.</div>}</section>
   <section className="panel"><div className="panel-head"><div><div className="panel-title">Attendance summary</div><div className="panel-sub">Status breakdown for selected period</div></div></div><div className="stats" style={{gridTemplateColumns:"repeat(2,minmax(0,1fr))"}}>{(["Present","Absent","Late","Leave"] as const).map(k=><div className="stat-card" key={k}><div className="stat-top">{k}</div><div className="stat-value">{attendanceCounts[k]}</div></div>)}</div></section>
  </div>
  <section className="table-panel"><div className="table-tools"><div><div className="panel-title">Branch comparison</div><div className="panel-sub">Both branches shown for comparison, regardless of selected branch filter.</div></div></div><div className="table-wrap"><table><thead><tr><th>BRANCH</th><th>STUDENTS</th><th>ADMISSIONS</th><th>FEE COLLECTION</th><th>PENDING FEES</th><th>ATTENDANCE</th></tr></thead><tbody>{branchRows.map(r=><tr key={r.name}><td><b>{r.name}</b></td><td>{r.students}</td><td>{r.admissions}</td><td>{money(r.collected)}</td><td>{money(r.pending)}</td><td>{r.attendance}%</td></tr>)}</tbody></table></div></section>
  <div className="grid-main">
   <section className="table-panel"><div className="table-tools"><div><div className="panel-title">Student report</div><div className="panel-sub">{scopedStudents.length} current student records</div></div><button className="secondary-btn" onClick={downloadStudents}><Download size={13}/> Export CSV</button></div><div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>COURSE</th><th>BRANCH</th><th>ADMISSION</th><th>STATUS</th><th>PENDING</th></tr></thead><tbody>{scopedStudents.slice(0,8).map(s=><tr key={s.id}><td><b>{s.name}</b><div className="sub-cell">{s.id}</div></td><td>{s.course}</td><td>{s.branch}</td><td>{s.admissionDate}</td><td>{s.status}</td><td>{money(Math.max(0,s.total-s.paid))}</td></tr>)}</tbody></table></div></section>
   <section className="table-panel"><div className="table-tools"><div><div className="panel-title">Admissions by course</div><div className="panel-sub">Current enrolment distribution</div></div></div><div className="table-wrap"><table><thead><tr><th>COURSE</th><th>STUDENTS</th></tr></thead><tbody>{courseRows.map(r=><tr key={r.course}><td>{r.course}</td><td><b>{r.count}</b></td></tr>)}</tbody></table></div></section>
  </div>
  <div className="grid-main">
   <section className="table-panel"><div className="table-tools"><div><div className="panel-title">Fee transactions</div><div className="panel-sub">{scopedPayments.length} payments in selected period</div></div><button className="secondary-btn" onClick={downloadFees}><Download size={13}/> Export CSV</button></div><div className="table-wrap"><table><thead><tr><th>DATE</th><th>STUDENT</th><th>BRANCH</th><th>METHOD</th><th>AMOUNT</th></tr></thead><tbody>{scopedPayments.slice(0,8).map(p=><tr key={p.id}><td>{p.date}</td><td>{p.studentName}</td><td>{p.branch}</td><td>{p.method}</td><td><b>{money(p.amount)}</b></td></tr>)}</tbody></table>{!scopedPayments.length&&<div className="empty">No fee transactions match this period.</div>}</div></section>
   <section className="table-panel"><div className="table-tools"><div><div className="panel-title">Attendance records</div><div className="panel-sub">{scopedAttendance.length} entries in selected period</div></div><button className="secondary-btn" onClick={downloadAttendance}><Download size={13}/> Export CSV</button></div><div className="table-wrap"><table><thead><tr><th>DATE</th><th>STUDENT</th><th>BRANCH</th><th>STATUS</th></tr></thead><tbody>{scopedAttendance.slice(0,8).map((a,i)=><tr key={a.studentId+"-"+a.date+"-"+i}><td>{a.date}</td><td>{a.studentName}</td><td>{a.branch}</td><td>{a.status}</td></tr>)}</tbody></table>{!scopedAttendance.length&&<div className="empty">No attendance records in this period. Mark attendance first.</div>}</div></section>
  </div>
  <div className="panel" style={{padding:15}}><div className="panel-sub">Reporting notes: fee collection uses individual payment records; pending fees use current student balances. Attendance percentages use saved attendance entries only (Present + Late ÷ all marked entries). Admissions use each student’s admission date. Reports refresh on entry and when you click Refresh data. Sample and locally stored records are not verified accounting data.</div></div>
 </div>;
}
