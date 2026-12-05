import React, { useState } from "react";

export function VivaLabView({ onScenario, onInboundPacket }) {
  const [activeTest, setActiveTest] = useState(null);
  const [testStatus, setTestStatus] = useState("IDLE"); // IDLE, RUNNING, SUCCESS, BLOCKED, DROPPED

  const runCollisionTest = async () => {
    setActiveTest("COLLISION");
    setTestStatus("RUNNING");
    setTimeout(async () => {
      await onScenario("collision");
      setTestStatus("SUCCESS");
    }, 1000);
  };

  const runExhaustionTest = async () => {
    setActiveTest("EXHAUSTION");
    setTestStatus("RUNNING");
    setTimeout(async () => {
      await onScenario("exhaustion");
      setTestStatus("DROPPED");
    }, 1000);
  };

  const runFirewallTest = async () => {
    setActiveTest("FIREWALL");
    setTestStatus("RUNNING");
    setTimeout(async () => {
      await onInboundPacket({
        srcIp: "45.33.32.156",
        srcPort: 4444,
        dstPort: 9999,
      });
      setTestStatus("BLOCKED");
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* TOP HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>⚡</span> Visual Protocol Diagnostic & Stress Lab
          </h3>
          <p className="text-xs text-slate-400">
            Diagrammatic demonstrations of real-world NAT networking edge cases
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-300">Live Engine Ready</span>
        </div>
      </div>

      {/* 3 VISUAL DIAGRAMMATIC TEST CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* ================================================= */}
        {/* DIAGRAM 1: PORT COLLISION DISAMBIGUATION          */}
        {/* ================================================= */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col justify-between hover:border-cyan-500/40 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-cyan-400 px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-800">
                SCENARIO 1
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Port Conflict
              </span>
            </div>
            <h4 className="text-sm font-bold text-white mb-3">
              Port Collision Disambiguation
            </h4>

            {/* Visual Diagram */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 mb-4 flex flex-col gap-3 font-mono text-xs">
              {/* Host 1 */}
              <div className="flex items-center justify-between bg-slate-900/80 p-2 rounded-xl">
                <span>💻 Laptop (:5000)</span>
                <span className="text-cyan-400">➔ 40001</span>
              </div>

              {/* Central Router PAT Multiplexer */}
              <div className="text-center py-1">
                <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">
                  🔀 Router PAT Demux
                </span>
              </div>

              {/* Host 2 */}
              <div className="flex items-center justify-between bg-slate-900/80 p-2 rounded-xl">
                <span>📱 Phone (:5000)</span>
                <span className="text-amber-400">➔ 40002</span>
              </div>
            </div>

            {/* Diagram Outcome Badge */}
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center text-xs font-mono">
              {activeTest === "COLLISION" && testStatus === "SUCCESS" ? (
                <span className="text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                  <span>✔</span> Zero Collision! Separate Public Ports
                </span>
              ) : (
                <span className="text-slate-400 text-[11px]">
                  Click test to verify port isolation
                </span>
              )}
            </div>
          </div>

          <button
            onClick={runCollisionTest}
            disabled={testStatus === "RUNNING"}
            className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
          >
            {activeTest === "COLLISION" && testStatus === "RUNNING"
              ? "Testing..."
              : "▶ Run Collision Diagram"}
          </button>
        </div>

        {/* ================================================= */}
        {/* DIAGRAM 2: PORT POOL EXHAUSTION                   */}
        {/* ================================================= */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col justify-between hover:border-rose-500/40 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-rose-400 px-2.5 py-0.5 rounded-full bg-rose-950 border border-rose-800">
                SCENARIO 2
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Traffic Jam
              </span>
            </div>
            <h4 className="text-sm font-bold text-white mb-3">
              Port Pool Exhaustion
            </h4>

            {/* Visual Diagram: Tank Full */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 mb-4 flex flex-col gap-3 font-mono text-xs text-center">
              <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 font-bold">
                🔒 Router Port Tank: 20/20 FULL
              </div>

              {/* Packet Bouncing Off Graphic */}
              <div className="flex items-center justify-center gap-2 py-1 text-xs">
                <span className="text-slate-400">Packet 21</span>
                <span className="text-rose-400 font-bold">➔ 💥 [BLOCKED]</span>
              </div>

              <div className="p-2 rounded-xl bg-slate-900 text-[10px] text-slate-400">
                Action: Dropped (ICMP Unreachable)
              </div>
            </div>

            {/* Diagram Outcome Badge */}
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center text-xs font-mono">
              {activeTest === "EXHAUSTION" && testStatus === "DROPPED" ? (
                <span className="text-rose-400 font-bold flex items-center justify-center gap-1.5">
                  <span>⚠</span> Pool Depleted: Packet Dropped!
                </span>
              ) : (
                <span className="text-slate-400 text-[11px]">
                  Click test to flood router capacity
                </span>
              )}
            </div>
          </div>

          <button
            onClick={runExhaustionTest}
            disabled={testStatus === "RUNNING"}
            className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs shadow-lg shadow-rose-500/20 transition disabled:opacity-50"
          >
            {activeTest === "EXHAUSTION" && testStatus === "RUNNING"
              ? "Testing..."
              : "▶ Run Exhaustion Diagram"}
          </button>
        </div>

        {/* ================================================= */}
        {/* DIAGRAM 3: STATEFUL FIREWALL STEALTH DROP         */}
        {/* ================================================= */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col justify-between hover:border-amber-500/40 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-amber-400 px-2.5 py-0.5 rounded-full bg-amber-950 border border-amber-800">
                SCENARIO 3
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Security
              </span>
            </div>
            <h4 className="text-sm font-bold text-white mb-3">
              Firewall Stealth Drop
            </h4>

            {/* Visual Diagram: Attacker vs Shield */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 mb-4 flex flex-col gap-2.5 font-mono text-xs">
              {/* External Attacker */}
              <div className="flex items-center justify-between text-rose-400 bg-slate-900 p-2 rounded-xl text-[11px]">
                <span>💀 Attacker (45.33.x.x)</span>
                <span>Unsolicited SYN ➔</span>
              </div>

              {/* Firewall Barrier */}
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-300 text-center font-bold text-[11px]">
                🛡️ NAT Firewall: Table Miss (Drop)
              </div>

              {/* Protected Host */}
              <div className="flex items-center justify-between text-emerald-400 bg-slate-900 p-2 rounded-xl text-[11px]">
                <span>💻 Private LAN Host</span>
                <span>🟢 100% Invisible</span>
              </div>
            </div>

            {/* Diagram Outcome Badge */}
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center text-xs font-mono">
              {activeTest === "FIREWALL" && testStatus === "BLOCKED" ? (
                <span className="text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                  <span>🛡️</span> Protected: Attack Silently Dropped
                </span>
              ) : (
                <span className="text-slate-400 text-[11px]">
                  Click test to simulate hacker probe
                </span>
              )}
            </div>
          </div>

          <button
            onClick={runFirewallTest}
            disabled={testStatus === "RUNNING"}
            className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
          >
            {activeTest === "FIREWALL" && testStatus === "RUNNING"
              ? "Testing..."
              : "▶ Simulate Inbound Probe"}
          </button>
        </div>
      </div>

      {/* ================================================= */}
      {/* 2. VISUAL ARCHITECTURE COMPARISON (NO WALL OF TEXT)*/}
      {/* ================================================= */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
        <div className="mb-5 pb-3 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>📊</span> Visual Architecture Comparison: Static NAT vs PAT
            </h3>
            <p className="text-xs text-slate-400">
              Why the world uses PAT (NAT Overload) instead of Static NAT
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            IPv4 Conservation Model
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          {/* Visual Model 1: Static NAT (1:1) */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-rose-500/30">
            <div className="flex items-center justify-between mb-3 text-rose-400 font-bold text-sm">
              <span>1. Static NAT (1-to-1)</span>
              <span className="text-xs px-2 py-0.5 rounded bg-rose-950 border border-rose-800">
                Wastes IPs
              </span>
            </div>

            <div className="space-y-3 py-2 text-slate-300">
              <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl">
                <span>💻 Host 1 (192.168.1.10)</span>
                <span className="text-slate-500">─── 1:1 ───➔</span>
                <span className="text-rose-300 font-bold">Public IP #1</span>
              </div>
              <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl">
                <span>📱 Host 2 (192.168.1.11)</span>
                <span className="text-slate-500">─── 1:1 ───➔</span>
                <span className="text-rose-300 font-bold">Public IP #2</span>
              </div>
              <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl">
                <span>📟 Host 3 (192.168.1.12)</span>
                <span className="text-slate-500">─── 1:1 ───➔</span>
                <span className="text-rose-300 font-bold">Public IP #3</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 mt-2">
              ❌ Problem: Requires 1 costly public IPv4 address per device. Does
              not scale.
            </p>
          </div>

          {/* Visual Model 2: PAT (Many-to-1) */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-emerald-500/40 shadow-lg shadow-emerald-500/10">
            <div className="flex items-center justify-between mb-3 text-emerald-400 font-bold text-sm">
              <span>2. PAT Overload (Many-to-1) ★</span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 font-bold">
                Saves IPs
              </span>
            </div>

            <div className="space-y-3 py-2 text-slate-300">
              <div className="flex items-center justify-between bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/30">
                <span>💻 Host 1 (:5000)</span>
                <span className="text-emerald-500">── Port 40001 ──┐</span>
                <span className="text-amber-300 font-bold">
                  Single Public IP
                </span>
              </div>
              <div className="flex items-center justify-between bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/30">
                <span>📱 Host 2 (:5000)</span>
                <span className="text-emerald-500">── Port 40002 ──┼──➔</span>
                <span className="text-cyan-300 font-bold">203.0.113.5</span>
              </div>
              <div className="flex items-center justify-between bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/30">
                <span>📟 Host 3 (:5000)</span>
                <span className="text-emerald-500">── Port 40003 ──┘</span>
                <span className="text-slate-400 text-[10px]">
                  (All 3 share 1 IP!)
                </span>
              </div>
            </div>

            <p className="text-[11px] text-emerald-300/80 mt-2 font-bold">
              ✔ Solution: 65,000+ private devices share 1 public IP using port
              multiplexing. (Our Project!)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
