const { useState, useEffect, useRef, useCallback, useMemo } = React;

// ══════════════════════════════════════════════════════════
// DADOS INICIAIS — sistema vazio para cadastro manual
// ══════════════════════════════════════════════════════════
const CATS_INIT          = [];
const CATS_CUSTO_INIT    = [];
const CATS_DESPESA_INIT  = [];
const PRODS_INIT         = [];
const SALES_INIT         = [];
const CONTAS_INIT        = [];
const DESPESAS_INIT      = [];
const META_INIT          = { faturamento:"", margem:"", ticket:"" };

const thisMonth = () => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0");
};
const toISO = () => new Date().toISOString();

// ══════════════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════════════
let _nid = 100;
const gid = () => "x" + String(++_nid) + String(Date.now()).slice(-4);

const R = v => {
  const n = Number(v)||0;
  return "R$ " + n.toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g,".");
};
const fdt = iso => {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
};
const fDate = iso => iso ? new Date(iso+"T00:00:00").toLocaleDateString("pt-BR") : "—";

const PAGS = { pix:"PIX", credito:"Cartão Crédito", dinheiro:"Dinheiro", maquininha:"Maquininha", link:"Link Pagamento" };
const FORMAS_DESP = { pix:"PIX", dinheiro:"Dinheiro", debito:"Débito", credito:"Crédito", ted:"TED/DOC", boleto:"Boleto" };

const C = {
  o:"#ea580c", od:"#c2410c", ol:"#fff7ed", ob:"#fed7aa",
  bg:"#f5f4f1", w:"#ffffff", br:"#e8e5df",
  t:"#1c1917", s:"#78716c", m:"#a8a29e",
  g:"#16a34a", gl:"#f0fdf4",
  r:"#dc2626", rl:"#fef2f2",
  y:"#d97706", yl:"#fffbeb",
  p:"#7c3aed", pl:"#f5f3ff",
  b:"#0ea5e9", bl:"#f0f9ff",
  dk:"#0c0a09",
};

// ══════════════════════════════════════════════════════════
// ÍCONES
// ══════════════════════════════════════════════════════════
const IC = {
  home:    ["M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z","M9 22V12h6v10"],
  box:     ["M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z","M3.27 6.96L12 12l8.73-5.04","M12 22V12"],
  tag:     ["M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z","M7 7h.01"],
  cart:    ["M9 22c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1z","M20 22c.55 0 1-.45 1-1s-.45-1-1-1-1 .45-1 1 .45 1 1 1z","M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"],
  chart:   ["M18 20V10","M12 20V4","M6 20v-6"],
  money:   ["M12 1v22","M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"],
  target:  ["M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10z","M12 18c3.31 0 6-2.69 6-6s-2.69-6-6-6-6 2.69-6 6 2.69 6 6 6z","M12 14c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"],
  plus:    ["M12 5v14","M5 12h14"],
  minus:   ["M5 12h14"],
  trash:   ["M3 6h18","M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"],
  edit:    ["M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7","M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"],
  ok:      ["M20 6L9 17l-5-5"],
  x:       ["M18 6L6 18","M6 6l12 12"],
  search:  ["M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"],
  gift:    ["M20 12v10H4V12","M22 7H2v5h20V7z","M12 22V7","M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z","M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z"],
  warn:    ["M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z","M12 9v4","M12 17h.01"],
  menu:    ["M3 12h18","M3 6h18","M3 18h18"],
  chevd:   ["M6 9l6 6 6-6"],
  chevu:   ["M18 15l-6-6-6 6"],
  store:   ["M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z","M9 22V12h6v10"],
  pdf:     ["M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"],
  trend:   ["M23 6l-9.5 9.5-5-5L1 18","M17 6h6v6"],
  save:    ["M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z","M17 21v-8H7v8","M7 3v5h8"],
  calendar:["M3 4h18v18H3z","M16 2v4","M8 2v4","M3 10h18"],
  trending:["M22 7l-7.5 7.5L9 9l-7 7","M16 7h6v6"],
  receipt: ["M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z","M8 7h8","M8 11h8","M8 15h5"],
  wallet:  ["M21 12V7H5a2 2 0 010-4h14v4","M21 12v5H5a2 2 0 000 4h16v-5","M3 7v10"],
  repeat:  ["M17 1l4 4-4 4","M3 11V9a4 4 0 014-4h14","M7 23l-4-4 4-4","M21 13v2a4 4 0 01-4 4H3"],
  dre:     ["M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z","M14 2v6h6","M8 13h2","M8 17h2","M12 13h4","M12 17h4"],
  coin:    ["M12 1v22","M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"],
};

function I({d,size=18,color="currentColor"}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      style={{flexShrink:0,display:"block"}}>
      {(Array.isArray(d)?d:[d]).map((p,i)=><path key={i} d={p}/>)}
    </svg>
  );
}

// ══════════════════════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════════════════════
function Toasts({list,rem}) {
  return (
    <div style={{position:"fixed",top:16,right:16,zIndex:9999,display:"flex",flexDirection:"column",gap:8}}>
      {list.map(t=>(
        <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",borderRadius:14,fontSize:13,fontWeight:600,color:"#fff",boxShadow:"0 8px 24px rgba(0,0,0,.2)",background:t.tipo==="err"?C.r:C.o,animation:"tin .3s ease"}}>
          {t.tipo==="err"?"⚠ ":"✓ "}{t.msg}
          <button onClick={()=>rem(t.id)} style={{background:"none",border:"none",color:"rgba(255,255,255,.7)",fontSize:20,cursor:"pointer",marginLeft:4,lineHeight:1}}>×</button>
        </div>
      ))}
    </div>
  );
}

function useToast() {
  const [list,setList] = useState([]);
  const add = useCallback((msg,tipo="ok")=>{
    const id=gid();
    setList(l=>[...l,{id,msg,tipo}]);
    setTimeout(()=>setList(l=>l.filter(x=>x.id!==id)),3500);
  },[]);
  const rem = id=>setList(l=>l.filter(x=>x.id!==id));
  return {list,add,rem};
}

// ══════════════════════════════════════════════════════════
// COMPONENTES BASE
// ══════════════════════════════════════════════════════════
const btnBase = {border:"none",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontWeight:600,borderRadius:12,transition:"all .15s"};

const Btn = ({children,onClick,variant="primary",size="md",disabled,full,style:sx={},type="button"})=>{
  const sz={sm:{padding:"7px 14px",fontSize:13},md:{padding:"10px 18px",fontSize:14},lg:{padding:"13px 22px",fontSize:15}};
  const vr={
    primary:{background:`linear-gradient(135deg,${C.o},${C.od})`,color:"#fff",boxShadow:"0 4px 14px rgba(234,88,12,.3)"},
    secondary:{background:C.w,color:C.t,border:`1px solid ${C.br}`,boxShadow:"0 1px 4px rgba(0,0,0,.05)"},
    ghost:{background:"transparent",color:C.s},
    danger:{background:C.rl,color:C.r,border:`1px solid #fecaca`}
  };
  return (
    <button type={type} onClick={!disabled?onClick:undefined} disabled={disabled}
      style={{...btnBase,...sz[size],...vr[variant],opacity:disabled?.5:1,cursor:disabled?"not-allowed":"pointer",width:full?"100%":undefined,...sx}}>
      {children}
    </button>
  );
};

const inputS = {width:"100%",padding:"10px 14px",borderRadius:12,border:`1px solid ${C.br}`,fontSize:14,background:C.w,fontFamily:"inherit",color:C.t,outline:"none"};
const onFoc = e=>e.target.style.borderColor=C.o;
const onBlr = e=>e.target.style.borderColor=C.br;

function Field({label,children}) {
  return (
    <div style={{marginBottom:14}}>
      <label style={{display:"block",fontSize:13,fontWeight:600,color:C.s,marginBottom:7}}>{label}</label>
      {children}
    </div>
  );
}

