import React from 'react';
import {
  Activity,
  BellRing,
  LayoutDashboard,
  MapPin,
  Network,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { MainNavSection, useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';

interface NavItem {
  id: MainNavSection;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'System overview & events',
    icon: LayoutDashboard,
  },
  {
    id: 'sensor_network',
    label: 'Sensor Network',
    description: 'Device connections & flow',
    icon: Network,
  },
  {
    id: 'test_sensors',
    label: 'Test Sensors',
    description: 'Diagnostics & readings',
    icon: Activity,
  },
  {
    id: 'alarm_testing',
    label: 'Alarm Testing',
    description: 'Fire & emergency drills',
    icon: BellRing,
  },
  {
    id: 'location_view',
    label: 'Location View',
    description: '5-floor map & 3D view',
    icon: MapPin,
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Thresholds & data',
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
          className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#D8DEE8] flex flex-col justify-between transition-transform duration-200 shrink-0`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* Brand Block */}
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#172033] leading-tight truncate">
                T3 Fire Safety
              </div>
              <div className="text-xs text-[#64748B] truncate">
                Chennai Airport T3
              </div>
            </div>
          </div>

          {/* 6 Main Navigation Items */}
          <nav className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Navigation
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
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer border ${
                    isActive
                      ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                      : 'bg-transparent border-transparent text-[#172033] hover:bg-[#F5F7FA]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4.5 h-4.5 shrink-0 ${
                        isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className={`text-sm font-semibold truncate ${isActive ? 'text-[#2563EB]' : 'text-[#172033]'}`}>
                        {item.label}
                      </div>
                      <div className="text-[11px] text-[#64748B] truncate">
                        {item.description}
                      </div>
                    </div>
                  </div>
                  {showAlertBadge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold text-white shrink-0 ${
                        activeAlarmCount > 0 ? 'bg-[#DC2626]' : 'bg-[#F59E0B]'
                      }`}
                    >
                      {activeAlarmCount + activeFaultCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Mode Indicator */}
        <div className="p-4 border-t border-[#D8DEE8]">
          <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#0EA5E9]">
                Simulation Mode
              </span>
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
            </div>
            <p className="text-[11px] text-[#64748B] leading-snug">
              Training &amp; demonstration environment. Not connected to live airport hardware.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
