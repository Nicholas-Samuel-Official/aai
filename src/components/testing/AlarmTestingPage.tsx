import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Flame,
  Play,
  RotateCcw,
  ShieldAlert,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import { SCENARIO_PRESETS, useSimulationStore } from '../../store/useSimulationStore';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';

export const AlarmTestingPage: React.FC = () => {
  const activeScenarioId = useSimulationStore((s) => s.activeScenarioId);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const events = useSimulationStore((s) => s.events);
  const loopStatus = useSimulationStore((s) => s.loopStatus);
  const pavaZones = useSimulationStore((s) => s.pavaZones);
  const sprinklers = useSimulationStore((s) => s.sprinklers);
  const doors = useSimulationStore((s) => s.doors);

  const triggerFireEvent = useSimulationStore((s) => s.triggerFireEvent);
  const triggerVesdaAction = useSimulationStore((s) => s.triggerVesdaAction);
  const triggerPavaZone = useSimulationStore((s) => s.triggerPavaZone);
  const triggerSprinklerAction = useSimulationStore((s) => s.triggerSprinklerAction);
  const applyScenario = useSimulationStore((s) => s.applyScenario);
  const acknowledgeEvent = useSimulationStore((s) => s.acknowledgeEvent);
  const resetAlarmsWithLog = useSimulationStore((s) => s.resetAlarmsWithLog);

  const anyLoopAlarm = Object.values(loopStatus).includes('Alarm');
  const anyPavaEvac = pavaZones.some((z) => z.condition === 'Emergency Evacuation');
  const anyDoorReleased = doors.some((d) => d.physicalState === 'Emergency Released');

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-transparent">
      {/* Header */}
      <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#172235] flex items-center gap-2">
            <BellRing className="w-5 h-5 text-[#DC2626]" />
            Alarm Testing &amp; Emergency Drill Console
          </h2>
          <p className="text-sm text-[#526075] mt-0.5">
            Safely test fire alarms, smoke detection, voice evacuation, and sprinkler switches in Simulation Mode.
          </p>
        </div>

        <button
          onClick={resetAlarmsWithLog}
          className="px-4 py-2.5 rounded-lg bg-white hover:bg-[#F3EFE6] border border-[#DDD5C5] text-sm font-semibold text-[#172235] flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <RotateCcw className="w-4 h-4 text-[#13294B]" />
          Reset All Alarms
        </button>
      </div>

      {/* Live Alarm Propagation Flow */}
      <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#172235]">
            Live Alarm Response Chain (What happens when a fire alarm triggers)
          </h3>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              activeAlarmCount > 0
                ? 'bg-[#FEF2F2] text-[#DC2626]'
                : activeFaultCount > 0
                ? 'bg-[#FFFBEB] text-[#B45309]'
                : 'bg-[#F0FDF4] text-[#16A34A]'
            }`}
          >
            {activeAlarmCount > 0
              ? `${activeAlarmCount} Active Alarm(s)`
              : activeFaultCount > 0
              ? `${activeFaultCount} Active Warning(s)`
              : 'All Stages Normal'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-9 gap-2 items-center text-center text-xs">
          <div
            className={`md:col-span-1 p-3 rounded-lg border font-semibold ${
              activeAlarmCount > 0
                ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#DC2626]'
                : 'bg-[#F3EFE6] border-[#DDD5C5] text-[#172235]'
            }`}
          >
            1. Field Sensor
          </div>
          <div className="hidden md:flex justify-center"><ArrowRight className="w-4 h-4 text-[#526075]" /></div>
          <div
            className={`md:col-span-1 p-3 rounded-lg border font-semibold ${
              anyLoopAlarm
                ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#DC2626]'
                : 'bg-[#F3EFE6] border-[#DDD5C5] text-[#172235]'
            }`}
          >
            2. Loop / Controller
          </div>
          <div className="hidden md:flex justify-center"><ArrowRight className="w-4 h-4 text-[#526075]" /></div>
          <div
            className={`md:col-span-1 p-3 rounded-lg border font-semibold ${
              anyLoopAlarm
                ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#DC2626]'
                : 'bg-[#F3EFE6] border-[#DDD5C5] text-[#172235]'
            }`}
          >
            3. Fire Alarm Panel
          </div>
          <div className="hidden md:flex justify-center"><ArrowRight className="w-4 h-4 text-[#526075]" /></div>
          <div
            className={`md:col-span-1 p-3 rounded-lg border font-semibold ${
              anyPavaEvac || anyDoorReleased
                ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#DC2626]'
                : 'bg-[#F3EFE6] border-[#DDD5C5] text-[#172235]'
            }`}
          >
            4. Voice &amp; Doors
          </div>
          <div className="hidden md:flex justify-center"><ArrowRight className="w-4 h-4 text-[#526075]" /></div>
          <div
            className={`md:col-span-1 p-3 rounded-lg border font-semibold ${
              activeAlarmCount > 0
                ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#DC2626]'
                : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#16A34A]'
            }`}
          >
            5. Control Room
          </div>
        </div>
      </div>

      {/* Individual Drill Buttons + PAVA/Sprinkler */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-[#172235]">Direct Alarm Triggers</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => triggerFireEvent('mcp', 'FAS-L3-MCP-01')}
              className="p-3.5 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FCA5A5] text-left cursor-pointer"
            >
              <div className="font-bold text-sm text-[#DC2626] flex items-center gap-2">
                <Flame className="w-4 h-4" /> Manual Call Point Alarm
              </div>
              <div className="text-xs text-[#526075] mt-1">
                Simulates break-glass pull in Departure Hall + Voice Evac + Door Unlock.
              </div>
            </button>

            <button
              onClick={() => triggerFireEvent('smoke', 'FAS-L1-DET-01', 3.5)}
              className="p-3.5 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FCD34D] text-left cursor-pointer"
            >
              <div className="font-bold text-sm text-[#B45309] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Smoke Detector Alarm
              </div>
              <div className="text-xs text-[#526075] mt-1">
                Triggers optical smoke detector alarm on Arrival Loop 02.
              </div>
            </button>

            <button
              onClick={() => triggerVesdaAction(VESDA_NETWORKS[0].id, 'alarm')}
              className="p-3.5 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FCA5A5] text-left cursor-pointer"
            >
              <div className="font-bold text-sm text-[#DC2626] flex items-center gap-2">
                <Wind className="w-4 h-4" /> VESDA Fire 1 Alarm
              </div>
              <div className="text-xs text-[#526075] mt-1">
                Triggers high-ceiling aspirating smoke alarm &amp; FACP interface module.
              </div>
            </button>

            <button
              onClick={() => triggerPavaZone('PAVA-Z-L3', 'Emergency Evacuation')}
              className="p-3.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#EAB308] text-left cursor-pointer"
            >
              <div className="font-bold text-sm text-[#13294B] flex items-center gap-2">
                <Volume2 className="w-4 h-4" /> Voice Evacuation Alert
              </div>
              <div className="text-xs text-[#526075] mt-1">
                Activates simulated PAVA emergency announcement on Departure floor.
              </div>
            </button>

            <button
              onClick={() => triggerSprinklerAction(sprinklers[3].id, 'flow_alarm')}
              className="p-3.5 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FCA5A5] text-left cursor-pointer"
            >
              <div className="font-bold text-sm text-[#DC2626] flex items-center gap-2">
                <Zap className="w-4 h-4" /> Sprinkler Flow Alarm
              </div>
              <div className="text-xs text-[#526075] mt-1">
                Simulates water flow switch trip on Departure sprinkler riser.
              </div>
            </button>

            <button
              onClick={() => triggerSprinklerAction(sprinklers[1].id, 'supervisory')}
              className="p-3.5 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FCD34D] text-left cursor-pointer"
            >
              <div className="font-bold text-sm text-[#B45309] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" /> Sprinkler Valve Supervisory
              </div>
              <div className="text-xs text-[#526075] mt-1">
                Simulates valve tamper / throttled supervisory warning on Arrival.
              </div>
            </button>
          </div>

          {/* 12 Scenario Presets */}
          <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
            <h3 className="text-sm font-bold text-[#172235]">
              12 Pre-Built Test Scenarios
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {SCENARIO_PRESETS.map((sc) => {
                const isActive = activeScenarioId === sc.id;
                return (
                  <button
                    key={sc.id}
                    onClick={() => applyScenario(sc.id)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FEF3C7] border-[#13294B]'
                        : 'bg-[#F3EFE6] border-[#DDD5C5] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#13294B]">
                      <span>#{sc.number} • {sc.category}</span>
                      <Play className="w-3 h-3" />
                    </div>
                    <div className="text-xs font-bold text-[#172235] mt-0.5">{sc.title}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Alarm & Event Log */}
        <div className="lg:col-span-5 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h3 className="text-base font-bold text-[#172235]">
              Alarm &amp; Drill Log ({events.length})
            </h3>
          </div>

          {events.length === 0 ? (
            <div className="py-10 text-center rounded-lg bg-[#F3EFE6] border border-dashed border-[#DDD5C5] text-xs text-[#526075]">
              No active alarms. Trigger any test on the left to observe how events flow through the system.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                    evt.severity === 'CRITICAL'
                      ? 'bg-[#FEF2F2] border-[#FCA5A5]'
                      : evt.severity === 'WARNING'
                      ? 'bg-[#FFFBEB] border-[#FDE68A]'
                      : 'bg-[#F3EFE6] border-[#DDD5C5]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#172235]">{evt.deviceId}</span>
                    <span className="text-[#526075] font-mono">{evt.timestamp}</span>
                  </div>
                  <p className="text-[#172235]">{evt.message}</p>
                  {evt.propagatedTo && evt.propagatedTo.length > 0 && (
                    <div className="text-[11px] text-[#13294B] font-medium">
                      Notified: {evt.propagatedTo.join(' → ')}
                    </div>
                  )}
                  <div className="flex justify-end">
                    {!evt.acknowledged ? (
                      <button
                        onClick={() => acknowledgeEvent(evt.id)}
                        className="px-2.5 py-1 rounded bg-white border border-[#DDD5C5] text-[#13294B] font-semibold cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <span className="text-[#16A34A] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
