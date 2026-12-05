import React, { useState } from "react";

export function TopologyView({ onSendPacket, lastTrace }) {
  const [devices, setDevices] = useState([
    { id: 1, name: "Laptop", ip: "192.168.1.10", port: 5000, icon: "💻" },
    { id: 2, name: "Phone", ip: "192.168.1.11", port: 5001, icon: "📱" },
    { id: 3, name: "Tablet", ip: "192.168.1.12", port: 5002, icon: "📟" },
  ]);

  const [selectedDevice, setSelectedDevice] = useState({
    name: "Laptop",
    ip: "192.168.1.10",
    port: 5000,
    icon: "💻",
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState("IoT Camera");
  const [newDeviceIcon, setNewDeviceIcon] = useState("📷");
  const [newDeviceIp, setNewDeviceIp] = useState("192.168.1.13");
  const [newDevicePort, setNewDevicePort] = useState("5003");

  const [protocol, setProtocol] = useState("TCP");
  const [animating, setAnimating] = useState(false);
  const [currentHop, setCurrentHop] = useState(0);
  const [activePacketHops, setActivePacketHops] = useState(null);

  const presets = [
    { name: "IoT Camera", icon: "📷" },
    { name: "Smart TV", icon: "📺" },
    { name: "Gaming Console", icon: "🎮" },
    { name: "Raspberry Pi", icon: "🍓" },
    { name: "Smart Watch", icon: "⌚" },
  ];

  const handleSelectPreset = (p) => {
    setNewDeviceName(p.name);
    setNewDeviceIcon(p.icon);
  };

  const handleAddDevice = (e) => {
    e.preventDefault();
    const newDev = {
      id: Date.now(),
      name: newDeviceName.trim() || "New Device",
      ip: newDeviceIp.trim() || `192.168.1.${devices.length + 10}`,
      port: parseInt(newDevicePort, 10) || 5000 + devices.length,
      icon: newDeviceIcon || "🖥️",
    };

    setDevices([...devices, newDev]);
    setSelectedDevice(newDev);
    setShowAddModal(false);

    // Auto-increment suggestions for next time
    setNewDeviceIp(`192.168.1.${devices.length + 11}`);
    setNewDevicePort(`${5001 + devices.length}`);
  };

  const handleDeleteDevice = (id, e) => {
    e.stopPropagation();
    if (devices.length <= 1) return;
    const remaining = devices.filter((d) => d.id !== id);
    setDevices(remaining);
    if (selectedDevice.id === id) {
      setSelectedDevice(remaining[0]);
    }
  };

  const handleFirePacket = async () => {
    if (animating) return;
    setAnimating(true);
    setCurrentHop(1);

    const res = await onSendPacket({
      deviceName: selectedDevice.name,
      srcIp: selectedDevice.ip,
      srcPort: selectedDevice.port,
      dstIp: "198.51.100.20",
      dstPort: 80,
      protocol,
      payload: "GET /index.html HTTP/1.1",
    });

    if (res && res.hops) {
      setActivePacketHops(res.hops);
    }

    setTimeout(() => setCurrentHop(2), 700); // Router NAT
    setTimeout(() => setCurrentHop(3), 1400); // Internet Cloud
    setTimeout(() => setCurrentHop(4), 2100); // Server Reply
    setTimeout(() => setCurrentHop(5), 2800); // Reverse Demultiplexing
    setTimeout(() => {
      setCurrentHop(0);
      setAnimating(false);
    }, 3600);
  };

  const hop1 =
    activePacketHops && activePacketHops[0]
      ? activePacketHops[0]
      : lastTrace
        ? lastTrace[0]
        : null;
  const hop2 =
    activePacketHops && activePacketHops[1]
      ? activePacketHops[1]
      : lastTrace
        ? lastTrace[1]
        : null;

  return (
    <div className="flex flex-col gap-5">
      {/* 1. TOPOLOGY CANVAS */}
      <div className="relative bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-amber-500/10 blur-3xl pointer-events-none rounded-full"></div>

        {/* Top Info Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between text-xs font-mono mb-5 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-md shadow-cyan-400"></span>
            <span className="text-slate-400">LAN Zone:</span>
            <span className="text-cyan-300 font-bold bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
              192.168.1.0/24
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse shadow-md shadow-indigo-400"></span>
            <span className="text-slate-400">NAT Gateway:</span>
            <span className="text-indigo-300 font-bold bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/60">
              203.0.113.5 (WAN)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shadow-md shadow-amber-400"></span>
            <span className="text-slate-400">Target Server:</span>
            <span className="text-amber-300 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
              198.51.100.20:80
            </span>
          </div>
        </div>

        {/* 4-NODE INTERACTIVE PIPELINE */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          {/* Node 1: LAN Subnet Box (With Dynamic Device Addition) */}
          <div className="p-3.5 rounded-2xl border border-cyan-500/30 bg-slate-900/90 shadow-xl flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400 border-b border-slate-800 pb-1.5 font-bold">
              <span>LAN HOSTS ({devices.length})</span>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[10px] font-sans font-semibold transition flex items-center gap-1"
              >
                <span>➕</span> Add Device
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {devices.map((d) => (
                <div
                  key={d.id}
                  onClick={() => !animating && setSelectedDevice(d)}
                  className={`cursor-pointer p-2.5 rounded-xl border transition-all flex items-center justify-between ${
                    selectedDevice.name === d.name
                      ? "border-cyan-400 bg-cyan-950/70 shadow-md shadow-cyan-500/20 scale-102 ring-1 ring-cyan-400"
                      : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{d.icon}</span>
                    <div>
                      <p
                        className={`text-xs font-bold ${selectedDevice.name === d.name ? "text-cyan-300" : "text-slate-200"}`}
                      >
                        {d.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {d.ip}
                      </p>
                      <p className="text-[10px] text-cyan-400 font-mono">
                        Port: {d.port}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {selectedDevice.name === d.name && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-md shadow-cyan-400"></span>
                    )}
                    {devices.length > 1 && (
                      <button
                        onClick={(e) => handleDeleteDevice(d.id, e)}
                        className="text-slate-600 hover:text-rose-400 text-xs px-1"
                        title="Remove Device"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Node 2: NAT Gateway Router */}
          <div
            className={`p-5 rounded-2xl border-2 text-center transition-all duration-300 relative ${
              currentHop === 2 || currentHop === 5
                ? "border-indigo-400 bg-indigo-950/80 shadow-2xl shadow-indigo-500/50 scale-105"
                : "border-indigo-500/40 bg-slate-900/90"
            }`}
          >
            <div className="flex justify-center gap-1.5 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 p-0.5 mx-auto mb-2 shadow-lg shadow-indigo-500/30">
              <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center text-2xl">
                🔀
              </div>
            </div>
            <h3 className="text-xs font-bold text-white tracking-wide">
              NAT Gateway Router
            </h3>
            <p className="text-[10px] text-indigo-300 font-mono mt-1">
              LAN: 192.168.1.1
            </p>
            <p className="text-[10px] text-cyan-300 font-mono font-bold">
              WAN: 203.0.113.5
            </p>
            <div className="mt-2.5 px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[9px] font-mono border border-indigo-500/30 inline-block">
              PAT Overload Active
            </div>
          </div>

          {/* Node 3: Internet Cloud Transit */}
          <div
            className={`p-5 rounded-2xl border text-center transition-all duration-300 relative ${
              currentHop === 3
                ? "border-cyan-400 bg-cyan-950/80 shadow-2xl shadow-cyan-500/50 scale-105"
                : "border-slate-800 bg-slate-900/90"
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-0.5 mx-auto mb-2 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center text-2xl">
                🌐
              </div>
            </div>
            <h3 className="text-xs font-bold text-white tracking-wide">
              Public Internet
            </h3>
            <p className="text-[10px] text-slate-400 font-mono mt-1">
              WAN Routing Cloud
            </p>
            <p className="text-[10px] text-cyan-400 font-mono">
              BGP / Public Transit
            </p>
            <div className="mt-2.5 px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[9px] font-mono border border-cyan-500/30 inline-block">
              IPv4 WAN Route
            </div>
          </div>

          {/* Node 4: Public Web Server */}
          <div
            className={`p-5 rounded-2xl border text-center transition-all duration-300 relative ${
              currentHop === 4
                ? "border-amber-400 bg-amber-950/80 shadow-2xl shadow-amber-500/50 scale-105"
                : "border-amber-500/30 bg-slate-900/90"
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 p-0.5 mx-auto mb-2 shadow-lg shadow-amber-500/30">
              <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center text-2xl">
                ☁️
              </div>
            </div>
            <h3 className="text-xs font-bold text-white tracking-wide">
              Web Server
            </h3>
            <p className="text-[10px] text-amber-300 font-mono mt-1">
              198.51.100.20
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              Port: 80 (HTTP)
            </p>
            <div className="mt-2.5 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[9px] font-mono border border-amber-500/30 inline-block">
              HTTP 200 OK Service
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="relative z-10 mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`w-3 h-3 rounded-full ${animating ? "bg-cyan-400 animate-ping" : "bg-emerald-400"}`}
            ></span>
            <span className="text-xs font-mono text-slate-300">
              {currentHop === 0 &&
                `Host Ready: ${selectedDevice.name} (${selectedDevice.ip}:${selectedDevice.port})`}
              {currentHop === 1 &&
                `[HOP 1: LAN] ${selectedDevice.name} transmitting frame to Gateway 192.168.1.1...`}
              {currentHop === 2 &&
                `[HOP 2: NAT] Router rewrites source to 203.0.113.5:40001 & recalculates checksum!`}
              {currentHop === 3 &&
                `[HOP 3: WAN] Traversing Internet WAN cloud to Server 198.51.100.20...`}
              {currentHop === 4 &&
                `[HOP 4: REPLY] Server generates HTTP 200 OK reply to Public IP 203.0.113.5!`}
              {currentHop === 5 &&
                `[HOP 5: REVERSE] Gateway demultiplexes response back to ${selectedDevice.name}!`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-xs rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="TCP">Protocol: TCP (HTTP)</option>
              <option value="UDP">Protocol: UDP (DNS)</option>
              <option value="ICMP">Protocol: ICMP (Ping)</option>
            </select>

            <button
              onClick={handleFirePacket}
              disabled={animating}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 active:scale-95 disabled:opacity-50 transition"
            >
              {animating
                ? "Transmitting Packet..."
                : "🚀 Fire Simulated Packet"}
            </button>
          </div>
        </div>
      </div>

      {/* 2. LOWER MULTI-PANEL: LIVE INSPECTOR + MINI NAT TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Panel A: Live Packet Header Inspector */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-base">🔍</span>
              <h4 className="font-bold text-white text-xs">
                Live Packet Header Rewriter
              </h4>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              L3/L4 Inspection
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 p-3 rounded-xl border border-rose-500/30 space-y-1.5">
              <p className="text-rose-400 font-bold text-[11px] border-b border-slate-800 pb-1">
                Pre-NAT (LAN)
              </p>
              <p className="text-slate-400 text-[10px]">
                Src IP:{" "}
                <strong className="text-rose-300">
                  {hop1 ? hop1.headers.sourceIp : selectedDevice.ip}
                </strong>
              </p>
              <p className="text-slate-400 text-[10px]">
                Src Port:{" "}
                <strong className="text-rose-300">
                  {hop1 ? hop1.headers.sourcePort : selectedDevice.port}
                </strong>
              </p>
              <p className="text-slate-400 text-[10px]">
                Dst IP: <span className="text-slate-300">198.51.100.20</span>
              </p>
              <p className="text-slate-400 text-[10px]">
                Dst Port: <span className="text-slate-300">80 (HTTP)</span>
              </p>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/30 space-y-1.5">
              <p className="text-emerald-400 font-bold text-[11px] border-b border-slate-800 pb-1">
                Post-NAT (WAN)
              </p>
              <p className="text-slate-400 text-[10px]">
                Src IP:{" "}
                <strong className="text-emerald-300">
                  {hop2 ? hop2.headers.sourceIp : "203.0.113.5"}
                </strong>
              </p>
              <p className="text-slate-400 text-[10px]">
                Src Port:{" "}
                <strong className="text-emerald-300">
                  {hop2 ? hop2.headers.sourcePort : "40001"}
                </strong>
              </p>
              <p className="text-slate-400 text-[10px]">
                Dst IP: <span className="text-slate-300">198.51.100.20</span>
              </p>
              <p className="text-slate-400 text-[10px]">
                Checksum:{" "}
                <span className="text-emerald-400">
                  {hop2 ? hop2.headers.checksum : "0x3b19"} [Recalc]
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Panel B: Quick Translation Log */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl font-mono text-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-base">📋</span>
                <h4 className="font-bold text-white text-xs">
                  NAT Gateway PAT State
                </h4>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                RFC 3022 Standard
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5 text-[11px]">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Active Device:</span>
                <span className="text-cyan-400 font-bold">
                  {selectedDevice.name}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Private Socket:</span>
                <span>
                  {selectedDevice.ip}:{selectedDevice.port}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">
                  Translated Public Socket:
                </span>
                <span className="text-amber-400 font-bold">
                  203.0.113.5:40001
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Destination Service:</span>
                <span>198.51.100.20:80 (HTTP)</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 mt-2">
            Tip: Switch to Tab 2 to view the full 20-port memory grid and TTL
            countdowns.
          </p>
        </div>
      </div>

      {/* 3. MODAL: DYNAMICALLY CONNECT NEW LAN DEVICE */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>➕</span> Connect New Device to LAN
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-lg font-mono"
              >
                ×
              </button>
            </div>

            {/* Quick Presets */}
            <div className="mb-4">
              <p className="text-[11px] font-mono text-slate-400 mb-2">
                Choose Quick Preset:
              </p>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className={`px-2.5 py-1 rounded-xl text-xs flex items-center gap-1.5 border transition ${
                      newDeviceName === p.name
                        ? "border-cyan-400 bg-cyan-950/60 text-cyan-300"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span>{p.icon}</span> {p.name}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddDevice}
              className="space-y-3 font-mono text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1">Device Name</label>
                <input
                  type="text"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2 text-slate-200 outline-none"
                  placeholder="e.g. IoT Camera"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">
                    Assigned Private IP
                  </label>
                  <input
                    type="text"
                    value={newDeviceIp}
                    onChange={(e) => setNewDeviceIp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2 text-slate-200 outline-none"
                    placeholder="192.168.1.13"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">
                    Source Port
                  </label>
                  <input
                    type="number"
                    value={newDevicePort}
                    onChange={(e) => setNewDevicePort(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2 text-slate-200 outline-none"
                    placeholder="5003"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-sans font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-sans font-bold shadow-lg shadow-cyan-500/20 transition"
                >
                  Plug In Device
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
