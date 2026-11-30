import React from 'react';
import {
  Info,
  Cpu,
  Sparkles,
  Building2,
  HardDrive,
  Layers,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { FLOORS_DATA } from '../../data/floors';
import { DeviceDetailsPanel } from '../elv/DeviceDetailsPanel';

export const RightSidebar: React.FC = () => {
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const devices = useELVStore((s) => s.devices);

  const selectedFloor = FLOORS_DATA.find((f) => f.id === selectedFloorId);
  const totalArea = FLOORS_DATA.reduce((acc, f) => acc + f.areaSqMeters, 0);

  // If a device is selected, display Device Inspector
  const isDeviceSelected = selectedDeviceId !== null;

  return (
    <aside className="w-88 h-[calc(100vh-3.5rem-4.5rem)] bg-[#0a0f1d]/95 backdrop-blur-md border-l border-slate-800/80 flex flex-col z-20 select-none overflow-hidden">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-800/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isDeviceSelected ? (
            <Cpu className="w-4 h-4 text-cyan-400" />
          ) : (
            <Info className="w-4 h-4 text-cyan-400" />
          )}
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            {isDeviceSelected ? 'Device Inspector' : 'Spatial Inspector'}
          </span>
        </div>
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400">
          {isDeviceSelected ? 'DEVICE QA' : selectedFloor ? selectedFloor.code : 'GLOBAL BIM'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {/* VIEW 1: SELECTED DEVICE DETAILS */}
        {isDeviceSelected ? (
          <DeviceDetailsPanel />
        ) : selectedFloor ? (
          /* VIEW 2: SELECTED FLOOR DETAILS */
          <>
            <div className="p-3.5 rounded-xl bg-gradient-to-b from-slate-900/90 to-slate-950/80 border border-slate-800 relative overflow-hidden">
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: selectedFloor.accentColor }}
              />

              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-cyan-400">
                  LEVEL 0{selectedFloor.levelNumber} • {selectedFloor.code}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  Elevation +{selectedFloor.baseElevation}m
                </span>
              </div>

              <h2 className="text-base font-bold text-white mb-0.5">
                {selectedFloor.name}
              </h2>
              <p className="text-xs font-medium text-cyan-300/80 mb-2">
                {selectedFloor.subtitle}
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {selectedFloor.description}
              </p>
            </div>

            {/* Floor metrics */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono mb-2 block">
                Spatial & Capacity Metrics
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Gross Area</span>
                  <div className="text-sm font-mono font-bold text-slate-100 flex items-baseline gap-1">
                    {selectedFloor.areaSqMeters.toLocaleString()}
                    <span className="text-[10px] font-normal text-slate-400">m²</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Ceiling Clearance</span>
                  <div className="text-sm font-mono font-bold text-cyan-300 flex items-baseline gap-1">
                    {selectedFloor.height}
                    <span className="text-[10px] font-normal text-slate-400">m</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Floor Grid Span</span>
                  <div className="text-sm font-mono font-bold text-slate-200">
                    {selectedFloor.dimensions.width}m × {selectedFloor.dimensions.length}m
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Installed ELV Devs</span>
                  <div className="text-sm font-mono font-bold text-emerald-400 flex items-baseline gap-1">
                    {devices.filter((d) => d.floorId === selectedFloor.id).length}
                    <span className="text-[10px] font-normal text-slate-400">Units</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Functional zones */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono mb-2 block">
                Functional Terminal Zones ({selectedFloor.zones.length})
              </span>

              <div className="space-y-1.5">
                {selectedFloor.zones.map((zone) => (
                  <div
                    key={zone.id}
                    className="p-2 rounded-lg bg-slate-900/70 border border-slate-800/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: zone.color }}
                      />
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-slate-200">
                          {zone.name}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">
                          {zone.code}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-300">
                      {zone.areaSqMeters.toLocaleString()} m²
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick tip */}
            <div className="p-3 rounded-xl bg-slate-900/50 border border-dashed border-cyan-500/30 text-center">
              <Sparkles className="w-5 h-5 text-cyan-400/70 mx-auto mb-1" />
              <h4 className="text-xs font-bold text-slate-200 mb-0.5">
                Interactive ELV Device Placement Active
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Click any device symbol in the 3D scene to open its complete technical asset sheet, or use "Enter Placement Mode" to add new equipment.
              </p>
            </div>
          </>
        ) : (
          /* VIEW 3: GLOBAL TERMINAL 3 OVERVIEW */
          <>
            <div className="p-3.5 rounded-xl bg-gradient-to-b from-slate-900/90 to-slate-950/80 border border-slate-800 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    MAA Terminal 3 Complex
                  </h3>
                  <span className="text-[10px] font-mono text-cyan-400">
                    Phase 2 ELV Renovation & 3D Engineering
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Click any floor level in the 3D viewport or left sidebar to isolate, or click individual ELV symbols to inspect engineering parameters.
              </p>
            </div>

            {/* Global statistics */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                Overall Terminal Specifications
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Total Levels</span>
                  <div className="text-base font-mono font-bold text-cyan-300">5 Levels</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Total Area</span>
                  <div className="text-base font-mono font-bold text-slate-100">
                    {totalArea.toLocaleString()} <span className="text-xs font-normal text-slate-400">m²</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Total ELV Devices</span>
                  <div className="text-base font-mono font-bold text-emerald-400">
                    {devices.length} Units
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block">Active Systems</span>
                  <div className="text-base font-mono font-bold text-purple-400">6 Systems</div>
                </div>
              </div>
            </div>

            {/* Phase 2 capability highlights */}
            <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 space-y-2 text-xs">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                Phase 2 Capabilities Active
              </span>
              <div className="space-y-1.5 text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>6 Independently Filterable ELV Layers</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Interactive Raycasting Placement & Snap-to-Grid</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Real-time X, Y, Z & Rotation Controls</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Device Register with JSON/CSV Import & Export</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
