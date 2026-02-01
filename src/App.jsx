import { useState, useEffect, useCallback, useRef } from "react";
import {
  FiZap, FiMail, FiLock, FiEye, FiEyeOff, FiLogOut,
  FiWifi, FiWifiOff, FiMenu, FiX, FiPower, FiHome,
  FiWind, FiSun, FiLogIn, FiCheckCircle, FiCircle,
  FiActivity, FiGrid, FiClock, FiAlertCircle
} from "react-icons/fi";

// ============================================================
// FILL IN YOUR SUPABASE CREDENTIALS
// ============================================================
const SB_URL = "https://rqfnmttgnjngrijunswe.supabase.co";   // https://xxx.supabase.co
const SB_KEY = "sb_publishable_cUTQItjicavsDcBcjInE_A_QKGbc13O";      // eyJ...

// ============================================================
// Supabase Auth
// ============================================================
let currentToken = null;

async function signIn(email, password) {
  const res = await fetch(`${SB_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SB_KEY },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (res.ok && data.access_token) { currentToken = data.access_token; return { ok: true }; }
  return { ok: false, error: data.error_description || "Login failed" };
}

async function signOut() {
  if (currentToken) {
    await fetch(`${SB_URL}/auth/v1/logout`, {
      method: "POST",
      headers: { apikey: SB_KEY, Authorization: `Bearer ${currentToken}` }
    });
  }
  currentToken = null;
}

// ============================================================
// Supabase Relay
// ============================================================
const authH = () => ({
  "Content-Type": "application/json",
  apikey: SB_KEY,
  Authorization: `Bearer ${currentToken}`
});

async function fetchRelays() {
  const res = await fetch(`${SB_URL}/rest/v1/relays?id=eq.1&select=relay1,relay2,relay3,relay4`, { headers: authH() });
  if (!res.ok) throw new Error("Fetch failed");
  const d = await res.json();
  return d[0] || { relay1: false, relay2: false, relay3: false, relay4: false };
}

async function updateRelay(name, val) {
  const res = await fetch(`${SB_URL}/rest/v1/relays?id=eq.1`, {
    method: "PATCH",
    headers: { ...authH(), Prefer: "return=minimal" },
    body: JSON.stringify({ [name]: val })
  });
  return res.ok;
}

// ============================================================
// Login Screen
// ============================================================
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const emailRef = useRef();

  useEffect(() => { emailRef.current?.focus(); }, []);

  const login = async () => {
    if (!email || !pass) { setErr("Please fill all fields"); return; }
    setLoading(true); setErr("");
    const res = await signIn(email, pass);
    if (res.ok) onLogin();
    else setErr(res.error);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Blobs */}
      <div className="absolute top-[-120px] left-[-120px] w-80 h-80 rounded-full bg-blue-500 opacity-10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-80px] w-64 h-64 rounded-full bg-violet-500 opacity-10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-[-60px] w-44 h-44 rounded-full bg-cyan-500 opacity-10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm bg-slate-800 bg-opacity-90 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700 p-8 relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <FiZap size={30} color="#fff" />
          </div>
          <h1 className="text-white text-2xl font-bold">RelayControl</h1>
          <p className="text-slate-500 text-sm mt-1">Smart Home Automation</p>
        </div>

        {/* Email */}
        <label className="text-slate-400 text-sm font-medium block mb-2">Email</label>
        <div className="relative mb-4">
          <FiMail size={17} color="#64748b" className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={emailRef}
            type="email"
            autoComplete="email"
            placeholder="admin@gmail.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && login()}
            className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-xl pl-10 pr-4 py-3 outline-none focus:border-blue-500 transition-colors placeholder-slate-600"
          />
        </div>

        {/* Password */}
        <label className="text-slate-400 text-sm font-medium block mb-2">Password</label>
        <div className="relative mb-5">
          <FiLock size={17} color="#64748b" className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPass ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            value={pass}
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === "Enter" && login()}
            className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-xl pl-10 pr-10 py-3 outline-none focus:border-blue-500 transition-colors placeholder-slate-600"
          />
          <button onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
            {showPass ? <FiEyeOff size={17} /> : <FiEye size={17} />}
          </button>
        </div>

        {/* Error */}
        {err && (
          <div className="flex items-center gap-2 bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20 text-red-400 text-sm rounded-lg px-3 py-2 mb-4">
            <FiAlertCircle size={15} className="flex-shrink-0" /> {err}
          </div>
        )}

        {/* Button */}
        <button
          onClick={login}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold text-sm py-3 rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-shadow flex items-center justify-center"
        >
          {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Sign In"}
        </button>

        <p className="text-slate-600 text-xs text-center mt-6">© 2025 RelayControl</p>
      </div>
    </div>
  );
}

// ============================================================
// Relay Card
// ============================================================
const RELAY_META = [
  { label: "Living Room", Icon: FiSun, colors: { on: "blue", track: "bg-blue-500", glow: "shadow-blue-500/40", border: "border-blue-500/30", iconBg: "bg-blue-500/10", iconBorder: "border-blue-500/20", badge: "bg-blue-500/10 text-blue-400 border-blue-500/20", accent: "bg-blue-500" } },
  { label: "Bedroom Fan", Icon: FiWind, colors: { on: "violet", track: "bg-violet-500", glow: "shadow-violet-500/40", border: "border-violet-500/30", iconBg: "bg-violet-500/10", iconBorder: "border-violet-500/20", badge: "bg-violet-500/10 text-violet-400 border-violet-500/20", accent: "bg-violet-500" } },
  { label: "Kitchen Light", Icon: FiHome, colors: { on: "cyan", track: "bg-cyan-500", glow: "shadow-cyan-500/40", border: "border-cyan-500/30", iconBg: "bg-cyan-500/10", iconBorder: "border-cyan-500/20", badge: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20", accent: "bg-cyan-500" } },
  { label: "Garage Door", Icon: FiLogIn, colors: { on: "emerald", track: "bg-emerald-500", glow: "shadow-emerald-500/40", border: "border-emerald-500/30", iconBg: "bg-emerald-500/10", iconBorder: "border-emerald-500/20", badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", accent: "bg-emerald-500" } }
];

function RelayCard({ idx, isOn, onToggle }) {
  const { label, Icon, colors: c } = RELAY_META[idx];
  return (
    <div className={`bg-slate-800 rounded-2xl overflow-hidden border transition-all duration-300 ${isOn ? `${c.border} shadow-lg ${c.glow}` : "border-slate-700 shadow-md shadow-black/20"}`}>
      {/* Accent top */}
      <div className={`h-0.5 w-full transition-all duration-300 ${isOn ? c.accent : "bg-slate-700"}`} />

      <div className="p-4">
        {/* Top row: icon + badge */}
        <div className="flex items-center justify-between mb-3">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all duration-300 ${isOn ? `${c.iconBg} ${c.iconBorder}` : "bg-slate-900 border-slate-700"}`}>
            <Icon size={22} color={isOn ? "currentColor" : "#64748b"} className={isOn ? { blue: "text-blue-400", violet: "text-violet-400", cyan: "text-cyan-400", emerald: "text-emerald-400" }[c.on] : ""} />
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-all duration-300 ${isOn ? c.badge : "bg-slate-900 text-slate-500 border-slate-700"}`}>
            {isOn ? "● ON" : "○ OFF"}
          </span>
        </div>

        {/* Info */}
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-0.5">Relay {idx + 1}</p>
        <p className="text-slate-200 text-sm font-semibold mb-3">{label}</p>

        {/* Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-slate-600 text-xs font-medium">{isOn ? "Active" : "Standby"}</span>
          <button
            onClick={() => onToggle(idx)}
            className={`relative w-12 h-6.5 rounded-full transition-all duration-300 focus:outline-none ${isOn ? c.track : "bg-slate-600"}`}
            style={{ height: 26 }}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300 ${isOn ? "left-6.5" : "left-0.5"}`}
              style={{ left: isOn ? 25 : 3 }}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Dashboard
