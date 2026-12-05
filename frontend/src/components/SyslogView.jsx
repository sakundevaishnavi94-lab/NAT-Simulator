import React, { useState, useEffect } from "react";

export function SyslogView({ syslogs, metrics }) {
  // Rolling 20-point historical buffer for live graph
  const [history, setHistory] = useState([
    { val: 2, time: "10s" },
    { val: 3, time: "9s" },
    { val: 2, time: "8s" },
    { val: 4, time: "7s" },
    { val: 3, time: "6s" },
    { val: 5, time: "5s" },
    { val: 4, time: "4s" },
    { val: 6, time: "3s" },
    { val: 5, time: "2s" },
    { val: metrics.activeSessions || 3, time: "now" },
  ]);

  // Update live graph every 1.5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setHistory((prev) => {
        const currentActive = metrics.activeSessions || 0;
        // add slight jitter if active to simulate live network noise
        const simulatedLoad =
          currentActive + (Math.random() > 0.5 ? 0.5 : -0.5);
        const nextVal = Math.max(0, simulatedLoad);
        const newArr = [...prev.slice(1), { val: nextVal, time: "now" }];
        return newArr;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [metrics.activeSessions]);

  // Calculate SVG Points for line graph (Width: 600, Height: 120)
  const maxVal = Math.max(10, ...history.map((h) => h.val));
  const points = history
    .map((pt, idx) => {
      const x = (idx / (history.length - 1)) * 600;
      const y = 110 - (pt.val / maxVal) * 90;
      return `${x},${y}`;
    })
    .join(" ");

  const latestY = 110 - (history[history.length - 1].val / maxVal) * 90;

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. LIVE REAL-TIME OSCILLOSCOPE TRAFFIC GRAPH */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-32 bg-cyan-500/10 blur-3xl pointer-events-none rounded-full"></div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
              Live NAT Router Traffic & Port Session Waveform
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Real-time throughput oscillations sampled every 1.5s
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Current Sessions:</span>
              <span className="text-cyan-400 font-bold text-sm">
                {metrics.activeSessions || 0}
              </span>
            </div>
            <div className="h-3 w-px bg-slate-800"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Peak Load:</span>
              <span className="text-amber-400 font-bold">
                {Math.round(maxVal)} pkts/s
              </span>
            </div>
          </div>
        </div>

        {/* The Live Waveform SVG Canvas */}
        <div className="relative w-full h-32 bg-slate-950 rounded-2xl p-2 border border-slate-800/80 overflow-hidden">
          {/* Subtle Grid Lines */}
          <div className="absolute inset-0 grid grid-rows-3 grid-cols-6 pointer-events-none opacity-20">
            <div className="border-b border-slate-700"></div>
            <div className="border-b border-slate-700"></div>
            <div className="border-b border-slate-700"></div>
            <div className="border-b border-slate-700"></div>
            <div className="border-b border-slate-700"></div>
            <div className="border-b border-slate-700"></div>
          </div>

          <svg
            viewBox="0 0 600 120"
            preserveAspectRatio="none"
            className="w-full h-full relative z-10 overflow-visible"
          >
            <defs>
              <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gradient Area under curve */}
            <polygon
              points={`0,120 ${points} 600,120`}
              fill="url(#waveGradient)"
              className="transition-all duration-700 ease-linear"
            />

            {/* Glowing Neon Polyline */}
            <polyline
              fill="none"
              stroke="#22d3ee"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
              className="transition-all duration-700 ease-linear"
              style={{ filter: "drop-shadow(0 0 8px rgba(34, 211, 238, 0.6))" }}
            />

            {/* Pulsing leading dot at the right edge */}
            <circle
              cx="600"
              cy={latestY}
              r="5"
              fill="#ffffff"
              stroke="#06b6d4"
              strokeWidth="2.5"
              className="animate-pulse"
              style={{ filter: "drop-shadow(0 0 10px #38bdf8)" }}
            />
          </svg>

          {/* Bottom Time Markers */}
          <div className="absolute bottom-1 inset-x-4 flex justify-between text-[9px] font-mono text-slate-500">
            <span>-15s</span>
            <span>-10s</span>
            <span>-5s</span>
            <span className="text-cyan-400 font-bold">LIVE NOW ●</span>
          </div>
        </div>
      </div>

      {/* 2. LOWER SECTION: TERMINAL LOGS + 3 METRIC TILES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Syslog Terminal (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>📜</span> Cisco-Standard RFC 3022 Syslog Console
              </h3>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Daemon Stream Active
              </span>
            </div>
            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 font-mono text-[11px] h-60 overflow-y-auto space-y-1.5 text-slate-300">
              {syslogs.map((log, index) => (
                <p
                  key={index}
                  className={
                    log.includes("EXHAUSTION") || log.includes("DROP")
                      ? "text-rose-400 font-semibold"
                      : log.includes("INBOUND_REPLY")
                        ? "text-emerald-400"
                        : log.includes("CREATE")
                          ? "text-cyan-300 font-bold"
                          : "text-slate-400"
                  }
                >
                  {log}
                </p>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">
            Logs reflect exact router events for packet interception,
            translation, and timeouts.
          </p>
        </div>

        {/* 3 Telemetry Cards (1 Col) */}
        <div className="space-y-4 font-mono">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <p className="text-xs text-slate-400 mb-1">
              Total Packets Processed
            </p>
            <p className="text-2xl font-bold text-cyan-400">
              {metrics.totalPackets || 0}
            </p>
            <p className="text-[10px] text-emerald-400 mt-1">
              ↑ Zero Packet Loss (Normal Load)
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <p className="text-xs text-slate-400 mb-1">
              IPv4 Addresses Conserved
            </p>
            <p className="text-2xl font-bold text-amber-400">
              {metrics.ipv4AddressesSaved || 0} Public IPs
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              Multiplexed via Single WAN IP
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <p className="text-xs text-slate-400 mb-1">Port Pool Utilization</p>
            <div className="w-full bg-slate-800 rounded-full h-2 my-2 overflow-hidden">
              <div
                className="bg-cyan-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${metrics.poolUtilizationPct || 0}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-slate-400">
              {metrics.poolUtilizationPct || 0}% Capacity
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
