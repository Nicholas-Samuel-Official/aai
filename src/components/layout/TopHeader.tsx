import React from 'react';
import { Clock, Menu, Radio } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

interface TopHeaderProps {
  onOpenMobileNav: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileNav }) => {
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const lastUpdatedAt = useSimulationStore((s) => s.lastUpdatedAt);
  const isPaused = useSimulationStore((s) => s.isPaused);

  const statusMeta =
    activeAlarmCount > 0
      ? {
          label: 'Emergency / Fire Detected',
          dot: 'bg-[#DC2626]',
          badge: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
        }
      : activeFaultCount > 0
      ? {
          label: 'Warning',
          dot: 'bg-[#F59E0B]',
          badge: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
        }
      : {
          label: 'All Systems Normal',
          dot: 'bg-[#16A34A]',
          badge: 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]',
        };

  return (
    <header className="h-16 bg-white border-b border-[#D8DEE8] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileNav}
          className="lg:hidden p-2 rounded-lg border border-[#D8DEE8] text-[#172033] hover:bg-[#F5F7FA] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-[#172033] truncate">
            Fire Safety Monitoring System
          </h1>
          <p className="text-xs text-[#64748B] truncate">
            Chennai Airport T3 | Live Monitoring Dashboard
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Current System Status */}
        <div
          className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${statusMeta.badge}`}
        >
          <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
          <span>{statusMeta.label}</span>
        </div>

        {/* Last Updated Time */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8] text-xs text-[#64748B]">
          <Clock className="w-3.5 h-3.5 text-[#64748B]" />
          <span>Updated: <strong className="text-[#172033] font-mono">{lastUpdatedAt}</strong></span>
        </div>

        {/* Simulation Mode Indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
          <Radio className="w-3.5 h-3.5" />
          <span>{isPaused ? 'SIMULATION PAUSED' : 'SIMULATION MODE'}</span>
        </div>
      </div>
    </header>
  );
};