// ============================================================
function Dashboard({ onLogout }) {
  const [relays, setRelays] = useState({ relay1: false, relay2: false, relay3: false, relay4: false });
  const [connected, setConnected] = useState(false);
  const [lastSync, setLastSync] = useState("--");
  const [menuOpen, setMenuOpen] = useState(false);

  const keys = ["relay1", "relay2", "relay3", "relay4"];
  const activeCount = keys.filter(k => relays[k]).length;

  const poll = useCallback(async () => {
    try {
      const d = await fetchRelays();
      setRelays(d);
      setConnected(true);
      setLastSync(new Date().toLocaleTimeString());
    } catch { setConnected(false); }
  }, []);

  useEffect(() => { poll(); const t = setInterval(poll, 3000); return () => clearInterval(t); }, [poll]);

  const toggle = async (idx) => {
    const k = keys[idx], nv = !relays[k];
    setRelays(p => ({ ...p, [k]: nv }));
    if (!(await updateRelay(k, nv))) setRelays(p => ({ ...p, [k]: !nv }));
  };

  const setAll = async (val) => {
    const ns = { relay1: val, relay2: val, relay3: val, relay4: val };
    setRelays(ns);
    await Promise.all(keys.map(k => updateRelay(k, val)));
  };

  const logout = async () => { await signOut(); onLogout(); };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative">
      {/* Ambient */}
      <div className="fixed top-[-180px] right-[-120px] w-96 h-96 rounded-full bg-blue-500 opacity-5 blur-3xl pointer-events-none" />
      <div className="fixed bottom-[-120px] left-[-100px] w-80 h-80 rounded-full bg-violet-500 opacity-5 blur-3xl pointer-events-none" />

      {/* Nav */}
      <nav className="sticky top-0 z-20 bg-slate-900 bg-opacity-85 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <FiZap size={16} color="#fff" />
          </div>
          <span className="font-bold text-base">RelayControl</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden sm:flex items-center gap-3">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${connected ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"}`}>
            {connected ? <FiWifi size={13} /> : <FiWifiOff size={13} />}
            {connected ? "Connected" : "Offline"}
          </div>
          <button onClick={logout} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 rounded-lg px-3 py-1.5 transition-colors">
            <FiLogOut size={13} /> Logout
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="sm:hidden text-slate-400 hover:text-white transition-colors p-1">
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="sm:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 flex flex-col gap-2.5 z-10">
          <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold w-fit ${connected ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"}`}>
            {connected ? <FiWifi size={13} /> : <FiWifiOff size={13} />}
            {connected ? "Connected" : "Offline"}
          </div>
          <button onClick={logout} className="flex items-center gap-1.5 text-red-400 hover:text-red-300 text-sm font-medium border border-slate-700 rounded-lg px-3 py-2 w-fit transition-colors">
            <FiLogOut size={14} /> Logout
          </button>
        </div>
      )}

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-5 sm:py-7 relative z-10">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Dashboard</h2>
            <p className="text-slate-500 text-sm mt-0.5">Manage your relays in real-time</p>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600 text-xs">
            <FiClock size={12} /> {lastSync}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
          {[
            { label: "Total", val: "4", Icon: FiGrid, color: "text-blue-400" },
            { label: "Active", val: String(activeCount), Icon: FiCheckCircle, color: "text-green-400" },
            { label: "Inactive", val: String(4 - activeCount), Icon: FiCircle, color: "text-slate-500" },
            { label: "Status", val: connected ? "Online" : "Offline", Icon: connected ? FiActivity : FiAlertCircle, color: connected ? "text-cyan-400" : "text-red-400" }
          ].map((s, i) => (
            <div key={i} className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center flex-shrink-0">
                <s.Icon size={18} className={s.color} />
              </div>
              <div>
                <p className={`text-lg font-bold leading-tight ${s.color}`}>{s.val}</p>
                <p className="text-slate-600 text-xs uppercase tracking-wide">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* All ON / OFF */}
        <div className="flex gap-2.5 mb-5">
          <button
            onClick={() => setAll(true)}
            disabled={activeCount === 4}
            className="flex-1 flex items-center justify-center gap-2 text-green-400 bg-green-500/10 border border-green-500/20 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-green-500/15 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiPower size={14} /> Turn All ON
          </button>
          <button
            onClick={() => setAll(false)}
            disabled={activeCount === 0}
            className="flex-1 flex items-center justify-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-red-500/15 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiPower size={14} /> Turn All OFF
          </button>
        </div>

        {/* Relay Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {[0, 1, 2, 3].map(i => (
            <RelayCard key={i} idx={i} isOn={relays[keys[i]]} onToggle={toggle} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// App
// ============================================================
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  return loggedIn ? <Dashboard onLogout={() => setLoggedIn(false)} /> : <LoginScreen onLogin={() => setLoggedIn(true)} />;
}