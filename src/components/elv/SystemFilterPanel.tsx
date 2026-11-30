import React, { useState } from 'react';
import {
  Flame,
  Wind,
  Volume2,
  Camera,
  ShieldCheck,
  Cpu,
  PlusCircle,
  Eye,
  EyeOff,
  Crosshair,
  Sliders,
  ChevronDown,
  ChevronRight,
  Filter,
  CheckCircle2,
  Settings2,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { ELV_SYSTEMS_LIST } from '../../data/systems';
import { DEVICE_TYPES } from '../../data/deviceTypes';
import { FLOORS_DATA } from '../../data/floors';
import { ELVSystemId } from '../../types/system.types';
import { FloorId } from '../../types/floor';

interface SystemFilterPanelProps {
  onOpenFireAlarmConfig?: () => void;
}

export const SystemFilterPanel: React.FC<SystemFilterPanelProps> = ({ onOpenFireAlarmConfig }) => {
  const systemVisibility = useELVStore((s) => s.systemVisibility);
  const toggleSystemVisibility = useELVStore((s) => s.toggleSystemVisibility);
  const setAllSystemsVisibility = useELVStore((s) => s.setAllSystemsVisibility);
  const isolateSystem = useELVStore((s) => s.isolateSystem);
  const devices = useELVStore((s) => s.devices);

  // Placement mode state
  const isPlacementMode = useELVStore((s) => s.isPlacementMode);
  const placementConfig = useELVStore((s) => s.placementConfig);
  const enterPlacementMode = useELVStore((s) => s.enterPlacementMode);
  const exitPlacementMode = useELVStore((s) => s.exitPlacementMode);
  const setPlacementConfig = useELVStore((s) => s.setPlacementConfig);

  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const [expandedSystem, setExpandedSystem] = useState<ELVSystemId | null>(null);
  const [showFloorBreakdown, setShowFloorBreakdown] = useState(false);

  // Helper icon mapping
  const getSystemIcon = (id: ELVSystemId) => {
    switch (id) {
      case 'fire_alarm':
        return <Flame className="w-3.5 h-3.5" />;
      case 'vesda':
        return <Wind className="w-3.5 h-3.5" />;
      case 'pava':
        return <Volume2 className="w-3.5 h-3.5" />;
      case 'cctv':
        return <Camera className="w-3.5 h-3.5" />;
      case 'access_control':
        return <ShieldCheck className="w-3.5 h-3.5" />;
      case 'bms':
        return <Cpu className="w-3.5 h-3.5" />;
    }
  };

  const allVisible = Object.values(systemVisibility).every(Boolean);

  return (
    <div className="space-y-4">
      {/* SECTION 1: INTERACTIVE DEVICE PLACEMENT TOOL */}
      <div className="p-3 rounded-xl bg-gradient-to-b from-cyan-950/40 to-slate-900/80 border border-cyan-800/40">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Crosshair className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              3D Device Placement
            </span>
          </div>
          {isPlacementMode && (
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          )}
        </div>

        {isPlacementMode ? (
          <div className="space-y-2.5">
            <div className="p-2 rounded bg-cyan-950/80 border border-cyan-500/60 text-xs font-mono text-cyan-200">
              <span className="font-bold">MODE ACTIVE:</span> Click on floor slab to place device.
            </div>

            {/* Target System & Type */}
            <div>
              <label className="text-[10px] font-mono text-slate-400 block mb-1">
                Target System & Type
              </label>
              <select
                value={placementConfig.deviceType}
                onChange={(e) => {
                  const devType = DEVICE_TYPES.find((d) => d.id === e.target.value);
                  if (devType) {
                    setPlacementConfig({
                      system: devType.system,
                      deviceType: devType.id,
                    });
                  }
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100 font-mono"
              >
                {DEVICE_TYPES.map((dt) => (
                  <option key={dt.id} value={dt.id}>
                    [{dt.system.slice(0, 3).toUpperCase()}] {dt.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Floor */}
            <div>
              <label className="text-[10px] font-mono text-slate-400 block mb-1">
                Target Level
              </label>
              <select
                value={placementConfig.targetFloorId}
                onChange={(e) => {
                  const targetF = e.target.value as FloorId;
                  setPlacementConfig({ targetFloorId: targetF });
                  setSelectedFloorId(targetF);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100 font-mono"
              >
                {FLOORS_DATA.map((fl) => (
                  <option key={fl.id} value={fl.id}>
                    {fl.code} • {fl.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Snap to grid switch */}
            <div className="flex items-center justify-between text-xs font-mono text-slate-300 pt-1">
              <span>Snap to 1m Grid:</span>
              <button
                onClick={() =>
                  setPlacementConfig({ snapToGrid: !placementConfig.snapToGrid })
                }
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  placementConfig.snapToGrid
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {placementConfig.snapToGrid ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Cancel placement button */}
            <button
              onClick={exitPlacementMode}
              className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono font-bold text-rose-300 transition-colors"
            >
              Exit Placement Mode
            </button>
          </div>
        ) : (
          <button
            onClick={() =>
              enterPlacementMode(
                'cctv',
                'cctv_dome',
                selectedFloorId || 'l3_departure'
              )
            }
            className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs tracking-wider font-mono flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            ENTER PLACEMENT MODE
          </button>
        )}
      </div>

      {/* SECTION 2: 6 ELV SYSTEM VISIBILITY FILTERS */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
            <Sliders className="w-3 h-3 text-cyan-400" />
            6 ELV Systems ({devices.length} Total)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAllSystemsVisibility(!allVisible)}
              className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              {allVisible ? 'Hide All' : 'Show All'}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          {ELV_SYSTEMS_LIST.map((sys) => {
            const isVisible = systemVisibility[sys.id];
            // Calculate dynamic count for this system across all floors or current floor
            const sysDevices = devices.filter((d) => d.system === sys.id);
            const floorFilteredCount = selectedFloorId
              ? sysDevices.filter((d) => d.floorId === selectedFloorId).length
              : sysDevices.length;

            return (
              <div
                key={sys.id}
                className={`rounded-lg border transition-all ${
                  isVisible
                    ? 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    : 'bg-slate-950/40 border-slate-900 opacity-45'
                }`}
              >
                <div
                  className="flex items-center justify-between p-2 cursor-pointer"
                  onClick={() => toggleSystemVisibility(sys.id)}
                >
                  <div className="flex items-center gap-2.5">
                    {/* System Icon */}
                    <div
                      className="w-6 h-6 rounded flex items-center justify-center"
                      style={{
                        backgroundColor: isVisible ? `${sys.color}25` : '#1e293b',
                        color: isVisible ? sys.color : '#64748b',
                      }}
                    >
                      {getSystemIcon(sys.id)}
                    </div>

                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-slate-200">
                        {sys.name}
                      </span>
                      <span className="text-[9px] font-mono text-slate-500">
                        {sys.shortCode} • {floorFilteredCount} devices{' '}
                        {selectedFloorId ? '(on floor)' : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Isolate Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        isolateSystem(sys.id);
                      }}
                      className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 hover:text-cyan-300 hover:bg-slate-700"
                      title="Isolate this system"
                    >
                      Only
                    </button>

                    {/* Visibility Toggle Eye */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSystemVisibility(sys.id);
                      }}
                      className={`p-1 rounded ${
                        isVisible ? 'text-cyan-400' : 'text-slate-600'
                      }`}
                      title={isVisible ? 'Hide System' : 'Show System'}
                    >
                      {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: DYNAMIC FLOOR-WISE DEVICE BREAKDOWN */}
      <div className="pt-2 border-t border-slate-800/80">
        <button
          onClick={() => setShowFloorBreakdown(!showFloorBreakdown)}
          className="w-full flex items-center justify-between px-1 py-1 text-slate-400 hover:text-slate-200 font-mono text-[11px] font-bold uppercase tracking-wider"
        >
          <span className="flex items-center gap-1.5">
            <Filter className="w-3 h-3 text-cyan-400" />
            Floor-Wise Component Matrix
          </span>
          {showFloorBreakdown ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
        </button>

        {showFloorBreakdown && (
          <div className="mt-2 space-y-2 text-xs font-mono">
            {FLOORS_DATA.map((floor) => {
              const floorDevs = devices.filter((d) => d.floorId === floor.id);

              return (
                <div
                  key={floor.id}
                  onClick={() => setSelectedFloorId(floor.id)}
                  className={`p-2 rounded-lg border cursor-pointer transition-all ${
                    selectedFloorId === floor.id
                      ? 'bg-cyan-950/60 border-cyan-500/80'
                      : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white text-[11px]">
                      {floor.name} ({floor.code})
                    </span>
                    <span className="text-cyan-400 font-bold">
                      {floorDevs.length} Devs
                    </span>
                  </div>

                  {/* Subsystem counts dynamically calculated */}
                  <div className="grid grid-cols-3 gap-1 text-[9px] text-slate-400">
                    {ELV_SYSTEMS_LIST.map((s) => {
                      const count = floorDevs.filter((d) => d.system === s.id).length;
                      return (
                        <div key={s.id} className="flex justify-between">
                          <span style={{ color: s.color }}>{s.shortCode}:</span>
                          <span className="text-slate-200 font-bold">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 4: FIRE ALARM PROJECT CONFIG BUTTON */}
      {onOpenFireAlarmConfig && (
        <div className="pt-2 border-t border-slate-800/80">
          <button
            onClick={onOpenFireAlarmConfig}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono text-slate-300 transition-colors"
          >
            <span className="flex items-center gap-1.5 text-cyan-300">
              <Settings2 className="w-3.5 h-3.5" />
              Project FA/VESDA Rules
            </span>
            <span className="text-[10px] text-slate-500">Configure</span>
          </button>
        </div>
      )}
    </div>
  );
};
