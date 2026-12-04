import React from 'react';
import {
  Activity,
  BellRing,
  LayoutDashboard,
  Network,
  Plane,
  Settings,
} from 'lucide-react';
import { MainNavSection, useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';

interface NavItem {
  id: MainNavSection;
  label: string;
  description: string;
  gateCode: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'location_view',
    label: '3D Airport',
    description: 'Exterior, 5 floors & walk inside',
    gateCode: 'T3',
    icon: Plane,
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'System overview & events',
    gateCode: 'OPS',
    icon: LayoutDashboard,
  },
  {
    id: 'sensor_network',
    label: 'Sensor Network',
    description: 'Loops, VESDA & wiring',
    gateCode: 'NET',
    icon: Network,
  },
  {
    id: 'test_sensors',
    label: 'Test Sensors',
    description: 'Diagnostics & live feeds',
    gateCode: 'CHK',
    icon: Activity,
  },
  {
    id: 'alarm_testing',
    label: 'Alarm Testing',
    description: 'Fire & emergency drills',
    gateCode: 'EMG',
    icon: BellRing,
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Thresholds & floor plans',
    gateCode: 'CFG',
    icon: Settings,
  },
];

interface SidebarNavProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({ mobileOpen, onCloseMobile }) => {
  const activeViewMode = useELVStore((s) => s.activeViewMode);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const exitWalkthrough = useFirstPersonStore((s) => s.exitWalkthrough);

  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);

  const handleSelect = (id: MainNavSection) => {
    if (id !== 'location_view') {
      exitWalkthrough();
    }
    setActiveViewMode(id);
    onCloseMobile?.();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#13294B]/35 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#FBF9F5] border-r border-[#DDD5C5] flex flex-col justify-between transition-transform duration-200 shrink-0`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* Classic Airport Signage Brand Block */}
          <div className="rounded-xl bg-[#13294B] p-3.5 text-[#FBF9F5] border-b-4 border-[#EAB308] shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#EAB308] flex items-center justify-center text-[#13294B] shrink-0">
                <Plane className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-lg font-extrabold tracking-wide leading-none uppercase">
                  Chennai T3
                </div>
                <div className="text-[11px] font-mono text-[#FDE68A] tracking-wider mt-1 truncate">
                  MAA · AIRPORT CONTROL
                </div>
              </div>
            </div>
          </div>

          {/* Wayfinding Navigation */}
          <nav className="space-y-1.5">
            <div className="px-2.5 pb-1 text-[11px] font-display font-bold uppercase tracking-widest text-[#526075]">
              Terminal Wayfinding
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeViewMode === item.id;
              const showAlertBadge =
                item.id === 'alarm_testing' && activeAlarmCount + activeFaultCount > 0;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-[#13294B] border-[#13294B] text-[#FBF9F5] shadow-sm border-l-4 border-l-[#EAB308]'
                      : 'bg-transparent border-transparent text-[#172235] hover:bg-[#EFE9DD]/70 hover:border-[#DDD5C5]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#EAB308]' : 'text-[#526075]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-semibold truncate ${
                          isActive ? 'text-[#FBF9F5]' : 'text-[#172235]'
                        }`}
                      >
                        {item.label}
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          isActive ? 'text-[#CBD5E1]' : 'text-[#526075]'
                        }`}
                      >
                        {item.description}
                      </div>
                    </div>
                  </div>
                  {showAlertBadge ? (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono font-bold text-white shrink-0 ${
                        activeAlarmCount > 0 ? 'bg-[#DC2626]' : 'bg-[#D97706]'
                      }`}
                    >
                      {activeAlarmCount + activeFaultCount}
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                        isActive
                          ? 'bg-[#EAB308]/20 text-[#FDE68A]'
                          : 'bg-[#EFE9DD] text-[#526075]'
                      }`}
                    >
                      {item.gateCode}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Mode Indicator */}
        <div className="p-4 border-t border-[#DDD5C5]">
          <div className="p-3 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#13294B]">
                Training Simulation
              </span>
              <span className="w-2 h-2 rounded-full bg-[#15803D]" />
            </div>
            <p className="text-[11px] text-[#526075] leading-snug">
              Interactive terminal &amp; ELV demonstration model. Not linked to live airfield hardware.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
