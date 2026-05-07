import { useState } from "react";

// ── Sample Data ───────────────────────────────────────────────────────────────

const SAMPLE_DEVICES = [
  { id:1, ip:'10.20.128.100', hostname:'rtr-wan-01.corp.net',   dc:'Cisco IOS',    region:'GEO_1', model:'C1101-4PLTEP', tags:['WAN','Router'],   discovered:'2026-04-18 00:25:55' },
  { id:2, ip:'10.20.128.102', hostname:'rtr-wan-02.corp.net',   dc:'Cisco IOS',    region:'GEO_1', model:'C1101-4PLTEP', tags:['WAN','Router'],   discovered:'2026-04-18 06:31:05' },
  { id:3, ip:'10.20.128.106', hostname:'sw-core-01.corp.net',   dc:'Cisco IOS XE', region:'GEO_1', model:'C9300-48P',    tags:['Core','Switch'],  discovered:'2026-04-18 02:23:42' },
  { id:4, ip:'10.20.128.110', hostname:'sw-dist-01.corp.net',   dc:'Cisco IOS',    region:'GEO_2', model:'C9500-24Y4C', tags:['Dist','Switch'],  discovered:'2026-04-18 01:56:36' },
  { id:5, ip:'10.20.128.114', hostname:'sw-dist-02.corp.net',   dc:'Cisco IOS',    region:'GEO_2', model:'C9500-24Y4C', tags:['Dist','Switch'],  discovered:'2026-04-18 01:00:36' },
  { id:6, ip:'10.20.128.118', hostname:'sw-acc-01.corp.net',    dc:'Cisco IOS XE', region:'GEO_2', model:'C9200-48P',   tags:['Access','Switch'],discovered:'2026-04-17 22:11:05' },
  { id:7, ip:'10.20.128.122', hostname:'sw-acc-02.corp.net',    dc:'Cisco IOS XE', region:'GEO_2', model:'C9200-48P',   tags:['Access','Switch'],discovered:'2026-04-17 23:45:12' },
  { id:8, ip:'10.20.128.126', hostname:'wlc-main-01.corp.net',  dc:'Cisco IOS XE', region:'GEO_3', model:'C9800-L',    tags:['Wireless'],       discovered:'2026-04-16 10:22:30' },
  { id:9, ip:'10.30.10.1',    hostname:'rtr-asr-border.corp.net',dc:'Cisco IOS XR',region:'GEO_3', model:'ASR1001-X',  tags:['Border','Router'],discovered:'2026-04-19 08:00:00' },
  { id:10,ip:'10.30.20.50',   hostname:'sw-mdf-01.corp.net',    dc:'Cisco IOS XE', region:'GEO_2', model:'C3850-48P',  tags:['MDF','Switch'],   discovered:'2026-04-20 06:45:00' },
];

const SAMPLE_TASKS = [
  { id:'GEO1-HC-2204', name:'Full Site Health Check — GEO_1 Routers',     pct:100, by:'admin', started:'2026-04-22 13:00:16 EDT', finished:'2026-04-22 13:40:42 EDT', type:'CLI', subtasks:120, sr:98  },
  { id:'BGP-SWEEP-21', name:'BGP Peer State Sweep — All WAN Edges',        pct:100, by:'admin', started:'2026-04-21 12:55:19 EDT', finished:'2026-04-21 12:35:32 EDT', type:'CLI', subtasks:87,  sr:100 },
  { id:'INT-ERR-007',  name:'Interface Error Counter Audit — Core Layer',  pct:100, by:'admin', started:'2026-04-21 12:33:48 EDT', finished:'2026-04-21 12:54:23 EDT', type:'CLI', subtasks:120, sr:100 },
  { id:'POE-POST-SSC', name:'PoE POST Validation — Access Switch Fleet',   pct:75,  by:'admin', started:'2026-04-21 09:56:03 EDT', finished:'2026-04-21 09:56:17 EDT', type:'CLI', subtasks:120, sr:72  },
  { id:'MEM-AUDIT-22', name:'CPU & Memory Audit — Distribution Layer',     pct:51,  by:'admin', started:'2026-04-21 09:54:58 EDT', finished:'2026-04-21 09:55:54 EDT', type:'CLI', subtasks:120, sr:51  },
  { id:'SDWAN-BFD-03', name:'SD-WAN BFD Session Check — WAN Edge Devices', pct:33,  by:'admin', started:'2026-04-21 09:02:26 EDT', finished:'2026-04-21 09:04:50 EDT', type:'CLI', subtasks:120, sr:31  },
];

const INIT_CALLBACKS = [
  { id:1, name:'Health Checker',     description:'Full IOS/IOS-XE health check: CPU, memory, interfaces, BGP neighbors, PoE, stack, crash files.', type:'Clinician' },
  { id:2, name:'BGP State Sweep',    description:'Checks BGP peer states across all router types (IOS, IOS XE, IOS XR, SD-WAN).', type:'Clinician' },
  { id:3, name:'Interface Error Sweep', description:'Collects interface error/drop counters and flags any non-zero entries.', type:'Clinician' },
  { id:4, name:'Config Diff',        description:'Compares startup vs running config and alerts on differences > 150 bytes.', type:'Clinician' },
  { id:5, name:'CPU & Memory Audit', description:'Reports CPU utilization and Processor Pool memory across all device types.', type:'Clinician' },
];

const INIT_BACKUPS = [
  { id:'bk001', hostname:'sw-core-01.corp.net',    ip:'10.20.128.106', dc:'Cisco IOS XE', status:'active',  attempt:'2026-04-24 08:01:02', scm:'2026-04-24 08:01:03', max:30 },
  { id:'bk002', hostname:'rtr-wan-01.corp.net',    ip:'10.20.128.100', dc:'Cisco IOS',    status:'active',  attempt:'2026-04-23 07:23:41', scm:'2026-04-23 07:23:42', max:30 },
  { id:'bk003', hostname:'sw-dist-01.corp.net',    ip:'10.20.128.110', dc:'Cisco IOS',    status:'active',  attempt:'2026-04-24 08:08:47', scm:'2026-04-24 08:08:48', max:30 },
  { id:'bk004', hostname:'sw-dist-02.corp.net',    ip:'10.20.128.114', dc:'Cisco IOS',    status:'active',  attempt:'2026-04-24 08:08:09', scm:'2026-04-24 08:08:10', max:30 },
  { id:'bk005', hostname:'sw-acc-01.corp.net',     ip:'10.20.128.118', dc:'Cisco IOS XE', status:'active',  attempt:'2026-04-22 08:02:11', scm:'2026-04-22 08:02:12', max:30 },
  { id:'bk006', hostname:'wlc-main-01.corp.net',   ip:'10.20.128.126', dc:'Cisco IOS XE', status:'failed',  attempt:'2026-04-24 08:00:49', scm:'2026-04-23 08:00:50', max:30 },
  { id:'bk007', hostname:'rtr-asr-border.corp.net',ip:'10.30.10.1',    dc:'Cisco IOS XR', status:'active',  attempt:'2026-04-24 08:00:09', scm:'2026-04-24 08:00:10', max:30 },
  { id:'bk008', hostname:'sw-mdf-01.corp.net',     ip:'10.30.20.50',   dc:'Cisco IOS XE', status:'active',  attempt:'2026-04-24 08:00:11', scm:'2026-04-24 08:00:11', max:30 },
];

