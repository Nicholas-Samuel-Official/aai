import React from 'react';
import {
  Building,
  Eye,
  EyeOff,
  Filter,
  Layers,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { FLOORS_DATA } from '../../data/floors';
import { ELV_SYSTEMS_LIST } from '../../data/systems';

export const LeftSidebar: React.FC = () => {
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const floorVisibility = useBuildingStore((s) => s.floorVisibility);
  const toggleFloorVisibility = useBuildingStore((s) => s.toggleFloorVisibility);
  const setAllFloorsVisible = useBuildingStore((s) => s.setAllFloorsVisible);

  const devices = useELVStore((s) => s.devices);
  const systemVisibility = useELVStore((s) => s.systemVisibility);
  const toggleSystemVisibility = useELVStore((s) => s.toggleSystemVisibility);
  const setAllSystemsVisibility = useELVStore((s) => s.setAllSystemsVisibility);

  const allFloorsVisible = FLOORS_DATA.every((f) => floorVisibility[f.id]);
  const allSystemsVisible = Object.values(systemVisibility).every(Boolean);

  return (
    <aside className="w-72 h-full bg-white border-r border-[#D8DEE8] flex flex-col z-20 select-none overflow-hidden shrink-0">
      <div className="p-3.5 border-b border-[#D8DEE8] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#2563EB]" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#172033]">
            Floors &amp; Systems
          </span>
        </div>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB]">
          {devices.length} sensors
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
        {/* 5 Terminal Levels */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#172033] flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#2563EB]" />
              Terminal 3 Levels
            </span>
            <button
              onClick={() => setAllFloorsVisible(!allFloorsVisible)}
              className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              {allFloorsVisible ? 'Hide All' : 'Show All'}
            </button>
          </div>

          <div className="space-y-1.5">
            {FLOORS_DATA.map((floor) => {
              const isSelected = selectedFloorId === floor.id;
              const isVisible = floorVisibility[floor.id] ?? true;
              const count = devices.filter((d) => d.floorId === floor.id).length;

              return (
                <div
                  key={floor.id}
                  onClick={() => setSelectedFloorId(floor.id)}
                  className={`flex items-center justify-between p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFF6FF] border-[#2563EB]'
                      : 'bg-[#F5F7FA] border-[#D8DEE8] hover:bg-white'
                  } ${!isVisible ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white border border-[#D8DEE8] text-[#172033]'
                      }`}
                    >
                      {floor.levelNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#172033] truncate">
                        {floor.name}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {count} sensors
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFloorVisibility(floor.id);
                    }}
                    className="p-1 rounded hover:bg-[#E2E8F0] text-[#64748B] cursor-pointer"
                    title={isVisible ? 'Hide floor' : 'Show floor'}
                  >
                    {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#DC2626]" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subsystem Layer Filters */}
        <div className="pt-3 border-t border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#172033] flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#2563EB]" />
              Sensor Layers
            </span>
            <button
              onClick={() => setAllSystemsVisibility(!allSystemsVisible)}
              className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              {allSystemsVisible ? 'Hide All' : 'Show All'}
            </button>
          </div>

          <div className="space-y-1.5">
            {ELV_SYSTEMS_LIST.map((sys) => {
              const visible = systemVisibility[sys.id];
              const count = devices.filter((d) => d.system === sys.id).length;
              return (
                <button
                  key={sys.id}
                  onClick={() => toggleSystemVisibility(sys.id)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    visible
                      ? 'bg-white border-[#D8DEE8] text-[#172033]'
                      : 'bg-[#F5F7FA] border-[#E2E8F0] text-[#64748B] opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: sys.color }}
                    />
                    <span className="text-xs font-semibold truncate">{sys.shortCode}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#64748B]">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};
