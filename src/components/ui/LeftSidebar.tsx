import React from 'react';
import {
  Building,
  Eye,
  EyeOff,
  Filter,
  Layers,
  X,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { FLOORS_DATA } from '../../data/floors';
import { ELV_SYSTEMS_LIST } from '../../data/systems';

interface LeftSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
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
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#13294B]/40 backdrop-blur-[1px] z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed lg:static inset-y-0 left-0 z-40 lg:z-20 w-72 h-full bg-[#FBF9F5] border-r border-[#DDD5C5] flex flex-col select-none overflow-hidden shrink-0 transition-transform duration-200 shadow-2xl lg:shadow-none`}
      >
        <div className="p-3.5 border-b border-[#DDD5C5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#13294B]" />
            <span className="text-xs font-display font-bold uppercase tracking-wider text-[#13294B]">
              Floors &amp; Systems
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#13294B] text-[#FDE68A]">
              {devices.length} pts
            </span>
            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1 rounded hover:bg-[#EFE9DD] text-[#526075] cursor-pointer"
                aria-label="Close floors drawer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
        {/* 5 Terminal Levels */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#172235] flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#13294B]" />
              Terminal 3 Levels
            </span>
            <button
              onClick={() => setAllFloorsVisible(!allFloorsVisible)}
              className="text-[11px] font-semibold text-[#B45309] hover:underline cursor-pointer"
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
                  onClick={() => {
                    setSelectedFloorId(floor.id);
                    onCloseMobile?.();
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#13294B] border-[#13294B] text-[#FBF9F5]'
                      : 'bg-[#F3EFE6] border-[#DDD5C5] hover:bg-[#EFE9DD]'
                  } ${!isVisible ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-display font-bold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#EAB308] text-[#13294B]'
                          : 'bg-[#FBF9F5] border border-[#DDD5C5] text-[#13294B]'
                      }`}
                    >
                      {floor.levelNumber}
                    </span>
                    <div className="min-w-0">
                      <div className={`text-xs font-bold truncate ${isSelected ? 'text-[#FBF9F5]' : 'text-[#172235]'}`}>
                        {floor.name}
                      </div>
                      <div className={`text-[11px] font-mono ${isSelected ? 'text-[#FDE68A]' : 'text-[#526075]'}`}>
                        {count} sensors
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFloorVisibility(floor.id);
                    }}
                    className={`p-1 rounded cursor-pointer ${
                      isSelected ? 'hover:bg-white/10 text-[#FDE68A]' : 'hover:bg-[#DDD5C5] text-[#526075]'
                    }`}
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
        <div className="pt-3 border-t border-[#DDD5C5]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#172235] flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#13294B]" />
              Sensor Layers
            </span>
            <button
              onClick={() => setAllSystemsVisibility(!allSystemsVisible)}
              className="text-[11px] font-semibold text-[#B45309] hover:underline cursor-pointer"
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
                      ? 'bg-[#FBF9F5] border-[#DDD5C5] text-[#172235] hover:bg-[#F3EFE6]'
                      : 'bg-[#EFE9DD] border-[#DDD5C5] text-[#526075] opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: sys.color }}
                    />
                    <span className="text-xs font-semibold truncate">{sys.shortCode}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#526075]">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
    </>
  );
};