// ── Theme ─────────────────────────────────────────────────────────────────────
const C = {
  sidebar:'#0f1b2d', sidebarHov:'rgba(255,255,255,0.07)', sidebarAct:'rgba(0,188,180,0.18)',
  accent:'#00bcb4', accentD:'#009b94',
  bg:'#f0f2f5', card:'#ffffff', border:'#e1e4e8',
  text:'#1a202c', muted:'#6b7280',
  success:'#16a34a', successBg:'#f0fdf4',
  warning:'#d97706', warningBg:'#fffbeb',
  danger:'#dc2626',  dangerBg:'#fef2f2',
  info:'#2563eb',
};

const srColor = r => r >= 90 ? C.success : r >= 60 ? C.warning : C.danger;
const srBg    = r => r >= 90 ? C.successBg : r >= 60 ? C.warningBg : C.dangerBg;
const row = (al='center', jc='flex-start', gap=0) => ({ display:'flex', alignItems:al, justifyContent:jc, gap });

// ── Shared UI ─────────────────────────────────────────────────────────────────
const Btn = ({ children, onClick, variant='accent', disabled, style={} }) => {
  const bg = variant==='accent' ? C.accent : variant==='success' ? C.success : variant==='danger' ? C.danger : 'transparent';
  const cl = variant==='accent'||variant==='success'||variant==='danger' ? '#fff' : C.muted;
  const bd = variant==='ghost' ? `1px solid ${C.border}` : 'none';
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ background:bg, color:cl, border:bd, borderRadius:6, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:disabled?'not-allowed':'pointer', opacity:disabled?0.45:1, whiteSpace:'nowrap', ...style }}>
      {children}
    </button>
  );
};

const Tag = ({ label, color='purple' }) => {
  const map = { purple:['#ede9fe','#5b21b6'], green:['#dcfce7','#15803d'], amber:['#fef3c7','#92400e'], blue:['#dbeafe','#1e40af'], teal:['#ccfbf1','#0f766e'], red:['#fee2e2','#991b1b'] };
  const [bg, fg] = map[color] || map.purple;
  return <span style={{ background:bg, color:fg, borderRadius:4, padding:'2px 7px', fontSize:11, fontWeight:500, whiteSpace:'nowrap' }}>{label}</span>;
};

const THead = ({ cols }) => (
  <thead>
    <tr style={{ background:'#f8fafc' }}>
      {cols.map(c => <th key={c} style={{ padding:'9px 12px', textAlign:'left', fontWeight:500, color:C.muted, borderBottom:`1px solid ${C.border}`, whiteSpace:'nowrap', fontSize:12 }}>{c}</th>)}
    </tr>
  </thead>
);

// Small toast-like notice
function Notice({ msg, type='success', onClose }) {
  const bg = type==='success' ? C.successBg : type==='error' ? C.dangerBg : C.warningBg;
  const cl = type==='success' ? C.success  : type==='error' ? C.danger   : C.warning;
  return (
    <div style={{ position:'fixed', top:18, right:22, zIndex:9000, background:bg, border:`1px solid ${cl}`, borderRadius:8,
      padding:'10px 18px', fontSize:13, color:cl, fontWeight:600, display:'flex', alignItems:'center', gap:10, boxShadow:'0 4px 16px rgba(0,0,0,0.1)' }}>
      {msg}
      <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:cl, fontSize:16, lineHeight:1 }}>✕</button>
    </div>
  );
}

