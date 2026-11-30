import React from 'react';
import {
  Flame,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  Sliders,
  Layers,
  ArrowRight,
  ShieldAlert,
  Radio,
  Cpu,
} from 'lucide-react';
import { useLoopStore } from '../../store/useLoopStore';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { FLOORS_DATA } from '../../data/floors';

export const LoopManagerView: React.FC = () => {
  const loops = useLoopStore((s) => s.loops);
  const selectedLoopId = useLoopStore((s) => s.selectedLoopId);
  const setSelectedLoopId = useLoopStore((s) => s.setSelectedLoopId);
  const showLoopLines = useLoopStore((s) => s.showLoopLines);
  const toggleLoopLines = useLoopStore((s) => s.toggleLoopLines);
  const maxLoopCapacity = useLoopStore((s) => s.maxLoopCapacity);
  const setMaxLoopCapacity = useLoopStore((s) => s.setMaxLoopCapacity);
  const planningThresholdPercent = useLoopStore((s) => s.planningThresholdPercent);
  const setPlanningThresholdPercent = useLoopStore((s) => s.setPlanningThresholdPercent);
  const getLoopCalculation = useLoopStore((s) => s.getLoopCalculation);

  const devices = useELVStore((s) => s.devices);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const teleportToDevice = useFirstPersonStore((s) => s.teleportToDevice);

  const currentLoop = loops.find((l) => l.id === selectedLoopId) || loops[0];
  const calc = getLoopCalculation(currentLoop.id);

  // Get assigned device objects in sequence
  const loopDevices = currentLoop.assignedDeviceIds
    .map((id, index) => {
      const dev = devices.find((d) => d.id === id);
      return { dev, sequence: index + 1, id };
    })
    .filter((item) => item.dev !== undefined);

  // Jump to device in 3D overview
  const handleJumpTo3D = (deviceId: string, floorId: any) => {
    setSelectedFloorId(floorId);
    setSelectedDeviceId(deviceId);
    setActiveViewMode('3d_viewer');
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem-4.5rem)] bg-[#080c14] overflow-y-auto p-5 select-none scrollbar-thin scrollbar-thumb-slate-800 space-y-5">
      {/* 1. Header & Capacity Threshold Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900/95 via-rose-950/30 to-slate-900/95 border border-rose-500/30 shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-rose-500/20 border border-rose-500 flex items-center justify-center text-rose-400 shadow-lg shadow-rose-500/20">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                FIRE ALARM ADDRESSABLE LOOP MANAGEMENT MODULE
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                EN54-2 / NFPA 72
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Terminal 3 Renovation • Master FACP Loop Capacity & Physical Route Sequencing Engine
            </span>
          </div>
        </div>

        {/* Global Planning Capacity Controls */}
        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center gap-2">
            <span className="text-slate-400">Max Capacity:</span>
            <input
              type="number"
              value={maxLoopCapacity}
              onChange={(e) => setMaxLoopCapacity(parseInt(e.target.value) || 256)}
              className="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center text-white font-bold"
            />
          </div>

          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center gap-2">
            <span className="text-slate-400">Planning Threshold:</span>
            <input
              type="number"
              value={planningThresholdPercent}
              onChange={(e) => setPlanningThresholdPercent(parseInt(e.target.value) || 80)}
              className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center text-amber-400 font-bold"
            />
            <span className="text-slate-500">%</span>
          </div>

          <button
            onClick={toggleLoopLines}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              showLoopLines
                ? 'bg-rose-500 text-slate-950 shadow-md shadow-rose-500/30'
                : 'bg-slate-900 border border-slate-700 text-slate-300'
            }`}
          >
            {showLoopLines ? '3D Loop Lines: ON' : '3D Loop Lines: OFF'}
          </button>
        </div>
      </div>

      {/* 2. Loop Selection Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {loops.map((lp) => {
          const lcalc = getLoopCalculation(lp.id);
          const isSelected = lp.id === currentLoop.id;

          return (
            <div
              key={lp.id}
              onClick={() => setSelectedLoopId(lp.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-rose-950/40 border-rose-500/80 shadow-lg shadow-rose-950/50'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-white font-mono">{lp.id}</span>
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                  style={{ backgroundColor: `${lp.color}25`, color: lp.color }}
                >
                  {lcalc?.utilisationPercent}% Used
                </span>
              </div>
              <div className="text-xs text-slate-300 font-medium line-clamp-1 mb-2">
                {lp.name}
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-rose-500"
                  style={{ width: `${lcalc?.utilisationPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Selected Loop Analytics & Capacity Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Assigned Devices</span>
          <div className="text-2xl font-bold font-mono text-white flex items-baseline gap-1.5">
            {calc?.allocatedCount}
            <span className="text-xs text-slate-400 font-sans font-normal">/ {calc?.maxCapacity} max</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Reserved Spare Capacity</span>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {calc?.remainingCapacity} <span className="text-xs font-sans font-normal text-slate-400">Available</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">80% Planning Limit</span>
          <div className="text-2xl font-bold font-mono text-amber-300">
            {calc?.planningLimitCount} <span className="text-xs font-sans font-normal text-slate-400">Cap Threshold</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Loop Health Status</span>
          <div className="text-base font-bold font-mono flex items-center gap-2 mt-1">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span className="text-emerald-400">Within Planning Limit</span>
          </div>
        </div>
      </div>

      {/* 4. Schematic Loop Sequence Diagram & Topological Register */}
      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Radio className="w-4 h-4 text-rose-400" />
            <span>Logical Circuit Sequence Topology ({currentLoop.name})</span>
          </div>
          <span className="text-xs font-mono text-cyan-400">
            FACP Host: {currentLoop.facpName}
          </span>
        </div>

        {/* Horizontal Sequence Node Path */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-800">
          <div className="flex items-center gap-2 min-w-max py-2">
            {loopDevices.map((item, idx) => {
              const isLast = idx === loopDevices.length - 1;
              return (
                <React.Fragment key={item.id}>
                  <div
                    onClick={() => handleJumpTo3D(item.dev!.id, item.dev!.floorId)}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-700/80 hover:border-cyan-400 transition-all cursor-pointer group shadow-lg flex flex-col items-center min-w-[140px]"
                  >
                    <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 font-mono font-bold text-xs flex items-center justify-center mb-1 border border-rose-500/40">
                      #{item.sequence}
                    </span>
                    <span className="font-mono text-xs font-bold text-white group-hover:text-cyan-300">
                      {item.dev!.id}
                    </span>
                    <span className="text-[10px] text-slate-400 text-center line-clamp-1 mt-0.5">
                      {item.dev!.name}
                    </span>
                    <span className="text-[9px] font-mono text-cyan-400 mt-1">
                      Addr: {item.dev!.deviceAddress}
                    </span>
                  </div>

                  {!isLast && (
                    <ArrowRight className="w-4 h-4 text-rose-500/60 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Detailed Addressable Devices Table for this Loop */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono text-slate-300">
            <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-2.5">Seq #</th>
                <th className="p-2.5">Device ID</th>
                <th className="p-2.5">Type</th>
                <th className="p-2.5">Floor</th>
                <th className="p-2.5">Zone</th>
                <th className="p-2.5">Address</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loopDevices.map((item) => (
                <tr key={item.id} className="hover:bg-slate-900/60 transition-colors">
                  <td className="p-2.5 font-bold text-rose-400">#{item.sequence}</td>
                  <td className="p-2.5 font-bold text-white">{item.dev!.id}</td>
                  <td className="p-2.5 text-slate-300">{item.dev!.deviceType}</td>
                  <td className="p-2.5 text-cyan-300">{item.dev!.floorId}</td>
                  <td className="p-2.5 text-slate-400">{item.dev!.zone}</td>
                  <td className="p-2.5 text-amber-300 font-bold">{item.dev!.deviceAddress}</td>
                  <td className="p-2.5 text-emerald-400 font-bold">{item.dev!.installationStatus}</td>
                  <td className="p-2.5 text-right">
                    <button
                      onClick={() => handleJumpTo3D(item.dev!.id, item.dev!.floorId)}
                      className="px-2 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-[10px]"
                    >
                      3D Locate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
