import { useState, useEffect, useRef, useCallback } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from "recharts";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  bg:        "#0f0d11",
  bgCard:    "#1a1720",
  bgCardAlt: "#1f1c28",
  bgHover:   "#252130",
  sidebar:   "#120f18",
  border:    "rgba(255,255,255,0.07)",
  borderHov: "rgba(219,152,134,0.25)",
  roseGold:  "#c9967a",
  roseLight: "#e8b4a0",
  roseDark:  "#9d6b50",
  pink:      "#d4798f",
  pinkLight: "#f0b8c8",
  gold:      "#c4a35a",
  text:      "#f0ece8",
  textMuted: "#8a8196",
  textDim:   "#5c5568",
  green:     "#6fcf97",
  amber:     "#f2c94c",
  blue:      "#56ccf2",
  red:       "#eb5757",
};

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────
const SERVICES = ["Balayage","Full Colour","Cut & Style","Keratin Treatment","Manicure","Pedicure","Facial","Brow Shaping","Lash Extensions","Massage"];
const STAFF_LIST = [
  { id:1, name:"Zara Mokoena",   role:"Senior Stylist",      avatar:"ZM", colour:"#c9967a", appts:42, revenue:28400, rating:4.9 },
  { id:2, name:"Leila Hendricks",role:"Colour Specialist",   avatar:"LH", colour:"#d4798f", appts:38, revenue:31200, rating:4.8 },
  { id:3, name:"Ayanda Dlamini", role:"Nail Technician",     avatar:"AD", colour:"#c4a35a", appts:55, revenue:18600, rating:4.7 },
  { id:4, name:"Priya Naidoo",   role:"Skin Therapist",      avatar:"PN", colour:"#6fcf97", appts:31, revenue:22100, rating:4.9 },
  { id:5, name:"Chloé Du Plessis",role:"Junior Stylist",     avatar:"CD", colour:"#56ccf2", appts:27, revenue:14800, rating:4.6 },
];
const STATUS_META = {
  confirmed:  { label:"Confirmed",  bg:"rgba(111,207,151,0.15)", fg:C.green,  dot:C.green  },
  pending:    { label:"Pending",    bg:"rgba(242,201,76,0.15)",  fg:C.amber,  dot:C.amber  },
  completed:  { label:"Completed",  bg:"rgba(86,204,242,0.15)",  fg:C.blue,   dot:C.blue   },
  cancelled:  { label:"Cancelled",  bg:"rgba(235,87,87,0.15)",   fg:C.red,    dot:C.red    },
  "no-show":  { label:"No-Show",    bg:"rgba(235,87,87,0.08)",   fg:"#ff9f9f",dot:"#ff9f9f"},
};
function rnd(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
function gen(){
  const statuses=["confirmed","confirmed","confirmed","pending","completed","cancelled","no-show"];
  const today=new Date(); const appts=[];
  for(let i=0;i<18;i++){
    const s=STAFF_LIST[rnd(0,4)]; const svc=SERVICES[rnd(0,9)];
    const h=rnd(8,17); const m=rnd(0,3)*15;
    const dur=rnd(1,4)*30;
    const val=rnd(350,4200);
    const d=new Date(today); d.setDate(d.getDate()-rnd(0,14));
    appts.push({
      id:i+1,
      customer:["Nomvula Khumalo","Sasha Petrov","Jade Williams","Amira Hassan","Tania Ferreira","Bulelwa Ntuli","Caro van Wyk","Imogen Reed","Naledi Mokoena","Sara Lopes","Fatima Abdi","Roxy Martin","Dineo Sithole","Priya Shah","Mia Botha","Yvette Cronje","Simone Du Toit","Kezia Osei"][i],
      service:svc, staff:s, hour:h, minute:m, duration:dur, value:val,
      status:statuses[rnd(0,6)],
      date:d.toISOString().split("T")[0],
    });
  }
  return appts.sort((a,b)=>a.hour*60+a.minute-(b.hour*60+b.minute));
}
const ALL_APPTS = gen();
const TODAY = new Date().toISOString().split("T")[0];
const TODAY_APPTS = ALL_APPTS.filter(a=>a.date===TODAY).concat(
  ALL_APPTS.slice(0,6).map(a=>({...a,date:TODAY}))
).slice(0,8);

const WEEK_REVENUE = [
  {day:"Mon",rev:18400},{day:"Tue",rev:22100},{day:"Wed",rev:15800},
  {day:"Thu",rev:31200},{day:"Fri",rev:28600},{day:"Sat",rev:42100},{day:"Sun",rev:9400},
];
const SERVICE_STATS = [
  {name:"Balayage",count:47},{name:"Keratin Treatment",count:38},{name:"Full Colour",count:35},
  {name:"Lash Extensions",count:29},{name:"Facial",count:24},
];
const CUSTOMERS = [
  {id:1,name:"Nomvula Khumalo",phone:"072 341 8823",visits:14,spend:18400,last:"2025-06-10",fav:"Balayage",referred:3},
  {id:2,name:"Sasha Petrov",phone:"083 201 5544",visits:8,spend:9200,last:"2025-06-08",fav:"Keratin Treatment",referred:1},
  {id:3,name:"Jade Williams",phone:"061 987 2210",visits:22,spend:31600,last:"2025-06-11",fav:"Full Colour",referred:5},
  {id:4,name:"Amira Hassan",phone:"079 654 3312",visits:5,spend:4100,last:"2025-05-30",fav:"Facial",referred:0},
  {id:5,name:"Tania Ferreira",phone:"082 771 0099",visits:19,spend:27800,last:"2025-06-09",fav:"Lash Extensions",referred:4},
  {id:6,name:"Bulelwa Ntuli",phone:"064 233 7788",visits:3,spend:2600,last:"2025-06-01",fav:"Manicure",referred:0},
  {id:7,name:"Caro van Wyk",phone:"071 445 6623",visits:11,spend:13200,last:"2025-06-07",fav:"Cut & Style",referred:2},
  {id:8,name:"Imogen Reed",phone:"084 098 4411",visits:28,spend:44100,last:"2025-06-12",fav:"Balayage",referred:7},
  {id:9,name:"Naledi Mokoena",phone:"060 321 9900",visits:6,spend:5800,last:"2025-05-28",fav:"Pedicure",referred:1},
  {id:10,name:"Sara Lopes",phone:"073 887 2234",visits:17,spend:22400,last:"2025-06-10",fav:"Keratin Treatment",referred:3},
];

// ─── HOOKS ───────────────────────────────────────────────────────────────────
function useCounter(target, duration=1200, start=false) {
  const [val, setVal] = useState(0);
  useEffect(()=>{
    if(!start) return;
    let s=null; const t0=performance.now();
    s=requestAnimationFrame(function tick(now){
      const p=Math.min((now-t0)/duration,1);
      const ease=1-Math.pow(1-p,3);
      setVal(Math.round(ease*target));
      if(p<1) s=requestAnimationFrame(tick);
    });
    return()=>cancelAnimationFrame(s);
  },[target,duration,start]);
  return val;
}

// ─── SMALL COMPONENTS ────────────────────────────────────────────────────────
function StatusBadge({status}){
  const m=STATUS_META[status]||STATUS_META.pending;
  return(
    <span style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:11,fontWeight:600,
      padding:"3px 9px",borderRadius:20,background:m.bg,color:m.fg,letterSpacing:.4,textTransform:"uppercase"}}>
      <span style={{width:5,height:5,borderRadius:"50%",background:m.dot,flexShrink:0}}/>
      {m.label}
    </span>
  );
}
function Avatar({initials, colour, size=36}){
  return(
    <div style={{width:size,height:size,borderRadius:"50%",background:colour+"22",
      border:`1.5px solid ${colour}55`,display:"flex",alignItems:"center",justifyContent:"center",
      fontSize:size*0.32,fontWeight:700,color:colour,flexShrink:0,letterSpacing:.5}}>
      {initials}
    </div>
  );
}
function RatingBar({val,max=5}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:6}}>
      <div style={{flex:1,height:4,borderRadius:2,background:"rgba(255,255,255,0.08)",overflow:"hidden"}}>
        <div style={{height:"100%",width:`${(val/max)*100}%`,background:`linear-gradient(90deg,${C.roseGold},${C.pink})`,borderRadius:2,transition:"width .8s ease"}}/>
      </div>
      <span style={{fontSize:11,color:C.roseLight,fontWeight:600,minWidth:24}}>{val}</span>
    </div>
  );
}
function Card({children, style={}, onClick, hoverable=false}){
  const [hov,setHov]=useState(false);
  return(
    <div onClick={onClick}
      onMouseEnter={()=>hoverable&&setHov(true)}
      onMouseLeave={()=>hoverable&&setHov(false)}
      style={{background:hov?C.bgHover:C.bgCard,border:`1px solid ${hov?C.borderHov:C.border}`,
        borderRadius:16,transition:"all .2s ease",cursor:onClick?"pointer":"default",...style}}>
      {children}
    </div>
  );
}
function SectionTitle({children, sub}){
  return(
    <div style={{marginBottom:20}}>
      <h2 style={{margin:0,fontSize:16,fontWeight:700,color:C.text,letterSpacing:.3}}>{children}</h2>
      {sub&&<p style={{margin:"4px 0 0",fontSize:12,color:C.textMuted}}>{sub}</p>}
    </div>
  );
}

