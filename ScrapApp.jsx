"use client";
import { useState, useEffect, useRef, useMemo } from "react";

// ── Données initiales ──────────────────────────────────────────────────────────
const INITIAL_USERS = ["Alice Martin", "Bob Dupont", "Carla Souza", "David Chen", "Emma Leroy"];
const LINES = ["Dress", "Main", "Shaft"];
const TEAMS = ["Matin", "Midi", "Nuit", "Week-end A", "Week-end B"];
const MOTIFS = [
  "Cassée", "Déformée", "Rayée", "Hors tolérance",
  "Bavure", "Tombée au sol / souillée", "Mélange de références",
  "Oxydation / corrosion", "Autre"
];
const INITIAL_REFERENCES = [
  { id: 1, ref: "REF-001", designation: "Arbre principal Ø12", photo: null },
  { id: 2, ref: "REF-002", designation: "Bague de serrage", photo: null },
  { id: 3, ref: "REF-003", designation: "Roulement à billes 6204", photo: null },
  { id: 4, ref: "REF-004", designation: "Joint torique 40x3", photo: null },
  { id: 5, ref: "REF-005", designation: "Vis M8x25 inox", photo: null },
];

// ── Helpers ────────────────────────────────────────────────────────────────────
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const fmtDate = (iso) => new Date(iso).toLocaleString("fr-FR", { day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit" });
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const startOfWeek = () => { const d = today(); d.setDate(d.getDate() - d.getDay() + 1); return d; };
const startOfMonth = () => { const d = today(); d.setDate(1); return d; };

function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

// ── Icônes SVG inline ──────────────────────────────────────────────────────────
const Icon = ({ name, size = 20 }) => {
  const icons = {
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
    trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    undo: <><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></>,
    camera: <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    check: <><polyline points="20 6 9 17 4 12"/></>,
    alert: <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
    tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
};

// ── Styles globaux ─────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700;800&family=Barlow:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0d0f12; --surface: #161920; --surface2: #1e2330;
    --border: #2a2f3e; --border2: #363d52;
    --accent: #f59e0b; --accent2: #ef4444; --accent3: #10b981;
    --text: #e8eaf0; --text2: #8b93a8; --text3: #4a5270;
    --red: #ef4444; --green: #10b981; --blue: #3b82f6; --orange: #f59e0b;
    --font-display: 'Barlow Condensed', sans-serif;
    --font-body: 'Barlow', sans-serif;
    --r: 6px; --r2: 10px;
  }
  body { background: var(--bg); color: var(--text); font-family: var(--font-body); font-size: 14px; min-height: 100vh; overflow-x: hidden; }
  h1,h2,h3,h4 { font-family: var(--font-display); letter-spacing: 0.02em; }
  input, select, textarea { font-family: var(--font-body); }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: var(--surface); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }

  .app { display: flex; flex-direction: column; min-height: 100vh; max-width: 480px; margin: 0 auto; position: relative; }
  @media (min-width: 768px) { .app { max-width: 100%; flex-direction: row; } }

  /* NAV */
  .nav { position: fixed; bottom: 0; left: 0; right: 0; background: var(--surface); border-top: 1px solid var(--border); display: flex; z-index: 100; }
  @media (min-width: 768px) { .nav { position: fixed; top: 0; left: 0; bottom: 0; right: auto; width: 72px; flex-direction: column; border-top: none; border-right: 1px solid var(--border); padding: 16px 0; } }
  .nav-btn { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 8px 4px; color: var(--text3); cursor: pointer; border: none; background: none; gap: 3px; transition: color 0.15s; font-family: var(--font-display); font-size: 10px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; }
  @media (min-width: 768px) { .nav-btn { flex: 0; padding: 16px 8px; font-size: 9px; } }
  .nav-btn:hover { color: var(--text2); }
  .nav-btn.active { color: var(--accent); }
  .nav-btn.active svg { filter: drop-shadow(0 0 6px rgba(245,158,11,0.5)); }

  /* MAIN */
  .main { padding: 16px 16px 80px; flex: 1; }
  @media (min-width: 768px) { .main { margin-left: 72px; padding: 24px 32px 24px; max-width: 960px; } }

  /* PAGE HEADER */
  .page-header { margin-bottom: 24px; }
  .page-title { font-size: 28px; font-weight: 800; text-transform: uppercase; color: var(--text); line-height: 1; }
  .page-subtitle { font-size: 13px; color: var(--text3); margin-top: 4px; font-weight: 400; }
  .accent-line { width: 40px; height: 3px; background: var(--accent); margin-top: 8px; }

  /* CARDS */
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r2); padding: 16px; }
  .card + .card { margin-top: 12px; }
  .card-title { font-family: var(--font-display); font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text2); margin-bottom: 12px; }

  /* STAT CARDS */
  .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
  .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r2); padding: 14px; }
  .stat-value { font-family: var(--font-display); font-size: 36px; font-weight: 800; line-height: 1; color: var(--accent); }
  .stat-label { font-size: 11px; color: var(--text3); text-transform: uppercase; letter-spacing: 0.08em; margin-top: 4px; font-weight: 600; }

  /* FORM */
  .field { margin-bottom: 14px; }
  .field label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text2); margin-bottom: 6px; }
  .field select, .field input, .field textarea {
    width: 100%; background: var(--surface2); border: 1px solid var(--border); border-radius: var(--r);
    color: var(--text); padding: 10px 12px; font-size: 14px; outline: none;
    transition: border-color 0.15s;
  }
  .field select:focus, .field input:focus, .field textarea:focus { border-color: var(--accent); }
  .field textarea { resize: vertical; min-height: 72px; }
  .field select option { background: var(--surface2); }

  /* BUTTONS */
  .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: var(--r); border: none; cursor: pointer; font-family: var(--font-display); font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; transition: all 0.15s; }
  .btn-primary { background: var(--accent); color: #0d0f12; }
  .btn-primary:hover { background: #fbbf24; }
  .btn-danger { background: var(--red); color: white; }
  .btn-danger:hover { background: #dc2626; }
  .btn-ghost { background: var(--surface2); color: var(--text2); border: 1px solid var(--border); }
  .btn-ghost:hover { border-color: var(--border2); color: var(--text); }
  .btn-sm { padding: 6px 12px; font-size: 12px; }
  .btn-icon { padding: 8px; border-radius: var(--r); border: 1px solid var(--border); background: var(--surface2); color: var(--text2); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.15s; }
  .btn-icon:hover { color: var(--text); border-color: var(--border2); }
  .btn-icon.danger:hover { color: var(--red); border-color: var(--red); }
  .btn-full { width: 100%; justify-content: center; padding: 14px; font-size: 16px; }

  /* CHIPS */
  .chip-grid { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { padding: 6px 12px; border-radius: 20px; border: 1px solid var(--border); background: var(--surface2); color: var(--text2); font-size: 13px; cursor: pointer; transition: all 0.15s; font-weight: 500; }
  .chip:hover { border-color: var(--border2); color: var(--text); }
  .chip.selected { background: rgba(245,158,11,0.15); border-color: var(--accent); color: var(--accent); }

  /* BARS */
  .bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .bar-label { font-size: 12px; font-weight: 600; color: var(--text2); min-width: 80px; }
  .bar-track { flex: 1; height: 8px; background: var(--surface2); border-radius: 4px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 4px; background: var(--accent); transition: width 0.4s ease; }
  .bar-fill.green { background: var(--accent3); }
  .bar-fill.red { background: var(--red); }
  .bar-fill.blue { background: var(--blue); }
  .bar-val { font-family: var(--font-display); font-size: 14px; font-weight: 700; color: var(--text); min-width: 32px; text-align: right; }

  /* TABLE */
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { padding: 8px 10px; text-align: left; font-family: var(--font-display); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text3); border-bottom: 1px solid var(--border); white-space: nowrap; }
  td { padding: 10px 10px; border-bottom: 1px solid var(--border); color: var(--text2); vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: rgba(255,255,255,0.02); }

  /* TAGS */
  .tag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; }
  .tag-line { background: rgba(59,130,246,0.15); color: var(--blue); border: 1px solid rgba(59,130,246,0.3); }
  .tag-team { background: rgba(16,185,129,0.15); color: var(--accent3); border: 1px solid rgba(16,185,129,0.3); }
  .tag-motif { background: rgba(239,68,68,0.1); color: #f87171; border: 1px solid rgba(239,68,68,0.2); }

  /* MEDAL */
  .medal { font-size: 20px; }
  .rank-row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .rank-row:last-child { border-bottom: none; }
  .rank-num { font-family: var(--font-display); font-size: 22px; font-weight: 800; color: var(--text3); min-width: 28px; }
  .rank-name { flex: 1; font-weight: 600; font-size: 14px; }
  .rank-val { font-family: var(--font-display); font-size: 18px; font-weight: 700; color: var(--accent); }

  /* TOAST */
  .toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: var(--surface); border: 1px solid var(--accent); color: var(--text); padding: 12px 20px; border-radius: var(--r2); font-size: 14px; font-weight: 500; z-index: 1000; display: flex; align-items: center; gap: 8px; box-shadow: 0 8px 32px rgba(0,0,0,0.4); animation: slideDown 0.2s ease; }
  .toast.error { border-color: var(--red); }
  @keyframes slideDown { from { transform: translateX(-50%) translateY(-20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }

  /* MODAL */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .modal { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r2); width: 100%; max-width: 420px; max-height: 90vh; overflow-y: auto; }
  .modal-header { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
  .modal-title { font-family: var(--font-display); font-size: 18px; font-weight: 700; text-transform: uppercase; }
  .modal-body { padding: 20px; }

  /* SEARCH */
  .search-wrap { position: relative; margin-bottom: 14px; }
  .search-wrap input { padding-left: 36px; }
  .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--text3); pointer-events: none; }

  /* PHOTO */
  .photo-upload { border: 2px dashed var(--border); border-radius: var(--r2); padding: 20px; text-align: center; cursor: pointer; transition: border-color 0.15s; }
  .photo-upload:hover { border-color: var(--border2); }
  .photo-preview { width: 100%; max-height: 200px; object-fit: cover; border-radius: var(--r); margin-top: 10px; }

  /* EMPTY */
  .empty { text-align: center; padding: 40px 20px; color: var(--text3); }
  .empty-icon { margin: 0 auto 12px; opacity: 0.4; }

  /* QTY */
  .qty-wrap { display: flex; align-items: center; gap: 0; }
  .qty-btn { width: 40px; height: 40px; background: var(--surface2); border: 1px solid var(--border); color: var(--text); font-size: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.1s; }
  .qty-btn:first-child { border-radius: var(--r) 0 0 var(--r); }
  .qty-btn:last-child { border-radius: 0 var(--r) var(--r) 0; }
  .qty-btn:hover { background: var(--border); }
  .qty-input { width: 60px; height: 40px; text-align: center; border-radius: 0; border-left: none; border-right: none; font-size: 18px; font-weight: 700; }

  /* DIVIDER */
  .divider { height: 1px; background: var(--border); margin: 16px 0; }

  /* SUCCESS banner */
  .success-banner { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); border-radius: var(--r2); padding: 14px 16px; display: flex; align-items: center; gap: 10px; color: var(--accent3); font-weight: 600; margin-bottom: 16px; }

  /* Undo bar */
  .undo-bar { position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%); background: var(--surface2); border: 1px solid var(--border2); border-radius: 24px; padding: 10px 20px; display: flex; align-items: center; gap: 12px; font-size: 13px; z-index: 90; box-shadow: 0 4px 20px rgba(0,0,0,0.4); animation: slideUp 0.2s ease; }
  @media (min-width: 768px) { .undo-bar { bottom: 24px; } }
  @keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }

  .section-label { font-family: var(--font-display); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text3); margin-bottom: 10px; margin-top: 20px; }
  .section-label:first-child { margin-top: 0; }

  .filter-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
  .filter-select { background: var(--surface2); border: 1px solid var(--border); border-radius: var(--r); color: var(--text2); padding: 6px 10px; font-size: 12px; outline: none; font-family: var(--font-body); }
  .filter-select:focus { border-color: var(--accent); }
