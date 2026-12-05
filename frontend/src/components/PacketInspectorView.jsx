import React from "react";

export function PacketInspectorView({ hops }) {
  const hop1 = hops && hops.length >= 1 ? hops[0] : null;
  const hop2 = hops && hops.length >= 2 ? hops[1] : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between mb-6 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>🔍</span> Wireshark-Style Deep Packet & Header Diff
              Inspector
            </h3>
            <p className="text-xs text-slate-400">
              Byte-level comparison of packet headers before and after NAT
              Gateway traversal
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            RFC 3022 Header Rewriter
          </span>
        </div>

        {/* Side-by-Side Diff Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Pre-NAT Header (LAN) */}
          <div className="bg-slate-950 rounded-2xl p-5 border border-rose-500/30 shadow-lg font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-4">
              <span className="text-rose-400 font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span>
                1. LAN Segment (Pre-NAT Outbound)
              </span>
              <span className="text-[10px] text-slate-500">Host eth0</span>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400">Source IP:</span>
                <span className="text-rose-400 font-bold">
                  {hop1 ? hop1.headers.sourceIp : "192.168.1.10"} (Private LAN)
                </span>
              </div>
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400">Source Port:</span>
                <span className="text-rose-400 font-bold">
                  {hop1 ? hop1.headers.sourcePort : "5000"}
                </span>
              </div>
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400">Destination IP:</span>
                <span className="text-slate-200">
                  {hop1 ? hop1.headers.destinationIp : "198.51.100.20"}
                </span>
              </div>
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400">Destination Port:</span>
                <span className="text-slate-200">
                  {hop1 ? hop1.headers.destinationPort : "80"} (HTTP)
                </span>
              </div>
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-[11px]">
                <span className="text-slate-400">IP Checksum:</span>
                <span className="text-slate-400">
                  {hop1 ? hop1.headers.checksum : "0x74a2"} [Original]
                </span>
              </div>
            </div>
          </div>

          {/* Post-NAT Header (WAN) */}
          <div className="bg-slate-950 rounded-2xl p-5 border border-emerald-500/40 shadow-lg font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-4">
              <span className="text-emerald-400 font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                2. WAN Segment (Post-NAT Translated)
              </span>
              <span className="text-[10px] text-emerald-400">Router wan0</span>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/40">
                <span className="text-slate-400">Source IP:</span>
                <span className="text-emerald-400 font-bold">
                  {hop2 ? hop2.headers.sourceIp : "203.0.113.5"} (Rewritten
                  Public)
                </span>
              </div>
              <div className="flex justify-between bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/40">
                <span className="text-slate-400">Source Port:</span>
                <span className="text-emerald-400 font-bold">
                  {hop2 ? hop2.headers.sourcePort : "40001"} (Rewritten by PAT)
                </span>
              </div>
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400">Destination IP:</span>
                <span className="text-slate-200">
                  {hop2 ? hop2.headers.destinationIp : "198.51.100.20"}
                </span>
              </div>
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400">Destination Port:</span>
                <span className="text-slate-200">
                  {hop2 ? hop2.headers.destinationPort : "80"} (HTTP)
                </span>
              </div>
              <div className="flex justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-[11px]">
                <span className="text-slate-400">IP Checksum:</span>
                <span className="text-emerald-400 font-bold">
                  {hop2 ? hop2.headers.checksum : "0x3b19"} [Recalculated by
                  NAT]
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Wireshark Hex Dump Dissector Box */}
        <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 font-mono text-xs">
          <p className="text-slate-400 text-[11px] mb-2 font-bold flex items-center gap-2">
            <span>💻</span> Wireshark Raw Packet Hex View (Layer 3 & 4 Payload)
          </p>
          <div className="bg-slate-900/90 rounded-xl p-3 text-slate-400 leading-relaxed overflow-x-auto text-[11px]">
            <p>
              0000 45 00 00 3c 1c 46 40 00 40 06{" "}
              <span className="text-rose-400 font-bold bg-rose-950/40 px-1 rounded">
                c0 a8 01 0a
              </span>{" "}
              <span className="text-slate-200">c6 33 64 14</span>{" "}
              ..&lt;.F@.@...3d.
            </p>
            <p>
              0010{" "}
              <span className="text-rose-400 font-bold bg-rose-950/40 px-1 rounded">
                13 88
              </span>{" "}
              00 50 00 00 00 00 00 00 00 00 a0 02 72 10 ...P..........r.
            </p>
            <p className="text-emerald-400 mt-2 font-semibold">
              ➔ NAT Rewrites Bytes [12-15] (Source IP: 192.168.1.10 ➔
              203.0.113.5: cb 00 71 05)
            </p>
            <p className="text-emerald-400 font-semibold">
              ➔ PAT Rewrites Bytes [16-17] (Source Port: 5000 ➔ 40001: 9c 41) &
              Checksum
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
