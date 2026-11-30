import React, { useState } from 'react';
import {
  Wind,
  CheckCircle,
  AlertTriangle,
  ArrowDown,
  Layers,
  Radio,
  ExternalLink,
  Flame,
  Activity,
} from 'lucide-react';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { VesdaNetwork } from '../../types/vesda.types';

export const VesdaNetworkView: React.FC = () => {
  const [selectedNetworkId, setSelectedNetworkId] = useState<string>(VESDA_NETWORKS[0].id);

  const devices = useELVStore((s) => s.devices);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const currentNetwork = VESDA_NETWORKS.find((n) => n.id === selectedNetworkId) || VESDA_NETWORKS[0];
  const unitDevice = devices.find((d) => d.id === currentNetwork.unitDeviceId);
  const interfaceModuleDevice = devices.find((d) => d.id === currentNetwork.facpInterfaceDeviceId);

  const handleLocateIn3D = (deviceId: string, floorId: any) => {
    setSelectedFloorId(floorId);
    setSelectedDeviceId(deviceId);
    setActiveViewMode('3d_viewer');
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem-4.5rem)] bg-[#080c14] overflow-y-auto p-5 select-none scrollbar-thin scrollbar-thumb-slate-800 space-y-5">
      {/* 1. Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900/95 via-orange-950/30 to-slate-900/95 border border-orange-500/30 shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-orange-500/20 border border-orange-500 flex items-center justify-center text-orange-400 shadow-lg shadow-orange-500/20">
            <Wind className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                VESDA ASPIRATING DETECTION NETWORK ARCHITECTURE
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-orange-950 text-orange-300 border border-orange-800">
                HIGH-CEILING PROTECTION
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Terminal 3 Renovation • Very Early Smoke Detection Apparatus & FACP Loop Interface Architecture
            </span>
          </div>
        </div>

        {/* Network Selection Pills */}
        <div className="flex items-center gap-2">
          {VESDA_NETWORKS.map((net) => (
            <button
              key={net.id}
              onClick={() => setSelectedNetworkId(net.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                selectedNetworkId === net.id
                  ? 'bg-orange-500 text-slate-950 shadow-md shadow-orange-500/30'
                  : 'bg-slate-900 border border-slate-700 text-slate-300'
              }`}
            >
              {net.name}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Top Metric KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Aspirating Airflow</span>
          <div className="text-2xl font-bold font-mono text-cyan-300">
            {currentNetwork.aspiratingFlowLpm} <span className="text-xs font-normal text-slate-400">L/min</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Smoke Transit Time</span>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {currentNetwork.transitTimeSeconds}s <span className="text-xs font-normal text-slate-400">(&lt; 60s limit)</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Sampling Points</span>
          <div className="text-2xl font-bold font-mono text-orange-400">
            {currentNetwork.samplingPoints.length} <span className="text-xs font-normal text-slate-400">Capillaries</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Network Status</span>
          <div className="text-base font-bold font-mono flex items-center gap-2 mt-1">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span className="text-emerald-400">Normal Operability</span>
          </div>
        </div>
      </div>

      {/* 3. Three-Tier Architectural Topology Flow */}
      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">Physical Sampling & Fire Alarm Interface Topology</h3>
          <span className="text-xs text-slate-400 font-mono">
            Distinguishes physical pneumatic pipe sampling from the addressable electrical fire alarm loop.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          {/* TIER 1: VESDA Laser Unit */}
          <div className="p-4 rounded-xl bg-slate-950 border border-orange-500/40 relative shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] bg-orange-950 text-orange-300 border border-orange-800">
                ASPIRATING UNIT
              </span>
              <button
                onClick={() => unitDevice && handleLocateIn3D(unitDevice.id, unitDevice.floorId)}
                className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1"
              >
                3D View <ExternalLink className="w-3 h-3" />
              </button>
            </div>
            <div className="font-bold text-white text-sm mb-1">{currentNetwork.unitDeviceId}</div>
            <div className="text-slate-300 font-sans text-xs mb-2">{unitDevice?.name}</div>
            <div className="text-[10px] text-slate-400 space-y-1">
              <div>Zone: {currentNetwork.zone}</div>
              <div>Model: {unitDevice?.model}</div>
              <div>Mounting: Wall Mounted ({unitDevice?.mountingHeight}m)</div>
            </div>
          </div>

          {/* TIER 2: Pipe Network */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 relative shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                SAMPLING PIPE NETWORK
              </span>
              <span className="text-[10px] text-cyan-400">{currentNetwork.pipeSegments.length} Segments</span>
            </div>
            <div className="font-bold text-white text-sm mb-1">{currentNetwork.samplingPoints.length} Capillary Points</div>
            <div className="text-slate-300 font-sans text-xs mb-2">Pneumatic Air Suction Spines (25mm / 20mm)</div>
            <div className="text-[10px] text-slate-400 space-y-1">
              <div>Ceiling Truss Elevation: 5.7m</div>
              <div>Transit Time: {currentNetwork.transitTimeSeconds}s</div>
              <div>Flow Rate: {currentNetwork.aspiratingFlowLpm} L/min</div>
            </div>
          </div>

          {/* TIER 3: FACP Loop Interface Module */}
          <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/40 relative shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] bg-rose-950 text-rose-300 border border-rose-800">
                FACP LOOP INTERFACE
              </span>
              <button
                onClick={() => interfaceModuleDevice && handleLocateIn3D(interfaceModuleDevice.id, interfaceModuleDevice.floorId)}
                className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1"
              >
                3D View <ExternalLink className="w-3 h-3" />
              </button>
            </div>
            <div className="font-bold text-white text-sm mb-1">{currentNetwork.facpInterfaceDeviceId}</div>
            <div className="text-slate-300 font-sans text-xs mb-2">{interfaceModuleDevice?.name}</div>
            <div className="text-[10px] text-slate-400 space-y-1">
              <div>Loop Connection: <strong className="text-rose-400">{currentNetwork.loopId}</strong></div>
              <div>Loop Address: <strong className="text-amber-300">Addr {currentNetwork.addressOnLoop}</strong></div>
              <div>Interface: Monitored Dry Contact Relay</div>
            </div>
          </div>
        </div>

        {/* Sampling Points Details Table */}
        <div className="pt-2">
          <span className="text-xs font-bold text-slate-300 uppercase font-mono block mb-2">
            Sampling Capillary Points Schedule ({currentNetwork.samplingPoints.length} Points)
          </span>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono text-slate-300">
              <thead className="bg-slate-950 text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-2.5">Point Code</th>
                  <th className="p-2.5">Position [X, Y, Z]</th>
                  <th className="p-2.5">Hole Size</th>
                  <th className="p-2.5">Air Suction Flow</th>
                  <th className="p-2.5">Target Obs/m</th>
                  <th className="p-2.5 text-right">Integrity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {currentNetwork.samplingPoints.map((sp) => (
                  <tr key={sp.id} className="hover:bg-slate-900/60">
                    <td className="p-2.5 font-bold text-orange-400">{sp.code}</td>
                    <td className="p-2.5 text-slate-200">[{sp.position[0]}, {sp.position[1]}, {sp.position[2]}]</td>
                    <td className="p-2.5 text-cyan-300">{sp.holeDiameterMm} mm</td>
                    <td className="p-2.5 text-slate-300">{sp.flowRateLpm} L/min</td>
                    <td className="p-2.5 text-amber-300">{sp.sensitivityPercentObsPerM}% / m</td>
                    <td className="p-2.5 text-right text-emerald-400 font-bold">Unobstructed</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