`;

// ── Composant principal ────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("declare");
  const [declarations, setDeclarations] = useLocalStorage("scrap_decl_v1", []);
  const [references, setReferences] = useLocalStorage("scrap_refs_v1", INITIAL_REFERENCES);
  const [users, setUsers] = useLocalStorage("scrap_users_v1", INITIAL_USERS);
  const [toast, setToast] = useState(null);
  const [lastDecl, setLastDecl] = useState(null);
  const [showUndo, setShowUndo] = useState(false);
  const undoTimer = useRef(null);

  const showToast = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addDeclaration = (decl) => {
    const full = { ...decl, id: uid(), createdAt: new Date().toISOString() };
    setDeclarations(prev => [full, ...prev]);
    setLastDecl(full);
    setShowUndo(true);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setShowUndo(false), 8000);
    showToast("Déclaration enregistrée ✓");
    setTab("dashboard");
  };

  const undoLast = () => {
    if (!lastDecl) return;
    setDeclarations(prev => prev.filter(d => d.id !== lastDecl.id));
    setLastDecl(null);
    setShowUndo(false);
    showToast("Déclaration annulée", "error");
  };

  const updateDeclaration = (id, data) => {
    setDeclarations(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));
    showToast("Déclaration modifiée ✓");
  };

  const deleteDeclaration = (id) => {
    setDeclarations(prev => prev.filter(d => d.id !== id));
    showToast("Déclaration supprimée", "error");
  };

  return (
    <>
      <style>{STYLES}</style>
      <div className="app">
        {toast && (
          <div className={`toast${toast.type === "error" ? " error" : ""}`}>
            <Icon name={toast.type === "error" ? "alert" : "check"} size={16} />
            {toast.msg}
          </div>
        )}
        {showUndo && (
          <div className="undo-bar">
            <span style={{ color: "var(--text2)" }}>Dernière déclaration</span>
            <button className="btn btn-ghost btn-sm" onClick={undoLast} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Icon name="undo" size={14} /> Annuler
            </button>
          </div>
        )}

        <Nav tab={tab} setTab={setTab} />

        <main className="main">
          {tab === "declare" && <DeclareTab references={references} users={users} onSubmit={addDeclaration} />}
          {tab === "dashboard" && <DashboardTab declarations={declarations} />}
          {tab === "ranking" && <RankingTab declarations={declarations} />}
          {tab === "history" && <HistoryTab declarations={declarations} references={references} onUpdate={updateDeclaration} onDelete={deleteDeclaration} users={users} />}
          {tab === "refs" && <RefsTab references={references} setReferences={setReferences} showToast={showToast} />}
          {tab === "export" && <ExportTab declarations={declarations} references={references} />}
        </main>
      </div>
    </>
  );
}

// ── NAV ────────────────────────────────────────────────────────────────────────
function Nav({ tab, setTab }) {
  const items = [
    { id: "declare", icon: "plus", label: "Déclarer" },
    { id: "dashboard", icon: "grid", label: "Tableau" },
    { id: "ranking", icon: "trophy", label: "Classement" },
    { id: "history", icon: "clock", label: "Historique" },
    { id: "refs", icon: "tag", label: "Références" },
    { id: "export", icon: "download", label: "Export" },
  ];
  return (
    <nav className="nav">
      {items.map(i => (
        <button key={i.id} className={`nav-btn${tab === i.id ? " active" : ""}`} onClick={() => setTab(i.id)}>
          <Icon name={i.icon} size={20} />
          {i.label}
        </button>
      ))}
    </nav>
  );
}

// ── DECLARE TAB ────────────────────────────────────────────────────────────────
function DeclareTab({ references, users, onSubmit }) {
  const empty = { user: "", ref: "", ligne: "", equipe: "", qty: 1, motif: "", comment: "", photo: null };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const photoRef = useRef();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.user) e.user = true;
    if (!form.ref) e.ref = true;
    if (!form.ligne) e.ligne = true;
    if (!form.equipe) e.equipe = true;
    if (!form.qty || form.qty < 1) e.qty = true;
    if (!form.motif) e.motif = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit(form);
    setForm(empty);
    setErrors({});
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => set("photo", ev.target.result);
    reader.readAsDataURL(file);
  };

  const ref = references.find(r => r.ref === form.ref);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Déclarer un rebut</div>
        <div className="accent-line" />
      </div>

      <div className="card">
        {/* Utilisateur */}
        <div className="field">
          <label>Utilisateur *</label>
          <select value={form.user} onChange={e => set("user", e.target.value)} style={errors.user ? { borderColor: "var(--red)" } : {}}>
            <option value="">— Sélectionner —</option>
            {users.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>

        {/* Référence */}
        <div className="field">
          <label>Référence *</label>
          <select value={form.ref} onChange={e => set("ref", e.target.value)} style={errors.ref ? { borderColor: "var(--red)" } : {}}>
            <option value="">— Sélectionner —</option>
            {references.map(r => <option key={r.id} value={r.ref}>{r.ref} — {r.designation}</option>)}
          </select>
          {ref?.photo && <img src={ref.photo} alt="ref" className="photo-preview" style={{ marginTop: 8 }} />}
        </div>

        {/* Ligne */}
        <div className="field">
          <label>Ligne *</label>
          <div className="chip-grid">
            {LINES.map(l => (
              <div key={l} className={`chip${form.ligne === l ? " selected" : ""}`} onClick={() => set("ligne", l)}>{l}</div>
            ))}
          </div>
          {errors.ligne && <div style={{ color: "var(--red)", fontSize: 11, marginTop: 4 }}>Requis</div>}
        </div>

        {/* Équipe */}
        <div className="field">
          <label>Équipe *</label>
          <div className="chip-grid">
            {TEAMS.map(t => (
              <div key={t} className={`chip${form.equipe === t ? " selected" : ""}`} onClick={() => set("equipe", t)}>{t}</div>
            ))}
          </div>
          {errors.equipe && <div style={{ color: "var(--red)", fontSize: 11, marginTop: 4 }}>Requis</div>}
        </div>

        {/* Quantité */}
        <div className="field">
          <label>Quantité *</label>
          <div className="qty-wrap">
            <button className="qty-btn" onClick={() => set("qty", Math.max(1, form.qty - 1))}>−</button>
            <input className="qty-input field" type="number" min="1" value={form.qty}
              onChange={e => set("qty", Math.max(1, parseInt(e.target.value) || 1))}
              style={{ width: 80, borderRadius: 0, borderLeft: "none", borderRight: "none", ...(errors.qty ? { borderColor: "var(--red)" } : {}) }} />
            <button className="qty-btn" onClick={() => set("qty", form.qty + 1)}>+</button>
          </div>
        </div>

        {/* Motif */}
        <div className="field">
          <label>Motif *</label>
          <div className="chip-grid">
            {MOTIFS.map(m => (
              <div key={m} className={`chip${form.motif === m ? " selected" : ""}`} onClick={() => set("motif", m)}>{m}</div>
            ))}
          </div>
          {errors.motif && <div style={{ color: "var(--red)", fontSize: 11, marginTop: 4 }}>Requis</div>}
        </div>

        {/* Commentaire */}
        <div className="field">
          <label>Commentaire <span style={{ fontWeight: 400, textTransform: "none", color: "var(--text3)" }}>(facultatif)</span></label>
          <textarea value={form.comment} onChange={e => set("comment", e.target.value)} placeholder="Détails supplémentaires…" />
        </div>

        {/* Photo */}
        <div className="field">
          <label>Photo <span style={{ fontWeight: 400, textTransform: "none", color: "var(--text3)" }}>(facultative)</span></label>
          <div className="photo-upload" onClick={() => photoRef.current.click()}>
            <Icon name="camera" size={28} />
            <div style={{ marginTop: 8, color: "var(--text3)", fontSize: 13 }}>Appuyer pour ajouter une photo</div>
            <input ref={photoRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handlePhoto} />
          </div>
          {form.photo && (
            <div style={{ position: "relative" }}>
              <img src={form.photo} alt="preview" className="photo-preview" />
              <button className="btn-icon" style={{ position: "absolute", top: 16, right: 8 }} onClick={() => set("photo", null)}>
                <Icon name="x" size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="divider" />
        <button className="btn btn-primary btn-full" onClick={handleSubmit}>
          <Icon name="check" size={18} /> Enregistrer le rebut
        </button>
      </div>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function DashboardTab({ declarations }) {
  const now = new Date();
  const todayStart = today();
  const weekStart = startOfWeek();
  const monthStart = startOfMonth();

  const todayDecls = declarations.filter(d => new Date(d.createdAt) >= todayStart);
  const weekDecls = declarations.filter(d => new Date(d.createdAt) >= weekStart);
  const monthDecls = declarations.filter(d => new Date(d.createdAt) >= monthStart);

  const sum = (arr) => arr.reduce((s, d) => s + (d.qty || 0), 0);

  const groupBy = (arr, key) => {
    const map = {};
    arr.forEach(d => { map[d[key]] = (map[d[key]] || 0) + d.qty; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  };

  const top10refs = useMemo(() => {
    const map = {};
    declarations.forEach(d => { map[d.ref] = (map[d.ref] || 0) + d.qty; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [declarations]);

  const topMotifs = useMemo(() => groupBy(declarations, "motif"), [declarations]);

  const BarSection = ({ data, max, colorClass }) => (
    <div>
      {data.map(([label, val]) => (
        <div className="bar-row" key={label}>
          <div className="bar-label" style={{ fontSize: 11 }}>{label}</div>
          <div className="bar-track">
            <div className={`bar-fill${colorClass ? " " + colorClass : ""}`} style={{ width: `${max ? (val / max) * 100 : 0}%` }} />
          </div>
          <div className="bar-val">{val}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Tableau de bord</div>
        <div className="page-subtitle">{now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</div>
        <div className="accent-line" />
      </div>

      <div className="section-label">Aujourd'hui</div>
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{todayDecls.length}</div>
          <div className="stat-label">Déclarations</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--red)" }}>{sum(todayDecls)}</div>
          <div className="stat-label">Pièces rebutées</div>
        </div>
      </div>

      <div className="section-label">Cette semaine</div>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title">Par ligne</div>
        <BarSection data={groupBy(weekDecls, "ligne")} max={Math.max(...groupBy(weekDecls, "ligne").map(x => x[1]), 1)} />
      </div>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title">Par équipe</div>
        <BarSection data={groupBy(weekDecls, "equipe")} max={Math.max(...groupBy(weekDecls, "equipe").map(x => x[1]), 1)} colorClass="green" />
      </div>

      <div className="section-label">Ce mois-ci</div>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title">Par ligne</div>
        <BarSection data={groupBy(monthDecls, "ligne")} max={Math.max(...groupBy(monthDecls, "ligne").map(x => x[1]), 1)} />
      </div>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title">Par équipe</div>
        <BarSection data={groupBy(monthDecls, "equipe")} max={Math.max(...groupBy(monthDecls, "equipe").map(x => x[1]), 1)} colorClass="green" />
      </div>

      <div className="section-label">Top 10 références rebutées</div>
      <div className="card" style={{ marginBottom: 12 }}>
        {top10refs.length === 0 ? <div style={{ color: "var(--text3)", fontSize: 13 }}>Aucune donnée</div> :
          <BarSection data={top10refs} max={Math.max(...top10refs.map(x => x[1]), 1)} colorClass="red" />}
      </div>

      <div className="section-label">Top motifs</div>
      <div className="card">
        {topMotifs.length === 0 ? <div style={{ color: "var(--text3)", fontSize: 13 }}>Aucune donnée</div> :
          <BarSection data={topMotifs.slice(0, 8)} max={Math.max(...topMotifs.map(x => x[1]), 1)} />}
      </div>
    </div>
  );
}

// ── RANKING TAB ────────────────────────────────────────────────────────────────
function RankingTab({ declarations }) {
  const medals = ["🥇", "🥈", "🥉"];

  const rank = (key) => {
    const map = {};
    declarations.forEach(d => { map[d[key]] = (map[d[key]] || 0) + d.qty; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  };

  const lineRank = rank("ligne");
  const teamRank = rank("equipe");

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Classements</div>
        <div className="page-subtitle">Par nombre total de pièces rebutées</div>
        <div className="accent-line" />
      </div>

      <div className="section-label">Classement lignes</div>
      <div className="card" style={{ marginBottom: 12 }}>
        {lineRank.length === 0 && <div style={{ color: "var(--text3)", fontSize: 13 }}>Aucune donnée</div>}
        {lineRank.map(([name, val], i) => (
          <div className="rank-row" key={name}>
            <div className="rank-num">{medals[i] || `#${i + 1}`}</div>
            <div className="rank-name">
              <span className="tag tag-line">{name}</span>
            </div>
            <div className="rank-val">{val}</div>
          </div>
        ))}
      </div>

      <div className="section-label">Classement équipes</div>
      <div className="card">
        {teamRank.length === 0 && <div style={{ color: "var(--text3)", fontSize: 13 }}>Aucune donnée</div>}
        {teamRank.map(([name, val], i) => (
          <div className="rank-row" key={name}>
            <div className="rank-num">{medals[i] || `#${i + 1}`}</div>
            <div className="rank-name">
              <span className="tag tag-team">{name}</span>
            </div>
            <div className="rank-val">{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── HISTORY TAB ────────────────────────────────────────────────────────────────
function HistoryTab({ declarations, references, onUpdate, onDelete, users }) {
  const [filters, setFilters] = useState({ date: "", ref: "", ligne: "", equipe: "", user: "", motif: "", search: "" });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  const filtered = declarations.filter(d => {
    if (filters.ref && d.ref !== filters.ref) return false;
    if (filters.ligne && d.ligne !== filters.ligne) return false;
    if (filters.equipe && d.equipe !== filters.equipe) return false;
    if (filters.user && d.user !== filters.user) return false;
    if (filters.motif && d.motif !== filters.motif) return false;
    if (filters.date) {
      const dDate = new Date(d.createdAt).toISOString().slice(0, 10);
      if (dDate !== filters.date) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!d.ref.toLowerCase().includes(q) && !d.user.toLowerCase().includes(q) && !d.motif.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const startEdit = (d) => {
    setEditId(d.id);
    setEditForm({ qty: d.qty, motif: d.motif, comment: d.comment, ligne: d.ligne, equipe: d.equipe, ref: d.ref });
  };

  const saveEdit = () => {
    onUpdate(editId, editForm);
    setEditId(null);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Historique</div>
        <div className="page-subtitle">{filtered.length} déclaration{filtered.length > 1 ? "s" : ""}</div>
        <div className="accent-line" />
      </div>

      {/* Search */}
      <div className="search-wrap">
        <div className="search-icon"><Icon name="search" size={16} /></div>
        <input className="field" type="text" placeholder="Rechercher…" value={filters.search}
          onChange={e => setFilter("search", e.target.value)}
          style={{ width: "100%", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--r)", color: "var(--text)", padding: "8px 12px 8px 36px", outline: "none" }} />
      </div>

      {/* Filters */}
      <div className="filter-row">
        <input type="date" className="filter-select" value={filters.date} onChange={e => setFilter("date", e.target.value)} />
        <select className="filter-select" value={filters.ref} onChange={e => setFilter("ref", e.target.value)}>
          <option value="">Toutes réf.</option>
          {[...new Set(declarations.map(d => d.ref))].map(r => <option key={r}>{r}</option>)}
        </select>
        <select className="filter-select" value={filters.ligne} onChange={e => setFilter("ligne", e.target.value)}>
          <option value="">Toutes lignes</option>
          {LINES.map(l => <option key={l}>{l}</option>)}
        </select>
        <select className="filter-select" value={filters.equipe} onChange={e => setFilter("equipe", e.target.value)}>
          <option value="">Toutes équipes</option>
          {TEAMS.map(t => <option key={t}>{t}</option>)}
        </select>
        <select className="filter-select" value={filters.user} onChange={e => setFilter("user", e.target.value)}>
          <option value="">Tous users</option>
          {users.map(u => <option key={u}>{u}</option>)}
        </select>
        <select className="filter-select" value={filters.motif} onChange={e => setFilter("motif", e.target.value)}>
          <option value="">Tous motifs</option>
          {MOTIFS.map(m => <option key={m}>{m}</option>)}
        </select>
      </div>

      {filtered.length === 0 && (
        <div className="empty">
          <div className="empty-icon"><Icon name="clock" size={40} /></div>
          <div>Aucune déclaration</div>
        </div>
      )}

      {filtered.map(d => (
        <div className="card" key={d.id} style={{ marginBottom: 10 }}>
          {editId === d.id ? (
            <div>
              <div className="field">
                <label>Référence</label>
                <select value={editForm.ref} onChange={e => setEditForm(f => ({ ...f, ref: e.target.value }))}>
                  {references.map(r => <option key={r.id} value={r.ref}>{r.ref}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Ligne</label>
                <div className="chip-grid">{LINES.map(l => <div key={l} className={`chip${editForm.ligne===l?" selected":""}`} onClick={() => setEditForm(f=>({...f,ligne:l}))}>{l}</div>)}</div>
              </div>
              <div className="field">
                <label>Équipe</label>
                <div className="chip-grid">{TEAMS.map(t => <div key={t} className={`chip${editForm.equipe===t?" selected":""}`} onClick={() => setEditForm(f=>({...f,equipe:t}))}>{t}</div>)}</div>
              </div>
              <div className="field">
                <label>Quantité</label>
                <input type="number" min="1" value={editForm.qty} onChange={e => setEditForm(f => ({ ...f, qty: parseInt(e.target.value)||1 }))} />
              </div>
              <div className="field">
                <label>Motif</label>
                <div className="chip-grid">{MOTIFS.map(m => <div key={m} className={`chip${editForm.motif===m?" selected":""}`} onClick={() => setEditForm(f=>({...f,motif:m}))}>{m}</div>)}</div>
              </div>
              <div className="field">
                <label>Commentaire</label>
                <textarea value={editForm.comment} onChange={e => setEditForm(f => ({ ...f, comment: e.target.value }))} />
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary btn-sm" onClick={saveEdit}><Icon name="check" size={14} /> Sauvegarder</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditId(null)}>Annuler</button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 700 }}>{d.ref}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>{fmtDate(d.createdAt)} · {d.user}</div>
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 800, color: "var(--red)" }}>{d.qty}</div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                <span className="tag tag-line">{d.ligne}</span>
                <span className="tag tag-team">{d.equipe}</span>
                <span className="tag tag-motif">{d.motif}</span>
              </div>
              {d.comment && <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 8 }}>{d.comment}</div>}
              {d.photo && <img src={d.photo} alt="rebut" style={{ width: "100%", maxHeight: 120, objectFit: "cover", borderRadius: "var(--r)", marginBottom: 8 }} />}
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn-icon" onClick={() => startEdit(d)}><Icon name="edit" size={15} /></button>
                <button className="btn-icon danger" onClick={() => onDelete(d.id)}><Icon name="trash" size={15} /></button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── REFS TAB ───────────────────────────────────────────────────────────────────
function RefsTab({ references, setReferences, showToast }) {
  const [modal, setModal] = useState(null); // null | "add" | {ref}
  const [form, setForm] = useState({ ref: "", designation: "", photo: null });
  const photoRef = useRef();

  const openAdd = () => { setForm({ ref: "", designation: "", photo: null }); setModal("add"); };
  const openEdit = (r) => { setForm({ ref: r.ref, designation: r.designation, photo: r.photo }); setModal(r); };

  const save = () => {
    if (!form.ref || !form.designation) return;
    if (modal === "add") {
      setReferences(prev => [...prev, { id: uid(), ...form }]);
      showToast("Référence ajoutée ✓");
    } else {
      setReferences(prev => prev.map(r => r.id === modal.id ? { ...r, ...form } : r));
      showToast("Référence modifiée ✓");
    }
    setModal(null);
  };

  const del = (id) => {
    setReferences(prev => prev.filter(r => r.id !== id));
    showToast("Référence supprimée", "error");
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(f => ({ ...f, photo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div className="page-title">Références</div>
            <div className="page-subtitle">{references.length} référence{references.length > 1 ? "s" : ""}</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={openAdd} style={{ marginTop: 4 }}>
            <Icon name="plus" size={16} /> Ajouter
          </button>
        </div>
        <div className="accent-line" />
      </div>

      {references.map(r => (
        <div className="card" key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <div style={{ width: 48, height: 48, borderRadius: "var(--r)", background: "var(--surface2)", border: "1px solid var(--border)", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {r.photo ? <img src={r.photo} alt="ref" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <Icon name="tag" size={20} />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15 }}>{r.ref}</div>
            <div style={{ color: "var(--text3)", fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.designation}</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-icon" onClick={() => openEdit(r)}><Icon name="edit" size={15} /></button>
            <button className="btn-icon danger" onClick={() => del(r.id)}><Icon name="trash" size={15} /></button>
          </div>
        </div>
      ))}

      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{modal === "add" ? "Ajouter" : "Modifier"} une référence</div>
              <button className="btn-icon" onClick={() => setModal(null)}><Icon name="x" size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label>Numéro de référence *</label>
                <input value={form.ref} onChange={e => setForm(f => ({ ...f, ref: e.target.value }))} placeholder="REF-XXX" />
              </div>
              <div className="field">
                <label>Désignation *</label>
                <input value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} placeholder="Description de la pièce" />
              </div>
              <div className="field">
                <label>Photo de référence</label>
                <div className="photo-upload" onClick={() => photoRef.current.click()}>
                  <Icon name="camera" size={24} />
                  <div style={{ color: "var(--text3)", fontSize: 12, marginTop: 6 }}>Ajouter une photo</div>
                  <input ref={photoRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
                </div>
                {form.photo && <img src={form.photo} alt="preview" className="photo-preview" />}
              </div>
              <button className="btn btn-primary btn-full" onClick={save}>
                <Icon name="check" size={18} /> {modal === "add" ? "Ajouter" : "Sauvegarder"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── EXPORT TAB ─────────────────────────────────────────────────────────────────
function ExportTab({ declarations, references }) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filtered = declarations.filter(d => {
    const dt = new Date(d.createdAt);
    if (dateFrom && dt < new Date(dateFrom)) return false;
    if (dateTo && dt > new Date(dateTo + "T23:59:59")) return false;
    return true;
  });

  const toCSV = () => {
    const header = ["Date", "Utilisateur", "Référence", "Désignation", "Ligne", "Équipe", "Quantité", "Motif", "Commentaire"];
    const rows = filtered.map(d => {
      const ref = references.find(r => r.ref === d.ref);
      return [
        fmtDate(d.createdAt), d.user, d.ref, ref?.designation || "", d.ligne, d.equipe, d.qty, d.motif, d.comment || ""
      ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(";");
    });
    return [header.join(";"), ...rows].join("\n");
  };

  const downloadCSV = () => {
    const csv = toCSV();
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `rebuts_${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  const downloadExcel = () => {
    // Simple HTML table saved as .xls (opens in Excel)
    const ref_map = Object.fromEntries(references.map(r => [r.ref, r.designation]));
    const rows = filtered.map(d => `
      <tr>
        <td>${fmtDate(d.createdAt)}</td><td>${d.user}</td><td>${d.ref}</td>
        <td>${ref_map[d.ref] || ""}</td><td>${d.ligne}</td><td>${d.equipe}</td>
        <td>${d.qty}</td><td>${d.motif}</td><td>${d.comment || ""}</td>
      </tr>`).join("");
    const html = `<html><head><meta charset="UTF-8"/></head><body>
      <table border="1">
        <tr><th>Date</th><th>Utilisateur</th><th>Référence</th><th>Désignation</th><th>Ligne</th><th>Équipe</th><th>Quantité</th><th>Motif</th><th>Commentaire</th></tr>
        ${rows}
      </table></body></html>`;
    const blob = new Blob([html], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `rebuts_${new Date().toISOString().slice(0,10)}.xls`;
    a.click(); URL.revokeObjectURL(url);
  };

  const totalQty = filtered.reduce((s, d) => s + d.qty, 0);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Export</div>
        <div className="accent-line" />
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title">Période</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div className="field" style={{ margin: 0 }}>
            <label>Du</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label>Au</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-value">{filtered.length}</div>
          <div className="stat-label">Déclarations</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: "var(--red)" }}>{totalQty}</div>
          <div className="stat-label">Pièces</div>
        </div>
      </div>

      <button className="btn btn-primary btn-full" style={{ marginBottom: 12 }} onClick={downloadExcel}>
        <Icon name="download" size={18} /> Exporter en Excel (.xls)
      </button>
      <button className="btn btn-ghost btn-full" onClick={downloadCSV}>
        <Icon name="download" size={18} /> Exporter en CSV
      </button>

      <div style={{ marginTop: 20, padding: "12px 16px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--r)", fontSize: 12, color: "var(--text3)" }}>
        <strong style={{ color: "var(--text2)", display: "block", marginBottom: 4 }}>Phase 2 — IA (à venir)</strong>
        Détection automatique de la référence à partir d'une photo.
        <br /><br />
        <strong style={{ color: "var(--text2)", display: "block", marginBottom: 4 }}>Phase 3 — IA (à venir)</strong>
        Comptage automatique des pièces sur photo.
      </div>
    </div>
  );
}
