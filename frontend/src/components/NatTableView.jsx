import React, { useState } from "react";

export function NatTableView({ table, portGrid, onClearTable }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterState, setFilterState] = useState("ALL");
  const [selectedPortDetail, setSelectedPortDetail] = useState(null);

  const allocatedCount = portGrid.filter(
    (p) => p.status === "ALLOCATED",
  ).length;
  const totalPorts = portGrid.length;
  const utilizationPct = Math.round((allocatedCount / totalPorts) * 100);

  // Filter table
  const filteredTable = table.filter((row) => {
    const matchesSearch =
      row.deviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.insideLocal.ip.includes(searchTerm) ||
      row.insideGlobal.port.toString().includes(searchTerm);

    const matchesState = filterState === "ALL" || row.state === filterState;
    return matchesSearch && matchesState;
  });

  const handleExportJSON = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(table, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `nat_translation_table_${Date.now()}.json`,
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Speedometer needle rotation (-90deg to +90deg)
  const needleRotation = -90 + (utilizationPct / 100) * 180;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* LEFT 2 COLUMNS: NAT TABLE & SEARCH */}
      <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl flex flex-col justify-between">
        <div>
          {/* Header & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>📋</span> RFC 3022 Port Address Translation (PAT) Table
              </h3>
              <p className="text-xs text-slate-400">
                Dynamic Layer 4 Socket Demultiplexer & State Machine
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportJSON}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-xs font-mono font-semibold transition flex items-center gap-1.5"
              >
                <span>💾</span> Export JSON
              </button>
              <button
                onClick={onClearTable}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-mono font-semibold shadow-lg transition"
              >
                Flush Table
              </button>
            </div>
          </div>

          {/* Search & State Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="relative flex-1 min-w-[220px]">
              <input
                type="text"
                placeholder="Search by device, IP, or port..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2 text-xs text-slate-200 font-mono outline-none transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-2 text-slate-400 hover:text-white text-xs font-mono"
                >
                  ×
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono">
              {["ALL", "ESTABLISHED", "TIME_WAIT"].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterState(st)}
                  className={`px-3 py-1.5 rounded-xl border transition ${
                    filterState === st
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold"
                      : "border-slate-800 bg-slate-950/80 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Translation Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 text-[11px]">
                <tr>
                  <th className="p-3">Device Host</th>
                  <th className="p-3">Inside Local (LAN)</th>
                  <th className="p-3">Inside Global (Public)</th>
                  <th className="p-3">Outside Target</th>
                  <th className="p-3">TTL Timer</th>
                  <th className="p-3">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/60">
                {filteredTable.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-slate-500 font-sans"
                    >
                      {searchTerm
                        ? "No matching translation sessions found."
                        : "NAT Table is currently empty. Fire a packet to create an entry!"}
                    </td>
                  </tr>
                ) : (
                  filteredTable.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-800/50 transition"
                    >
                      <td className="p-3 text-cyan-300 font-sans font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400"></span>
                        {row.deviceName}
                      </td>
                      <td className="p-3 text-slate-200">
                        {row.insideLocal.ip}:{row.insideLocal.port}
                      </td>
                      <td className="p-3 text-amber-300 font-bold">
                        {row.insideGlobal.ip}:{row.insideGlobal.port}
                      </td>
                      <td className="p-3 text-slate-400">
                        {row.outsideGlobal.ip}:{row.outsideGlobal.port}
                      </td>
                      <td className="p-3 text-emerald-400 font-bold">
                        <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30">
                          {row.ttl}s
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            row.state === "ESTABLISHED"
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                              : "bg-amber-500/20 text-amber-400 border-amber-500/40"
                          }`}
                        >
                          {row.state}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mt-4 pt-3 border-t border-slate-800">
          <span>
            Active Sessions:{" "}
            <strong className="text-slate-300">{table.length}</strong>
          </span>
          <span>
            Demultiplexer:{" "}
            <strong className="text-cyan-400">Layer 4 Port-Based</strong>
          </span>
        </div>
      </div>

      {/* RIGHT 1 COLUMN: RADIAL GAUGE & 20-PORT HARDWARE MATRIX */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>🔢</span> Port Pool Diagnostics
            </h3>
            <span className="text-xs font-mono text-cyan-400 font-bold bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
              40001 - 40020
            </span>
          </div>

          {/* RADIAL SPEEDOMETER TACHOMETER GAUGE */}
          <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 text-center mb-5 relative overflow-hidden">
            <p className="text-xs text-slate-400 font-mono mb-2">
              Port Pool Exhaustion Pressure
            </p>

            <div className="relative w-44 h-24 mx-auto overflow-hidden">
              {/* Semi-Circle Track */}
              <svg viewBox="0 0 100 50" className="w-full h-full">
                {/* Background arc */}
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* Color-coded gradient arc */}
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke={
                    utilizationPct > 80
                      ? "#f43f5e"
                      : utilizationPct > 50
                        ? "#f59e0b"
                        : "#06b6d4"
                  }
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="125.6"
                  strokeDashoffset={125.6 - (125.6 * utilizationPct) / 100}
                  className="transition-all duration-700"
                />
              </svg>

              {/* Animated Needle */}
              <div
                className="absolute bottom-0 left-1/2 w-1 h-20 bg-gradient-to-t from-white to-cyan-400 rounded-full origin-bottom transition-transform duration-700 shadow-lg"
                style={{
                  transform: `translateX(-50%) rotate(${needleRotation}deg)`,
                  boxShadow: "0 0 10px #38bdf8",
                }}
              ></div>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-4 rounded-full bg-slate-900 border-2 border-cyan-400 z-10"></div>
            </div>

            {/* Gauge Number & Status */}
            <div className="mt-3">
              <span className="text-2xl font-bold font-mono text-white">
                {utilizationPct}%
              </span>
              <p
                className={`text-[10px] font-mono uppercase font-bold mt-0.5 ${
                  utilizationPct > 80
                    ? "text-rose-400 animate-pulse"
                    : utilizationPct > 50
                      ? "text-amber-400"
                      : "text-emerald-400"
                }`}
              >
                {utilizationPct > 80
                  ? "CRITICAL: Port Pool Exhaustion"
                  : utilizationPct > 50
                    ? "CAUTION: High Port Load"
                    : "HEALTHY: Optimal Capacity"}
              </p>
            </div>
          </div>

          {/* 20-PORT HARDWARE MEMORY MATRIX */}
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
              <span>Hardware Port Blocks:</span>
              <span>
                {allocatedCount} / {totalPorts} In-Use
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs">
              {portGrid.map((p) => {
                const isAllocated = p.status === "ALLOCATED";
                const isSelected =
                  selectedPortDetail && selectedPortDetail.port === p.port;
                return (
                  <div
                    key={p.port}
                    onClick={() => setSelectedPortDetail(p)}
                    className={`cursor-pointer p-2 rounded-xl border transition-all duration-200 select-none ${
                      isSelected
                        ? "ring-2 ring-cyan-400 scale-105"
                        : isAllocated
                          ? "bg-amber-500/20 border-amber-500/60 text-amber-300 font-bold hover:scale-102"
                          : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:border-emerald-400/50 hover:scale-102"
                    }`}
                  >
                    <p className="text-[11px] font-bold">{p.port}</p>
                    <p className="text-[9px] font-sans truncate text-slate-300 mt-0.5">
                      {isAllocated ? p.deviceName : "Free"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Port Inspector Box */}
        {selectedPortDetail && (
          <div className="mt-4 p-3 rounded-2xl bg-slate-950 border border-cyan-500/40 text-xs font-mono">
            <div className="flex justify-between items-center text-cyan-300 font-bold mb-1 border-b border-slate-800 pb-1">
              <span>Port {selectedPortDetail.port} Inspector</span>
              <button
                onClick={() => setSelectedPortDetail(null)}
                className="text-slate-400 hover:text-white"
              >
                ×
              </button>
            </div>
            <p className="text-slate-400 text-[11px]">
              Status:{" "}
              <strong
                className={
                  selectedPortDetail.status === "ALLOCATED"
                    ? "text-amber-400"
                    : "text-emerald-400"
                }
              >
                {selectedPortDetail.status}
              </strong>
            </p>
            {selectedPortDetail.status === "ALLOCATED" && (
              <>
                <p className="text-slate-400 text-[11px]">
                  Bound Host:{" "}
                  <strong className="text-white">
                    {selectedPortDetail.deviceName}
                  </strong>
                </p>
                <p className="text-slate-400 text-[11px]">
                  Local Socket:{" "}
                  <strong className="text-slate-200">
                    {selectedPortDetail.localSocket}
                  </strong>
                </p>
                <p className="text-slate-400 text-[11px]">
                  Lease Remaining:{" "}
                  <strong className="text-emerald-400">
                    {selectedPortDetail.ttl}s
                  </strong>
                </p>
              </>
            )}
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-3 mt-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>{" "}
            Free
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>{" "}
            Allocated
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>{" "}
            Exhausted
          </div>
        </div>
      </div>
    </div>
  );
}
