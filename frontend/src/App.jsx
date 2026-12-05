import React, { useState, useEffect } from "react";
import {
  fetchRouterStatus,
  sendOutboundPacket,
  clearNatTable,
  triggerScenario,
  sendInboundPacket,
} from "./services/api";
import { TopologyView } from "./components/TopologyView";
import { NatTableView } from "./components/NatTableView";
import { PacketInspectorView } from "./components/PacketInspectorView";
import { VivaLabView } from "./components/VivaLabView";
import { SyslogView } from "./components/SyslogView";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [officerId, setOfficerId] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState("topology");
  const [routerState, setRouterState] = useState(null);
  const [lastTrace, setLastTrace] = useState(null);

  const loadStatus = async () => {
    try {
      const data = await fetchRouterStatus();
      setRouterState(data);
    } catch (err) {
      console.error("Waiting for backend on localhost:5000...", err);
    }
  };

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    if (
      (officerId.toLowerCase() === "admin" ||
        officerId.toLowerCase() === "officer") &&
      password === "admin"
    ) {
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError(
        'Invalid Security Credentials. (Hint: ID "admin", Password "admin")',
      );
    }
  };

  const handleQuickLogin = () => {
    setOfficerId("admin");
    setPassword("admin");
    setIsAuthenticated(true);
    setLoginError("");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setOfficerId("");
    setPassword("");
  };

  const handleSendPacket = async (pkt) => {
    const res = await sendOutboundPacket(pkt);
    if (res.hops) setLastTrace(res.hops);
    loadStatus();
    return res;
  };

  const handleClearTable = async () => {
    await clearNatTable();
    loadStatus();
  };

  const handleScenario = async (type) => {
    const res = await triggerScenario(type);
    loadStatus();
    return res;
  };

  const handleInbound = async (data) => {
    const res = await sendInboundPacket(data);
    loadStatus();
    return res;
  };

  // 1. OFFICER AUTHENTICATION CLEARANCE PORTAL
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-blue-500/15 blur-3xl rounded-full pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-2xl">
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-0.5 mx-auto mb-3 shadow-xl shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center text-3xl">
                🛡️
              </div>
            </div>
            <h2 className="text-xl font-bold text-white tracking-wide">
              Network Operations Center
            </h2>
            <p className="text-xs text-cyan-400 font-mono mt-1">
              NAT Gateway Security Terminal
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Gateway Online: 203.0.113.5 (AES-256)
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Officer Badge / Admin ID
              </label>
              <input
                type="text"
                placeholder="Enter ID (admin)"
                value={officerId}
                onChange={(e) => setOfficerId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-mono outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Clearance Password
              </label>
              <input
                type="password"
                placeholder="Enter Password (admin)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-mono outline-none transition"
              />
            </div>

            {loginError && (
              <p className="text-rose-400 text-xs font-mono bg-rose-950/40 border border-rose-500/30 p-2.5 rounded-xl">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-cyan-500/20 active:scale-95 transition"
            >
              🔓 Authenticate & Access Router
            </button>

            <button
              type="button"
              onClick={handleQuickLogin}
              className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-cyan-300 font-mono text-xs border border-slate-700/80 transition flex items-center justify-center gap-2"
            >
              ⚡ 1-Click Viva Demo Login (NetAdmin)
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-center text-[10px] text-slate-500 font-mono">
            Authorized Personnel Only • RFC 3022 NAT Gateway Controller
          </div>
        </div>
      </div>
    );
  }

  // Loading indicator if backend is still initializing
  if (!routerState) {
    return (
      <div className="min-h-screen bg-slate-950 text-cyan-400 flex items-center justify-center font-mono">
        Connecting to NAT Router Engine on localhost:5000...
      </div>
    );
  }

  // 2. MAIN LOGGED-IN DASHBOARD
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 max-w-7xl mx-auto flex flex-col gap-4 font-sans">
      {/* Top Header with Officer Badge */}
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-xl shadow-lg shadow-cyan-500/20">
            🌐
          </div>
          <div>
            <h1 className="text-base font-bold text-white flex items-center gap-2">
              NAT/PAT Simulator & Network Visualization
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-medium border border-emerald-500/30">
                Connected
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Computer Networks Full-Stack Project
            </p>
          </div>
        </div>

        {/* Officer Status Badge & Logout Button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Officer:</span>
            <span className="text-cyan-400 font-bold">Admin (NetOps-01)</span>
            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px]">
              Tier-1
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <div>
              <span className="text-slate-400">WAN:</span>{" "}
              <span className="text-cyan-400 font-bold">
                {routerState.gateway.wanIp}
              </span>
            </div>
            <div className="h-3 w-px bg-slate-800"></div>
            <div>
              <span className="text-slate-400">Active:</span>{" "}
              <span className="text-amber-400 font-bold">
                {routerState.table.length}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-mono font-semibold transition"
          >
            🔒 Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: "topology", label: "1. Topology & Animator", icon: "🗺️" },
          { id: "nattable", label: "2. NAT Table & Port Pool", icon: "📋" },
          { id: "inspector", label: "3. Packet Inspector", icon: "🔍" },
          { id: "scenarios", label: "4. Viva Lab", icon: "⚡" },
          { id: "syslog", label: "5. Syslogs & Stats", icon: "📊" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === tab.id
                ? "bg-cyan-500/15 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10"
                : "border-transparent bg-slate-900/60 hover:bg-slate-800 text-slate-400"
            }`}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </nav>

      {/* Tab Views */}
      {activeTab === "topology" && (
        <TopologyView onSendPacket={handleSendPacket} lastTrace={lastTrace} />
      )}
      {activeTab === "nattable" && (
        <NatTableView
          table={routerState.table}
          portGrid={routerState.portGrid}
          onClearTable={handleClearTable}
        />
      )}
      {activeTab === "inspector" && <PacketInspectorView hops={lastTrace} />}
      {activeTab === "scenarios" && (
        <VivaLabView
          onScenario={handleScenario}
          onInboundPacket={handleInbound}
        />
      )}
      {activeTab === "syslog" && (
        <SyslogView
          syslogs={routerState.syslogs}
          metrics={routerState.metrics}
        />
      )}
    </div>
  );
}

export default App;