// ── Login ─────────────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const submit = () => {
    if (!u.trim() || !p.trim()) { setErr('Username and passphrase are required.'); return; }
    onLogin();
  };
  const inp = { width:'100%', background:'rgba(255,255,255,0.09)', border:'0.5px solid rgba(255,255,255,0.15)', borderRadius:7, padding:'11px 13px', color:'#fff', fontSize:13, outline:'none', fontFamily:'inherit', boxSizing:'border-box' };

  return (
    <div style={{ minHeight:'100vh', background:'#0b1624', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontFamily:'system-ui,sans-serif' }}>
      <div style={{ position:'fixed', inset:0, background:'radial-gradient(ellipse 60% 50% at 20% 40%, rgba(0,188,180,0.1) 0%, transparent 60%), radial-gradient(ellipse 50% 60% at 80% 70%, rgba(37,99,235,0.08) 0%, transparent 60%)', pointerEvents:'none' }} />
      {/* Logo */}
      <div style={{ marginBottom:32, textAlign:'center', zIndex:1 }}>
        <div style={{ ...row('center','center',10), marginBottom:6 }}>
          <div style={{ width:38, height:38, borderRadius:9, background:C.accent, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ color:'#fff', fontSize:20, fontWeight:800, letterSpacing:-1 }}>E</span>
          </div>
          <span style={{ color:'#fff', fontSize:23, fontWeight:700, letterSpacing:-0.5 }}>EXTRACTOR</span>
        </div>
        <div style={{ color:'rgba(255,255,255,0.35)', fontSize:11, letterSpacing:3, textTransform:'uppercase' }}>Network Health Check Runner</div>
      </div>
      {/* Card */}
      <div style={{ background:'rgba(255,255,255,0.04)', border:'0.5px solid rgba(255,255,255,0.1)', borderRadius:14, padding:'30px 34px', width:330, zIndex:1, backdropFilter:'blur(12px)' }}>
        <div style={{ color:'rgba(255,255,255,0.5)', fontSize:12, marginBottom:20, textAlign:'center', letterSpacing:0.3 }}>Login to EXTRACTOR</div>
        <div style={{ color:'rgba(255,255,255,0.45)', fontSize:11, marginBottom:4 }}>* Username</div>
        <input value={u} onChange={e=>setU(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} style={{ ...inp, marginBottom:14 }} />
        <div style={{ color:'rgba(255,255,255,0.45)', fontSize:11, marginBottom:4 }}>* Passphrase</div>
        <input type="password" value={p} onChange={e=>setP(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} style={{ ...inp, marginBottom:14 }} />
        {err && <div style={{ color:'#f87171', fontSize:12, marginBottom:10 }}>{err}</div>}
        <button onClick={submit} style={{ width:'100%', background:C.accent, border:'none', borderRadius:7, padding:11, color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer', letterSpacing:0.2 }}>Submit</button>
        <div style={{ marginTop:16, textAlign:'center', color:'rgba(255,255,255,0.2)', fontSize:11 }}>Powered by FastAPI · SQLite · Netmiko</div>
      </div>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
const NAV = [
  { id:'tasks',     icon:'≡', label:'Tasks' },
  { id:'inventory', icon:'⊟', label:'Inventory' },
  { id:'callbacks', icon:'⟳', label:'Callbacks' },
  { id:'backup',    icon:'⊙', label:'Backup' },
];

function SItem({ item, active, onClick }) {
  const [h, setH] = useState(false);
  return (
    <div onClick={() => onClick(item.id)} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ ...row('center','flex-start',10), padding:'10px 14px', borderRadius:7, margin:'2px 8px', cursor:'pointer',
        background: active ? C.sidebarAct : h ? C.sidebarHov : 'transparent',
        color: active ? C.accent : 'rgba(255,255,255,0.65)',
        borderLeft: active ? `3px solid ${C.accent}` : '3px solid transparent',
        transition:'all 0.14s', fontSize:13 }}>
      <span style={{ fontSize:16, width:18, textAlign:'center' }}>{item.icon}</span>
      <span>{item.label}</span>
    </div>
  );
}

function Sidebar({ cur, onNav }) {
  const [hCred, setHCred] = useState(false);
  return (
    <div style={{ width:196, background:C.sidebar, display:'flex', flexDirection:'column', flexShrink:0, borderRight:'1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ padding:'16px 14px 12px', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ ...row('center','flex-start',8) }}>
          <div style={{ width:28, height:28, borderRadius:7, background:C.accent, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ color:'#fff', fontWeight:800, fontSize:14 }}>E</span>
          </div>
          <span style={{ color:'#fff', fontWeight:700, fontSize:14, letterSpacing:-0.3 }}>EXTRACTOR</span>
        </div>
        <div style={{ color:'rgba(255,255,255,0.25)', fontSize:10, marginTop:5, letterSpacing:1.2, textTransform:'uppercase', paddingLeft:36 }}>v1.0.0</div>
      </div>
      <div style={{ flex:1, paddingTop:8, overflowY:'auto' }}>
        <div style={{ color:'rgba(255,255,255,0.22)', fontSize:10, letterSpacing:1.2, textTransform:'uppercase', padding:'8px 16px 4px' }}>Navigation</div>
        {NAV.map(n => <SItem key={n.id} item={n} active={cur===n.id} onClick={onNav} />)}
      </div>
      <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', padding:'6px 0 10px' }}>
        <div onClick={() => onNav('profile')} onMouseEnter={() => setHCred(true)} onMouseLeave={() => setHCred(false)}
          style={{ ...row('center','flex-start',10), padding:'10px 14px', borderRadius:7, margin:'2px 8px', cursor:'pointer',
            background: cur==='profile' ? C.sidebarAct : hCred ? C.sidebarHov : 'transparent',
            color: cur==='profile' ? C.accent : 'rgba(255,255,255,0.55)', borderLeft: cur==='profile'?`3px solid ${C.accent}`:'3px solid transparent', fontSize:13 }}>
          <span style={{ fontSize:14, width:18, textAlign:'center' }}>◉</span>
          <span>Credentials</span>
        </div>
      </div>
    </div>
  );
}

// ── Top Bar ───────────────────────────────────────────────────────────────────
function TopBar({ view, onProfile, onLogout }) {
  const [open, setOpen] = useState(false);
  const labels = { tasks:'My Tasks', inventory:'Inventory', callbacks:'Callbacks', backup:'Backup', profile:'Profile' };
  return (
    <div style={{ height:46, background:'#fff', borderBottom:`1px solid ${C.border}`, ...row('center','space-between',0), padding:'0 18px', flexShrink:0 }}>
      <div style={{ ...row('center','flex-start',6), fontSize:12, color:C.muted }}>
        <span>Home</span><span style={{ margin:'0 4px' }}>›</span>
        <span style={{ color:C.text, fontWeight:500 }}>{labels[view] || view}</span>
      </div>
      <div style={{ position:'relative' }}>
        <div onClick={() => setOpen(o=>!o)} style={{ ...row('center','center',6), cursor:'pointer' }}>
          <div style={{ width:30, height:30, borderRadius:'50%', background:C.accent, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:12, fontWeight:700 }}>A</div>
          <span style={{ fontSize:12, color:C.text, fontWeight:500 }}>admin</span>
        </div>
        {open && (
          <div style={{ position:'absolute', top:38, right:0, background:'#fff', border:`1px solid ${C.border}`, borderRadius:9, boxShadow:'0 6px 20px rgba(0,0,0,0.12)', zIndex:500, minWidth:148, overflow:'hidden' }}>
            {[['◉ Profile', onProfile], ['⏻ Logout', onLogout]].map(([l, fn], i) => (
              <div key={l} onClick={() => { fn(); setOpen(false); }}
                style={{ padding:'10px 14px', fontSize:13, cursor:'pointer', color: i===1 ? C.danger : C.text, borderBottom: i===0 ? `1px solid ${C.border}` : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background='#f9fafb'} onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                {l}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
function TasksView({ tasks, setTasks, onNewTask }) {
  const [tab, setTab]       = useState('my');
  const [search, setSearch] = useState('');
  const [sel, setSel]       = useState(null);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState(null);

  const filtered = tasks.filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()));

  const handleExport = async (taskId) => {
    setExporting(true);
    try {
      const res = await fetch(`http://localhost:8000/api/export/excel?task_id=${taskId}`);
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `EXTRACTOR_${taskId}_${new Date().toISOString().slice(0,10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice({ msg:'✓ Excel report downloaded!', type:'success' });
    } catch {
      setNotice({ msg:'⚠ Backend not running — start main.py on port 8000', type:'error' });
    } finally {
      setExporting(false);
      setTimeout(() => setNotice(null), 4000);
    }
  };

  return (
    <div>
      {notice && <Notice msg={notice.msg} type={notice.type} onClose={() => setNotice(null)} />}
      <div style={{ ...row('center','space-between',0), marginBottom:14 }}>
        <div style={{ ...row('center','flex-start',0) }}>
          {[['my','My Tasks'],['system','System Tasks'],['all','All Tasks']].map(([id,label]) => (
            <button key={id} onClick={() => setTab(id)} style={{ background:'none', border:'none', borderBottom: tab===id ? `2px solid ${C.accent}` : '2px solid transparent', color: tab===id ? C.accent : C.muted, padding:'4px 12px 6px', fontSize:12, fontWeight: tab===id ? 600 : 400, cursor:'pointer' }}>{label}</button>
          ))}
        </div>
        <div style={{ ...row('center','flex-end',8) }}>
          <Btn onClick={onNewTask}>+ New Task</Btn>
          <Btn variant="ghost" style={{ color:C.danger, border:`1px solid ${C.danger}`, background:C.dangerBg }}>Delete All</Btn>
        </div>
      </div>

      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, overflow:'hidden' }}>
        <div style={{ ...row('center','space-between',0), padding:'10px 14px', borderBottom:`1px solid ${C.border}` }}>
          <span style={{ fontSize:12, color:C.muted }}>Show <select style={{ margin:'0 4px', fontSize:12, border:`1px solid ${C.border}`, borderRadius:4 }}><option>10</option><option>25</option></select> entries</span>
          <input placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} style={{ border:`1px solid ${C.border}`, borderRadius:6, padding:'5px 10px', fontSize:12, outline:'none', width:220 }} />
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <THead cols={['Task Name','Progress','Created By','Time Started','Time Finished','Type','Subtasks','Success Rate']} />
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} onClick={() => setSel(sel?.id===t.id ? null : t)}
                  style={{ cursor:'pointer', background:sel?.id===t.id ? '#f0faf9' : 'transparent', borderBottom:`1px solid ${C.border}` }}
                  onMouseEnter={e=>{if(sel?.id!==t.id)e.currentTarget.style.background='#fafbfc'}}
                  onMouseLeave={e=>{e.currentTarget.style.background=sel?.id===t.id?'#f0faf9':'transparent'}}>
                  <td style={{ padding:'9px 12px', color:C.info, fontWeight:600, maxWidth:280, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.name}</td>
                  <td style={{ padding:'9px 12px', minWidth:130 }}>
                    <div style={{ ...row('center','flex-start',6) }}>
                      <div style={{ flex:1, height:6, background:'#e5e7eb', borderRadius:3, overflow:'hidden' }}>
                        <div style={{ width:`${t.pct}%`, height:'100%', background:srColor(t.sr), borderRadius:3 }} />
                      </div>
                      <span style={{ fontSize:11, color:srColor(t.sr), fontWeight:700, minWidth:32 }}>{t.pct}%</span>
                    </div>
                  </td>
                  <td style={{ padding:'9px 12px', color:C.muted }}>{t.by}</td>
                  <td style={{ padding:'9px 12px', color:C.muted, whiteSpace:'nowrap' }}>{t.started}</td>
                  <td style={{ padding:'9px 12px', color:C.muted, whiteSpace:'nowrap' }}>{t.finished}</td>
                  <td style={{ padding:'9px 12px' }}><Tag label={t.type} color="blue" /></td>
                  <td style={{ padding:'9px 12px' }}><span style={{ background:'#f1f5f9', borderRadius:4, padding:'2px 8px', fontSize:11 }}>{t.subtasks}</span></td>
                  <td style={{ padding:'9px 12px' }}><span style={{ background:srBg(t.sr), color:srColor(t.sr), borderRadius:4, padding:'2px 8px', fontSize:11, fontWeight:700 }}>{t.sr}%</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {sel && (
        <div style={{ marginTop:14, background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
          <div style={{ ...row('center','space-between',0), marginBottom:14 }}>
            <div style={{ fontWeight:700, fontSize:14, color:C.text }}>{sel.name}</div>
            <div style={{ ...row('center','flex-end',8) }}>
              <Btn>↺ Run Again</Btn>
              <Btn variant="ghost" onClick={() => handleExport(sel.id)} disabled={exporting}
                style={{ color:C.success, border:`1px solid ${C.success}`, background:C.successBg }}>
                {exporting ? '⏳ Exporting…' : '↓ Export Excel'}
              </Btn>
              <Btn variant="ghost" onClick={() => setSel(null)}>✕</Btn>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:12 }}>
            {[['Success Rate', sel.sr+'%', srColor(sel.sr)], ['Subtasks', sel.subtasks, C.info], ['Type', sel.type, C.muted], ['Progress', sel.pct+'%', C.accent]].map(([l,v,col]) => (
              <div key={l} style={{ background:'#f8fafc', borderRadius:8, padding:'10px 12px' }}>
                <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>{l}</div>
                <div style={{ fontSize:17, fontWeight:700, color:col }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize:12, color:C.muted }}>Started: {sel.started} · Finished: {sel.finished} · Created by: {sel.by}</div>
        </div>
      )}
    </div>
  );
}

// ── Inventory ─────────────────────────────────────────────────────────────────
function InventoryView({ devices, setDevices }) {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [nd, setNd] = useState({ ip:'', hostname:'', dc:'Cisco IOS', region:'GEO_1', model:'', tags:'' });
  const filtered = devices.filter(d => !search || d.ip.includes(search) || d.hostname.toLowerCase().includes(search.toLowerCase()));

  const addDevice = () => {
    if (!nd.ip || !nd.hostname) return;
    setDevices(p => [...p, { ...nd, id:p.length+1, tags:nd.tags.split(',').map(s=>s.trim()).filter(Boolean), discovered:new Date().toLocaleString() }]);
    setNd({ ip:'', hostname:'', dc:'Cisco IOS', region:'GEO_1', model:'', tags:'' });
    setShowAdd(false);
  };

  const removeDevice = (id) => setDevices(p => p.filter(d => d.id !== id));

  const finp = { border:`1px solid ${C.border}`, borderRadius:6, padding:'7px 10px', fontSize:12, outline:'none', width:'100%', boxSizing:'border-box' };

  return (
    <div>
      <div style={{ ...row('center','space-between',0), marginBottom:14 }}>
        <div style={{ fontWeight:700, fontSize:15 }}>⊟ Inventory</div>
        <Btn onClick={() => setShowAdd(s => !s)}>+ New</Btn>
      </div>

      {showAdd && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:16, marginBottom:14 }}>
          <div style={{ fontWeight:600, fontSize:13, marginBottom:12 }}>Add Device</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:12 }}>
            {[['IP Address','ip','text'],['Hostname','hostname','text'],['Model','model','text'],['Region','region','text'],['Tags (comma sep.)','tags','text']].map(([l,k,tp]) => (
              <div key={k}>
                <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>{l}</div>
                <input type={tp} value={nd[k]} onChange={e=>setNd(p=>({...p,[k]:e.target.value}))} style={finp} />
              </div>
            ))}
            <div>
              <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>Device Class</div>
              <select value={nd.dc} onChange={e=>setNd(p=>({...p,dc:e.target.value}))} style={{ ...finp, background:'#fff' }}>
                {['Cisco IOS','Cisco IOS XE','Cisco IOS XR','Cisco NX-OS','Cisco ASA'].map(o=><option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div style={{ ...row('center','flex-end',8) }}>
            <Btn variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Btn>
            <Btn onClick={addDevice}>Save Device</Btn>
          </div>
        </div>
      )}

      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, overflow:'hidden' }}>
        <div style={{ ...row('center','space-between',0), padding:'10px 14px', borderBottom:`1px solid ${C.border}` }}>
          <span style={{ fontSize:12, color:C.muted }}>Show <select style={{ margin:'0 4px', fontSize:12, border:`1px solid ${C.border}`, borderRadius:4 }}><option>10</option><option>25</option></select> entries</span>
          <input placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} style={{ border:`1px solid ${C.border}`, borderRadius:6, padding:'5px 10px', fontSize:12, outline:'none', width:170 }} />
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <THead cols={['Host (FQDN)','Hostname','Device Class','Region','Model','Tags','Discovered','']} />
            <tbody>
              {filtered.map(d => (
                <tr key={d.id} style={{ borderBottom:`1px solid ${C.border}` }} onMouseEnter={e=>e.currentTarget.style.background='#fafbfc'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                  <td style={{ padding:'9px 12px', color:C.info, fontWeight:500 }}>{d.ip}</td>
                  <td style={{ padding:'9px 12px' }}>{d.hostname}</td>
                  <td style={{ padding:'9px 12px' }}><Tag label={d.dc} color="green" /></td>
                  <td style={{ padding:'9px 12px' }}><Tag label={d.region} color="amber" /></td>
                  <td style={{ padding:'9px 12px', color:C.muted }}>{d.model}</td>
                  <td style={{ padding:'9px 12px' }}><div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>{d.tags.map(t => <Tag key={t} label={t} color="purple" />)}</div></td>
                  <td style={{ padding:'9px 12px', color:C.muted, whiteSpace:'nowrap' }}>{d.discovered}</td>
                  <td style={{ padding:'9px 6px' }}>
                    <button onClick={() => removeDevice(d.id)} style={{ background:C.dangerBg, color:C.danger, border:'none', borderRadius:5, padding:'3px 9px', fontSize:11, fontWeight:600, cursor:'pointer' }}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Callbacks ─────────────────────────────────────────────────────────────────
function CallbacksView({ callbacks, setCallbacks }) {
  const [search, setSearch]   = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // null = new, object = editing
  const [form, setForm]       = useState({ name:'', description:'', type:'Clinician' });
  const [notice, setNotice]   = useState(null);

  const filtered = callbacks.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase()));

  const openNew = () => {
    setEditing(null);
    setForm({ name:'', description:'', type:'Clinician' });
    setShowForm(true);
  };

  const openEdit = (cb) => {
    setEditing(cb);
    setForm({ name:cb.name, description:cb.description, type:cb.type });
    setShowForm(true);
  };

  const saveCallback = () => {
    if (!form.name.trim()) return;
    if (editing) {
      setCallbacks(p => p.map(c => c.id===editing.id ? { ...c, ...form } : c));
      setNotice({ msg:`✓ Callback "${form.name}" updated`, type:'success' });
    } else {
      const next = { id: Date.now(), ...form };
      setCallbacks(p => [...p, next]);
      setNotice({ msg:`✓ Callback "${form.name}" created`, type:'success' });
    }
    setShowForm(false);
    setTimeout(() => setNotice(null), 3000);
  };

  const deleteCallback = (cb) => {
    if (!window.confirm(`Delete callback "${cb.name}"?`)) return;
    setCallbacks(p => p.filter(c => c.id !== cb.id));
    setNotice({ msg:`Callback "${cb.name}" deleted`, type:'error' });
    setTimeout(() => setNotice(null), 3000);
  };

  const finp = { border:`1px solid ${C.border}`, borderRadius:6, padding:'8px 11px', fontSize:13, outline:'none', width:'100%', boxSizing:'border-box', fontFamily:'inherit' };

  return (
    <div>
      {notice && <Notice msg={notice.msg} type={notice.type} onClose={() => setNotice(null)} />}
      <div style={{ ...row('center','space-between',0), marginBottom:14 }}>
        <div style={{ fontWeight:700, fontSize:15 }}>⟳ Callbacks</div>
        <div style={{ ...row('center','flex-end',8) }}>
          <Btn onClick={openNew}>+ New Callback</Btn>
          <Btn variant="ghost">Filter Type Labels</Btn>
        </div>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:18, marginBottom:14 }}>
          <div style={{ fontWeight:600, fontSize:13, marginBottom:14 }}>{editing ? `Edit: ${editing.name}` : 'New Callback'}</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
            <div>
              <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>Name *</div>
              <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} style={finp} placeholder="e.g. BGP State Check" />
            </div>
            <div>
              <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>Type</div>
              <select value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))} style={{ ...finp, background:'#fff' }}>
                {['Clinician','Climber','Inspector','Auditor'].map(o=><option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>Description</div>
            <textarea value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={3}
              style={{ ...finp, resize:'vertical', fontFamily:'inherit', fontSize:12 }} placeholder="Brief description of what this callback does…" />
          </div>
          <div style={{ ...row('center','flex-end',8) }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={saveCallback} disabled={!form.name.trim()}>{editing ? 'Update' : 'Create Callback'}</Btn>
          </div>
        </div>
      )}

      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, overflow:'hidden' }}>
        <div style={{ ...row('center','space-between',0), padding:'10px 14px', borderBottom:`1px solid ${C.border}` }}>
          <span style={{ fontSize:12, color:C.muted }}>Show <select style={{ margin:'0 4px', fontSize:12, border:`1px solid ${C.border}`, borderRadius:4 }}><option>10</option><option>25</option></select> entries · {filtered.length} total</span>
          <input placeholder="Search callbacks…" value={search} onChange={e=>setSearch(e.target.value)} style={{ border:`1px solid ${C.border}`, borderRadius:6, padding:'5px 10px', fontSize:12, outline:'none', width:200 }} />
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
          <THead cols={['','Name','Description','Type','Actions']} />
          <tbody>
            {filtered.map(cb => (
              <tr key={cb.id} style={{ borderBottom:`1px solid ${C.border}` }} onMouseEnter={e=>e.currentTarget.style.background='#fafbfc'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                <td style={{ padding:'9px 12px' }}><span style={{ color:C.success, fontSize:14 }}>●</span></td>
                <td style={{ padding:'9px 12px', fontWeight:600 }}>{cb.name}</td>
                <td style={{ padding:'9px 12px', color:C.muted, maxWidth:340, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{cb.description}</td>
                <td style={{ padding:'9px 12px' }}><Tag label={cb.type} color="amber" /></td>
                <td style={{ padding:'9px 12px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    <button onClick={() => openEdit(cb)}
                      style={{ background:'#eff6ff', color:C.info, border:'none', borderRadius:5, padding:'4px 10px', fontSize:11, fontWeight:600, cursor:'pointer' }}>Edit</button>
                    <button onClick={() => deleteCallback(cb)}
                      style={{ background:C.dangerBg, color:C.danger, border:'none', borderRadius:5, padding:'4px 10px', fontSize:11, fontWeight:600, cursor:'pointer' }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} style={{ padding:'28px', textAlign:'center', color:C.muted, fontSize:13 }}>No callbacks found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Backup ────────────────────────────────────────────────────────────────────
function BackupView({ backups, setBackups }) {
  const [tab, setTab]         = useState(0);
  const [search, setSearch]   = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [running, setRunning] = useState({});
  const [notice, setNotice]   = useState(null);
  const [nd, setNd] = useState({ hostname:'', ip:'', dc:'Cisco IOS XE', max:30 });

  const filtered = backups.filter(b => !search || b.hostname.toLowerCase().includes(search.toLowerCase()) || b.ip.includes(search));

  const runBackup = (id) => {
    setRunning(p => ({ ...p, [id]:true }));
    setTimeout(() => {
      const now = new Date().toLocaleString('sv-SE').replace('T',' ');
      setBackups(p => p.map(b => b.id===id ? { ...b, status:'active', attempt:now, scm:now } : b));
      setRunning(p => ({ ...p, [id]:false }));
      setNotice({ msg:'✓ Backup completed successfully', type:'success' });
      setTimeout(() => setNotice(null), 3000);
    }, 1800);
  };

  const deleteBackup = (id) => {
    setBackups(p => p.filter(b => b.id !== id));
    setNotice({ msg:'Backup entry removed', type:'error' });
    setTimeout(() => setNotice(null), 3000);
  };

  const addBackup = () => {
    if (!nd.hostname || !nd.ip) return;
    const now = new Date().toLocaleString('sv-SE').replace('T',' ');
    const entry = { id:`bk${Date.now()}`, ...nd, status:'active', attempt:now, scm:now };
    setBackups(p => [...p, entry]);
    setNd({ hostname:'', ip:'', dc:'Cisco IOS XE', max:30 });
    setShowAdd(false);
    setNotice({ msg:`✓ "${nd.hostname}" added to backup`, type:'success' });
    setTimeout(() => setNotice(null), 3000);
  };

  const finp = { border:`1px solid ${C.border}`, borderRadius:6, padding:'7px 10px', fontSize:12, outline:'none', width:'100%', boxSizing:'border-box' };

  return (
    <div>
      {notice && <Notice msg={notice.msg} type={notice.type} onClose={() => setNotice(null)} />}
      <div style={{ ...row('center','space-between',0), marginBottom:10 }}>
        <div style={{ fontWeight:700, fontSize:15 }}>⊙ Backup</div>
        <div style={{ ...row('center','flex-end',8) }}>
          <Btn onClick={() => setShowAdd(s=>!s)}>+ Add Device</Btn>
          <Btn onClick={() => {
            backups.forEach(b => runBackup(b.id));
            setNotice({ msg:`⏳ Running backup on all ${backups.length} devices…`, type:'success' });
            setTimeout(() => setNotice(null), 4000);
          }}>▶ Backup All Now</Btn>
        </div>
      </div>

      {/* Add Backup Form */}
      {showAdd && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:16, marginBottom:14 }}>
          <div style={{ fontWeight:600, fontSize:13, marginBottom:12 }}>Add Device to Backup</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:10, marginBottom:12 }}>
            <div>
              <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>Hostname *</div>
              <input value={nd.hostname} onChange={e=>setNd(p=>({...p,hostname:e.target.value}))} style={finp} placeholder="sw-core-01.corp.net" />
            </div>
            <div>
              <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>IP Address *</div>
              <input value={nd.ip} onChange={e=>setNd(p=>({...p,ip:e.target.value}))} style={finp} placeholder="10.0.0.1" />
            </div>
            <div>
              <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>Device Class</div>
              <select value={nd.dc} onChange={e=>setNd(p=>({...p,dc:e.target.value}))} style={{ ...finp, background:'#fff' }}>
                {['Cisco IOS','Cisco IOS XE','Cisco IOS XR','Cisco NX-OS','Cisco ASA'].map(o=><option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>Max Backups</div>
              <input type="number" value={nd.max} onChange={e=>setNd(p=>({...p,max:Number(e.target.value)}))} style={finp} />
            </div>
          </div>
          <div style={{ ...row('center','flex-end',8) }}>
            <Btn variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Btn>
            <Btn onClick={addBackup} disabled={!nd.hostname||!nd.ip}>Add & Schedule</Btn>
          </div>
        </div>
      )}

      <div style={{ ...row('center','flex-start',0), marginBottom:12, borderBottom:`1px solid ${C.border}` }}>
        {['Inventory','Difference','Reports','Settings'].map((t,i) => (
          <button key={t} onClick={()=>setTab(i)} style={{ background:'none', border:'none', borderBottom: tab===i ? `2px solid ${C.accent}` : '2px solid transparent', color: tab===i ? C.accent : C.muted, padding:'8px 14px', fontSize:12, fontWeight: tab===i?600:400, cursor:'pointer' }}>{t}</button>
        ))}
      </div>

      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, overflow:'hidden' }}>
        <div style={{ ...row('center','space-between',0), padding:'10px 14px', borderBottom:`1px solid ${C.border}` }}>
          <span style={{ fontSize:12, color:C.muted }}>Show <select style={{ margin:'0 4px', fontSize:12, border:`1px solid ${C.border}`, borderRadius:4 }}><option>10</option><option>25</option></select> entries · {filtered.length} devices</span>
          <input placeholder="Search hostname or IP…" value={search} onChange={e=>setSearch(e.target.value)} style={{ border:`1px solid ${C.border}`, borderRadius:6, padding:'5px 10px', fontSize:12, outline:'none', width:200 }} />
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <THead cols={['Hostname','Device Class','IP Address','Status','Last Backup Attempt','Last Backup SCM','Max','Actions']} />
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} style={{ borderBottom:`1px solid ${C.border}` }} onMouseEnter={e=>e.currentTarget.style.background='#fafbfc'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                  <td style={{ padding:'9px 12px', color:C.info, fontWeight:500 }}>{b.hostname}</td>
                  <td style={{ padding:'9px 12px' }}><Tag label={b.dc} color="green" /></td>
                  <td style={{ padding:'9px 12px', color:C.muted, fontFamily:'monospace' }}>{b.ip}</td>
                  <td style={{ padding:'9px 12px' }}>
                    {running[b.id]
                      ? <span style={{ color:C.warning, fontSize:11, fontWeight:600 }}>⏳ Running…</span>
                      : <span style={{ background: b.status==='active'?C.successBg:C.dangerBg, color:b.status==='active'?C.success:C.danger, borderRadius:4, padding:'2px 8px', fontSize:11, fontWeight:600 }}>{b.status}</span>
                    }
                  </td>
                  <td style={{ padding:'9px 12px', color:C.muted, whiteSpace:'nowrap' }}>{b.attempt}</td>
                  <td style={{ padding:'9px 12px', color:C.muted, whiteSpace:'nowrap' }}>{b.scm}</td>
                  <td style={{ padding:'9px 12px', textAlign:'center' }}><span style={{ background:'#f1f5f9', borderRadius:4, padding:'2px 8px', fontSize:11 }}>{b.max}</span></td>
                  <td style={{ padding:'9px 6px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => runBackup(b.id)} disabled={!!running[b.id]}
                        style={{ background:'#eff6ff', color:C.info, border:'none', borderRadius:5, padding:'4px 10px', fontSize:11, fontWeight:600, cursor:running[b.id]?'not-allowed':'pointer', opacity:running[b.id]?0.5:1 }}>
                        ▶ Run
                      </button>
                      <button onClick={() => deleteBackup(b.id)}
                        style={{ background:C.dangerBg, color:C.danger, border:'none', borderRadius:5, padding:'4px 10px', fontSize:11, fontWeight:600, cursor:'pointer' }}>✕</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length===0 && (
                <tr><td colSpan={8} style={{ padding:'28px', textAlign:'center', color:C.muted, fontSize:13 }}>No backup entries found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Profile ───────────────────────────────────────────────────────────────────
function ProfileView({ creds, setCreds }) {
  const [saved, setSaved] = useState(false);
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2200); };
  const finp = { border:`1px solid ${C.border}`, borderRadius:6, padding:'9px 11px', fontSize:13, outline:'none', width:'100%', boxSizing:'border-box', fontFamily:'inherit' };
  const fields = [
    { label:'cred_user',       k:'user',      tp:'text',     hint:'TACACS username for device login' },
    { label:'cred_port',       k:'port',      tp:'number',   hint:'SSH port (default: 22)' },
    { label:'cred_timeout',    k:'timeout',   tp:'number',   hint:'Connection timeout in milliseconds' },
    { label:'cred_pwd',        k:'pwd',       tp:'password', hint:'TACACS login password' },
    { label:'cred_pwd_enable', k:'enablePwd', tp:'password', hint:'Cisco enable (privileged exec) password' },
  ];
  return (
    <div>
      <div style={{ fontWeight:700, fontSize:15, marginBottom:4 }}>DEFAULT CredentialTag.SshCredentialTag</div>
      <div style={{ color:C.muted, fontSize:12, marginBottom:16 }}>Device SSH credentials — used by Netmiko for all SSH connections</div>
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:20, maxWidth:500 }}>
        <div style={{ ...row('center','flex-start',10), marginBottom:20 }}>
          <button style={{ background:C.dangerBg, color:C.danger, border:'none', borderRadius:6, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:'pointer' }}>Forget this Credential</button>
          <Btn>Test This Credential</Btn>
        </div>
        {fields.map(f => (
          <div key={f.k} style={{ marginBottom:16 }}>
            <div style={{ fontWeight:600, fontSize:12, marginBottom:2 }}>{f.label}</div>
            <div style={{ fontSize:11, color:C.muted, marginBottom:5 }}>{f.hint}</div>
            <input type={f.tp} value={creds[f.k]} placeholder={f.tp==='password'?'Unchanged':''} onChange={e=>setCreds(p=>({...p,[f.k]:e.target.value}))} style={finp} />
          </div>
        ))}
        <Btn onClick={save} variant={saved?'success':'accent'}>{saved ? '✓ Saved!' : 'Save'}</Btn>
      </div>
    </div>
  );
}

// ── New Task Wizard ───────────────────────────────────────────────────────────
function NewTaskWizard({ step, setStep, devices, selectedDevs, setSelectedDevs, callbacks, selCB, setSelCB, onClose, onFinish }) {
  const [q, setQ]               = useState('');
  const [cmds, setCmds]         = useState('sh version\nsh clock\nsh ip int br');
  const [taskName, setTaskName] = useState('');
  const [email, setEmail]       = useState('');
  const [periodic, setPeriodic] = useState(false);
  const [autoExp, setAutoExp]   = useState(true);

  const filtDev = devices.filter(d => !q || d.ip.includes(q) || d.hostname.toLowerCase().includes(q.toLowerCase()));
  const toggleDev = id => setSelectedDevs(p => p.includes(id) ? p.filter(i=>i!==id) : [...p, id]);
  const steps = ['Devices','Commands','Finish'];

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ background:'#fff', borderRadius:14, width:700, maxHeight:'88vh', display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:'0 24px 64px rgba(0,0,0,0.22)' }}>
        {/* Header */}
        <div style={{ padding:'15px 20px', borderBottom:`1px solid ${C.border}`, ...row('center','space-between',0) }}>
          <div style={{ fontWeight:700, fontSize:15 }}>New Task</div>
          <div style={{ ...row('center','center',0) }}>
            {steps.map((s,i) => (
              <div key={s} style={{ ...row('center','center',0) }}>
                <div style={{ width:27, height:27, borderRadius:'50%', background:step>i+1?C.success:step===i+1?C.accent:'#e5e7eb', color:step>=i+1?'#fff':C.muted, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700 }}>
                  {step>i+1 ? '✓' : i+1}
                </div>
                <span style={{ fontSize:12, color:step===i+1?C.text:C.muted, margin:'0 6px' }}>{s}</span>
                {i < steps.length-1 && <span style={{ color:C.border, marginRight:4, fontSize:16 }}>›</span>}
              </div>
            ))}
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', fontSize:20, color:C.muted, lineHeight:1 }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ flex:1, overflowY:'auto', padding:20 }}>
          {step === 1 && (
            <div>
              <div style={{ fontSize:13, color:C.muted, marginBottom:12 }}>Search and select devices from inventory. Netmiko will SSH to all selected devices simultaneously.</div>
              <input placeholder="Search by IP or hostname…" value={q} onChange={e=>setQ(e.target.value)}
                style={{ width:'100%', border:`1px solid ${C.border}`, borderRadius:7, padding:'9px 13px', fontSize:13, outline:'none', marginBottom:10, boxSizing:'border-box' }} />
              <div style={{ border:`1px solid ${C.border}`, borderRadius:9, overflow:'hidden', maxHeight:310, overflowY:'auto' }}>
                {filtDev.map(d => (
                  <div key={d.id} onClick={() => toggleDev(d.id)}
                    style={{ ...row('center','flex-start',12), padding:'10px 14px', cursor:'pointer', background:selectedDevs.includes(d.id)?'#f0faf9':'transparent', borderBottom:`1px solid ${C.border}` }}
                    onMouseEnter={e=>{if(!selectedDevs.includes(d.id))e.currentTarget.style.background='#f8fafc'}}
                    onMouseLeave={e=>{e.currentTarget.style.background=selectedDevs.includes(d.id)?'#f0faf9':'transparent'}}>
                    <div style={{ width:16, height:16, borderRadius:4, border:`2px solid ${selectedDevs.includes(d.id)?C.accent:'#d1d5db'}`, background:selectedDevs.includes(d.id)?C.accent:'transparent', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      {selectedDevs.includes(d.id) && <span style={{ color:'#fff', fontSize:10, fontWeight:900 }}>✓</span>}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:selectedDevs.includes(d.id)?600:400 }}>{d.ip}</div>
                      <div style={{ fontSize:11, color:C.muted }}>{d.hostname} · {d.dc} · {d.region}</div>
                    </div>
                    <div style={{ display:'flex', gap:4 }}>
                      {d.tags.slice(0,2).map(t=><Tag key={t} label={t} color="purple" />)}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:10, fontSize:12, color:C.accent, fontWeight:600 }}>{selectedDevs.length} device(s) selected</div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
              <div>
                <div style={{ fontWeight:600, fontSize:13, marginBottom:8 }}>CLI Commands</div>
                <textarea value={cmds} onChange={e=>setCmds(e.target.value)} rows={8}
                  style={{ width:'100%', border:`1px solid ${C.border}`, borderRadius:7, padding:'9px 11px', fontSize:12, fontFamily:'monospace', outline:'none', resize:'vertical', boxSizing:'border-box', color:C.text }} />
                <div style={{ fontSize:11, color:C.muted, marginTop:5 }}>One command per line. Netmiko runs these on all {selectedDevs.length} device(s) via SSH.</div>
              </div>
              <div>
                <div style={{ fontWeight:600, fontSize:13, marginBottom:8 }}>Select Callback</div>
                <div style={{ border:`1px solid ${C.border}`, borderRadius:9, overflow:'hidden', maxHeight:220, overflowY:'auto' }}>
                  {callbacks.map(cb => (
                    <div key={cb.id} onClick={() => setSelCB(cb.id===selCB ? null : cb.id)}
                      style={{ padding:'10px 13px', cursor:'pointer', background:selCB===cb.id?'#f0faf9':'transparent', borderBottom:`1px solid ${C.border}`, ...row('center','flex-start',10) }}
                      onMouseEnter={e=>{if(selCB!==cb.id)e.currentTarget.style.background='#fafbfc'}}
                      onMouseLeave={e=>{e.currentTarget.style.background=selCB===cb.id?'#f0faf9':'transparent'}}>
                      <div style={{ width:14, height:14, borderRadius:'50%', border:`2px solid ${selCB===cb.id?C.accent:'#d1d5db'}`, background:selCB===cb.id?C.accent:'transparent', flexShrink:0 }} />
                      <div>
                        <div style={{ fontSize:12, fontWeight:selCB===cb.id?700:400 }}>{cb.name}</div>
                        <div style={{ fontSize:11, color:C.muted, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:220 }}>{cb.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
                {selCB && (
                  <div style={{ marginTop:10, background:C.successBg, border:`1px solid ${C.success}`, borderRadius:7, padding:'8px 12px', fontSize:12 }}>
                    <span style={{ color:C.success, fontWeight:600 }}>✓ {callbacks.find(c=>c.id===selCB)?.name}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:16 }}>
                <div>
                  <div style={{ fontSize:11, color:C.muted, marginBottom:4, fontWeight:500 }}>Task Name</div>
                  <input value={taskName} onChange={e=>setTaskName(e.target.value)} placeholder="e.g. HC-GEO1-Weekly"
                    style={{ width:'100%', border:`1px solid ${C.border}`, borderRadius:6, padding:'8px 11px', fontSize:13, outline:'none', boxSizing:'border-box' }} />
                </div>
                <div>
                  <div style={{ fontSize:11, color:C.muted, marginBottom:4, fontWeight:500 }}>Report Email</div>
                  <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="engineer@company.com"
                    style={{ width:'100%', border:`1px solid ${C.border}`, borderRadius:6, padding:'8px 11px', fontSize:13, outline:'none', boxSizing:'border-box' }} />
                </div>
              </div>
              <div style={{ ...row('center','flex-start',20), marginBottom:16 }}>
                <label style={{ ...row('center','flex-start',8), cursor:'pointer', fontSize:13 }}>
                  <input type="checkbox" checked={periodic} onChange={e=>setPeriodic(e.target.checked)} style={{ accentColor:C.accent }} />
                  Run periodically (schedule)
                </label>
                <label style={{ ...row('center','flex-start',8), cursor:'pointer', fontSize:13 }}>
                  <input type="checkbox" checked={autoExp} onChange={e=>setAutoExp(e.target.checked)} style={{ accentColor:C.accent }} />
                  Auto-expire task
                </label>
              </div>
              <div style={{ background:'#f8fafc', borderRadius:9, padding:16, border:`1px solid ${C.border}` }}>
                <div style={{ fontWeight:600, fontSize:12, marginBottom:12, color:C.muted, textTransform:'uppercase', letterSpacing:0.5 }}>Summary</div>
                {[
                  ['Devices selected', selectedDevs.length],
                  ['Commands to run', cmds.split('\n').filter(Boolean).length],
                  ['Callback', callbacks.find(c=>c.id===selCB)?.name || 'None'],
                  ['Report email', email || 'Not set'],
                  ['Periodic', periodic ? 'Yes' : 'No'],
                  ['Auto-expire', autoExp ? 'Yes' : 'No'],
                ].map(([l,v]) => (
                  <div key={l} style={{ ...row('center','space-between',0), padding:'7px 0', borderBottom:`1px solid ${C.border}`, fontSize:13 }}>
                    <span style={{ color:C.muted }}>{l}</span>
                    <span style={{ fontWeight:600 }}>{String(v)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding:'14px 20px', borderTop:`1px solid ${C.border}`, ...row('center','space-between',0) }}>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          <div style={{ ...row('center','flex-end',8) }}>
            {step > 1 && <Btn variant="ghost" onClick={() => setStep(s=>s-1)}>← Prev</Btn>}
            {step < 3
              ? <Btn onClick={() => setStep(s=>s+1)} disabled={step===1 && selectedDevs.length===0}>Next →</Btn>
              : <Btn variant="success" onClick={() => onFinish(taskName)}>Run Task ✓</Btn>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function ExtractorApp() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [view, setView]         = useState('tasks');
  const [devices, setDevices]   = useState(SAMPLE_DEVICES);
  const [tasks, setTasks]       = useState(SAMPLE_TASKS);
  const [callbacks, setCallbacks] = useState(INIT_CALLBACKS);
  const [backups, setBackups]   = useState(INIT_BACKUPS);
  const [creds, setCreds]       = useState({ user:'admin', port:22, timeout:30000, pwd:'', enablePwd:'' });

  const [wiz, setWiz]         = useState(false);
  const [wizStep, setWizStep] = useState(1);
  const [selDevs, setSelDevs] = useState([]);
  const [selCB, setSelCB]     = useState(null);

  if (!loggedIn) return <LoginPage onLogin={() => setLoggedIn(true)} />;

  return (
    <div style={{ display:'flex', height:'100vh', fontFamily:'system-ui,-apple-system,sans-serif', fontSize:13, overflow:'hidden', background:C.bg }}>
      <Sidebar cur={view} onNav={v => { setView(v); }} />
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
        <TopBar view={view} onProfile={() => setView('profile')} onLogout={() => { setLoggedIn(false); setView('tasks'); }} />
        <div style={{ flex:1, overflow:'auto', padding:'18px 22px' }}>
          {view === 'tasks'     && <TasksView tasks={tasks} setTasks={setTasks} onNewTask={() => { setWiz(true); setWizStep(1); setSelDevs([]); setSelCB(null); }} />}
          {view === 'inventory' && <InventoryView devices={devices} setDevices={setDevices} />}
          {view === 'callbacks' && <CallbacksView callbacks={callbacks} setCallbacks={setCallbacks} />}
          {view === 'backup'    && <BackupView backups={backups} setBackups={setBackups} />}
          {view === 'profile'   && <ProfileView creds={creds} setCreds={setCreds} />}
        </div>
      </div>

      {wiz && (
        <NewTaskWizard
          step={wizStep} setStep={setWizStep}
          devices={devices}
          selectedDevs={selDevs} setSelectedDevs={setSelDevs}
          callbacks={callbacks}
          selCB={selCB} setSelCB={setSelCB}
          onClose={() => setWiz(false)}
          onFinish={name => {
            const ts = new Date().toLocaleString();
            const t = {
              id: `HC-${Date.now().toString(36).toUpperCase()}`,
              name: name || `HC_${new Date().toISOString().slice(0,10)}`,
              pct: 0, by: 'admin',
              started: ts, finished: '—',
              type: 'CLI', subtasks: selDevs.length, sr: 0,
            };
            setTasks(p => [t, ...p]);
            setWiz(false);
            setView('tasks');
          }}
        />
      )}
    </div>
  );
}