// ─── STAT CARD ───────────────────────────────────────────────────────────────
function StatCard({label,value,prefix="",suffix="",icon,colour,sub,animate}){
  const numVal = parseFloat(String(value).replace(/[^0-9.]/g,""))||0;
  const counter = useCounter(numVal, 1400, animate);
  const display = prefix + (Number.isInteger(numVal) ? counter.toLocaleString() : (counter/100).toFixed(2)) + suffix;
  const [hov,setHov]=useState(false);
  return(
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background:hov?C.bgHover:C.bgCard,border:`1px solid ${hov?"rgba(201,150,122,0.3)":C.border}`,
        borderRadius:16,padding:"20px 22px",position:"relative",overflow:"hidden",
        transition:"all .25s ease",transform:hov?"translateY(-2px)":"none",cursor:"default"}}>
      <div style={{position:"absolute",top:0,right:0,width:80,height:80,
        background:`radial-gradient(circle at top right, ${colour}18 0%, transparent 70%)`,pointerEvents:"none"}}/>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
        <span style={{fontSize:11,fontWeight:600,color:C.textMuted,textTransform:"uppercase",letterSpacing:.8}}>{label}</span>
        <div style={{width:32,height:32,borderRadius:10,background:`${colour}18`,
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>{icon}</div>
      </div>
      <div style={{fontSize:28,fontWeight:800,color:C.text,letterSpacing:-1,lineHeight:1}}>{display}</div>
      {sub&&<div style={{marginTop:8,fontSize:11,color:colour}}>{sub}</div>}
    </div>
  );
}