function Modal({open,onClose,title,children,width=480}) {
  if(!open) return null;
  return (
    <div style={{position:"fixed",inset:0,zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16,background:"rgba(0,0,0,.5)"}}>
      <div style={{background:C.w,borderRadius:22,width:"100%",maxWidth:width,boxShadow:"0 24px 64px rgba(0,0,0,.18)",maxHeight:"90vh",overflow:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 22px",borderBottom:`1px solid ${C.br}`}}>
          <h3 style={{fontWeight:800,fontSize:16,color:C.t}}>{title}</h3>
          <button type="button" onClick={onClose} style={{background:"none",border:"none",fontSize:26,color:C.m,lineHeight:1,cursor:"pointer",padding:"0 4px"}}>×</button>
        </div>
        <div style={{padding:22}}>{children}</div>
      </div>
    </div>
  );
}

function Chip({children,color="gray"}) {
  const map={gray:{bg:C.bg,c:C.s},orange:{bg:C.ol,c:C.od},green:{bg:C.gl,c:C.g},red:{bg:C.rl,c:C.r},yellow:{bg:C.yl,c:C.y},purple:{bg:C.pl,c:C.p},blue:{bg:C.bl,c:C.b}};
  const m=map[color]||map.gray;
  return <span style={{padding:"3px 10px",borderRadius:20,fontSize:12,fontWeight:700,background:m.bg,color:m.c,display:"inline-flex",alignItems:"center",gap:4}}>{children}</span>;
}

function BtnI({icon,onClick,danger,active,title}) {
  const [h,setH]=useState(false);
  return (
    <button type="button" onClick={onClick} title={title}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{background:h?(danger?"#fee2e2":active?"#fff7ed":C.bg):"transparent",border:"none",
        color:h?(danger?C.r:active?C.o:C.s):C.m,padding:"6px 8px",borderRadius:9,
        display:"flex",alignItems:"center",transition:"all .15s",cursor:"pointer"}}>
      <I d={icon} size={14} color="currentColor"/>
    </button>
  );
}

function CabPage({icon,title,sub,inline}) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:inline?0:22}}>
      <div style={{width:40,height:40,borderRadius:13,background:C.ol,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <I d={icon} size={20} color={C.o}/>
      </div>
      <div>
        <h1 style={{fontSize:20,fontWeight:800,color:C.t,letterSpacing:"-0.02em"}}>{title}</h1>
        {sub&&<p style={{color:C.m,fontSize:13,marginTop:2}}>{sub}</p>}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// SELETOR DE DATA (calendário clique único = hoje, dois cliques = range)
// ══════════════════════════════════════════════════════════
function DateRangePicker({value, onChange, label}) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(null);
  const [selecting, setSelecting] = useState(null);
  const [dropAbove, setDropAbove] = useState(false);
  const ref = useRef(null);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  useEffect(()=>{
    const fn = e=>{if(ref.current&&!ref.current.contains(e.target)){setOpen(false);setSelecting(null);}};
    document.addEventListener("mousedown",fn);
    return ()=>document.removeEventListener("mousedown",fn);
  },[]);

  function handleToggle() {
    if(!open && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setDropAbove(rect.bottom + 360 > window.innerHeight && rect.top > 360);
    }
    setOpen(o=>!o);
  }

  const todayStr = today.toISOString().slice(0,10);

  function daysInMonth(y,m){return new Date(y,m+1,0).getDate();}
  function firstDayOfMonth(y,m){return new Date(y,m,1).getDay();}

  function fmt(d){return d?new Date(d+"T00:00:00").toLocaleDateString("pt-BR"):"";};

  function handleDayClick(dateStr) {
    if(!selecting) {
      // First click
      if(value.start===dateStr && value.end===dateStr) {
        // Double-click same day = today filter
        onChange({start:todayStr, end:todayStr});
        setOpen(false);
        return;
      }
      setSelecting(dateStr);
      onChange({start:dateStr, end:dateStr});
    } else {
      // Second click
      const s = selecting < dateStr ? selecting : dateStr;
      const e = selecting < dateStr ? dateStr : selecting;
      onChange({start:s, end:e});
      setSelecting(null);
      setOpen(false);
    }
  }

  function handleDayDoubleClick(dateStr) {
    onChange({start:dateStr, end:dateStr});
    setSelecting(null);
    setOpen(false);
  }

  function clearFilter() {
    onChange({start:"",end:""});
    setSelecting(null);
  }

  const hasFilter = value.start || value.end;

  const labelText = () => {
    if(!value.start && !value.end) return label||"Filtrar por data";
    if(value.start===value.end) return fmt(value.start);
    return fmt(value.start) + " → " + fmt(value.end);
  };

  const days = daysInMonth(viewYear,viewMonth);
  const firstDay = firstDayOfMonth(viewYear,viewMonth);
  const monthNames = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

  function isInRange(dateStr) {
    const s = selecting || value.start;
    const e = hover || value.end;
    if(!s||!e) return false;
    const lo=s<e?s:e, hi=s<e?e:s;
    return dateStr>lo && dateStr<hi;
  }
  function isStart(dateStr){return dateStr===(selecting||value.start) && (selecting||value.start);}
  function isEnd(dateStr){return !selecting && dateStr===value.end;}

  return (
    <div style={{position:"relative"}} ref={ref}>
      <button onClick={handleToggle}
        style={{display:"flex",alignItems:"center",gap:8,padding:"8px 14px",borderRadius:11,border:`1.5px solid ${open||hasFilter?C.o:C.br}`,background:hasFilter?C.ol:C.w,cursor:"pointer",fontSize:13,fontWeight:600,color:hasFilter?C.od:C.s,whiteSpace:"nowrap"}}>
        <I d={IC.calendar} size={14} color={hasFilter?C.o:C.m}/>
        {labelText()}
        {hasFilter&&<button onClick={e=>{e.stopPropagation();clearFilter();}} style={{background:"none",border:"none",color:C.m,cursor:"pointer",padding:"0 0 0 4px",lineHeight:1,fontSize:16}}>×</button>}
      </button>

      {open&&(
        <div style={{position:"absolute",left:0,[dropAbove?"bottom":"top"]:"calc(100% + 8px)",background:C.w,borderRadius:18,boxShadow:"0 16px 48px rgba(0,0,0,.16)",border:`1px solid ${C.br}`,zIndex:300,padding:16,width:292}}>
          {/* Header */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
            <button onClick={()=>{setViewMonth(m=>{if(m===0){setViewYear(y=>y-1);return 11;}return m-1;})}}
              style={{background:C.bg,border:"none",borderRadius:9,width:30,height:30,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <I d={IC.chevu} size={14} color={C.s} style={{transform:"rotate(-90deg)"}}/>
            </button>
            <div style={{fontWeight:700,fontSize:14,color:C.t}}>{monthNames[viewMonth]} {viewYear}</div>
            <button onClick={()=>{setViewMonth(m=>{if(m===11){setViewYear(y=>y+1);return 0;}return m+1;})}}
              style={{background:C.bg,border:"none",borderRadius:9,width:30,height:30,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <I d={IC.chevd} size={14} color={C.s}/>
            </button>
          </div>
          {/* Weekdays */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:4}}>
            {["D","S","T","Q","Q","S","S"].map((d,i)=>(
              <div key={i} style={{textAlign:"center",fontSize:11,fontWeight:700,color:C.m,padding:"4px 0"}}>{d}</div>
            ))}
          </div>
          {/* Days */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
            {Array(firstDay).fill(null).map((_,i)=><div key={"e"+i}/>)}
            {Array(days).fill(null).map((_,i)=>{
              const d = i+1;
              const dateStr = viewYear+"-"+String(viewMonth+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
              const isToday = dateStr===todayStr;
              const isSt = isStart(dateStr);
              const isEn = isEnd(dateStr);
              const inRange = isInRange(dateStr);
              const sel = isSt||isEn;
              return (
                <button key={d}
                  onClick={()=>handleDayClick(dateStr)}
                  onDoubleClick={()=>handleDayDoubleClick(dateStr)}
                  onMouseEnter={()=>selecting&&setHover(dateStr)}
                  onMouseLeave={()=>setHover(null)}
                  style={{padding:"6px 0",borderRadius:8,border:"none",cursor:"pointer",fontSize:13,fontWeight:sel?700:isToday?600:400,
                    background:sel?C.o:inRange?C.ol:"transparent",
                    color:sel?"#fff":isToday?C.o:C.t,
                    outline:"none"}}>
                  {d}
                </button>
              );
            })}
          </div>
          <div style={{marginTop:10,fontSize:11,color:C.m,textAlign:"center"}}>1 clique = dia · 2 cliques = intervalo · clique duplo no mesmo dia = aquele dia</div>
          {selecting&&<div style={{marginTop:8,padding:"6px 10px",background:C.yl,borderRadius:8,fontSize:12,color:C.y,fontWeight:600,textAlign:"center"}}>Selecione o segundo dia para o intervalo</div>}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// APP ROOT
// ══════════════════════════════════════════════════════════
function App() {
  const [page,setPage]           = useState("dashboard");
  const [cats,setCats]           = useState(CATS_INIT);
  const [catsCusto,setCatsCusto] = useState(CATS_CUSTO_INIT);
  const [catsDespesa,setCatsDespesa] = useState(CATS_DESPESA_INIT);
  const [prods,setProds]         = useState(PRODS_INIT);
  const [sales,setSales]         = useState(SALES_INIT);
  const [contas,setContas]       = useState(CONTAS_INIT);
  const [despesas,setDespesas]   = useState(DESPESAS_INIT);
  const [meta,setMeta]           = useState(META_INIT);
  const [historicoMetas,setHistoricoMetas] = useState([]);
  const [sideOpen,setSideOpen]   = useState(false);
  const toast = useToast();
  const nav = p=>{setPage(p);setSideOpen(false);};

  return (
    <>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:system-ui,-apple-system,sans-serif;background:${C.bg}}
        button{cursor:pointer;font-family:inherit}
        input,select,textarea{font-family:inherit}
        input:focus,select:focus,textarea:focus{outline:none;border-color:${C.o}!important}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-thumb{background:#d4cfc9;border-radius:4px}
        @keyframes tin{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}}
        @keyframes dup{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
        .dup{animation:dup .25s ease both}
        .pop{animation:pop .2s ease both}
      `}</style>
      <div style={{display:"flex",height:"100vh",overflow:"hidden",background:C.bg}}>
        {sideOpen&&<div onClick={()=>setSideOpen(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:48}}/>}
        <Sidebar page={page} nav={nav} open={sideOpen}/>
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
          <Topbar onMenu={()=>setSideOpen(true)} page={page}/>
          <div style={{flex:1,overflow:"hidden"}}>
            {page==="dashboard"  && <PageDashboard prods={prods} sales={sales} contas={contas} despesas={despesas} nav={nav}/>}
            {page==="categorias" && <PageCategorias cats={cats} setCats={setCats} catsCusto={catsCusto} setCatsCusto={setCatsCusto} catsDespesa={catsDespesa} setCatsDespesa={setCatsDespesa} toast={toast.add}/>}
            {page==="produtos"   && <PageProdutos prods={prods} setProds={setProds} cats={cats} toast={toast.add}/>}
            {page==="pdv"        && <PagePDV prods={prods} setProds={setProds} sales={sales} setSales={setSales} toast={toast.add}/>}
            {page==="relatorios" && <PageRelatorios sales={sales} setSales={setSales} toast={toast.add}/>}
            {page==="financeiro" && <PageFinanceiro contas={contas} setContas={setContas} catsCusto={catsCusto} toast={toast.add}/>}
            {page==="despesas"   && <PageDespesas despesas={despesas} setDespesas={setDespesas} catsDespesa={catsDespesa} toast={toast.add}/>}
            {page==="dre"        && <PageDRE sales={sales} contas={contas} despesas={despesas} catsDespesa={catsDespesa} catsCusto={catsCusto}/>}
            {page==="simulador"  && <PageSimulador meta={meta} setMeta={setMeta} historicoMetas={historicoMetas} setHistoricoMetas={setHistoricoMetas} sales={sales} contas={contas} despesas={despesas} toast={toast.add}/>}
          </div>
        </div>
      </div>
      <Toasts list={toast.list} rem={toast.rem}/>
    </>
  );
}

// ══════════════════════════════════════════════════════════
// SIDEBAR
// ══════════════════════════════════════════════════════════
function Sidebar({page,nav,open}) {
  const [estOpen,setEstOpen] = useState(false);
  const [finOpen,setFinOpen] = useState(false);

  useEffect(()=>{
    if(page==="categorias"||page==="produtos") setEstOpen(true);
    if(page==="financeiro"||page==="despesas"||page==="dre") setFinOpen(true);
  },[page]);

  function NavItem({id,icon,label,sub=false}) {
    const active = page===id;
    const [h,setH] = useState(false);
    return (
      <button onClick={()=>nav(id)}
        onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
        style={{width:"100%",display:"flex",alignItems:"center",gap:10,
          padding:sub?"8px 12px":"9px 12px",borderRadius:11,border:"none",
          background:active?"linear-gradient(135deg,#ea580c,#c2410c)":h?"#1c1917":"transparent",
          color:active?"#fff":h?"#e7e5e4":"#78716c",
          fontWeight:active?700:400,fontSize:sub?13:14,marginBottom:2,textAlign:"left"}}>
        <I d={icon} size={sub?14:16} color={active?"#fff":h?"#e7e5e4":"#78716c"}/>
        {label}
      </button>
    );
  }

  const isEst = page==="categorias"||page==="produtos";
  const isFin = page==="financeiro"||page==="despesas"||page==="dre";

  return (
    <div style={{position:"fixed",top:0,left:open?0:-244,bottom:0,width:228,background:C.dk,borderRight:"1px solid #1c1917",display:"flex",flexDirection:"column",zIndex:50,transition:"left .28s ease"}}>
      <div style={{padding:"16px 14px",borderBottom:"1px solid #1c1917",display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:33,height:33,borderRadius:10,background:"linear-gradient(135deg,#ea580c,#c2410c)",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <I d={IC.store} size={17} color="#fff"/>
        </div>
        <div>
          <div style={{color:"#fff",fontWeight:800,fontSize:14}}>Wohtech</div>
          <div style={{color:"#57534e",fontSize:11}}>Gestão de Loja</div>
        </div>
      </div>

      <nav style={{flex:1,padding:"10px 8px",overflowY:"auto"}}>
        <NavItem id="dashboard" icon={IC.home} label="Dashboard"/>

        {/* Estoque submenu */}
        <button onClick={()=>setEstOpen(o=>!o)}
          style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:11,border:"none",
            background:"transparent",color:isEst?"#ea580c":"#78716c",fontWeight:isEst?700:400,fontSize:14,marginBottom:2,textAlign:"left"}}>
          <I d={IC.box} size={16} color={isEst?"#ea580c":"#78716c"}/><span style={{flex:1}}>Estoque</span>
          <I d={estOpen?IC.chevu:IC.chevd} size={13} color="#3f3f46"/>
        </button>
        {estOpen&&(
          <div style={{marginLeft:8,paddingLeft:10,borderLeft:"2px solid #1c1917",marginBottom:2}}>
            <NavItem id="categorias" icon={IC.tag}   label="Categorias" sub/>
            <NavItem id="produtos"   icon={IC.box}   label="Produtos"   sub/>
          </div>
        )}

        <NavItem id="pdv"        icon={IC.cart}    label="PDV — Caixa"/>
        <NavItem id="relatorios" icon={IC.chart}   label="Relatórios"/>

        {/* Financeiro submenu */}
        <button onClick={()=>setFinOpen(o=>!o)}
          style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:11,border:"none",
            background:"transparent",color:isFin?"#ea580c":"#78716c",fontWeight:isFin?700:400,fontSize:14,marginBottom:2,textAlign:"left"}}>
          <I d={IC.money} size={16} color={isFin?"#ea580c":"#78716c"}/><span style={{flex:1}}>Financeiro</span>
          <I d={finOpen?IC.chevu:IC.chevd} size={13} color="#3f3f46"/>
        </button>
        {finOpen&&(
          <div style={{marginLeft:8,paddingLeft:10,borderLeft:"2px solid #1c1917",marginBottom:2}}>
            <NavItem id="financeiro" icon={IC.calendar} label="Contas a Pagar" sub/>
            <NavItem id="despesas"   icon={IC.wallet}   label="Despesas"       sub/>
            <NavItem id="dre"        icon={IC.dre}      label="DRE"            sub/>
          </div>
        )}

        <NavItem id="simulador" icon={IC.target} label="Simulador de Metas"/>
      </nav>

      <div style={{padding:"8px 8px 12px",borderTop:"1px solid #1c1917"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:"#1c1917",borderRadius:11}}>
          <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#ea580c,#c2410c)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:13}}>A</div>
          <div><div style={{color:"#e7e5e4",fontSize:13,fontWeight:600}}>Administrador</div><div style={{color:"#57534e",fontSize:11}}>Operador</div></div>
        </div>
      </div>
    </div>
  );
}

function Topbar({onMenu,page}) {
  const nm={dashboard:"Dashboard",categorias:"Categorias",produtos:"Produtos",pdv:"PDV — Caixa",relatorios:"Relatórios",financeiro:"Contas a Pagar",despesas:"Despesas",dre:"DRE",simulador:"Simulador de Metas"};
  return (
    <div style={{display:"flex",alignItems:"center",gap:12,padding:"11px 16px",background:C.w,borderBottom:`1px solid ${C.br}`,flexShrink:0}}>
      <button onClick={onMenu} style={{background:"none",border:"none",color:C.s,padding:4,display:"flex"}}><I d={IC.menu} size={21} color={C.s}/></button>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{width:28,height:28,borderRadius:9,background:"linear-gradient(135deg,#ea580c,#c2410c)",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <I d={IC.store} size={14} color="#fff"/>
        </div>
        <span style={{fontWeight:700,fontSize:14,color:C.t}}>Wohtech · {nm[page]||page}</span>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════
function PageDashboard({prods,sales,contas,despesas,nav}) {
  const hoje = new Date();
  const mesAtual = hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0");
  const todayStr = hoje.toISOString().slice(0,10);
  const [dateRange,setDateRange] = useState({start:todayStr,end:todayStr});

  const vendasFiltradas = useMemo(()=>{
    const {start,end} = dateRange;
    if(!start&&!end) return sales.filter(s=>s.date.startsWith(mesAtual));
    return sales.filter(s=>{
      const d = s.date.slice(0,10);
      if(start && d<start) return false;
      if(end   && d>end)   return false;
      return true;
    });
  },[sales,dateRange,mesAtual]);

  const fatMes        = vendasFiltradas.reduce((a,s)=>a+s.total,0);
  const cmvMes        = vendasFiltradas.reduce((a,s)=>a+(s.custo||0),0);
  const ticketMedio   = vendasFiltradas.length ? fatMes/vendasFiltradas.length : 0;
  const lucroBruto    = fatMes - cmvMes;
  const margemBruta   = fatMes>0 ? (lucroBruto/fatMes)*100 : 0;

  const estoqueBaixo  = prods.filter(p=>p.stock<=5);

  const porPag={};
  vendasFiltradas.forEach(s=>{porPag[s.payment]=(porPag[s.payment]||0)+s.total;});

  const itensMapa={};
  vendasFiltradas.forEach(s=>s.items.forEach(i=>{
    if(!i.gift){itensMapa[i.prodId]=(itensMapa[i.prodId]||{name:i.name,qty:0,total:0});itensMapa[i.prodId].qty+=i.qty;itensMapa[i.prodId].total+=i.price*i.qty;}
  }));
  const maisVendidos = Object.values(itensMapa).sort((a,b)=>b.qty-a.qty).slice(0,5);

  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div>
          <h1 style={{fontSize:22,fontWeight:800,color:C.t}}>Dashboard</h1>
          <p style={{color:C.m,fontSize:13,marginTop:3}}>{hoje.toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}</p>
        </div>
        <DateRangePicker value={dateRange} onChange={setDateRange} label="Período"/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:14,marginBottom:22}}>
        {[
          {label:"Faturamento",    val:R(fatMes),      sub:vendasFiltradas.length+" vendas",   ic:IC.trending, bg:C.ol,  c:C.o},
          {label:"CMV",            val:R(cmvMes),       sub:"custo mercadoria",                  ic:IC.box,      bg:C.rl,  c:C.r},
          {label:"Lucro Bruto",    val:R(lucroBruto),   sub:"margem "+margemBruta.toFixed(1)+"%",ic:IC.coin,     bg:C.gl,  c:C.g},
          {label:"Ticket Médio",   val:R(ticketMedio),  sub:"por venda",                         ic:IC.chart,    bg:C.bl,  c:C.b},
        ].map((k,i)=>(
          <div key={i} style={{background:C.w,borderRadius:18,padding:20,border:`1px solid ${C.br}`,boxShadow:"0 1px 4px rgba(0,0,0,.05)"}}>
            <div style={{width:40,height:40,borderRadius:13,background:k.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}>
              <I d={k.ic} size={20} color={k.c}/>
            </div>
            <div style={{fontSize:22,fontWeight:800,color:C.t,letterSpacing:"-0.02em"}}>{k.val}</div>
            <div style={{color:C.m,fontSize:12,marginTop:4}}>{k.label}</div>
            {k.sub&&<div style={{color:C.s,fontSize:11,marginTop:2}}>{k.sub}</div>}
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
        <div style={{background:C.w,borderRadius:18,padding:20,border:`1px solid ${C.br}`}}>
          <div style={{fontSize:11,fontWeight:700,color:C.m,textTransform:"uppercase",letterSpacing:".07em",marginBottom:14}}>Por Pagamento</div>
          {Object.keys(porPag).length===0
            ? <div style={{color:C.m,fontSize:13,textAlign:"center",padding:"16px 0"}}>Sem vendas no período</div>
            : Object.entries(porPag).sort((a,b)=>b[1]-a[1]).map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontSize:13,color:C.s}}>{PAGS[k]||k}</span>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:80,height:5,borderRadius:4,background:C.bg,overflow:"hidden"}}>
                    <div style={{height:"100%",borderRadius:4,background:`linear-gradient(90deg,${C.o},${C.od})`,width:fatMes>0?(v/fatMes*100)+"%":"0%"}}/>
                  </div>
                  <span style={{fontSize:13,fontWeight:700,color:C.t,minWidth:90,textAlign:"right"}}>{R(v)}</span>
                </div>
              </div>
            ))}
        </div>

        <div style={{background:C.w,borderRadius:18,padding:20,border:`1px solid ${C.br}`}}>
          <div style={{fontSize:11,fontWeight:700,color:C.m,textTransform:"uppercase",letterSpacing:".07em",marginBottom:14}}>Mais Vendidos</div>
          {maisVendidos.length===0
            ? <div style={{color:C.m,fontSize:13,textAlign:"center",padding:"16px 0"}}>Sem vendas no período</div>
            : maisVendidos.map((item,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:9}}>
                <span style={{fontSize:13,color:C.t,flex:1,paddingRight:8,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.name}</span>
                <Chip color={i===0?"orange":"gray"}>{item.qty} un</Chip>
              </div>
            ))}
        </div>
      </div>

      <div style={{background:C.w,borderRadius:18,padding:20,border:`1px solid ${C.br}`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={{fontSize:11,fontWeight:700,color:C.m,textTransform:"uppercase",letterSpacing:".07em"}}>Estoque Crítico</div>
          <button onClick={()=>nav("produtos")} style={{background:"none",border:"none",color:C.o,fontSize:12,fontWeight:600,cursor:"pointer"}}>Gerenciar →</button>
        </div>
        {prods.length===0
          ? <div style={{color:C.m,fontSize:13,textAlign:"center",padding:"8px 0"}}>Nenhum produto cadastrado</div>
          : estoqueBaixo.length===0
            ? <div style={{color:C.g,fontSize:13,textAlign:"center",padding:"8px 0"}}>✓ Todos os produtos com estoque normalizado</div>
            : <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {estoqueBaixo.map(p=>(
                <div key={p.id} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 14px",borderRadius:12,background:p.stock===0?C.rl:C.yl,border:`1px solid ${p.stock===0?"#fecaca":"#fde68a"}`}}>
                  <I d={IC.warn} size={14} color={p.stock===0?C.r:C.y}/>
                  <span style={{fontSize:13,fontWeight:600,color:p.stock===0?C.r:C.y}}>{p.name}</span>
                  <Chip color={p.stock===0?"red":"yellow"}>{p.stock===0?"Esgotado":p.stock+" un"}</Chip>
                </div>
              ))}
            </div>}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// CATEGORIAS — três listas unificadas
// ══════════════════════════════════════════════════════════
function PageCategorias({cats,setCats,catsCusto,setCatsCusto,catsDespesa,setCatsDespesa,toast}) {
  const [editId,setEditId]     = useState(null);
  const [editNome,setEditNome] = useState("");
  const [editTipo,setEditTipo] = useState("");
  const [novos,setNovos]       = useState({produto:"",custo:"",despesa:""});

  function add(tipo) {
    const nome = novos[tipo].trim();
    if(!nome){toast("Nome obrigatório","err");return;}
    if(tipo==="produto")  { setCats(c=>[...c,{id:gid(),name:nome,tipo:"produto"}]); toast("Categoria de produto criada!"); }
    if(tipo==="custo")    { setCatsCusto(c=>[...c,{id:gid(),name:nome}]); toast("Categoria de conta criada!"); }
    if(tipo==="despesa")  { setCatsDespesa(c=>[...c,{id:gid(),name:nome}]); toast("Categoria de despesa criada!"); }
    setNovos(n=>({...n,[tipo]:""}));
  }

  function startEdit(id,nome,tipo) { setEditId(id); setEditNome(nome); setEditTipo(tipo); }

  function saveEdit() {
    if(!editNome.trim()){toast("Nome obrigatório","err");return;}
    if(editTipo==="produto")  setCats(c=>c.map(x=>x.id===editId?{...x,name:editNome.trim()}:x));
    if(editTipo==="custo")    setCatsCusto(c=>c.map(x=>x.id===editId?{...x,name:editNome.trim()}:x));
    if(editTipo==="despesa")  setCatsDespesa(c=>c.map(x=>x.id===editId?{...x,name:editNome.trim()}:x));
    setEditId(null); toast("Categoria atualizada!");
  }

  function del(id,tipo) {
    if(!window.confirm("Excluir esta categoria?")) return;
    if(tipo==="produto")  setCats(c=>c.filter(x=>x.id!==id));
    if(tipo==="custo")    setCatsCusto(c=>c.filter(x=>x.id!==id));
    if(tipo==="despesa")  setCatsDespesa(c=>c.filter(x=>x.id!==id));
    toast("Removida!","err");
  }

  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%",maxWidth:680}}>
      <CabPage icon={IC.tag} title="Categorias" sub="Produtos, Contas e Despesas"/>
      <CatSection titulo="Produtos"       tipo="produto"  items={cats}        chipColor="orange"
        novo={novos.produto} setNovo={v=>setNovos(n=>({...n,produto:v}))} onAdd={()=>add("produto")}
        editId={editId} editNome={editNome} setEditNome={setEditNome} onSave={saveEdit} onCancelEdit={()=>setEditId(null)}
        onEdit={startEdit} onDel={del}/>
      <CatSection titulo="Contas a Pagar" tipo="custo"    items={catsCusto}   chipColor="blue"
        novo={novos.custo}   setNovo={v=>setNovos(n=>({...n,custo:v}))}   onAdd={()=>add("custo")}
        editId={editId} editNome={editNome} setEditNome={setEditNome} onSave={saveEdit} onCancelEdit={()=>setEditId(null)}
        onEdit={startEdit} onDel={del}/>
      <CatSection titulo="Despesas"       tipo="despesa"  items={catsDespesa} chipColor="green"
        novo={novos.despesa} setNovo={v=>setNovos(n=>({...n,despesa:v}))} onAdd={()=>add("despesa")}
        editId={editId} editNome={editNome} setEditNome={setEditNome} onSave={saveEdit} onCancelEdit={()=>setEditId(null)}
        onEdit={startEdit} onDel={del}/>
    </div>
  );
}

function CatSection({titulo,tipo,items,chipColor,novo,setNovo,onAdd,editId,editNome,setEditNome,onSave,onCancelEdit,onEdit,onDel}) {
  const dotColor = chipColor==="orange"?C.o:chipColor==="blue"?C.b:C.g;
  const btnBg = chipColor==="orange"?`linear-gradient(135deg,${C.o},${C.od})`:chipColor==="blue"?`linear-gradient(135deg,${C.b},#0284c7)`:`linear-gradient(135deg,${C.g},#15803d)`;
  return (
    <div style={{marginBottom:28}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
        <Chip color={chipColor}>{titulo}</Chip>
        <span style={{fontSize:13,color:C.m}}>{items.length} categorias</span>
      </div>
      <div style={{display:"flex",gap:10,marginBottom:12}}>
        <input value={novo} onChange={e=>setNovo(e.target.value)}
          placeholder={"Nome da nova categoria..."}
          style={{flex:1,padding:"10px 14px",borderRadius:12,border:`1px solid ${C.br}`,fontSize:14,background:C.w,outline:"none"}}
          onFocus={onFoc} onBlur={onBlr}
          onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();onAdd();}}}/>
        <button type="button" onClick={onAdd}
          style={{...btnBase,padding:"10px 20px",fontSize:14,background:btnBg,color:"#fff",whiteSpace:"nowrap"}}>
          + Adicionar
        </button>
      </div>
      <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,overflow:"hidden"}}>
        {items.length===0
          ? <div style={{padding:28,textAlign:"center",color:C.m,fontSize:14}}>Nenhuma categoria cadastrada</div>
          : items.map((c,i)=>(
            <div key={c.id} style={{display:"flex",alignItems:"center",gap:12,padding:"13px 18px",borderTop:i>0?`1px solid ${C.bg}`:"none"}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:dotColor,flexShrink:0}}/>
              {editId===c.id ? (
                <>
                  <input value={editNome} onChange={e=>setEditNome(e.target.value)} autoFocus
                    onKeyDown={e=>e.key==="Enter"&&onSave()}
                    style={{flex:1,padding:"7px 12px",borderRadius:9,border:`1px solid ${C.o}`,fontSize:14,outline:"none"}}/>
                  <BtnI icon={IC.ok} onClick={onSave} active title="Salvar"/>
                  <BtnI icon={IC.x} onClick={onCancelEdit} title="Cancelar"/>
                </>
              ) : (
                <>
                  <span style={{flex:1,fontSize:14,fontWeight:500,color:C.t}}>{c.name}</span>
                  <BtnI icon={IC.edit} onClick={()=>onEdit(c.id,c.name,tipo)} title="Editar"/>
                  <BtnI icon={IC.trash} onClick={()=>onDel(c.id,tipo)} danger title="Excluir"/>
                </>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// PRODUTOS — CRUD completo e funcional
// ══════════════════════════════════════════════════════════
function PageProdutos({prods,setProds,cats,toast}) {
  const [busca,setBusca]       = useState("");
  const [filtCat,setFiltCat]   = useState("");
  const [modal,setModal]       = useState(false);
  const [editando,setEditando] = useState(null);
  const emptyForm = {name:"",cat:"",price:"",cost:"",stock:"",barcode:"",cor:"",tamanho:""};
  const [form,setForm]         = useState(emptyForm);

  const lista = prods.filter(p=>{
    const buscaOk = !busca || p.name.toLowerCase().includes(busca.toLowerCase()) || (p.barcode||"").includes(busca);
    const catOk   = !filtCat || p.cat===filtCat;
    return buscaOk && catOk;
  });

  function abrirCriar() { setEditando(null); setForm(emptyForm); setModal(true); }
  function abrirEditar(p) {
    setEditando(p);
    setForm({name:p.name,cat:p.cat||"",price:String(p.price),cost:String(p.cost),stock:String(p.stock),barcode:p.barcode||"",cor:p.cor||"",tamanho:p.tamanho||""});
    setModal(true);
  }

  function salvar() {
    if(!form.name.trim()){toast("Nome é obrigatório","err");return;}
    const d={
      name:form.name.trim(), cat:form.cat||null,
      price:parseFloat(form.price)||0, cost:parseFloat(form.cost)||0,
      stock:parseInt(form.stock)||0, barcode:form.barcode||"",
      cor:form.cor||"", tamanho:form.tamanho||""
    };
    if(editando) {
      setProds(ps=>ps.map(x=>x.id===editando.id?{...x,...d}:x));
      toast("Produto atualizado!");
    } else {
      setProds(ps=>[...ps,{id:gid(),...d}]);
      toast("Produto criado!");
    }
    setModal(false);
  }

  function excluir(p) {
    if(!window.confirm("Excluir \""+p.name+"\"?")) return;
    setProds(ps=>ps.filter(x=>x.id!==p.id));
    toast("Produto removido!","err");
  }

  const nCat = id => cats.find(c=>c.id===id)?.name||"—";
  const chipStock = s => s===0?{bg:C.rl,c:C.r,txt:"Esgotado"}:s<=5?{bg:C.yl,c:"#92400e",txt:s+" un"}:{bg:C.gl,c:C.g,txt:s+" un"};

  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <CabPage icon={IC.box} title="Produtos" sub={lista.length+"/"+prods.length+" exibidos"} inline/>
        <Btn onClick={abrirCriar}><I d={IC.plus} size={15} color="#fff"/>Novo Produto</Btn>
      </div>

      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{position:"relative",flex:1,minWidth:200}}>
          <div style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)"}}><I d={IC.search} size={15} color={C.m}/></div>
          <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar nome ou código..."
            style={{...inputS,paddingLeft:36}} onFocus={onFoc} onBlur={onBlr}/>
        </div>
        <select value={filtCat} onChange={e=>setFiltCat(e.target.value)} style={{...inputS,width:"auto",minWidth:160}} onFocus={onFoc} onBlur={onBlr}>
          <option value="">Todas categorias</option>
          {cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,overflow:"hidden"}}>
        {lista.length===0
          ? <div style={{padding:48,textAlign:"center",color:C.m}}>
              <I d={IC.box} size={36} color={C.br}/>
              <p style={{marginTop:12,fontSize:14}}>{prods.length===0?"Nenhum produto cadastrado":"Nenhum produto encontrado"}</p>
              {prods.length===0&&<button onClick={abrirCriar} style={{marginTop:16,padding:"10px 20px",borderRadius:12,background:`linear-gradient(135deg,${C.o},${C.od})`,border:"none",color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>+ Cadastrar primeiro produto</button>}
            </div>
          : <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
                <thead>
                  <tr style={{background:C.bg,borderBottom:`1px solid ${C.br}`}}>
                    {["Produto","Categoria","Cor/Tam","Preço","Custo","Estoque",""].map((h,i)=>(
                      <th key={i} style={{padding:"11px 14px",textAlign:(i>=3&&i<=5)?"right":"left",color:C.m,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:".06em"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lista.map((p,i)=>{
                    const chip = chipStock(p.stock);
                    return (
                      <tr key={p.id} style={{borderTop:i>0?`1px solid ${C.bg}`:"none"}}
                        onMouseEnter={e=>e.currentTarget.style.background="#fafaf9"}
                        onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        <td style={{padding:"11px 14px"}}>
                          <div style={{fontWeight:600,color:C.t}}>{p.name}</div>
                          {p.barcode&&<div style={{fontSize:11,color:C.m,fontFamily:"monospace",marginTop:2}}>{p.barcode}</div>}
                        </td>
                        <td style={{padding:"11px 14px"}}><Chip>{nCat(p.cat)}</Chip></td>
                        <td style={{padding:"11px 14px",fontSize:12,color:C.s}}>{[p.cor,p.tamanho].filter(Boolean).join(" · ")||"—"}</td>
                        <td style={{padding:"11px 14px",textAlign:"right",fontWeight:700,color:C.t}}>{R(p.price)}</td>
                        <td style={{padding:"11px 14px",textAlign:"right",color:C.s}}>{R(p.cost)}</td>
                        <td style={{padding:"11px 14px",textAlign:"right"}}>
                          <span style={{padding:"3px 10px",borderRadius:20,fontSize:12,fontWeight:700,background:chip.bg,color:chip.c}}>{chip.txt}</span>
                        </td>
                        <td style={{padding:"11px 14px"}}>
                          <div style={{display:"flex",gap:4,justifyContent:"flex-end"}}>
                            <BtnI icon={IC.edit} onClick={()=>abrirEditar(p)} title="Editar"/>
                            <BtnI icon={IC.trash} onClick={()=>excluir(p)} danger title="Excluir"/>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>}
      </div>

      <Modal open={modal} onClose={()=>setModal(false)} title={editando?"Editar Produto":"Novo Produto"}>
          <Field label="Nome *">
            <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Nome do produto" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
          </Field>
          <Field label="Categoria">
            <select value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))} style={inputS}>
              <option value="">Sem categoria</option>
              {cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Field label="Cor">
              <input value={form.cor} onChange={e=>setForm(f=>({...f,cor:e.target.value}))} placeholder="Ex: Preto" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
            <Field label="Tamanho">
              <input value={form.tamanho} onChange={e=>setForm(f=>({...f,tamanho:e.target.value}))} placeholder="Ex: M, G, 42" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Field label="Preço de Venda *">
              <input type="number" step="0.01" min="0" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} placeholder="0,00" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
            <Field label="Custo (CMV)">
              <input type="number" step="0.01" min="0" value={form.cost} onChange={e=>setForm(f=>({...f,cost:e.target.value}))} placeholder="0,00" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Field label="Estoque *">
              <input type="number" min="0" value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))} placeholder="0" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
            <Field label="Cód. Barras">
              <input value={form.barcode} onChange={e=>setForm(f=>({...f,barcode:e.target.value}))} placeholder="789..." style={{...inputS,fontFamily:"monospace"}} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
          </div>
          <div style={{fontSize:12,color:C.m,marginBottom:14,padding:"8px 12px",background:C.yl,borderRadius:10}}>
            💡 O custo do produto (CMV) é o valor de compra/produção. Despesas com tráfego pago, frete etc. são lançadas em <b>Despesas</b>.
          </div>
          <div style={{display:"flex",gap:10,marginTop:4}}>
            <Btn variant="secondary" onClick={()=>setModal(false)} full>Cancelar</Btn>
            <Btn onClick={salvar} full>{editando?"Salvar Alterações":"Criar Produto"}</Btn>
          </div>
      </Modal>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// PDV
// ══════════════════════════════════════════════════════════
function PagePDV({prods,setProds,sales,setSales,toast}) {
  const [busca,setBusca]     = useState("");
  const [showDrop,setShowDrop] = useState(false);
  const [cart,setCart]       = useState([]);
  const [desc,setDesc]       = useState("");
  const [pag,setPag]         = useState("pix");
  const [confirmar,setConfirmar] = useState(false);
  const [feito,setFeito]     = useState(false);
  const [custoEntrega,setCustoEntrega] = useState("");
  const inputRef = useRef(null);
  const dropRef  = useRef(null);

  useEffect(()=>{
    const fn=e=>{if(dropRef.current&&!dropRef.current.contains(e.target))setShowDrop(false);};
    document.addEventListener("mousedown",fn);
    return ()=>document.removeEventListener("mousedown",fn);
  },[]);

  const resultados = busca ? prods.filter(p=>p.name.toLowerCase().includes(busca.toLowerCase())||(p.barcode||"").includes(busca)).slice(0,8) : [];

  function addItem(p) {
    if(p.stock<=0){toast("Produto sem estoque!","err");return;}
    setCart(c=>{
      const ex=c.find(i=>i.prodId===p.id&&!i.gift);
      if(ex){
        if(ex.qty>=p.stock){toast("Estoque insuficiente!","err");return c;}
        return c.map(i=>i.prodId===p.id&&!i.gift?{...i,qty:i.qty+1}:i);
      }
      return [...c,{id:gid(),prodId:p.id,name:p.name,price:p.price,cost:p.cost||0,qty:1,gift:false,stockMax:p.stock}];
    });
    setTimeout(()=>{if(inputRef.current)inputRef.current.focus();},40);
  }

  function setQty(id,v) { setCart(c=>c.map(i=>{if(i.id!==id)return i;const mx=i.stockMax||999;return{...i,qty:Math.min(Math.max(1,v),mx)};})); }
  function remItem(id)   { setCart(c=>c.filter(i=>i.id!==id)); }
  function toggleGift(id){ setCart(c=>c.map(i=>{if(i.id!==id)return i;const vB=!i.gift;const pO=prods.find(p=>p.id===i.prodId)?.price||i.price;return{...i,gift:vB,price:vB?0:pO};})); }

  const descVal  = parseFloat(desc)||0;
  const subtotal = cart.reduce((a,i)=>i.gift?a:a+i.price*i.qty,0);
  const total    = Math.max(0,subtotal-descVal);
  const cmvTotal = cart.reduce((a,i)=>i.gift?a:a+(i.cost||0)*i.qty,0);
  const custoEntregaVal = parseFloat(custoEntrega)||0;

  function finalizar() {
    setProds(ps=>ps.map(p=>{const it=cart.find(i=>i.prodId===p.id&&!i.gift);return it?{...p,stock:Math.max(0,p.stock-it.qty)}:p;}));
    setSales(ss=>[{id:gid(),total,discount:descVal,payment:pag,valorRecebido:total,custo:cmvTotal,custoEntrega:custoEntregaVal,date:toISO(),
      items:cart.map(i=>({id:gid(),prodId:i.prodId,name:i.name,qty:i.qty,price:i.price,cost:i.cost||0,gift:i.gift}))}, ...ss]);
    setFeito(true);
    setTimeout(()=>{setCart([]);setDesc("");setPag("pix");setCustoEntrega("");setConfirmar(false);setFeito(false);toast("Venda finalizada!");},1800);
  }

  const prodDisp = prods.filter(p=>p.stock>0);

  return (
    <div style={{display:"flex",height:"100%",overflow:"hidden"}}>
      {/* Esquerda */}
      <div style={{flex:1,display:"flex",flexDirection:"column",padding:"20px 20px 20px 28px",overflow:"hidden",minWidth:0}}>
        <h1 style={{fontSize:20,fontWeight:800,color:C.t,marginBottom:16}}>PDV — Caixa</h1>
        <div style={{position:"relative",marginBottom:14}} ref={dropRef}>
          <div style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",zIndex:1}}><I d={IC.search} size={18} color={C.m}/></div>
          <input ref={inputRef} value={busca} autoFocus
            onChange={e=>{setBusca(e.target.value);setShowDrop(true);}}
            onFocus={()=>setShowDrop(true)}
            placeholder="Buscar por nome ou código de barras..."
            style={{width:"100%",padding:"13px 16px 13px 44px",borderRadius:16,border:`2px solid ${C.br}`,fontSize:15,background:C.w,boxShadow:"0 2px 8px rgba(0,0,0,.04)",outline:"none"}}
          />
          {showDrop&&resultados.length>0&&(
            <div style={{position:"absolute",top:"100%",left:0,right:0,marginTop:6,background:C.w,borderRadius:16,boxShadow:"0 16px 48px rgba(0,0,0,.14)",border:`1px solid ${C.br}`,zIndex:30,overflow:"hidden"}}>
              {resultados.map(p=>(
                <button key={p.id} onClick={()=>{addItem(p);setBusca("");setShowDrop(false);}} disabled={p.stock===0}
                  style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"11px 16px",background:"none",border:"none",borderBottom:`1px solid ${C.bg}`,textAlign:"left",opacity:p.stock===0?.4:1,cursor:p.stock===0?"not-allowed":"pointer"}}
                  onMouseEnter={e=>{if(p.stock>0)e.currentTarget.style.background=C.ol;}}
                  onMouseLeave={e=>e.currentTarget.style.background="none"}>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:14,color:C.t}}>{p.name}</div>
                    <div style={{color:C.m,fontSize:12}}>{R(p.price)} · estoque: {p.stock}</div>
                  </div>
                  <I d={IC.plus} size={16} color={C.o}/>
                </button>
              ))}
            </div>
          )}
          {showDrop&&busca&&resultados.length===0&&(
            <div style={{position:"absolute",top:"100%",left:0,right:0,marginTop:6,background:C.w,borderRadius:14,boxShadow:"0 8px 24px rgba(0,0,0,.1)",border:`1px solid ${C.br}`,zIndex:30,padding:"14px 16px",textAlign:"center",color:C.m,fontSize:13}}>Nenhum produto encontrado</div>
          )}
        </div>
        <div style={{flex:1,overflowY:"auto"}}>
          <p style={{fontSize:11,fontWeight:700,color:C.m,textTransform:"uppercase",letterSpacing:".07em",marginBottom:10}}>Disponíveis ({prodDisp.length})</p>
          {prodDisp.length===0
            ? <div style={{textAlign:"center",color:C.m,padding:"40px 0",fontSize:13}}>Nenhum produto com estoque disponível</div>
            : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:8}}>
              {prodDisp.map(p=>{
                const noCarr=cart.find(i=>i.prodId===p.id&&!i.gift);
                return (
                  <button key={p.id} onClick={()=>addItem(p)}
                    style={{padding:12,borderRadius:14,background:noCarr?C.ol:C.w,border:`1.5px solid ${noCarr?C.o:C.br}`,textAlign:"left",transition:"all .15s",position:"relative"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.o;e.currentTarget.style.transform="translateY(-1px)";}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=noCarr?C.o:C.br;e.currentTarget.style.transform="none";}}>
                    {noCarr&&<div style={{position:"absolute",top:8,right:8,width:18,height:18,borderRadius:"50%",background:C.o,color:"#fff",fontSize:10,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{noCarr.qty}</div>}
                    <div style={{fontSize:11,fontWeight:600,color:C.t,lineHeight:1.3,marginBottom:3}}>{p.name}</div>
                    <div style={{fontSize:13,fontWeight:800,color:C.o}}>{R(p.price)}</div>
                    <div style={{fontSize:10,color:p.stock<=5?C.y:C.m,marginTop:2}}>{p.stock} em estoque</div>
                  </button>
                );
              })}
            </div>}
        </div>
      </div>

      {/* Carrinho */}
      <div style={{width:340,display:"flex",flexDirection:"column",background:C.w,borderLeft:`1px solid ${C.br}`,boxShadow:"-4px 0 20px rgba(0,0,0,.05)",flexShrink:0}}>
        <div style={{padding:"15px 18px",borderBottom:`1px solid ${C.bg}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,fontWeight:700,color:C.t,fontSize:15}}>
            <I d={IC.cart} size={18} color={C.o}/>Carrinho
            {cart.length>0&&<span style={{width:20,height:20,borderRadius:"50%",background:C.o,color:"#fff",fontSize:11,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{cart.length}</span>}
          </div>
          {cart.length>0&&<button onClick={()=>setCart([])} style={{background:"none",border:"none",color:C.m,fontSize:12,display:"flex",alignItems:"center",gap:4,cursor:"pointer"}}>
            <I d={IC.trash} size={12} color={C.m}/>Limpar
          </button>}
        </div>
        <div style={{flex:1,overflowY:"auto",padding:10}}>
          {cart.length===0
            ? <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",color:C.m}}>
                <I d={IC.cart} size={40} color={C.br}/><p style={{marginTop:10,fontSize:13}}>Carrinho vazio</p>
              </div>
            : cart.map(item=>(
              <div key={item.id} style={{borderRadius:13,padding:"11px 12px",marginBottom:8,border:`1px solid ${item.gift?"#e9d5ff":C.br}`,background:item.gift?"#faf5ff":C.bg}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:8}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:600,color:C.t,lineHeight:1.3}}>{item.name}</div>
                    <div style={{fontSize:11,color:item.gift?C.p:C.m,marginTop:2}}>{item.gift?"🎁 Brinde":R(item.price)+" / un"}</div>
                  </div>
                  <button onClick={()=>remItem(item.id)} style={{background:"none",border:"none",color:C.m,padding:2,cursor:"pointer",flexShrink:0}}>
                    <I d={IC.x} size={14} color={C.m}/>
                  </button>
                </div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                  <div style={{display:"flex",alignItems:"center",gap:4}}>
                    <button onClick={()=>setQty(item.id,item.qty-1)} style={{width:26,height:26,borderRadius:8,border:`1px solid ${C.br}`,background:C.w,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><I d={IC.minus} size={11} color={C.s}/></button>
                    <input type="number" min="1" max={item.stockMax} value={item.qty} onChange={e=>setQty(item.id,parseInt(e.target.value)||1)}
                      style={{width:40,textAlign:"center",border:`1px solid ${C.br}`,borderRadius:8,padding:"4px 2px",fontSize:14,fontWeight:700}}/>
                    <button onClick={()=>setQty(item.id,item.qty+1)} style={{width:26,height:26,borderRadius:8,border:`1px solid ${C.br}`,background:C.w,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><I d={IC.plus} size={11} color={C.s}/></button>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <button onClick={()=>toggleGift(item.id)} title="Marcar como brinde"
                      style={{padding:"5px 8px",borderRadius:9,border:"none",background:item.gift?"#e9d5ff":C.bg,cursor:"pointer",display:"flex",alignItems:"center"}}>
                      <I d={IC.gift} size={13} color={item.gift?C.p:C.m}/>
                    </button>
                    <span style={{fontWeight:800,fontSize:14,color:item.gift?C.p:C.t}}>{item.gift?"Grátis":R(item.price*item.qty)}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
        <div style={{padding:"12px 14px",borderTop:`1px solid ${C.bg}`,flexShrink:0}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
            <span style={{fontSize:13,color:C.s}}>Desconto (R$)</span>
            <input type="number" min="0" value={desc} onChange={e=>setDesc(e.target.value)} placeholder="0,00"
              style={{width:86,padding:"6px 10px",borderRadius:10,border:`1px solid ${C.br}`,textAlign:"right",fontSize:14}}/>
          </div>
          {descVal>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.s,marginBottom:6}}><span>Subtotal</span><span>{R(subtotal)}</span></div>}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
            <span style={{fontSize:13,color:C.s}}>Frete/Entrega (R$)</span>
            <input type="number" min="0" value={custoEntrega} onChange={e=>setCustoEntrega(e.target.value)} placeholder="0,00"
              style={{width:86,padding:"6px 10px",borderRadius:10,border:`1px solid ${C.br}`,textAlign:"right",fontSize:14}}/>
          </div>
          {custoEntregaVal>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.m,marginBottom:4}}><span>Custo entrega lançado</span><span style={{color:C.r}}>{R(custoEntregaVal)}</span></div>}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"10px 0",borderTop:`1px solid ${C.bg}`,marginBottom:10}}>
            <span style={{fontWeight:700,fontSize:16,color:C.t}}>Total</span>
            <span style={{fontWeight:800,fontSize:26,color:C.o,letterSpacing:"-0.025em"}}>{R(total)}</span>
          </div>
          <select value={pag} onChange={e=>setPag(e.target.value)} style={{width:"100%",padding:"10px 14px",borderRadius:12,border:`1px solid ${C.br}`,fontSize:14,background:C.w,marginBottom:10}}>
            <option value="pix">💠 PIX</option>
            <option value="credito">💳 Cartão de Crédito</option>
            <option value="dinheiro">💵 Dinheiro</option>
            <option value="maquininha">🖥️ Maquininha</option>
            <option value="link">🔗 Link de Pagamento</option>
          </select>
          <button onClick={()=>setConfirmar(true)} disabled={cart.length===0}
            style={{width:"100%",padding:"13px",borderRadius:14,background:cart.length===0?C.bg:"linear-gradient(135deg,#ea580c,#c2410c)",border:"none",color:cart.length===0?C.m:"#fff",fontWeight:700,fontSize:15,cursor:cart.length===0?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            <I d={IC.ok} size={18} color={cart.length===0?C.m:"#fff"}/>Finalizar Venda
          </button>
        </div>
      </div>

      {confirmar&&(
        <div style={{position:"fixed",inset:0,zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16,background:"rgba(0,0,0,.5)"}}>
          <div style={{background:C.w,borderRadius:22,width:"100%",maxWidth:350,boxShadow:"0 24px 64px rgba(0,0,0,.18)"}}>
            {feito
              ? <div style={{padding:"40px 24px",textAlign:"center"}}>
                  <div style={{width:64,height:64,borderRadius:"50%",background:C.gl,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}><I d={IC.ok} size={30} color={C.g}/></div>
                  <h3 style={{fontSize:20,fontWeight:800,color:C.t,marginBottom:8}}>Venda Concluída!</h3>
                  <p style={{color:C.s,fontSize:14}}>Estoque atualizado automaticamente.</p>
                </div>
              : <>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 22px",borderBottom:`1px solid ${C.br}`}}>
                    <h3 style={{fontWeight:800,fontSize:16,color:C.t}}>Confirmar Venda</h3>
                    <button onClick={()=>setConfirmar(false)} style={{background:"none",border:"none",fontSize:26,color:C.m,lineHeight:1,cursor:"pointer"}}>×</button>
                  </div>
                  <div style={{padding:22}}>
                    <div style={{background:C.bg,borderRadius:14,padding:"14px 16px",marginBottom:16}}>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.s,marginBottom:5}}><span>Itens</span><span>{cart.reduce((a,i)=>a+i.qty,0)}</span></div>
                      {descVal>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.s,marginBottom:5}}><span>Desconto</span><span style={{color:C.g}}>– {R(descVal)}</span></div>}
                      <div style={{display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:18,color:C.t,paddingTop:10,borderTop:`1px solid ${C.br}`}}><span>Total</span><span style={{color:C.o}}>{R(total)}</span></div>
                    </div>
                    <div style={{display:"flex",gap:10}}>
                      <Btn variant="secondary" onClick={()=>setConfirmar(false)} full>Voltar</Btn>
                      <Btn onClick={finalizar} full><I d={IC.ok} size={16} color="#fff"/>Confirmar</Btn>
                    </div>
                  </div>
                </>}
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// RELATÓRIOS
// ══════════════════════════════════════════════════════════
function PageRelatorios({sales,setSales,toast}) {
  const todayStr = new Date().toISOString().slice(0,10);
  const [dateRange,setDateRange] = useState({start:"",end:""});
  const [filtPag,setFiltPag]     = useState("");
  const [exp,setExp]             = useState(null);
  const [editId,setEditId]       = useState(null);
  const [editV,setEditV]         = useState({total:"",pay:"",valorRecebido:""});

  const lista = sales.filter(s=>{
    const d = s.date.slice(0,10);
    if(dateRange.start && d<dateRange.start) return false;
    if(dateRange.end   && d>dateRange.end)   return false;
    if(filtPag && s.payment!==filtPag)       return false;
    return true;
  });

  const fatTotal         = lista.reduce((a,s)=>a+s.total,0);
  const recebidoTotal    = lista.reduce((a,s)=>a+(s.valorRecebido||s.total),0);
  const cmvTotal         = lista.reduce((a,s)=>a+(s.custo||0),0);
  const entregaTotal     = lista.reduce((a,s)=>a+(s.custoEntrega||0),0);
  const lucroTotal       = fatTotal - cmvTotal - entregaTotal;
  const liquido          = recebidoTotal - entregaTotal;

  function salvarEd(id) {
    setSales(ss=>ss.map(s=>s.id===id?{...s,total:parseFloat(editV.total)||s.total,payment:editV.pay||s.payment,valorRecebido:parseFloat(editV.valorRecebido)||s.total}:s));
    setEditId(null); toast("Atualizado!");
  }

  function exportCSV() {
    const cols = ["ID","Data","Hora","Pagamento","Total","Vlr Recebido","Custo CMV","Custo Entrega","Resultado Liq","Desconto","Itens"];
    const rows = lista.map(s=>{
      const liq = (s.valorRecebido||s.total)-(s.custoEntrega||0);
      return [
        String(s.id).slice(-6).toUpperCase(),
        new Date(s.date).toLocaleDateString("pt-BR"),
        new Date(s.date).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),
        PAGS[s.payment]||s.payment,
        s.total.toFixed(2).replace(".",","),
        (s.valorRecebido||s.total).toFixed(2).replace(".",","),
        (s.custo||0).toFixed(2).replace(".",","),
        (s.custoEntrega||0).toFixed(2).replace(".",","),
        liq.toFixed(2).replace(".",","),
        (s.discount||0).toFixed(2).replace(".",","),
        s.items.map(i=>i.name+"("+i.qty+"x)").join("; ")
      ].join(";");
    });
    const csv = "\uFEFF"+cols.join(";")+String.fromCharCode(10)+rows.join(String.fromCharCode(10));
    const encoded = encodeURIComponent(csv);
    const a = document.createElement("a");
    const periodo = (dateRange.start||"inicio")+" a "+(dateRange.end||"hoje");
    a.href="data:text/csv;charset=utf-8,"+encoded;
    a.download="relatorio_wohtech_"+periodo+".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast("Excel exportado! ("+lista.length+" vendas)");
  }

  function exportPDF() {
    const periodo = dateRange.start||dateRange.end ? ((dateRange.start||"?")+" -> "+(dateRange.end||"?")) : "Todos os periodos";
    const liqTotal = recebidoTotal - entregaTotal;
    const rowsHtml = lista.map(function(s) {
      const liq = (s.valorRecebido||s.total) - (s.custoEntrega||0);
      const liqColor = liq >= 0 ? "#16a34a" : "#dc2626";
      const entregaStr = (s.custoEntrega||0) > 0 ? "R$ " + s.custoEntrega.toFixed(2).replace(".",",") : "—";
      const entregaColor = (s.custoEntrega||0) > 0 ? "#dc2626" : "#a8a29e";
      return "<tr>" +
        "<td style='font-family:monospace;font-size:11px'>" + String(s.id).slice(-6).toUpperCase() + "</td>" +
        "<td>" + new Date(s.date).toLocaleString("pt-BR") + "</td>" +
        "<td><span class='badge'>" + (PAGS[s.payment]||s.payment) + "</span></td>" +
        "<td class='right' style='font-weight:700'>R$ " + s.total.toFixed(2).replace(".",",") + "</td>" +
        "<td class='right' style='color:#0ea5e9'>R$ " + (s.valorRecebido||s.total).toFixed(2).replace(".",",") + "</td>" +
        "<td class='right' style='color:" + entregaColor + "'>" + entregaStr + "</td>" +
        "<td class='right' style='font-weight:700;color:" + liqColor + "'>R$ " + liq.toFixed(2).replace(".",",") + "</td>" +
        "</tr>";
    }).join("");
    const liqTotalColor = liqTotal >= 0 ? "#16a34a" : "#dc2626";
    const html = "<!DOCTYPE html><html><head><meta charset='utf-8'>" +
      "<title>Relatorio Wohtech</title>" +
      "<style>" +
      "body{font-family:system-ui,sans-serif;margin:24px;color:#1c1917;font-size:13px}" +
      "h1{font-size:20px;font-weight:800;margin-bottom:4px}" +
      ".sub{color:#78716c;font-size:12px;margin-bottom:20px}" +
      ".kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px}" +
      ".kpi{background:#f5f4f1;border-radius:10px;padding:12px 14px}" +
      ".kpi-l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#a8a29e;margin-bottom:4px}" +
      ".kpi-v{font-size:18px;font-weight:800}" +
      "table{width:100%;border-collapse:collapse;font-size:12px}" +
      "th{background:#f5f4f1;padding:9px 10px;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#78716c;font-weight:700}" +
      "td{padding:8px 10px;border-bottom:1px solid #f0ede8}" +
      ".right{text-align:right}" +
      ".badge{background:#fff7ed;color:#c2410c;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:700}" +
      ".footer{margin-top:24px;font-size:11px;color:#a8a29e;text-align:center;padding-top:12px;border-top:1px solid #e8e5df}" +
      "</style></head><body>" +
      "<h1>Relatorio de Vendas - Wohtech PDV</h1>" +
      "<div class='sub'>Periodo: " + periodo + " - Gerado em: " + new Date().toLocaleString("pt-BR") + "</div>" +
      "<div class='kpis'>" +
        "<div class='kpi'><div class='kpi-l'>Faturamento</div><div class='kpi-v' style='color:#ea580c'>R$ " + fatTotal.toFixed(2).replace(".",",") + "</div></div>" +
        "<div class='kpi'><div class='kpi-l'>Recebido</div><div class='kpi-v' style='color:#0ea5e9'>R$ " + recebidoTotal.toFixed(2).replace(".",",") + "</div></div>" +
        "<div class='kpi'><div class='kpi-l'>CMV + Entregas</div><div class='kpi-v' style='color:#dc2626'>R$ " + (cmvTotal+entregaTotal).toFixed(2).replace(".",",") + "</div></div>" +
        "<div class='kpi'><div class='kpi-l'>Lucro Bruto</div><div class='kpi-v' style='color:" + (lucroTotal>=0?"#16a34a":"#dc2626") + "'>R$ " + lucroTotal.toFixed(2).replace(".",",") + "</div></div>" +
      "</div>" +
      "<table><thead><tr>" +
        "<th>ID</th><th>Data/Hora</th><th>Pagamento</th><th class='right'>Total</th>" +
        "<th class='right'>Recebido</th><th class='right'>Entrega</th><th class='right'>Resultado</th>" +
      "</tr></thead><tbody>" + rowsHtml + "</tbody></table>" +
      "<div class='footer'>Wohtech PDV - " + lista.length + " venda(s) no periodo - Resultado liquido total: R$ " + liqTotal.toFixed(2).replace(".",",") + "</div>" +
      "</body></html>";
    const encoded2 = encodeURIComponent(html);
    const a2 = document.createElement("a");
    a2.href="data:text/html;charset=utf-8,"+encoded2;
    a2.download="relatorio_wohtech.html";
    document.body.appendChild(a2);
    a2.click();
    document.body.removeChild(a2);
    toast("Relatório baixado! Abra o arquivo e imprima como PDF (Ctrl+P).");
  }


  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <CabPage icon={IC.chart} title="Relatórios" sub={lista.length+" registros"} inline/>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <DateRangePicker value={dateRange} onChange={setDateRange} label="Período"/>
          <select value={filtPag} onChange={e=>setFiltPag(e.target.value)} style={{...inputS,width:"auto",minWidth:150}} onFocus={onFoc} onBlur={onBlr}>
            <option value="">Todos pagamentos</option>
            {Object.entries(PAGS).map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select>
          {lista.length>0&&<>
            <button onClick={exportCSV} style={{...btnBase,padding:"8px 14px",fontSize:13,background:C.gl,color:C.g,border:`1px solid #bbf7d0`,gap:6}}>
              <I d={IC.save} size={14} color={C.g}/>Excel
            </button>
            <button onClick={exportPDF} style={{...btnBase,padding:"8px 14px",fontSize:13,background:C.rl,color:C.r,border:`1px solid #fecaca`,gap:6}}>
              <I d={IC.pdf} size={14} color={C.r}/>PDF
            </button>
          </>}
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:12,marginBottom:18}}>
        {[
          {l:"Total Faturado",   v:R(fatTotal),            c:C.o},
          {l:"Total Recebido",  v:R(recebidoTotal),         c:C.b},
          {l:"CMV Total",       v:R(cmvTotal),              c:C.r},
          {l:"Custo Entregas",  v:R(entregaTotal),          c:C.y},
          {l:"Lucro Bruto",     v:R(lucroTotal),            c:lucroTotal>=0?C.g:C.r},
          {l:"Resultado Líq.",  v:R(liquido),               c:liquido>=0?C.g:C.r},
          {l:"Nº Vendas",       v:lista.length,             c:C.t},
          {l:"Ticket Médio",    v:lista.length?R(fatTotal/lista.length):R(0), c:C.t},
        ].map((k,i)=>(
          <div key={i} style={{background:C.w,borderRadius:16,padding:"14px 16px",border:`1px solid ${C.br}`}}>
            <p style={{fontSize:11,color:C.m,marginBottom:5,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em"}}>{k.l}</p>
            <p style={{fontSize:20,fontWeight:800,color:k.c,letterSpacing:"-0.02em"}}>{k.v}</p>
          </div>
        ))}
      </div>

      <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,overflow:"hidden"}}>
        {lista.length===0
          ? <div style={{padding:48,textAlign:"center",color:C.m}}>Nenhuma venda encontrada</div>
          : <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
                <thead>
                  <tr style={{background:C.bg,borderBottom:`1px solid ${C.br}`}}>
                    <th style={{width:36}}/>
                    {["ID","Data/Hora","Itens","Total","Vlr Recebido","Entrega","Resultado Líq.","Pagamento",""].map((h,i)=>(
                      <th key={i} style={{padding:"11px 14px",textAlign:(i>=3&&i<=7)?"right":"left",color:C.m,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:".06em",whiteSpace:"nowrap"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lista.map((sale,idx)=>{
                    const ab = exp===sale.id;
                    return (
                      <React.Fragment key={sale.id}>
                        <tr style={{borderTop:idx>0?`1px solid ${C.bg}`:"none"}}
                          onMouseEnter={e=>{if(!ab)e.currentTarget.style.background="#fafaf9";}}
                          onMouseLeave={e=>{if(!ab)e.currentTarget.style.background="transparent";}}>
                          <td style={{paddingLeft:10}}>
                            <button onClick={()=>setExp(ab?null:sale.id)} style={{background:"none",border:"none",color:C.m,padding:6,display:"flex",alignItems:"center",cursor:"pointer"}}>
                              <I d={ab?IC.chevu:IC.chevd} size={13} color={C.m}/>
                            </button>
                          </td>
                          <td style={{padding:"11px 14px"}}><span style={{fontFamily:"monospace",fontSize:11,background:C.bg,color:C.s,padding:"3px 7px",borderRadius:6}}>{String(sale.id).slice(-6).toUpperCase()}</span></td>
                          <td style={{padding:"11px 14px",color:C.s,fontSize:12,whiteSpace:"nowrap"}}>{fdt(sale.date)}</td>
                          <td style={{padding:"11px 14px",color:C.s}}>{sale.items.length} item(s)</td>
                          <td style={{padding:"11px 14px",textAlign:"right"}}>
                            {editId===sale.id
                              ? <input type="number" step="0.01" value={editV.total} onChange={e=>setEditV(v=>({...v,total:e.target.value}))} autoFocus style={{width:90,padding:"5px 8px",borderRadius:8,border:`1px solid ${C.o}`,textAlign:"right",fontSize:13}}/>
                              : <span style={{fontWeight:800,color:C.t}}>{R(sale.total)}</span>}
                          </td>
                          <td style={{padding:"11px 14px",textAlign:"right"}}>
                            {editId===sale.id
                              ? <input type="number" step="0.01" value={editV.valorRecebido} onChange={e=>setEditV(v=>({...v,valorRecebido:e.target.value}))} style={{width:90,padding:"5px 8px",borderRadius:8,border:`1px solid ${C.b}`,textAlign:"right",fontSize:13}}/>
                              : <span style={{fontWeight:700,color:C.b}}>{R(sale.valorRecebido||sale.total)}</span>}
                          </td>
                          <td style={{padding:"11px 14px",textAlign:"right"}}>
                            <span style={{fontWeight:600,color:(sale.custoEntrega||0)>0?C.r:C.m,fontSize:13}}>{(sale.custoEntrega||0)>0?R(sale.custoEntrega):"—"}</span>
                          </td>
                          <td style={{padding:"11px 14px",textAlign:"right"}}>
                            {(()=>{const liq=(sale.valorRecebido||sale.total)-(sale.custoEntrega||0);return <span style={{fontWeight:700,color:liq>=0?C.g:C.r}}>{R(liq)}</span>;})()}
                          </td>
                          <td style={{padding:"11px 14px",textAlign:"right"}}>
                            {editId===sale.id
                              ? <select value={editV.pay} onChange={e=>setEditV(v=>({...v,pay:e.target.value}))} style={{padding:"5px 8px",borderRadius:8,border:`1px solid ${C.o}`,fontSize:13,background:C.w}}>
                                  {Object.entries(PAGS).map(([v,l])=><option key={v} value={v}>{l}</option>)}
                                </select>
                              : <Chip color="orange">{PAGS[sale.payment]||sale.payment}</Chip>}
                          </td>
                          <td style={{padding:"11px 14px"}}>
                            <div style={{display:"flex",justifyContent:"flex-end",gap:4}}>
                              {editId===sale.id
                                ? <><BtnI icon={IC.ok} onClick={()=>salvarEd(sale.id)} active/><BtnI icon={IC.x} onClick={()=>setEditId(null)}/></>
                                : <BtnI icon={IC.edit} onClick={()=>{setEditId(sale.id);setEditV({total:String(sale.total),pay:sale.payment,valorRecebido:String(sale.valorRecebido||sale.total)});}}/>}
                            </div>
                          </td>
                        </tr>
                        {ab&&(
                          <tr key={sale.id+"_d"}>
                            <td colSpan={10} style={{padding:"0 14px 14px 52px",background:"#fffbf5",borderBottom:"1px solid #fed7aa"}}>
                              <div style={{fontSize:11,fontWeight:700,color:C.m,textTransform:"uppercase",letterSpacing:".07em",marginBottom:8,marginTop:8}}>Itens da venda</div>
                              {sale.items.map(item=>(
                                <div key={item.id} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 0",borderBottom:"1px solid #fff3e4"}}>
                                  <div style={{width:6,height:6,borderRadius:"50%",background:item.gift?C.p:C.o,flexShrink:0}}/>
                                  <span style={{flex:1,fontSize:13,color:C.s}}>{item.name}</span>
                                  <span style={{fontSize:12,color:C.m}}>× {item.qty}</span>
                                  <span style={{fontSize:13,fontWeight:700,color:item.gift?C.p:C.t}}>{item.gift?"Brinde":R(item.price*item.qty)}</span>
                                  {item.gift&&(item.cost||0)>0&&<span style={{fontSize:11,color:C.m,marginLeft:4}}>(custo: {R(item.cost*item.qty)})</span>}
                                </div>
                              ))}
                              {sale.discount>0&&<div style={{display:"flex",justifyContent:"space-between",paddingTop:8,fontSize:12,color:C.s}}><span>Desconto</span><span style={{color:C.g}}>– {R(sale.discount)}</span></div>}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>}
      </div>
    </div>
  );
}



// ══════════════════════════════════════════════════════════
// FINANCEIRO — Contas a Pagar
// ══════════════════════════════════════════════════════════
function PageFinanceiro({contas,setContas,catsCusto,toast}) {
  const mesAtual = thisMonth();
  const [dateRange,setDateRange] = useState({start:"",end:""});
  const [filtCat,setFiltCat]     = useState("");
  const [modal,setModal]         = useState(false);
  const [editando,setEditando]   = useState(null);
  const emptyForm = {desc:"",cat:"",valor:"",vencimento:"",pago:false};
  const [form,setForm]           = useState(emptyForm);

  const lista = contas.filter(c=>{
    if(filtCat && c.cat!==filtCat) return false;
    if(!dateRange.start&&!dateRange.end) return c.mes===mesAtual;
    const d = c.vencimento||c.mes+"-01";
    if(dateRange.start && d<dateRange.start) return false;
    if(dateRange.end   && d>dateRange.end)   return false;
    return true;
  });
  const totalPagar = lista.reduce((a,c)=>a+c.valor,0);
  const totalPago  = lista.filter(c=>c.pago).reduce((a,c)=>a+c.valor,0);
  const aPagar     = totalPagar - totalPago;

  function abrirCriar()  { setEditando(null); setForm(emptyForm); setModal(true); }
  function abrirEditar(c){ setEditando(c); setForm({desc:c.desc,cat:c.cat||"",valor:String(c.valor),vencimento:c.vencimento||"",pago:!!c.pago}); setModal(true); }

  function salvar() {
    if(!form.desc.trim()){toast("Descrição obrigatória","err");return;}
    if(!form.valor||parseFloat(form.valor)<=0){toast("Valor inválido","err");return;}
    const d={desc:form.desc.trim(),cat:form.cat||null,valor:parseFloat(form.valor),vencimento:form.vencimento||"",pago:!!form.pago,mes:mesAtual};
    if(editando){
      setContas(cs=>cs.map(x=>x.id===editando.id?{...x,...d}:x));
      toast("Conta atualizada!");
    } else {
      setContas(cs=>[...cs,{id:gid(),...d}]);
      toast("Conta lançada!");
    }
    setModal(false);
  }

  function togglePago(id){ setContas(cs=>cs.map(x=>x.id===id?{...x,pago:!x.pago}:x)); }
  function excluir(id)   { if(!window.confirm("Excluir esta conta?"))return; setContas(cs=>cs.filter(x=>x.id!==id)); toast("Removida!","err"); }
  const nCat = id => catsCusto.find(c=>c.id===id)?.name||"—";

  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <CabPage icon={IC.money} title="Contas a Pagar" sub="Despesas fixas e operacionais" inline/>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <DateRangePicker value={dateRange} onChange={setDateRange} label="Período"/>
          <select value={filtCat} onChange={e=>setFiltCat(e.target.value)} style={{...inputS,width:"auto",minWidth:150}} onFocus={onFoc} onBlur={onBlr}>
            <option value="">Todas categorias</option>
            {catsCusto.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Btn onClick={abrirCriar}><I d={IC.plus} size={15} color="#fff"/>Nova Conta</Btn>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14,marginBottom:22}}>
        {[
          {l:"Total de Custos",  v:R(totalPagar), c:C.t, bg:C.bg},
          {l:"Total Pago",       v:R(totalPago),  c:C.g, bg:C.gl},
          {l:"A Pagar",          v:R(aPagar),     c:aPagar>0?C.r:C.g, bg:aPagar>0?C.rl:C.gl},
          {l:"Lançamentos",      v:lista.length+" contas", c:C.s, bg:C.bg},
        ].map((k,i)=>(
          <div key={i} style={{background:C.w,borderRadius:18,padding:18,border:`1px solid ${C.br}`}}>
            <div style={{width:32,height:32,borderRadius:10,background:k.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}>
              <I d={IC.money} size={16} color={k.c}/>
            </div>
            <div style={{fontSize:20,fontWeight:800,color:k.c}}>{k.v}</div>
            <div style={{fontSize:12,color:C.m,marginTop:3}}>{k.l}</div>
          </div>
        ))}
      </div>

      <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,overflow:"hidden"}}>
        {lista.length===0
          ? <div style={{padding:48,textAlign:"center",color:C.m}}>
              <I d={IC.money} size={36} color={C.br}/>
              <p style={{marginTop:12}}>Nenhuma conta no período selecionado</p>
              <button onClick={abrirCriar} style={{marginTop:16,padding:"10px 20px",borderRadius:12,background:`linear-gradient(135deg,${C.o},${C.od})`,border:"none",color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>+ Lançar primeira conta</button>
            </div>
          : <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
                <thead>
                  <tr style={{background:C.bg,borderBottom:`1px solid ${C.br}`}}>
                    {["Status","Descrição","Categoria","Vencimento","Valor",""].map((h,i)=>(
                      <th key={i} style={{padding:"11px 16px",textAlign:i===4?"right":"left",color:C.m,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:".06em"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lista.map((c,i)=>(
                    <tr key={c.id} style={{borderTop:i>0?`1px solid ${C.bg}`:"none"}}
                      onMouseEnter={e=>e.currentTarget.style.background="#fafaf9"}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <td style={{padding:"12px 16px"}}>
                        <button onClick={()=>togglePago(c.id)} style={{width:24,height:24,borderRadius:7,border:`2px solid ${c.pago?C.g:C.br}`,background:c.pago?C.g:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .15s"}}>
                          {c.pago&&<I d={IC.ok} size={12} color="#fff"/>}
                        </button>
                      </td>
                      <td style={{padding:"12px 16px"}}>
                        <div style={{fontWeight:600,color:c.pago?C.m:C.t,textDecoration:c.pago?"line-through":"none"}}>{c.desc}</div>
                      </td>
                      <td style={{padding:"12px 16px"}}><Chip color="blue">{nCat(c.cat)}</Chip></td>
                      <td style={{padding:"12px 16px",color:C.s,fontSize:13}}>{fDate(c.vencimento)}</td>
                      <td style={{padding:"12px 16px",textAlign:"right",fontWeight:700,color:c.pago?C.g:C.r}}>{R(c.valor)}</td>
                      <td style={{padding:"12px 16px"}}>
                        <div style={{display:"flex",gap:4,justifyContent:"flex-end"}}>
                          <BtnI icon={IC.edit} onClick={()=>abrirEditar(c)} title="Editar"/>
                          <BtnI icon={IC.trash} onClick={()=>excluir(c.id)} danger title="Excluir"/>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}
      </div>

      <Modal open={modal} onClose={()=>setModal(false)} title={editando?"Editar Conta":"Nova Conta"}>
          <Field label="Descrição *">
            <input value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))} placeholder="Ex: Internet, Energia, Tráfego Pago..." style={inputS} onFocus={onFoc} onBlur={onBlr}/>
          </Field>
          <Field label="Categoria">
            <select value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))} style={inputS}>
              <option value="">Sem categoria</option>
              {catsCusto.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Field label="Valor (R$) *">
              <input type="number" step="0.01" min="0.01" value={form.valor} onChange={e=>setForm(f=>({...f,valor:e.target.value}))} placeholder="0,00" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
            <Field label="Vencimento">
              <input type="date" value={form.vencimento} onChange={e=>setForm(f=>({...f,vencimento:e.target.value}))} style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
            <button type="button" onClick={()=>setForm(f=>({...f,pago:!f.pago}))}
              style={{width:24,height:24,borderRadius:7,border:`2px solid ${form.pago?C.g:C.br}`,background:form.pago?C.g:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .15s",flexShrink:0}}>
              {form.pago&&<I d={IC.ok} size={12} color="#fff"/>}
            </button>
            <span style={{fontSize:14,color:C.s}}>Marcar como pago</span>
          </div>
          <div style={{display:"flex",gap:10}}>
            <Btn variant="secondary" type="button" onClick={()=>setModal(false)} full>Cancelar</Btn>
            <Btn onClick={salvar} full>{editando?"Salvar Alterações":"Lançar Conta"}</Btn>
          </div>
      </Modal>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// DESPESAS
// ══════════════════════════════════════════════════════════
function PageDespesas({despesas,setDespesas,catsDespesa,toast}) {
  const mesAtual = thisMonth();
  const [dateRange,setDateRange] = useState({start:"",end:""});
  const [filtCat,setFiltCat]     = useState("");
  const [modal,setModal]         = useState(false);
  const [editando,setEditando]   = useState(null);
  const emptyForm = {nome:"",cat:"",valor:"",dataPagamento:"",formaPagamento:"pix",recorrente:false,observacao:""};
  const [form,setForm]           = useState(emptyForm);

  const lista = despesas.filter(d=>{
    if(filtCat && d.cat!==filtCat) return false;
    if(!dateRange.start&&!dateRange.end) return d.mes===mesAtual;
    const dt = d.dataPagamento||d.mes+"-01";
    if(dateRange.start && dt<dateRange.start) return false;
    if(dateRange.end   && dt>dateRange.end)   return false;
    return true;
  });
  const totalDespesas = lista.reduce((a,d)=>a+d.valor,0);

  const porCat = catsDespesa.map(c=>({
    ...c, total:lista.filter(d=>d.cat===c.id).reduce((a,d)=>a+d.valor,0),
    count:lista.filter(d=>d.cat===c.id).length,
  })).filter(c=>c.total>0).sort((a,b)=>b.total-a.total);

  function abrirCriar()  { setEditando(null); setForm(emptyForm); setModal(true); }
  function abrirEditar(d){ setEditando(d); setForm({nome:d.nome,cat:d.cat||"",valor:String(d.valor),dataPagamento:d.dataPagamento||"",formaPagamento:d.formaPagamento||"pix",recorrente:!!d.recorrente,observacao:d.observacao||""}); setModal(true); }

  function salvar() {
    if(!form.nome.trim()){toast("Nome obrigatório","err");return;}
    if(!form.valor||parseFloat(form.valor)<=0){toast("Valor inválido","err");return;}
    const d={nome:form.nome.trim(),cat:form.cat||null,valor:parseFloat(form.valor),dataPagamento:form.dataPagamento||"",formaPagamento:form.formaPagamento||"pix",recorrente:!!form.recorrente,observacao:form.observacao||"",mes:mesAtual};
    if(editando){
      setDespesas(ds=>ds.map(x=>x.id===editando.id?{...x,...d}:x));
      toast("Despesa atualizada!");
    } else {
      setDespesas(ds=>[...ds,{id:gid(),...d}]);
      toast("Despesa lançada!");
    }
    setModal(false);
  }

  function excluir(id){ if(!window.confirm("Excluir esta despesa?"))return; setDespesas(ds=>ds.filter(x=>x.id!==id)); toast("Removida!","err"); }
  const nCat = id => catsDespesa.find(c=>c.id===id)?.name||"—";
  const chipColors = ["orange","blue","green","purple","yellow","red","gray"];

  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <CabPage icon={IC.wallet} title="Despesas" sub="Gastos operacionais do negócio" inline/>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <DateRangePicker value={dateRange} onChange={setDateRange} label="Período"/>
          <select value={filtCat} onChange={e=>setFiltCat(e.target.value)} style={{...inputS,width:"auto",minWidth:140,alignSelf:"flex-end"}} onFocus={onFoc} onBlur={onBlr}>
            <option value="">Todas categorias</option>
            {catsDespesa.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Btn onClick={abrirCriar} style={{alignSelf:"flex-end"}}><I d={IC.plus} size={15} color="#fff"/>Nova Despesa</Btn>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14,marginBottom:22}}>
        {[
          {l:"Total Despesas",   v:R(totalDespesas),    c:C.r, bg:C.rl, ic:IC.wallet},
          {l:"Lançamentos",      v:lista.length+" itens",c:C.s, bg:C.bg, ic:IC.receipt},
          {l:"Média por Item",   v:lista.length?R(totalDespesas/lista.length):R(0),c:C.y,bg:C.yl,ic:IC.chart},
          {l:"Recorrentes",      v:lista.filter(d=>d.recorrente).length+" itens",c:C.p,bg:C.pl,ic:IC.repeat},
        ].map((k,i)=>(
          <div key={i} style={{background:C.w,borderRadius:18,padding:18,border:`1px solid ${C.br}`}}>
            <div style={{width:36,height:36,borderRadius:11,background:k.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}><I d={k.ic} size={18} color={k.c}/></div>
            <div style={{fontSize:22,fontWeight:800,color:k.c,letterSpacing:"-0.02em"}}>{k.v}</div>
            <div style={{fontSize:12,color:C.m,marginTop:4}}>{k.l}</div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:16,alignItems:"start"}}>
        <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,overflow:"hidden"}}>
          {lista.length===0
            ? <div style={{padding:48,textAlign:"center",color:C.m}}>
                <I d={IC.wallet} size={36} color={C.br}/>
                <p style={{marginTop:12}}>Nenhuma despesa no período selecionado</p>
                <button onClick={abrirCriar} style={{marginTop:16,padding:"10px 20px",borderRadius:12,background:`linear-gradient(135deg,${C.o},${C.od})`,border:"none",color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>+ Lançar primeira despesa</button>
              </div>
            : <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
                  <thead>
                    <tr style={{background:C.bg,borderBottom:`1px solid ${C.br}`}}>
                      {["Nome","Categoria","Forma","Data","Valor",""].map((h,i)=>(
                        <th key={i} style={{padding:"11px 16px",textAlign:i===4?"right":"left",color:C.m,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:".06em",whiteSpace:"nowrap"}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((d,i)=>(
                      <tr key={d.id} style={{borderTop:i>0?`1px solid ${C.bg}`:"none"}}
                        onMouseEnter={e=>e.currentTarget.style.background="#fafaf9"}
                        onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        <td style={{padding:"12px 16px"}}>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            <span style={{fontWeight:600,color:C.t}}>{d.nome}</span>
                            {d.recorrente&&<span style={{fontSize:10,fontWeight:700,background:C.pl,color:C.p,padding:"2px 6px",borderRadius:20}}>↻</span>}
                          </div>
                          {d.observacao&&<div style={{fontSize:11,color:C.m,marginTop:2}}>{d.observacao}</div>}
                        </td>
                        <td style={{padding:"12px 16px"}}>
                          <Chip color={chipColors[catsDespesa.findIndex(c=>c.id===d.cat)%chipColors.length]||"gray"}>{nCat(d.cat)}</Chip>
                        </td>
                        <td style={{padding:"12px 16px"}}><Chip color="blue">{FORMAS_DESP[d.formaPagamento]||d.formaPagamento||"—"}</Chip></td>
                        <td style={{padding:"12px 16px",color:C.s,fontSize:13}}>{fDate(d.dataPagamento)}</td>
                        <td style={{padding:"12px 16px",textAlign:"right",fontWeight:700,color:C.r}}>{R(d.valor)}</td>
                        <td style={{padding:"12px 16px"}}>
                          <div style={{display:"flex",gap:4,justifyContent:"flex-end"}}>
                            <BtnI icon={IC.edit} onClick={()=>abrirEditar(d)} title="Editar"/>
                            <BtnI icon={IC.trash} onClick={()=>excluir(d.id)} danger title="Excluir"/>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>}
        </div>

        <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:20}}>
          <div style={{fontSize:11,fontWeight:700,color:C.m,textTransform:"uppercase",letterSpacing:".07em",marginBottom:16}}>Por Categoria</div>
          {porCat.length===0
            ? <div style={{color:C.m,fontSize:13,textAlign:"center",padding:"16px 0"}}>Sem dados</div>
            : porCat.map((c,i)=>{
                const pct = totalDespesas>0?(c.total/totalDespesas*100):0;
                return (
                  <div key={c.id} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <span style={{fontSize:13,fontWeight:600,color:C.t}}>{c.name}</span>
                      <span style={{fontSize:13,fontWeight:700,color:C.r}}>{R(c.total)}</span>
                    </div>
                    <div style={{height:6,borderRadius:8,background:C.bg,overflow:"hidden"}}>
                      <div style={{height:"100%",borderRadius:8,background:`linear-gradient(90deg,${C.r},#f87171)`,width:pct+"%",transition:"width .4s ease"}}/>
                    </div>
                    <div style={{fontSize:11,color:C.m,marginTop:3}}>{pct.toFixed(1)}% · {c.count} item{c.count!==1?"s":""}</div>
                  </div>
                );
              })}
          {totalDespesas>0&&(
            <div style={{borderTop:`1px solid ${C.br}`,paddingTop:12,marginTop:4,display:"flex",justifyContent:"space-between"}}>
              <span style={{fontSize:12,fontWeight:600,color:C.s}}>Total</span>
              <span style={{fontSize:16,fontWeight:800,color:C.r}}>{R(totalDespesas)}</span>
            </div>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={()=>setModal(false)} title={editando?"Editar Despesa":"Nova Despesa"} width={520}>
          <Field label="Nome da Despesa *">
            <input value={form.nome} onChange={e=>setForm(f=>({...f,nome:e.target.value}))} placeholder="Ex: Google Ads, Compra de estoque..." style={inputS} onFocus={onFoc} onBlur={onBlr}/>
          </Field>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Field label="Categoria">
              <select value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))} style={inputS}>
                <option value="">Sem categoria</option>
                {catsDespesa.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Forma de Pagamento">
              <select value={form.formaPagamento} onChange={e=>setForm(f=>({...f,formaPagamento:e.target.value}))} style={inputS}>
                {Object.entries(FORMAS_DESP).map(([v,l])=><option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Field label="Valor (R$) *">
              <input type="number" step="0.01" min="0.01" value={form.valor} onChange={e=>setForm(f=>({...f,valor:e.target.value}))} placeholder="0,00" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
            <Field label="Data de Pagamento">
              <input type="date" value={form.dataPagamento} onChange={e=>setForm(f=>({...f,dataPagamento:e.target.value}))} style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
          </div>
          <Field label="Observação">
            <input value={form.observacao} onChange={e=>setForm(f=>({...f,observacao:e.target.value}))} placeholder="Notas adicionais (opcional)" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
          </Field>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
            <button type="button" onClick={()=>setForm(f=>({...f,recorrente:!f.recorrente}))}
              style={{width:24,height:24,borderRadius:7,border:`2px solid ${form.recorrente?C.p:C.br}`,background:form.recorrente?C.p:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .15s",flexShrink:0}}>
              {form.recorrente&&<I d={IC.ok} size={12} color="#fff"/>}
            </button>
            <span style={{fontSize:14,color:C.s}}>Despesa recorrente (mensal)</span>
          </div>
          <div style={{display:"flex",gap:10}}>
            <Btn variant="secondary" type="button" onClick={()=>setModal(false)} full>Cancelar</Btn>
            <Btn onClick={salvar} full>{editando?"Salvar Alterações":"Lançar Despesa"}</Btn>
          </div>
      </Modal>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// DRE — Demonstrativo de Resultado do Exercício
// ══════════════════════════════════════════════════════════
function PageDRE({sales,contas,despesas,catsDespesa,catsCusto}) {
  const hoje = new Date();
  const mesAtual = hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0");
  const [mesFiltro,setMesFiltro] = useState(mesAtual);

  // Últimos 6 meses para gráfico histórico
  const ultimos6 = useMemo(()=>{
    const arr=[];
    for(let i=5;i>=0;i--){
      const d=new Date(hoje.getFullYear(),hoje.getMonth()-i,1);
      arr.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"));
    }
    return arr;
  },[]);

  function calcMes(mes) {
    const vendasMes   = sales.filter(s=>s.date.startsWith(mes));
    const receitaBruta= vendasMes.reduce((a,s)=>a+s.total,0);
    const descontos   = vendasMes.reduce((a,s)=>a+(s.discount||0),0);
    const receitaLiq  = receitaBruta - descontos;
    // CMV = custo real dos produtos vendidos (já sem tráfego pago, que vai em despesas)
    const cmv         = vendasMes.reduce((a,s)=>a+(s.custo||0),0);
    const lucroBruto  = receitaLiq - cmv;
    const margBruta   = receitaLiq>0?(lucroBruto/receitaLiq*100):0;

    // Despesas operacionais (módulo Despesas)
    const despMes     = despesas.filter(d=>d.mes===mes);
    const totalDespOp = despMes.reduce((a,d)=>a+d.valor,0);

    // Contas a pagar (módulo Financeiro)
    const contasMes   = contas.filter(c=>c.mes===mes);
    const totalContas = contasMes.reduce((a,c)=>a+c.valor,0);

    const totalDesp   = totalDespOp + totalContas;
    const resultado   = lucroBruto - totalDesp;
    const margLiq     = receitaLiq>0?(resultado/receitaLiq*100):0;

    return {
      receitaBruta,descontos,receitaLiq,
      cmv,lucroBruto,margBruta,
      totalDespOp,totalContas,totalDesp,
      resultado,margLiq,
      numVendas:vendasMes.length,
      ticket:vendasMes.length?receitaBruta/vendasMes.length:0,
      despMes,contasMes,
    };
  }

  const dre = calcMes(mesFiltro);
  const hist = ultimos6.map(mes=>{
    const d=calcMes(mes);
    return {mes,label:new Date(mes+"-15").toLocaleDateString("pt-BR",{month:"short",year:"2-digit"}),
      receitaBruta:d.receitaBruta,lucroBruto:d.lucroBruto,resultado:d.resultado,totalDesp:d.totalDesp};
  });
  const maxH = Math.max(...hist.map(m=>Math.max(m.receitaBruta,m.totalDesp,1)),1);

  const despCatBreak  = catsDespesa.map(c=>({name:c.name,total:dre.despMes.filter(d=>d.cat===c.id).reduce((a,d)=>a+d.valor,0)})).filter(c=>c.total>0);
  const contaCatBreak = catsCusto.map(c=>({name:c.name,total:dre.contasMes.filter(x=>x.cat===c.id).reduce((a,x)=>a+x.valor,0)})).filter(c=>c.total>0);

  function DreRow({label,valor,indent=0,bold=false,destaque=false,pos=null,zero=false}) {
    if(zero) return (
      <tr><td colSpan={2} style={{padding:"2px 0",fontSize:11,color:C.m,paddingLeft:indent*18,fontStyle:"italic"}}>{label}</td></tr>
    );
    const clr = pos===true?C.g:pos===false?C.r:bold?C.t:C.s;
    return (
      <tr>
        <td style={{padding:"7px 0",paddingLeft:indent*18,fontSize:bold?13:12,color:bold?C.t:C.s,fontWeight:bold?700:400,lineHeight:1.4}}>{label}</td>
        <td style={{padding:"7px 0",textAlign:"right",fontSize:destaque?15:bold?13:12,fontWeight:destaque||bold?700:400,color:clr}}>
          {destaque&&<span style={{fontSize:10,marginRight:4,opacity:.6}}>{valor<0?"▼":"▲"}</span>}
          {R(Math.abs(valor))}
        </td>
      </tr>
    );
  }

  function Separator() {
    return <tr><td colSpan={2}><div style={{borderTop:`1px solid ${C.br}`,margin:"4px 0"}}/></td></tr>;
  }

  const mesLabel = new Date(mesFiltro+"-15").toLocaleDateString("pt-BR",{month:"long",year:"numeric"});

  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%",maxWidth:1040}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <CabPage icon={IC.dre} title="DRE — Demonstrativo de Resultado" sub={mesLabel} inline/>
        <div>
          <div style={{fontSize:11,color:C.m,marginBottom:4}}>Mês de referência</div>
          <input type="month" value={mesFiltro} onChange={e=>setMesFiltro(e.target.value)} style={{padding:"8px 12px",borderRadius:10,border:`1px solid ${C.br}`,fontSize:13}}/>
        </div>
      </div>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:14,marginBottom:24}}>
        {[
          {l:"Receita Bruta",   v:R(dre.receitaBruta), c:C.o,  bg:C.ol,  ic:IC.trending},
          {l:"Lucro Bruto",     v:R(dre.lucroBruto),   c:C.b,  bg:C.bl,  ic:IC.chart, sub:"Margem: "+dre.margBruta.toFixed(1)+"%"},
          {l:"Total Despesas",  v:R(dre.totalDesp),    c:C.r,  bg:C.rl,  ic:IC.wallet},
          {l:"Resultado Líq.",  v:R(dre.resultado),    c:dre.resultado>=0?C.g:C.r, bg:dre.resultado>=0?C.gl:C.rl, ic:IC.money, sub:"Margem: "+dre.margLiq.toFixed(1)+"%"},
        ].map((k,i)=>(
          <div key={i} style={{background:C.w,borderRadius:18,padding:18,border:`1px solid ${C.br}`}}>
            <div style={{width:36,height:36,borderRadius:11,background:k.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}><I d={k.ic} size={18} color={k.c}/></div>
            <div style={{fontSize:22,fontWeight:800,color:k.c,letterSpacing:"-0.02em"}}>{k.v}</div>
            {k.sub&&<div style={{fontSize:11,color:C.m,marginTop:2}}>{k.sub}</div>}
            <div style={{fontSize:12,color:C.m,marginTop:4}}>{k.l}</div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:24}}>
        {/* DRE formal */}
        <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:24}}>
          <div style={{fontSize:14,fontWeight:800,color:C.t,marginBottom:16,display:"flex",alignItems:"center",gap:8}}>
            <I d={IC.dre} size={16} color={C.o}/>Demonstrativo Formal
          </div>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <tbody>
              <DreRow label="(+) Receita Bruta de Vendas" valor={dre.receitaBruta} bold/>
              {dre.descontos>0&&<DreRow label="(−) Descontos concedidos" valor={-dre.descontos} indent={1}/>}
              <DreRow label="(=) Receita Líquida de Vendas" valor={dre.receitaLiq} bold destaque pos={dre.receitaLiq>=0}/>
              <Separator/>
              <DreRow label="(−) CMV — Custo das Mercadorias Vendidas" valor={-dre.cmv} bold/>
              <DreRow label="(=) Lucro Bruto" valor={dre.lucroBruto} bold destaque pos={dre.lucroBruto>=0}/>
              {dre.receitaLiq>0&&<DreRow label={"    Margem Bruta: "+dre.margBruta.toFixed(1)+"%"} valor={0} zero/>}
              <Separator/>
              <DreRow label="(−) Despesas Operacionais" valor={-dre.totalDespOp} bold/>
              {despCatBreak.length===0
                ? <DreRow label="Nenhuma despesa lançada" valor={0} indent={1} zero/>
                : despCatBreak.map(c=><DreRow key={c.name} label={c.name} valor={-c.total} indent={1}/>)}
              <DreRow label="(−) Contas a Pagar / Administrativas" valor={-dre.totalContas} bold/>
              {contaCatBreak.length===0
                ? <DreRow label="Nenhuma conta lançada" valor={0} indent={1} zero/>
                : contaCatBreak.map(c=><DreRow key={c.name} label={c.name} valor={-c.total} indent={1}/>)}
              <Separator/>
              <DreRow label="(=) Resultado Operacional (EBIT)" valor={dre.resultado} bold destaque pos={dre.resultado>=0}/>
              {dre.receitaLiq>0&&<DreRow label={"    Margem Líquida: "+dre.margLiq.toFixed(1)+"%"} valor={0} zero/>}
            </tbody>
          </table>

          {dre.numVendas>0&&(
            <div style={{marginTop:20,paddingTop:16,borderTop:`1px solid ${C.br}`}}>
              <div style={{fontSize:11,fontWeight:700,color:C.m,textTransform:"uppercase",letterSpacing:".06em",marginBottom:10}}>Indicadores</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[
                  {l:"Nº de Vendas",    v:dre.numVendas},
                  {l:"Ticket Médio",    v:R(dre.ticket)},
                  {l:"CMV / Venda",     v:dre.numVendas?R(dre.cmv/dre.numVendas):R(0)},
                  {l:"Desp. / Venda",   v:dre.numVendas?R(dre.totalDesp/dre.numVendas):R(0)},
                ].map((x,i)=>(
                  <div key={i} style={{background:C.bg,borderRadius:10,padding:"10px 12px"}}>
                    <div style={{fontSize:11,color:C.m,marginBottom:3}}>{x.l}</div>
                    <div style={{fontSize:15,fontWeight:700,color:C.t}}>{x.v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Composição visual */}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:20}}>
            <div style={{fontSize:13,fontWeight:700,color:C.t,marginBottom:14}}>📊 Composição da Receita</div>
            {dre.receitaLiq>0
              ? [
                  {l:"CMV",                v:dre.cmv,         c:"#ef4444"},
                  {l:"Despesas Op.",        v:dre.totalDespOp, c:C.y},
                  {l:"Contas Admin.",       v:dre.totalContas, c:C.p},
                  {l:"Lucro Líq.",          v:Math.max(dre.resultado,0), c:C.g},
                ].map((x,i)=>{
                  const pct = dre.receitaLiq>0?(x.v/dre.receitaLiq*100):0;
                  return (
                    <div key={i} style={{marginBottom:10}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                        <span style={{fontSize:12,color:C.s}}>{x.l}</span>
                        <span style={{fontSize:12,fontWeight:700,color:C.t}}>{R(x.v)} <span style={{color:C.m,fontWeight:400}}>({pct.toFixed(1)}%)</span></span>
                      </div>
                      <div style={{height:7,borderRadius:8,background:C.bg,overflow:"hidden"}}>
                        <div style={{height:"100%",borderRadius:8,background:x.c,width:Math.min(pct,100)+"%",transition:"width .4s ease"}}/>
                      </div>
                    </div>
                  );
                })
              : <div style={{color:C.m,textAlign:"center",padding:"20px 0",fontSize:13}}>Sem vendas neste mês</div>}
          </div>

          {(despCatBreak.length>0||contaCatBreak.length>0)&&(
            <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:20}}>
              <div style={{fontSize:13,fontWeight:700,color:C.t,marginBottom:14}}>💸 Detalhamento Despesas</div>
              {[...despCatBreak,...contaCatBreak].map((c,i)=>{
                const pct=dre.totalDesp>0?(c.total/dre.totalDesp*100):0;
                return (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:i%2===0?C.r:C.y,flexShrink:0}}/>
                    <span style={{flex:1,fontSize:12,color:C.s}}>{c.name}</span>
                    <span style={{fontSize:12,fontWeight:700,color:C.t}}>{R(c.total)}</span>
                    <div style={{width:50,height:4,borderRadius:4,background:C.bg,overflow:"hidden"}}>
                      <div style={{height:"100%",borderRadius:4,background:i%2===0?C.r:C.y,width:pct+"%"}}/>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Histórico 6 meses */}
      <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:24}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:20,flexWrap:"wrap"}}>
          <I d={IC.chart} size={16} color={C.o}/>
          <div style={{fontSize:14,fontWeight:800,color:C.t,flex:1}}>Histórico — Últimos 6 Meses</div>
          <div style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
            {[{c:C.o,l:"Receita"},{c:C.b,l:"Lucro Bruto"},{c:C.r,l:"Despesas"},{c:C.g,l:"Resultado"}].map((x,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.s}}>
                <div style={{width:10,height:10,borderRadius:3,background:x.c}}/>
                {x.l}
              </div>
            ))}
          </div>
        </div>
        <div style={{display:"flex",alignItems:"flex-end",gap:10,height:180}}>
          {hist.map((m,i)=>{
            const isAt = m.mes===mesFiltro;
            const hMax = 140;
            const bR   = maxH>0?Math.max(Math.round(m.receitaBruta/maxH*hMax),m.receitaBruta>0?3:0):0;
            const bL   = maxH>0?Math.max(Math.round(Math.max(m.lucroBruto,0)/maxH*hMax),m.lucroBruto>0?3:0):0;
            const bD   = maxH>0?Math.max(Math.round(m.totalDesp/maxH*hMax),m.totalDesp>0?3:0):0;
            const bRs  = m.resultado>0?Math.max(Math.round(m.resultado/maxH*hMax),3):0;
            return (
              <div key={m.mes} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <div style={{display:"flex",alignItems:"flex-end",gap:2,height:hMax}}>
                  {[{h:bR,c:C.o},{h:bL,c:C.b},{h:bD,c:C.r},{h:bRs,c:C.g}].map((b,j)=>(
                    <div key={j} style={{width:9,height:b.h,background:b.c,borderRadius:"3px 3px 0 0",opacity:isAt?1:.6,transition:"height .4s ease",minHeight:0}}/>
                  ))}
                </div>
                <div style={{fontSize:10,color:isAt?C.o:C.m,fontWeight:isAt?700:400,textAlign:"center"}}>{m.label}</div>
                {isAt&&<div style={{width:4,height:4,borderRadius:"50%",background:C.o}}/>}
              </div>
            );
          })}
        </div>
        <div style={{marginTop:16,display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:8}}>
          {hist.map(m=>(
            <div key={m.mes} style={{textAlign:"center"}}>
              <div style={{fontSize:11,fontWeight:700,color:m.resultado>=0?C.g:C.r}}>{R(m.resultado)}</div>
              <div style={{fontSize:10,color:C.m}}>{m.resultado>=0?"lucro":"prejuízo"}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// SIMULADOR DE METAS
// ══════════════════════════════════════════════════════════
function PageSimulador({meta,setMeta,historicoMetas,setHistoricoMetas,sales,contas,despesas,toast}) {
  const [form,setForm] = useState({...meta});
  const [salvo,setSalvo] = useState(false);

  const mesAtual    = thisMonth();
  const custosAdmin = contas.filter(c=>c.mes===mesAtual).reduce((a,c)=>a+c.valor,0)
                    + despesas.filter(d=>d.mes===mesAtual).reduce((a,d)=>a+d.valor,0);

  const vendasMes   = sales.filter(s=>s.date.startsWith(mesAtual));
  const ticketReal  = vendasMes.length ? vendasMes.reduce((a,s)=>a+s.total,0)/vendasMes.length : 0;

  const fat   = parseFloat(form.faturamento)||0;
  const marg  = parseFloat(form.margem)||0;
  const tick  = parseFloat(form.ticket)||0;
  const temDados = fat>0 && tick>0;

  const qtdVendas  = tick>0 ? Math.ceil(fat/tick) : 0;
  // CMV real = faturamento × (1 - margem%)
  const cmvProj    = fat>0 && marg>0 ? fat*(1-(marg/100)) : 0;
  // Resultado = Receita - CMV - Todas as despesas
  const resultado  = fat - cmvProj - custosAdmin;
  const margemLiq  = fat>0 ? (resultado/fat)*100 : 0;

  const metaDiaria  = fat/30;
  const metaSemana  = fat/4.3;
  const vendasDia   = qtdVendas/30;
  const vendasSem   = qtdVendas/4.3;

  function salvar() {
    setMeta({...form});
    // Save to historico - overwrite if same month
    const entrada = {
      mes: mesAtual,
      mesLabel: new Date(mesAtual+"-15").toLocaleDateString("pt-BR",{month:"long",year:"numeric"}),
      faturamento: parseFloat(form.faturamento)||0,
      margem: parseFloat(form.margem)||0,
      ticket: parseFloat(form.ticket)||0,
      custosAdmin,
      resultado: (parseFloat(form.faturamento)||0) - ((parseFloat(form.faturamento)||0)*(1-((parseFloat(form.margem)||0)/100))) - custosAdmin,
      fatReal: vendasMes.reduce((a,s)=>a+s.total,0),
      numVendasReal: vendasMes.length,
      savedAt: new Date().toISOString(),
    };
    setHistoricoMetas(h=>{
      const idx = h.findIndex(x=>x.mes===mesAtual);
      if(idx>=0){const n=[...h];n[idx]=entrada;return n;}
      return [entrada,...h];
    });
    setSalvo(true);
    toast("Meta salva no histórico!");
    setTimeout(()=>setSalvo(false),2000);
  }

  const MCard = ({label,val,sub,c=C.t,bg=C.bg,icon})=>(
    <div style={{background:C.w,borderRadius:16,padding:"16px 18px",border:`1px solid ${C.br}`,display:"flex",alignItems:"flex-start",gap:12}}>
      {icon&&<div style={{width:36,height:36,borderRadius:11,background:bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><I d={icon} size={18} color={c}/></div>}
      <div style={{flex:1}}>
        <div style={{fontSize:11,color:C.m,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:4}}>{label}</div>
        <div style={{fontSize:22,fontWeight:800,color:c,letterSpacing:"-0.02em"}}>{val}</div>
        {sub&&<div style={{fontSize:12,color:C.s,marginTop:3}}>{sub}</div>}
      </div>
    </div>
  );

  return (
    <div style={{padding:"24px 28px",overflowY:"auto",height:"100%",maxWidth:960}}>
      <CabPage icon={IC.target} title="Simulador de Metas" sub={"Mês atual: "+mesAtual}/>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
        <div>
          <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:24,marginBottom:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div style={{fontSize:14,fontWeight:700,color:C.t}}>Parâmetros da Meta</div>
              {ticketReal>0&&<div style={{fontSize:12,color:C.s,background:C.bg,padding:"4px 10px",borderRadius:8}}>Ticket real: <b style={{color:C.o}}>{R(ticketReal)}</b></div>}
            </div>
            <Field label="🎯 Meta de Faturamento (R$)">
              <input type="number" step="0.01" min="0" value={form.faturamento} onChange={e=>setForm(f=>({...f,faturamento:e.target.value}))} placeholder="Ex: 50000,00" style={{...inputS,fontSize:16,fontWeight:600,borderColor:C.o}} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
            <Field label="📦 Margem de Produto (%)">
              <div style={{position:"relative"}}>
                <input type="number" step="0.1" min="0" max="100" value={form.margem} onChange={e=>setForm(f=>({...f,margem:e.target.value}))} placeholder="Ex: 40" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
                <div style={{position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",color:C.m,fontSize:14}}>%</div>
              </div>
              <div style={{fontSize:11,color:C.m,marginTop:5}}>Percentual que sobra após CMV. Tráfego pago vai em Despesas.</div>
            </Field>
            <Field label="🧾 Ticket Médio por Venda (R$)">
              <input type="number" step="0.01" min="0" value={form.ticket} onChange={e=>setForm(f=>({...f,ticket:e.target.value}))} placeholder="Ex: 250,00" style={inputS} onFocus={onFoc} onBlur={onBlr}/>
            </Field>
            <div style={{background:C.yl,borderRadius:12,padding:"10px 14px",marginBottom:14,fontSize:12,color:C.y}}>
              ⚠️ Custos fixos do mês já carregados automaticamente: <b>{R(custosAdmin)}</b> (contas + despesas)
            </div>
            <button onClick={salvar} style={{...btnBase,width:"100%",padding:"13px",background:salvo?`linear-gradient(135deg,${C.g},#15803d)`:`linear-gradient(135deg,${C.o},${C.od})`,color:"#fff",fontSize:15,borderRadius:13,transition:"all .2s"}}>
              <I d={salvo?IC.ok:IC.save} size={16} color="#fff"/>{salvo?"Meta Salva!":"Salvar Meta"}
            </button>
          </div>
          {temDados&&(
            <div style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:24}}>
              <div style={{fontSize:13,fontWeight:700,color:C.t,marginBottom:16}}>📅 Metas por Período</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                {[
                  {p:"Mensal",  fat:R(fat),         vnd:qtdVendas+" vendas"},
                  {p:"Semanal", fat:R(metaSemana),  vnd:Math.ceil(vendasSem)+" vendas/sem"},
                  {p:"Diária",  fat:R(metaDiaria),  vnd:Math.ceil(vendasDia)+" vendas/dia"},
                ].map(m=>(
                  <div key={m.p} style={{background:C.bg,borderRadius:13,padding:"13px 14px",textAlign:"center"}}>
                    <div style={{fontSize:11,color:C.m,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:8}}>{m.p}</div>
                    <div style={{fontSize:18,fontWeight:800,color:C.o}}>{m.fat}</div>
                    <div style={{fontSize:12,color:C.s,marginTop:4}}>{m.vnd}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          {!temDados
            ? <div style={{background:C.w,borderRadius:18,border:`2px dashed ${C.br}`,padding:48,textAlign:"center",color:C.m}}>
                <I d={IC.target} size={48} color={C.br}/>
                <p style={{marginTop:16,fontSize:14}}>Preencha os parâmetros ao lado</p>
              </div>
            : <>
                <div style={{fontSize:13,fontWeight:700,color:C.t,marginBottom:14}}>📊 Resumo da Simulação</div>
                <div style={{display:"grid",gap:10,marginBottom:14}}>
                  <MCard label="Receita Projetada"       val={R(fat)}          c={C.o}  bg={C.ol} icon={IC.trending}/>
                  <MCard label="CMV Projetado"            val={R(cmvProj)}      sub={"margem "+marg+"%"} c={C.r} bg={C.rl} icon={IC.box}/>
                  <MCard label="Despesas + Contas (mês)"  val={R(custosAdmin)}  c={C.p}  bg={C.pl} icon={IC.money}/>
                </div>
                <div style={{background:resultado>=0?C.gl:C.rl,borderRadius:18,padding:20,border:`1px solid ${resultado>=0?"#bbf7d0":"#fecaca"}`,marginBottom:14}}>
                  <div style={{fontSize:11,fontWeight:700,color:resultado>=0?C.g:C.r,textTransform:"uppercase",letterSpacing:".07em",marginBottom:8}}>Resultado Líquido Projetado</div>
                  <div style={{fontSize:36,fontWeight:800,color:resultado>=0?C.g:C.r,letterSpacing:"-0.03em"}}>{R(resultado)}</div>
                  <div style={{fontSize:13,color:resultado>=0?C.g:C.r,marginTop:6}}>Margem: {margemLiq.toFixed(1)}%</div>
                </div>
                <div style={{background:C.w,borderRadius:16,border:`1px solid ${C.br}`,padding:"16px 18px"}}>
                  <div style={{fontSize:13,fontWeight:700,color:C.t,marginBottom:12}}>🛒 Vendas Necessárias</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                    {[
                      {l:"Total no Mês", v:qtdVendas+" vendas", c:C.o},
                      {l:"Por Semana",   v:Math.ceil(vendasSem)+" vendas", c:C.b},
                      {l:"Por Dia",      v:Math.ceil(vendasDia)+" vendas", c:C.g},
                      {l:"Ticket Médio", v:R(tick), c:C.y},
                    ].map((x,i)=>(
                      <div key={i} style={{background:C.bg,borderRadius:12,padding:"11px 13px"}}>
                        <div style={{fontSize:11,color:C.m,marginBottom:3}}>{x.l}</div>
                        <div style={{fontSize:18,fontWeight:800,color:x.c}}>{x.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>}
        </div>
      </div>

      {/* Histórico de Metas */}
      {historicoMetas.length>0&&(
        <div style={{marginTop:28}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
            <I d={IC.receipt} size={18} color={C.o}/>
            <h2 style={{fontSize:16,fontWeight:800,color:C.t}}>Histórico de Metas Estabelecidas</h2>
            <span style={{fontSize:12,color:C.m,background:C.bg,padding:"3px 10px",borderRadius:20}}>{historicoMetas.length} meses</span>
          </div>
          <div style={{display:"grid",gap:12}}>
            {historicoMetas.map((h,i)=>{
              const cmvProj2 = h.faturamento*(1-(h.margem/100));
              const resProj = h.faturamento - cmvProj2 - h.custosAdmin;
              const atingiu = h.fatReal>=h.faturamento;
              const pct = h.faturamento>0?Math.min((h.fatReal/h.faturamento)*100,200):0;
              return (
                <div key={i} style={{background:C.w,borderRadius:18,border:`1px solid ${C.br}`,padding:"18px 22px"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,flexWrap:"wrap",gap:10}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:38,height:38,borderRadius:12,background:atingiu?C.gl:C.yl,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <I d={atingiu?IC.ok:IC.target} size={18} color={atingiu?C.g:C.y}/>
                      </div>
                      <div>
                        <div style={{fontWeight:700,fontSize:15,color:C.t,textTransform:"capitalize"}}>{h.mesLabel}</div>
                        <div style={{fontSize:11,color:C.m}}>Salvo em {new Date(h.savedAt).toLocaleDateString("pt-BR")}</div>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:6}}>
                      <span style={{padding:"4px 12px",borderRadius:20,fontSize:12,fontWeight:700,background:atingiu?C.gl:C.yl,color:atingiu?C.g:C.y}}>
                        {atingiu?"✓ Meta atingida":"Em andamento"}
                      </span>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10,marginBottom:14}}>
                    {[
                      {l:"Meta Fat.",    v:R(h.faturamento), c:C.o},
                      {l:"Fat. Real",    v:R(h.fatReal),     c:h.fatReal>=h.faturamento?C.g:C.r},
                      {l:"Margem",       v:h.margem+"%",     c:C.b},
                      {l:"Ticket Médio", v:R(h.ticket),      c:C.s},
                      {l:"Res. Projetado",v:R(resProj),      c:resProj>=0?C.g:C.r},
                      {l:"Custos Fixos", v:R(h.custosAdmin), c:C.p},
                    ].map((x,j)=>(
                      <div key={j} style={{background:C.bg,borderRadius:11,padding:"10px 12px"}}>
                        <div style={{fontSize:10,color:C.m,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:3}}>{x.l}</div>
                        <div style={{fontSize:15,fontWeight:800,color:x.c}}>{x.v}</div>
                      </div>
                    ))}
                  </div>
                  {h.faturamento>0&&(
                    <div>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.m,marginBottom:4}}>
                        <span>Progresso da meta</span>
                        <span style={{fontWeight:700,color:pct>=100?C.g:C.o}}>{pct.toFixed(1)}%</span>
                      </div>
                      <div style={{height:8,borderRadius:8,background:C.bg,overflow:"hidden"}}>
                        <div style={{height:"100%",borderRadius:8,width:Math.min(pct,100)+"%",
                          background:pct>=100?"linear-gradient(90deg,#16a34a,#15803d)":pct>=75?"linear-gradient(90deg,#ea580c,#c2410c)":"linear-gradient(90deg,#d97706,#b45309)",
                          transition:"width .5s ease"}}/>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Mount to DOM
const _rootEl = document.getElementById('root');
const _root = ReactDOM.createRoot(_rootEl);
_root.render(React.createElement(App));
