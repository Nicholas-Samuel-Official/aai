import React from 'react';
import { Clock, Menu, PlaneTakeoff, Radio } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useViewportMetrics } from '../../utils/mobileDetect';

interface TopHeaderProps {
  onOpenMobileNav: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileNav }) => {
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const lastUpdatedAt = useSimulationStore((s) => s.lastUpdatedAt);
  const isPaused = useSimulationStore((s) => s.isPaused);
  const { isLandscapeMobile } = useViewportMetrics();

  const statusMeta =
    activeAlarmCount > 0
      ? {
          label: 'Emergency / Fire Detected',
          dot: 'bg-[#DC2626]',
          badge: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]',
        }
      : activeFaultCount > 0
      ? {
          label: 'Supervisory Warning',
          dot: 'bg-[#D97706]',
          badge: 'bg-[#FFFBEB] text-[#B45309] border-[#FCD34D]',
        }
      : {
          label: 'All Terminal Systems Normal',
          dot: 'bg-[#15803D]',
          badge: 'bg-[#F0FDF4] text-[#15803D] border-[#86EFAC]',
        };

  return (
    <header
      className={`${
        isLandscapeMobile ? 'h-11 px-2.5' : 'h-14 sm:h-16 px-3 sm:px-6'
      } bg-[#FBF9F5] border-b border-[#DDD5C5] flex items-center justify-between gap-2 sm:gap-4 shrink-0 z-20 relative overflow-hidden`}
    >
      {/* Subtle architectural gold accent hairline at very top */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#13294B] via-[#EAB308] to-[#13294B]" />

      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileNav}
          className="lg:hidden p-2 rounded-lg border border-[#DDD5C5] text-[#13294B] hover:bg-[#EFE9DD] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#13294B] text-[#EAB308] font-display font-bold text-xs tracking-wider uppercase">
              MAA · T3
            </span>
            <h1
              className={`font-display font-bold text-[#13294B] uppercase tracking-wide truncate ${
                isLandscapeMobile ? 'text-sm' : 'text-base sm:text-xl'
              }`}
            >
              Chennai Airport T3
              {!isLandscapeMobile && (
                <span className="hidden sm:inline"> · Safety &amp; Operations</span>
              )}
            </h1>
          </div>
          {!isLandscapeMobile && (
            <p className="hidden sm:flex text-xs text-[#526075] truncate items-center gap-1.5">
              <PlaneTakeoff className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span>Interactive 3D Terminal Architecture &amp; Integrated Fire/ELV Monitoring</span>
            </p>
          )}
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
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] text-xs text-[#526075]">
          <Clock className="w-3.5 h-3.5 text-[#13294B]" />
          <span className="font-mono font-medium text-[#172235]">{lastUpdatedAt}</span>
        </div>

        {/* Simulation Mode Indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13294B] text-xs font-mono font-semibold text-[#FDE68A]">
          <Radio className="w-3.5 h-3.5 text-[#EAB308]" />
          <span>{isPaused ? 'PAUSED' : 'LIVE SIM'}</span>
        </div>
      </div>
    </header>
  );
};
