import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Building,
  FolderTree,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { FLOORS_DATA } from '../../data/floors';
import { SystemFilterPanel } from '../elv/SystemFilterPanel';
import { FireAlarmConfigModal } from '../elv/FireAlarmConfigModal';

export const LeftSidebar: React.FC = () => {
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);
  const floorVisibility = useBuildingStore((s) => s.floorVisibility);
  const toggleFloorVisibility = useBuildingStore((s) => s.toggleFloorVisibility);
  const setAllFloorsVisible = useBuildingStore((s) => s.setAllFloorsVisible);
  const searchQuery = useBuildingStore((s) => s.searchQuery).toLowerCase();

  const devices = useELVStore((s) => s.devices);
  const [isFireAlarmModalOpen, setIsFireAlarmModalOpen] = useState(false);

  // Filter floors by search query if present
  const filteredFloors = FLOORS_DATA.filter((f) => {
    if (!searchQuery) return true;
    return (
      f.name.toLowerCase().includes(searchQuery) ||
      f.code.toLowerCase().includes(searchQuery) ||
      f.subtitle.toLowerCase().includes(searchQuery)
    );
  });

  const allFloorsVisible = FLOORS_DATA.every((f) => floorVisibility[f.id]);

  return (
    <>
      <aside className="w-80 h-[calc(100vh-3.5rem-4.5rem)] bg-[#0a0f1d]/95 backdrop-blur-md border-r border-slate-800/80 flex flex-col z-20 select-none overflow-hidden">
        {/* Sidebar Header Title */}
        <div className="p-3.5 border-b border-slate-800/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Spatial & ELV Navigator
            </span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400">
            {devices.length} ASSETS
          </span>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-4 p-3.5 scrollbar-thin scrollbar-thumb-slate-800">
          {/* SECTION 1: FIVE FLOORS OF TERMINAL 3 */}
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                <Building className="w-3 h-3 text-cyan-400" />
                Terminal 3 Levels (5)
              </span>
              <button
                onClick={() => setAllFloorsVisible(!allFloorsVisible)}
                className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                {allFloorsVisible ? 'Hide All' : 'Show All'}
              </button>
            </div>

            <div className="space-y-1.5">
              {filteredFloors.map((floor) => {
                const isSelected = selectedFloorId === floor.id;
                const isVisible = floorVisibility[floor.id] ?? true;
                const floorDeviceCount = devices.filter((d) => d.floorId === floor.id).length;

                return (
                  <div
                    key={floor.id}
                    onClick={() => setSelectedFloorId(floor.id)}
                    className={`group relative flex items-center justify-between p-2 rounded-lg border transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-950/80 border-cyan-500/80 shadow-md shadow-cyan-950/50'
                        : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/70 hover:border-slate-700'
                    } ${!isVisible ? 'opacity-40' : ''}`}
                  >
                    {/* Left accent indicator strip */}
                    <div
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r transition-all"
                      style={{
                        backgroundColor: isSelected ? '#00f2fe' : floor.accentColor,
                        opacity: isSelected ? 1 : 0.4,
                      }}
                    />

                    {/* Floor info */}
                    <div className="flex items-center gap-2 pl-2">
                      <span
                        className={`flex items-center justify-center w-5 h-5 rounded text-[11px] font-mono font-bold ${
                          isSelected
                            ? 'bg-cyan-400 text-slate-950 shadow-sm'
                            : 'bg-slate-800 text-slate-300 group-hover:bg-slate-700'
                        }`}
                      >
                        {floor.levelNumber}
                      </span>

                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] text-slate-400 font-semibold uppercase">
                            {floor.code}
                          </span>
                          <span className="text-xs font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                            {floor.name}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500 line-clamp-1">
                          {floorDeviceCount} ELV devices installed
                        </span>
                      </div>
                    </div>

                    {/* Floor Actions: Eye visibility toggle */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFloorVisibility(floor.id);
                        }}
                        className={`p-1.5 rounded hover:bg-slate-800 transition-colors ${
                          isVisible ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600'
                        }`}
                        title={isVisible ? 'Hide Floor' : 'Show Floor'}
                      >
                        {isVisible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: 6 ELV SYSTEM LAYERS & 3D PLACEMENT TOOL */}
          <div className="pt-2 border-t border-slate-800/80">
            <SystemFilterPanel
              onOpenFireAlarmConfig={() => setIsFireAlarmModalOpen(true)}
            />
          </div>
        </div>

        {/* Footer System Status Info */}
        <div className="p-3 bg-slate-950/90 border-t border-slate-800/80 text-[10px] font-mono text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            PHASE 2 ENGINE
          </span>
          <span className="text-slate-500">LOCAL DATA ONLY</span>
        </div>
      </aside>

      {/* Fire Alarm Config Modal */}
      <FireAlarmConfigModal
        isOpen={isFireAlarmModalOpen}
        onClose={() => setIsFireAlarmModalOpen(false)}
      />
    </>
  );
};
