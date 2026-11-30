import React, { useState } from 'react';
import {
  Network,
  Layers,
  ArrowRight,
  Server,
  Cpu,
  Radio,
  Shield,
  Zap,
  CheckCircle,
  ExternalLink,
  Flame,
  Volume2,
  Wind,
  Camera,
  ShieldCheck,
} from 'lucide-react';
import { ARCHITECTURE_NODES, SYSTEM_INTERFACE_LINKS } from '../../data/systemArchitecture';
import { ArchitectureNode, SystemInterfaceLink } from '../../types/architecture.types';

export const SystemArchitectureView: React.FC = () => {
  const [selectedLink, setSelectedLink] = useState<SystemInterfaceLink | null>(SYSTEM_INTERFACE_LINKS[0]);
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(ARCHITECTURE_NODES.find((n) => n.id === 'node-ccr') || null);

  // Group nodes by tier
  const fieldNodes = ARCHITECTURE_NODES.filter((n) => n.tier === 'field');
  const specializedNodes = ARCHITECTURE_NODES.filter((n) => n.tier === 'specialized');
  const ccrNode = ARCHITECTURE_NODES.find((n) => n.id === 'node-ccr');
  const alcrNode = ARCHITECTURE_NODES.find((n) => n.id === 'node-alcr');
  const dlcrNode = ARCHITECTURE_NODES.find((n) => n.id === 'node-dlcr');
  const dcNode = ARCHITECTURE_NODES.find((n) => n.id === 'node-dc');

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem-4.5rem)] bg-[#080c14] overflow-y-auto p-5 select-none scrollbar-thin scrollbar-thumb-slate-800 space-y-5">
      {/* 1. Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900/95 via-blue-950/40 to-slate-900/95 border border-blue-500/30 shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-500/20 border border-blue-400 flex items-center justify-center text-blue-300 shadow-lg shadow-blue-500/20">
            <Network className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                CENTRAL ELV SYSTEM & DATA ARCHITECTURE
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-950 text-blue-300 border border-blue-800">
                5-TIER TOPOLOGY
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Field ELV Systems → Main Control Room (CCR) → ALCR → DLCR → Central Airport Data Centre
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            11 Connected Systems
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            10 Interface Links
          </span>
        </div>
      </div>

      {/* 2. Visual Multi-Tier Architectural Topology Diagram */}
      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Hierarchical Network Backbone Flow</h3>

        {/* 5-Tier Backbone Visual Cards Flow */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs font-mono">
          {/* TIER 1: Field Systems */}
          <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/40 space-y-2">
            <div className="text-[10px] uppercase font-bold text-cyan-400 border-b border-slate-800 pb-1">
              TIER 1: FIELD ELV
            </div>
            <div className="space-y-1">
              {fieldNodes.map((fn) => (
                <button
                  key={fn.id}
                  onClick={() => setSelectedNode(fn)}
                  className={`w-full text-left p-1.5 rounded transition-colors text-[11px] font-semibold truncate ${
                    selectedNode?.id === fn.id
                      ? 'bg-cyan-950 border border-cyan-500 text-cyan-300'
                      : 'hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  {fn.shortCode} • {fn.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* TIER 2: CCR / BMS */}
          <div
            onClick={() => ccrNode && setSelectedNode(ccrNode)}
            className={`p-3 rounded-xl bg-slate-950 border transition-all cursor-pointer flex flex-col justify-between ${
              selectedNode?.id === 'node-ccr'
                ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/20'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="text-[10px] uppercase font-bold text-emerald-400 border-b border-slate-800 pb-1 mb-2">
                TIER 2: CONTROL ROOM
              </div>
              <div className="font-bold text-white text-sm mb-1">{ccrNode?.shortCode}</div>
              <div className="text-slate-300 font-sans text-xs mb-2">{ccrNode?.name}</div>
              <div className="text-[10px] text-slate-400">Location: {ccrNode?.location}</div>
            </div>
            <div className="text-[10px] text-cyan-300 font-mono mt-3">Subnet: {ccrNode?.ipSubnet}</div>
          </div>

          {/* TIER 3: ALCR */}
          <div
            onClick={() => alcrNode && setSelectedNode(alcrNode)}
            className={`p-3 rounded-xl bg-slate-950 border transition-all cursor-pointer flex flex-col justify-between ${
              selectedNode?.id === 'node-alcr'
                ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/20'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="text-[10px] uppercase font-bold text-blue-400 border-b border-slate-800 pb-1 mb-2">
                TIER 3: ALCR
              </div>
              <div className="font-bold text-white text-sm mb-1">{alcrNode?.shortCode}</div>
              <div className="text-slate-300 font-sans text-xs mb-2">{alcrNode?.name}</div>
              <div className="text-[10px] text-slate-400">Floor Aggregation Switch</div>
            </div>
            <div className="text-[10px] text-cyan-300 font-mono mt-3">Subnet: {alcrNode?.ipSubnet}</div>
          </div>

          {/* TIER 4: DLCR */}
          <div
            onClick={() => dlcrNode && setSelectedNode(dlcrNode)}
            className={`p-3 rounded-xl bg-slate-950 border transition-all cursor-pointer flex flex-col justify-between ${
              selectedNode?.id === 'node-dlcr'
                ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/20'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="text-[10px] uppercase font-bold text-purple-400 border-b border-slate-800 pb-1 mb-2">
                TIER 4: DLCR
              </div>
              <div className="font-bold text-white text-sm mb-1">{dlcrNode?.shortCode}</div>
              <div className="text-slate-300 font-sans text-xs mb-2">{dlcrNode?.name}</div>
              <div className="text-[10px] text-slate-400">Core Optical Distribution</div>
            </div>
            <div className="text-[10px] text-cyan-300 font-mono mt-3">Subnet: {dlcrNode?.ipSubnet}</div>
          </div>

          {/* TIER 5: DATA CENTRE */}
          <div
            onClick={() => dcNode && setSelectedNode(dcNode)}
            className={`p-3 rounded-xl bg-slate-950 border transition-all cursor-pointer flex flex-col justify-between ${
              selectedNode?.id === 'node-dc'
                ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/20'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="text-[10px] uppercase font-bold text-amber-400 border-b border-slate-800 pb-1 mb-2">
                TIER 5: DATA CENTRE
              </div>
              <div className="font-bold text-white text-sm mb-1">{dcNode?.shortCode}</div>
              <div className="text-slate-300 font-sans text-xs mb-2">{dcNode?.name}</div>
              <div className="text-[10px] text-slate-400">Enterprise SAN & Clusters</div>
            </div>
            <div className="text-[10px] text-cyan-300 font-mono mt-3">Subnet: {dcNode?.ipSubnet}</div>
          </div>
        </div>

        {/* Specialized Systems Bar (ATRS, X-Ray, FIDS, PFMS, PFS) */}
        <div className="pt-2 border-t border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 uppercase font-mono block mb-2">
            Specialized Airport Passenger Facilitation Interfaces
          </span>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {specializedNodes.map((sn) => (
              <div
                key={sn.id}
                onClick={() => setSelectedNode(sn)}
                className={`p-2.5 rounded-lg border text-xs font-mono cursor-pointer transition-all ${
                  selectedNode?.id === sn.id
                    ? 'bg-cyan-950 border-cyan-400 text-cyan-200'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="font-bold text-white mb-0.5">{sn.shortCode}</div>
                <div className="text-[10px] text-slate-400 line-clamp-1">{sn.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Interface Matrix & Signal Protocols Table */}
      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">System Integration Interface Matrix ({SYSTEM_INTERFACE_LINKS.length} Links)</h3>
          <span className="text-xs font-mono text-slate-400">Signal Differentiation: Alarm, Fault, Supervisory, Status, Control</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono text-slate-300">
            <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-2.5">Source Node</th>
                <th className="p-2.5">Target Node</th>
                <th className="p-2.5">Protocol & Standard</th>
                <th className="p-2.5">Signal Types Transferred</th>
                <th className="p-2.5">Direction</th>
                <th className="p-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-[11px]">
              {SYSTEM_INTERFACE_LINKS.map((link) => {
                const src = ARCHITECTURE_NODES.find((n) => n.id === link.sourceNodeId);
                const tgt = ARCHITECTURE_NODES.find((n) => n.id === link.targetNodeId);

                return (
                  <tr
                    key={link.id}
                    onClick={() => setSelectedLink(link)}
                    className="hover:bg-slate-900/80 cursor-pointer transition-colors"
                  >
                    <td className="p-2.5 font-bold text-white">{src?.name}</td>
                    <td className="p-2.5 font-bold text-cyan-300">{tgt?.name}</td>
                    <td className="p-2.5 text-slate-300">{link.protocol}</td>
                    <td className="p-2.5">
                      <div className="flex flex-wrap gap-1">
                        {link.signalTypes.map((sig) => (
                          <span
                            key={sig}
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                              sig === 'Alarm'
                                ? 'bg-rose-950 text-rose-300 border border-rose-800'
                                : sig === 'Fault'
                                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                : sig === 'Control'
                                ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {sig}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-2.5 text-slate-400">{link.direction}</td>
                    <td className="p-2.5 text-emerald-400 font-bold">{link.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
