import { create } from 'zustand';
import { FireAlarmLoop, LoopCalculationResult } from '../types/loop.types';
import { FIRE_ALARM_LOOPS } from '../data/faLoops';

interface LoopStoreState {
  loops: FireAlarmLoop[];
  selectedLoopId: string | null;
  showLoopLines: boolean;
  maxLoopCapacity: number;
  planningThresholdPercent: number;

  setSelectedLoopId: (id: string | null) => void;
  toggleLoopLines: () => void;
  setShowLoopLines: (show: boolean) => void;
  setMaxLoopCapacity: (capacity: number) => void;
  setPlanningThresholdPercent: (percent: number) => void;
  getLoopCalculation: (loopId: string) => LoopCalculationResult | null;
}

export const useLoopStore = create<LoopStoreState>((set, get) => ({
  loops: FIRE_ALARM_LOOPS,
  selectedLoopId: 'LOOP-01',
  showLoopLines: true,
  maxLoopCapacity: 256,
  planningThresholdPercent: 80,

  setSelectedLoopId: (id) => set({ selectedLoopId: id }),
  toggleLoopLines: () => set((state) => ({ showLoopLines: !state.showLoopLines })),
  setShowLoopLines: (show) => set({ showLoopLines: show }),
  setMaxLoopCapacity: (capacity) => set({ maxLoopCapacity: capacity }),
  setPlanningThresholdPercent: (percent) => set({ planningThresholdPercent: percent }),

  getLoopCalculation: (loopId) => {
    const loop = get().loops.find((l) => l.id === loopId);
    if (!loop) return null;

    const maxCap = get().maxLoopCapacity || 256;
    const thresholdPct = get().planningThresholdPercent || 80;
    const allocated = loop.assignedDeviceIds.length;
    const remaining = Math.max(0, maxCap - allocated);
    const utilisation = Number(((allocated / maxCap) * 100).toFixed(1));
    const planningLimit = Math.floor((maxCap * thresholdPct) / 100);

    return {
      maxCapacity: maxCap,
      allocatedCount: allocated,
      remainingCapacity: remaining,
      utilisationPercent: utilisation,
      planningLimitCount: planningLimit,
      isOverPlanningThreshold: allocated > planningLimit,
      isOverCapacity: allocated > maxCap,
    };
  },
}));