// ─── TODAY TIMELINE ──────────────────────────────────────────────────────────
function Timeline(){
  const hours = Array.from({length:10},(_,i)=>i+8);
  const blockH = 52;
  return(
    <div style={{position:"relative",height:hours.length*blockH+40,userSelect:"none"}}>
      {hours.map(h=>(
        <div key={h} style={{position:"absolute",top:(h-8)*blockH,left:0,right:0,
          borderTop:`1px solid ${C.border}`,display:"flex",alignItems:"flex-start"}}>
          <span style={{fontSize:10,color:C.textDim,minWidth:40,paddingTop:4,paddingRight:8}}>
            {h}:00
          </span>
        </div>
      ))}
      {TODAY_APPTS.map((a,i)=>{
        const top=(a.hour-8)*blockH + (a.minute/60)*blockH;
        const height=Math.max((a.duration/60)*blockH,28);
        const m=STATUS_META[a.status];
        const left=42+(i%3)*32+"%";
        return(
          <div key={a.id} title={`${a.customer} — ${a.service} (${a.staff.name})`}
            style={{position:"absolute",top,left,width:"30%",height,
              background:`linear-gradient(135deg,${m.dot}22,${m.dot}10)`,
              border:`1px solid ${m.dot}55`,borderRadius:8,padding:"4px 8px",overflow:"hidden",
              cursor:"default",transition:"transform .15s",zIndex:2}}
            onMouseEnter={e=>e.currentTarget.style.transform="scale(1.02)"}
            onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
            <div style={{fontSize:10,fontWeight:700,color:m.fg,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{a.customer}</div>
            <div style={{fontSize:9,color:C.textMuted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{a.service}</div>
            <div style={{fontSize:9,color:C.textDim}}>{a.hour}:{String(a.minute).padStart(2,"0")} · {a.duration}m</div>
          </div>
        );
      })}
    </div>
  );
}

// ─── CUSTOM TOOLTIP ──────────────────────────────────────────────────────────
function ChartTip({active,payload,label}){
  if(!active||!payload?.length) return null;
  return(
    <div style={{background:C.bgCardAlt,border:`1px solid ${C.borderHov}`,borderRadius:10,
      padding:"10px 14px",fontSize:12}}>
      <div style={{color:C.textMuted,marginBottom:4}}>{label}</div>
      <div style={{color:C.roseLight,fontWeight:700}}>R {payload[0].value.toLocaleString()}</div>
    </div>
  );
}

// ─── PAGES ───────────────────────────────────────────────────────────────────
function PageOverview(){
  const [anim,setAnim]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>setAnim(true),100);return()=>clearTimeout(t);},[]);

  const todayRev = TODAY_APPTS.filter(a=>a.status==="completed"||a.status==="confirmed")
    .reduce((s,a)=>s+a.value,0);
  const noShowCount = TODAY_APPTS.filter(a=>a.status==="no-show").length;
  const noShowRate = TODAY_APPTS.length ? Math.round((noShowCount/TODAY_APPTS.length)*100) : 0;
  const avgVal = Math.round(ALL_APPTS.reduce((s,a)=>s+a.value,0)/ALL_APPTS.length);

  const stats=[
    {label:"Today's Appointments",value:TODAY_APPTS.length,icon:"📅",colour:C.roseGold,sub:"↑ 2 from yesterday"},
    {label:"Today's Revenue",value:todayRev,prefix:"R ",icon:"💰",colour:C.gold,sub:"Confirmed + completed"},
    {label:"This Week's Bookings",value:ALL_APPTS.length,icon:"📊",colour:C.pink,sub:"Across all staff"},
    {label:"No-Show Rate",value:noShowRate,suffix:"%",icon:"⚠️",colour:C.amber,sub:"Last 30 days"},
    {label:"New Customers (Month)",value:28,icon:"🌸",colour:C.green,sub:"↑ 6 vs last month"},
    {label:"Avg Booking Value",value:avgVal,prefix:"R ",icon:"✨",colour:C.roseLight,sub:"Per appointment"},
  ];

  return(
    <div style={{display:"flex",flexDirection:"column",gap:28}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
        {stats.map((s,i)=>(
          <div key={i} style={{opacity:anim?1:0,transform:anim?"translateY(0)":"translateY(18px)",
            transition:`opacity .5s ease ${i*80}ms, transform .5s ease ${i*80}ms`}}>
            <StatCard {...s} animate={anim}/>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1.2fr",gap:18}}>
        <Card style={{padding:22}}>
          <SectionTitle sub="Live appointment schedule — today">Today's Timeline</SectionTitle>
          <div style={{overflowY:"auto",maxHeight:440,paddingRight:4}}>
            <Timeline/>
          </div>
        </Card>
        <Card style={{padding:22}}>
          <SectionTitle sub="Daily revenue — this week">Revenue This Week</SectionTitle>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={WEEK_REVENUE} margin={{top:10,right:10,left:0,bottom:0}}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.roseGold} stopOpacity={0.4}/>
                  <stop offset="100%" stopColor={C.roseGold} stopOpacity={0.02}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
              <XAxis dataKey="day" tick={{fill:C.textMuted,fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:C.textMuted,fontSize:10}} axisLine={false} tickLine={false}
                tickFormatter={v=>`R${(v/1000).toFixed(0)}k`}/>
              <Tooltip content={<ChartTip/>}/>
              <Area type="monotone" dataKey="rev" stroke={C.roseGold} strokeWidth={2.5}
                fill="url(#revGrad)" dot={{fill:C.roseGold,r:3,strokeWidth:0}}
                activeDot={{r:5,fill:C.roseLight,strokeWidth:0}}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <Card style={{padding:22}}>
          <SectionTitle sub="Top services by bookings this month">Services Breakdown</SectionTitle>
          <ResponsiveContainer width="100%" height={SERVICE_STATS.length*52+40}>
            <BarChart data={SERVICE_STATS} layout="vertical" margin={{top:4,right:20,left:0,bottom:4}}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false}/>
              <XAxis type="number" tick={{fill:C.textMuted,fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis type="category" dataKey="name" tick={{fill:C.textMuted,fontSize:11}} axisLine={false} tickLine={false} width={110}/>
              <Tooltip cursor={{fill:"rgba(255,255,255,0.03)"}}
                content={({active,payload})=>active&&payload?.length?(
                  <div style={{background:C.bgCardAlt,border:`1px solid ${C.borderHov}`,borderRadius:10,padding:"8px 12px",fontSize:12}}>
                    <span style={{color:C.roseLight,fontWeight:700}}>{payload[0].value} bookings</span>
                  </div>
                ):null}/>
              <Bar dataKey="count" radius={[0,6,6,0]}>
                {SERVICE_STATS.map((_,i)=>(
                  <Cell key={i} fill={[C.roseGold,C.pink,C.roseDark,C.gold,C.roseLight][i]}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{padding:22}}>
          <SectionTitle sub="This month's performance">Staff Performance</SectionTitle>
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            {STAFF_LIST.map(s=>(
              <div key={s.id} style={{display:"flex",alignItems:"center",gap:12,
                padding:"10px 12px",borderRadius:12,background:C.bgCardAlt,
                border:`1px solid ${C.border}`,transition:"border-color .2s"}}>
                <Avatar initials={s.avatar} colour={s.colour} size={38}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:600,color:C.text,marginBottom:2}}>{s.name}</div>
                  <div style={{fontSize:11,color:C.textMuted,marginBottom:6}}>{s.appts} appts · R{s.revenue.toLocaleString()}</div>
                  <RatingBar val={s.rating}/>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── PAGE APPOINTMENTS ────────────────────────────────────────────────────────
function PageAppointments(){
  const [filter,setFilter]=useState("All");
  const [search,setSearch]=useState("");
  const [selectedDay,setSelectedDay]=useState(null);

  const filters=["All","Today","This Week","Confirmed","Pending","Cancelled","No-Show"];

  const filtered = ALL_APPTS.filter(a=>{
    const matchFilter = filter==="All"||
      (filter==="Today"&&a.date===TODAY)||
      (filter==="This Week"&&true)||
      a.status===filter.toLowerCase().replace("-","").replace(" ","-")||
      a.status===filter.toLowerCase();
    const q=search.toLowerCase();
    const matchSearch=!q||a.customer.toLowerCase().includes(q)||a.service.toLowerCase().includes(q)||a.staff.name.toLowerCase().includes(q);
    return matchFilter&&matchSearch;
  });

  const days=Array.from({length:14},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-6+i);
    return d.toISOString().split("T")[0];
  });

  return(
    <div style={{display:"flex",flexDirection:"column",gap:24}}>
      <Card style={{padding:22}}>
        <SectionTitle sub="Click a day to filter appointments">Booking Calendar</SectionTitle>
        <div style={{display:"grid",gridTemplateColumns:"repeat(14,1fr)",gap:6}}>
          {days.map(d=>{
            const count=ALL_APPTS.filter(a=>a.date===d).length;
            const isToday=d===TODAY; const isSel=d===selectedDay;
            return(
              <div key={d} onClick={()=>setSelectedDay(isSel?null:d)}
                style={{textAlign:"center",padding:"10px 4px",borderRadius:10,cursor:"pointer",
                  background:isSel?`${C.roseGold}22`:isToday?`${C.roseGold}0d`:C.bgCardAlt,
                  border:`1px solid ${isSel?C.roseGold:isToday?C.roseGold+"44":C.border}`,
                  transition:"all .18s"}}>
                <div style={{fontSize:9,color:C.textMuted,marginBottom:3,textTransform:"uppercase",letterSpacing:.5}}>
                  {new Date(d+"T12:00:00").toLocaleDateString("en-ZA",{weekday:"short"})}
                </div>
                <div style={{fontSize:13,fontWeight:700,color:isSel?C.roseGold:C.text}}>
                  {new Date(d+"T12:00:00").getDate()}
                </div>
                {count>0&&(
                  <div style={{marginTop:4,fontSize:9,background:isSel?C.roseGold:`${C.roseGold}33`,
                    color:isSel?C.bg:C.roseLight,borderRadius:8,padding:"1px 5px",display:"inline-block"}}>
                    {count}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{flex:1,position:"relative",minWidth:200}}>
          <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",
            fontSize:14,color:C.textDim}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search customer, service, staff…"
            style={{width:"100%",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,
              padding:"9px 12px 9px 36px",color:C.text,fontSize:13,outline:"none",
              boxSizing:"border-box"}}/>
        </div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {filters.map(f=>(
            <button key={f} onClick={()=>setFilter(f)}
              style={{padding:"8px 14px",borderRadius:8,fontSize:11,fontWeight:600,cursor:"pointer",
                border:`1px solid ${filter===f?C.roseGold:C.border}`,
                background:filter===f?`${C.roseGold}22`:C.bgCard,
                color:filter===f?C.roseGold:C.textMuted,transition:"all .15s",
                textTransform:"uppercase",letterSpacing:.4}}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
            <thead>
              <tr>
                {["Customer","Service","Staff","Date","Time","Duration","Value","Status","Actions"].map(h=>(
                  <th key={h} style={{padding:"12px 16px",textAlign:"left",color:C.textDim,
                    fontWeight:600,fontSize:10,textTransform:"uppercase",letterSpacing:.7,
                    borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap"}}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a,i)=>(
                <tr key={a.id} style={{borderBottom:`1px solid ${C.border}`,
                  transition:"background .15s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=C.bgHover}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={{padding:"12px 16px",color:C.text,fontWeight:600}}>{a.customer}</td>
                  <td style={{padding:"12px 16px",color:C.textMuted}}>{a.service}</td>
                  <td style={{padding:"12px 16px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                      <Avatar initials={a.staff.avatar} colour={a.staff.colour} size={24}/>
                      <span style={{color:C.textMuted}}>{a.staff.name.split(" ")[0]}</span>
                    </div>
                  </td>
                  <td style={{padding:"12px 16px",color:C.textMuted}}>{a.date}</td>
                  <td style={{padding:"12px 16px",color:C.textMuted}}>{a.hour}:{String(a.minute).padStart(2,"0")}</td>
                  <td style={{padding:"12px 16px",color:C.textMuted}}>{a.duration}m</td>
                  <td style={{padding:"12px 16px",color:C.roseLight,fontWeight:700}}>R {a.value.toLocaleString()}</td>
                  <td style={{padding:"12px 16px"}}><StatusBadge status={a.status}/></td>
                  <td style={{padding:"12px 16px"}}>
                    <div style={{display:"flex",gap:6}}>
                      {["✓","✕"].map((ic,j)=>(
                        <button key={j} style={{width:26,height:26,borderRadius:6,border:`1px solid ${C.border}`,
                          background:"transparent",color:j===0?C.green:C.red,cursor:"pointer",fontSize:12,
                          display:"flex",alignItems:"center",justifyContent:"center",transition:"border-color .15s"}}
                          onMouseEnter={e=>e.currentTarget.style.borderColor=j===0?C.green:C.red}
                          onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                          {ic}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length===0&&(
            <div style={{textAlign:"center",padding:"40px 20px",color:C.textDim}}>No appointments match your filters</div>
          )}
        </div>
        <div style={{padding:"12px 16px",borderTop:`1px solid ${C.border}`,
          fontSize:11,color:C.textDim,display:"flex",justifyContent:"space-between"}}>
          <span>{filtered.length} appointments</span>
          <span>Total: R {filtered.reduce((s,a)=>s+a.value,0).toLocaleString()}</span>
        </div>
      </Card>
    </div>
  );
}

// ─── PAGE CUSTOMERS ───────────────────────────────────────────────────────────
function PageCustomers(){
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState(null);
  const VIP_THRESHOLD=15000;

  const filtered=CUSTOMERS.filter(c=>{
    const q=search.toLowerCase();
    return !q||c.name.toLowerCase().includes(q)||c.phone.includes(q)||c.fav.toLowerCase().includes(q);
  });

  return(
    <div style={{display:"flex",gap:20}}>
      <div style={{flex:1,display:"flex",flexDirection:"column",gap:16}}>
        <div style={{position:"relative"}}>
          <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",
            fontSize:14,color:C.textDim}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search customers…"
            style={{width:"100%",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,
              padding:"9px 12px 9px 36px",color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/>
        </div>
        <Card>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
            <thead>
              <tr>
                {["Customer","Phone","Visits","Spend","Last Visit","Fav Service"].map(h=>(
                  <th key={h} style={{padding:"12px 14px",textAlign:"left",color:C.textDim,
                    fontWeight:600,fontSize:10,textTransform:"uppercase",letterSpacing:.7,
                    borderBottom:`1px solid ${C.border}`}}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c=>(
                <tr key={c.id} onClick={()=>setSelected(c===selected?null:c)}
                  style={{borderBottom:`1px solid ${C.border}`,cursor:"pointer",
                    background:selected?.id===c.id?`${C.roseGold}0f`:"transparent",
                    transition:"background .15s"}}
                  onMouseEnter={e=>selected?.id!==c.id&&(e.currentTarget.style.background=C.bgHover)}
                  onMouseLeave={e=>selected?.id!==c.id&&(e.currentTarget.style.background="transparent")}>
                  <td style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:9}}>
                      <Avatar initials={c.name.split(" ").map(n=>n[0]).join("")}
                        colour={c.spend>=VIP_THRESHOLD?C.gold:C.roseGold} size={32}/>
                      <div>
                        <div style={{fontWeight:600,color:C.text,fontSize:13}}>{c.name}</div>
                        {c.spend>=VIP_THRESHOLD&&(
                          <span style={{fontSize:9,fontWeight:700,color:"#8B6914",
                            background:"rgba(196,163,90,0.2)",borderRadius:4,padding:"1px 5px",
                            textTransform:"uppercase",letterSpacing:.5}}>VIP</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{padding:"12px 14px",color:C.textMuted}}>{c.phone}</td>
                  <td style={{padding:"12px 14px",color:C.text,fontWeight:600}}>{c.visits}</td>
                  <td style={{padding:"12px 14px",color:C.roseLight,fontWeight:700}}>R {c.spend.toLocaleString()}</td>
                  <td style={{padding:"12px 14px",color:C.textMuted}}>{c.last}</td>
                  <td style={{padding:"12px 14px",color:C.textMuted}}>{c.fav}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      {selected&&(
        <div style={{width:300,flexShrink:0}}>
          <Card style={{padding:22,position:"sticky",top:0}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
              <div>
                <Avatar initials={selected.name.split(" ").map(n=>n[0]).join("")}
                  colour={selected.spend>=VIP_THRESHOLD?C.gold:C.roseGold} size={52}/>
              </div>
              <button onClick={()=>setSelected(null)} style={{background:"transparent",border:"none",
                color:C.textDim,cursor:"pointer",fontSize:18,padding:4}}>✕</button>
            </div>
            <div style={{fontWeight:700,fontSize:16,color:C.text,marginBottom:4}}>{selected.name}</div>
            <div style={{fontSize:12,color:C.textMuted,marginBottom:18}}>{selected.phone}</div>

            {selected.spend>=VIP_THRESHOLD&&(
              <div style={{background:"rgba(196,163,90,0.12)",border:"1px solid rgba(196,163,90,0.3)",
                borderRadius:10,padding:"8px 12px",marginBottom:18,
                fontSize:11,color:C.gold,fontWeight:600}}>
                ⭐ VIP Client — Priority Scheduling
              </div>
            )}

            {[
              {l:"Total Visits",v:selected.visits},
              {l:"Total Spend",v:`R ${selected.spend.toLocaleString()}`},
              {l:"Avg per Visit",v:`R ${Math.round(selected.spend/selected.visits).toLocaleString()}`},
              {l:"Last Visit",v:selected.last},
              {l:"Favourite Service",v:selected.fav},
              {l:"Referrals Made",v:selected.referred},
            ].map(({l,v})=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",
                padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                <span style={{fontSize:12,color:C.textMuted}}>{l}</span>
                <span style={{fontSize:12,fontWeight:600,color:C.text}}>{v}</span>
              </div>
            ))}

            <div style={{marginTop:18}}>
              <div style={{fontSize:11,color:C.textDim,textTransform:"uppercase",letterSpacing:.6,marginBottom:10}}>Visit History</div>
              {Array.from({length:4},(_,i)=>{
                const d=new Date(); d.setDate(d.getDate()-rnd(5,90));
                const svc=SERVICES[rnd(0,9)];
                const val=rnd(350,2800);
                return(
                  <div key={i} style={{padding:"8px 10px",background:C.bgCardAlt,borderRadius:8,
                    marginBottom:6,border:`1px solid ${C.border}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                      <span style={{fontSize:11,color:C.text,fontWeight:600}}>{svc}</span>
                      <span style={{fontSize:11,color:C.roseLight}}>R {val.toLocaleString()}</span>
                    </div>
                    <div style={{fontSize:10,color:C.textDim}}>{d.toLocaleDateString("en-ZA")}</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── PAGE STAFF ───────────────────────────────────────────────────────────────
function PageStaff(){
  const avail=["Available","With Client","Break","Off Today"];
  const availColour={"Available":C.green,"With Client":C.amber,"Break":C.blue,"Off Today":C.textDim};
  return(
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:20}}>
      {STAFF_LIST.map((s,i)=>{
        const av=avail[i%4];
        const todayAppts=TODAY_APPTS.filter(a=>a.staff.id===s.id);
        return(
          <Card key={s.id} hoverable style={{padding:24,transition:"all .25s"}}>
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:18}}>
              <div style={{display:"flex",alignItems:"center",gap:14}}>
                <div style={{position:"relative"}}>
                  <Avatar initials={s.avatar} colour={s.colour} size={56}/>
                  <div style={{position:"absolute",bottom:0,right:0,width:12,height:12,borderRadius:"50%",
                    background:availColour[av],border:`2px solid ${C.bgCard}`}}/>
                </div>
                <div>
                  <div style={{fontWeight:700,fontSize:15,color:C.text}}>{s.name}</div>
                  <div style={{fontSize:11,color:C.textMuted,marginTop:2}}>{s.role}</div>
                </div>
              </div>
              <span style={{fontSize:10,fontWeight:600,padding:"4px 8px",borderRadius:6,
                background:`${availColour[av]}18`,color:availColour[av],whiteSpace:"nowrap"}}>
                {av}
              </span>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
              {[
                {l:"Appts (month)",v:s.appts},
                {l:"Revenue",v:`R ${(s.revenue/1000).toFixed(1)}k`},
              ].map(({l,v})=>(
                <div key={l} style={{background:C.bgCardAlt,borderRadius:10,padding:"10px 12px",
                  border:`1px solid ${C.border}`}}>
                  <div style={{fontSize:10,color:C.textDim,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>{l}</div>
                  <div style={{fontSize:18,fontWeight:700,color:C.text}}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:11,color:C.textDim}}>Rating</span>
                <span style={{fontSize:11,color:C.roseLight,fontWeight:700}}>{s.rating} / 5.0</span>
              </div>
              <RatingBar val={s.rating}/>
            </div>

            <div>
              <div style={{fontSize:11,color:C.textDim,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>Today's Schedule</div>
              {todayAppts.length===0?(
                <div style={{fontSize:12,color:C.textDim,fontStyle:"italic"}}>No appointments today</div>
              ):todayAppts.slice(0,3).map(a=>(
                <div key={a.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:6,
                  padding:"7px 10px",borderRadius:8,background:C.bgCardAlt,border:`1px solid ${C.border}`}}>
                  <div style={{width:3,height:30,borderRadius:2,background:STATUS_META[a.status].dot,flexShrink:0}}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:11,fontWeight:600,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.customer}</div>
                    <div style={{fontSize:10,color:C.textMuted}}>{a.service} · {a.hour}:{String(a.minute).padStart(2,"0")}</div>
                  </div>
                  <StatusBadge status={a.status}/>
                </div>
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ─── PAGE REVENUE ─────────────────────────────────────────────────────────────
function PageRevenue(){
  const monthly=[
    {m:"Jan",rev:142000},{m:"Feb",rev:168000},{m:"Mar",rev:155000},
    {m:"Apr",rev:181000},{m:"May",rev:194000},{m:"Jun",rev:178000},
  ];
  const byService=SERVICES.slice(0,6).map(s=>({
    name:s,rev:rnd(18000,85000),count:rnd(15,60)
  }));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:24}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {l:"Month to Date",v:"R 178,400",sub:"+12% vs last month",c:C.roseGold},
          {l:"Year to Date",v:"R 1.18M",sub:"On track for target",c:C.gold},
          {l:"Outstanding",v:"R 24,200",sub:"Pending collection",c:C.amber},
          {l:"Avg Daily",v:"R 8,920",sub:"This month",c:C.pink},
        ].map(({l,v,sub,c})=>(
          <div key={l} style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:16,padding:"18px 20px"}}>
            <div style={{fontSize:10,color:C.textDim,textTransform:"uppercase",letterSpacing:.7,marginBottom:8}}>{l}</div>
            <div style={{fontSize:24,fontWeight:800,color:C.text,marginBottom:6}}>{v}</div>
            <div style={{fontSize:11,color:c}}>{sub}</div>
          </div>
        ))}
      </div>
      <Card style={{padding:22}}>
        <SectionTitle sub="Monthly revenue — year to date">Revenue Trend</SectionTitle>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={monthly}>
            <defs>
              <linearGradient id="monthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.pink} stopOpacity={0.35}/>
                <stop offset="100%" stopColor={C.pink} stopOpacity={0.02}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
            <XAxis dataKey="m" tick={{fill:C.textMuted,fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:C.textMuted,fontSize:10}} axisLine={false} tickLine={false}
              tickFormatter={v=>`R${(v/1000).toFixed(0)}k`}/>
            <Tooltip content={<ChartTip/>}/>
            <Area type="monotone" dataKey="rev" stroke={C.pink} strokeWidth={2.5}
              fill="url(#monthGrad)" dot={{fill:C.pink,r:3,strokeWidth:0}}/>
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      <Card style={{padding:22}}>
        <SectionTitle sub="Revenue by service — this month">Service Revenue Breakdown</SectionTitle>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {byService.sort((a,b)=>b.rev-a.rev).map((s,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:14}}>
              <div style={{width:120,fontSize:12,color:C.textMuted,textAlign:"right",flexShrink:0}}>{s.name}</div>
              <div style={{flex:1,height:10,background:"rgba(255,255,255,0.06)",borderRadius:5,overflow:"hidden"}}>
                <div style={{width:`${(s.rev/85000)*100}%`,height:"100%",
                  background:`linear-gradient(90deg,${[C.roseGold,C.pink,C.gold,C.roseLight,C.roseDark,C.green][i]},${[C.roseGold,C.pink,C.gold,C.roseLight,C.roseDark,C.green][i]}88)`,
                  borderRadius:5,transition:"width .8s ease"}}/>
              </div>
              <div style={{width:80,fontSize:12,color:C.roseLight,fontWeight:700,flexShrink:0}}>
                R {s.rev.toLocaleString()}
              </div>
              <div style={{width:50,fontSize:11,color:C.textDim,flexShrink:0}}>{s.count} appts</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── PAGE REPORTS ─────────────────────────────────────────────────────────────
function PageReports(){
  const reports=[
    {title:"Weekly Summary",desc:"Bookings, revenue, no-shows, new customers",icon:"📊",date:"Friday 08:00 SAST",last:"2025-06-06"},
    {title:"Monthly Business Intelligence",desc:"Full P&L, staff performance, service rankings, forecasts",icon:"📈",date:"1st of each month",last:"2025-06-01"},
    {title:"No-Show Report",desc:"All no-shows with estimated revenue lost",icon:"⚠️",date:"Daily",last:"2025-06-12"},
    {title:"Customer Reactivation",desc:"Dormant customers 30/60/90 day segments",icon:"🌸",date:"Daily",last:"2025-06-12"},
    {title:"Staff Performance",desc:"Per-staff revenue, ratings, appointment counts",icon:"👥",date:"Weekly",last:"2025-06-06"},
    {title:"Revenue Forecast",desc:"30-day projection based on current bookings",icon:"🔮",date:"Monthly",last:"2025-06-01"},
  ];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {reports.map((r,i)=>(
          <Card key={i} hoverable style={{padding:22}}>
            <div style={{fontSize:28,marginBottom:12}}>{r.icon}</div>
            <div style={{fontWeight:700,fontSize:14,color:C.text,marginBottom:6}}>{r.title}</div>
            <div style={{fontSize:12,color:C.textMuted,marginBottom:14,lineHeight:1.5}}>{r.desc}</div>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11}}>
              <span style={{color:C.textDim}}>Runs: {r.date}</span>
              <span style={{color:C.roseGold}}>Last: {r.last}</span>
            </div>
            <div style={{display:"flex",gap:8,marginTop:14}}>
              <button style={{flex:1,padding:"8px 0",borderRadius:8,border:`1px solid ${C.roseGold}44`,
                background:`${C.roseGold}0f`,color:C.roseGold,fontSize:11,fontWeight:600,cursor:"pointer"}}>
                Download PDF
              </button>
              <button style={{flex:1,padding:"8px 0",borderRadius:8,border:`1px solid ${C.border}`,
                background:"transparent",color:C.textMuted,fontSize:11,cursor:"pointer"}}>
                Send Email
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── NAV ITEMS ────────────────────────────────────────────────────────────────
const NAV=[
  {id:"overview", label:"Dashboard",    icon:"◈"},
  {id:"appts",    label:"Appointments", icon:"📅"},
  {id:"customers",label:"Customers",    icon:"👥"},
  {id:"staff",    label:"Staff",        icon:"✦"},
  {id:"revenue",  label:"Revenue",      icon:"◉"},
  {id:"reports",  label:"Reports",      icon:"◎"},
];

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App(){
  const [page,setPage]=useState("overview");
  const [navHov,setNavHov]=useState(null);

  const pageTitle={
    overview:"Dashboard Overview",appts:"Appointments",
    customers:"Customer Database",staff:"Staff Management",
    revenue:"Revenue Analytics",reports:"Scheduled Reports",
  };
  const pageSub={
    overview:"Your salon at a glance — live data",
    appts:"All bookings across every channel",
    customers:"Full client history and insights",
    staff:"Team schedules and performance",
    revenue:"Financial intelligence and trends",
    reports:"Automated reporting suite",
  };

  return(
    <div style={{display:"flex",minHeight:"100vh",background:C.bg,color:C.text,
      fontFamily:"'Inter','SF Pro Display',-apple-system,sans-serif"}}>

      {/* ── SIDEBAR ─────────────────────────────────────────────── */}
      <div style={{width:230,background:C.sidebar,borderRight:`1px solid ${C.border}`,
        display:"flex",flexDirection:"column",flexShrink:0,position:"sticky",top:0,height:"100vh"}}>

        {/* Logo */}
        <div style={{padding:"26px 22px 20px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:11}}>
            <div style={{width:38,height:38,borderRadius:12,
              background:`linear-gradient(135deg,${C.roseGold},${C.pink})`,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>
              ✿
            </div>
            <div>
              <div style={{fontSize:14,fontWeight:800,color:C.text,letterSpacing:-.3}}>Lumière Studio</div>
              <div style={{fontSize:10,color:C.textDim,letterSpacing:.5}}>BEAUTY SALON</div>
            </div>
          </div>
        </div>

        {/* Status pill */}
        <div style={{padding:"12px 18px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:8,padding:"7px 12px",
            background:"rgba(111,207,151,0.1)",borderRadius:10,border:"1px solid rgba(111,207,151,0.2)"}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.green,
              animation:"pulse 2s infinite",flexShrink:0}}/>
            <span style={{fontSize:11,color:C.green,fontWeight:600}}>Live · 5 active bookings</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{flex:1,padding:"14px 10px",display:"flex",flexDirection:"column",gap:3}}>
          {NAV.map(n=>{
            const active=page===n.id;
            const hov=navHov===n.id;
            return(
              <button key={n.id}
                onClick={()=>setPage(n.id)}
                onMouseEnter={()=>setNavHov(n.id)}
                onMouseLeave={()=>setNavHov(null)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:11,
                  padding:"10px 14px",borderRadius:11,border:"none",
                  background:active?`linear-gradient(135deg,${C.roseGold}22,${C.pink}11)`:hov?C.bgHover:"transparent",
                  color:active?C.roseLight:hov?C.text:C.textMuted,
                  cursor:"pointer",fontSize:13,fontWeight:active?700:500,
                  transition:"all .18s",textAlign:"left",
                  boxShadow:active?`inset 0 0 0 1px ${C.roseGold}33`:"none"}}>
                <span style={{fontSize:15,opacity:active?1:.7}}>{n.icon}</span>
                {n.label}
                {active&&<div style={{marginLeft:"auto",width:3,height:18,borderRadius:2,
                  background:`linear-gradient(${C.roseGold},${C.pink})`}}/>}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div style={{padding:"16px 18px",borderTop:`1px solid ${C.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <Avatar initials="BO" colour={C.roseGold} size={34}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:12,fontWeight:600,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>Business Owner</div>
              <div style={{fontSize:10,color:C.textDim}}>Admin</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN ────────────────────────────────────────────────── */}
      <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,overflowY:"auto"}}>

        {/* Header */}
        <div style={{padding:"22px 32px 18px",borderBottom:`1px solid ${C.border}`,
          background:C.bg,position:"sticky",top:0,zIndex:10,
          backdropFilter:"blur(12px)"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <h1 style={{margin:0,fontSize:22,fontWeight:800,color:C.text,letterSpacing:-.5}}>
                {pageTitle[page]}
              </h1>
              <p style={{margin:"4px 0 0",fontSize:12,color:C.textMuted}}>{pageSub[page]}</p>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{fontSize:12,color:C.textMuted}}>
                {new Date().toLocaleDateString("en-ZA",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
              </div>
              <button style={{padding:"9px 18px",borderRadius:10,
                background:`linear-gradient(135deg,${C.roseGold},${C.pink})`,
                border:"none",color:"#1a0d0d",fontWeight:700,fontSize:12,cursor:"pointer",
                letterSpacing:.2,boxShadow:`0 4px 16px ${C.roseGold}44`}}>
                + New Booking
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{padding:"28px 32px",flex:1}}>
          {page==="overview"  && <PageOverview/>}
          {page==="appts"     && <PageAppointments/>}
          {page==="customers" && <PageCustomers/>}
          {page==="staff"     && <PageStaff/>}
          {page==="revenue"   && <PageRevenue/>}
          {page==="reports"   && <PageReports/>}
        </div>

        <div style={{padding:"16px 32px",borderTop:`1px solid ${C.border}`,
          fontSize:11,color:C.textDim,display:"flex",justifyContent:"space-between"}}>
          <span>Lumière Studio Dashboard · Enterprise Edition</span>
          <span style={{color:C.roseGold}}>v2.0 · All rights reserved</span>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%,100%{opacity:1;transform:scale(1)}
          50%{opacity:.5;transform:scale(1.4)}
        }
        *{box-sizing:border-box;-webkit-font-smoothing:antialiased}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(201,150,122,0.3);border-radius:3px}
        input::placeholder{color:rgba(138,129,150,0.6)}
        input:focus{border-color:rgba(201,150,122,0.5)!important;outline:none}
        button:hover{opacity:.92}
      `}</style>
    </div>
  );
}
