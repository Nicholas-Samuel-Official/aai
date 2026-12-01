import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  Network,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { FLOORS_DATA } from '../../data/floors';
import { T3_GROSS_AREA_REFERENCE } from '../../types/floor';

export const DashboardPage: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);

  const deviceStates = useSimulationStore((s) => s.deviceStates);
  const events = useSimulationStore((s) => s.events);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);
  const lastUpdatedAt = useSimulationStore((s) => s.lastUpdatedAt);
  const runAllSensorsTest = useSimulationStore((s) => s.runAllSensorsTest);
  const acknowledgeEvent = useSimulationStore((s) => s.acknowledgeEvent);
  const resetAlarmsWithLog = useSimulationStore((s) => s.resetAlarmsWithLog);

  const [testToast, setTestToast] = useState<string | null>(null);
  const [filterAlertsOnly, setFilterAlertsOnly] = useState(false);

  const totalSensors = devices.length;
  const connectedSensors = useMemo(
    () => devices.filter((d) => deviceStates[d.id]?.online !== false).length,
    [devices, deviceStates]
  );
  const activeAlerts = activeAlarmCount + activeFaultCount;

  const overallState =
    activeAlarmCount > 0
      ? 'emergency'
      : activeFaultCount > 0
      ? 'warning'
      : 'normal';

  const statusConfig = {
    normal: {
      title: 'All Systems Normal',
      subtitle: `All ${connectedSensors} of ${totalSensors} monitored sensors across 5 levels are online and operating within normal thresholds.`,
      bg: 'bg-[#F0FDF4]',
      border: 'border-[#86EFAC]',
      accent: 'bg-[#16A34A]',
      text: 'text-[#15803D]',
      icon: CheckCircle2,
    },
    warning: {
      title: 'Warning',
      subtitle: `${activeFaultCount} supervisory or connection alert(s) detected. Inspect the Event Log or Sensor Network to resolve.`,
      bg: 'bg-[#FFFBEB]',
      border: 'border-[#FCD34D]',
      accent: 'bg-[#F59E0B]',
      text: 'text-[#B45309]',
      icon: AlertTriangle,
    },
    emergency: {
      title: 'Emergency / Fire Detected',
      subtitle: `${activeAlarmCount} active fire or critical alarm(s) triggered. Automated notifications and safety interlocks are active.`,
      bg: 'bg-[#FEF2F2]',
      border: 'border-[#FCA5A5]',
      accent: 'bg-[#DC2626]',
      text: 'text-[#B91C1C]',
      icon: ShieldAlert,
    },
  }[overallState];

  const StatusIcon = statusConfig.icon;

  const handleTestAll = () => {
    runAllSensorsTest();
    setTestToast(`Diagnostic check completed on all ${totalSensors} sensors at ${new Date().toLocaleTimeString()}.`);
    window.setTimeout(() => setTestToast(null), 5000);
  };

  const displayedEvents = useMemo(() => {
    const list = filterAlertsOnly
      ? events.filter((e) => e.severity === 'CRITICAL' || e.severity === 'WARNING')
      : events;
    return list.slice(0, 12);
  }, [events, filterAlertsOnly]);

  const formatEventLabel = (eventType: string) => {
    switch (eventType) {
      case 'MCP_ALARM':
      case 'SMOKE_ALARM':
      case 'HEAT_ALARM':
      case 'VESDA_ALARM':
      case 'SPRINKLER_FLOW_ALARM':
      case 'PAVA_EVAC_TRIGGER':
        return 'Alarm Activated';
      case 'VESDA_PRE_ALARM':
      case 'SPRINKLER_SUPERVISORY':
      case 'DOOR_HELD_OPEN':
      case 'ACCESS_DENIED':
        return 'Warning Detected';
      case 'DEVICE_OFFLINE':
      case 'CCTV_OFFLINE':
      case 'BMS_COMMS_LOST':
      case 'ACS_READER_OFFLINE':
      case 'ACS_CONTROLLER_FAULT':
        return 'Connection Lost';
      case 'SENSOR_TEST_PASSED':
        return 'Sensor Test Performed';
      case 'ALARM_RESET':
        return 'Alarm Reset';
      case 'ACCESS_GRANTED':
        return 'Sensor Activated';
      default:
        return 'System Event';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-[#F5F7FA]">
      {/* Large System Status Indicator */}
      <div
        className={`rounded-xl border ${statusConfig.bg} ${statusConfig.border} p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm`}
      >
        <div className="flex items-start sm:items-center gap-4">
          <div className={`w-12 h-12 rounded-xl ${statusConfig.accent} flex items-center justify-center text-white shrink-0`}>
            <StatusIcon className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Current System Status
              </span>
              <span className="text-xs text-[#64748B]">• Last updated {lastUpdatedAt}</span>
            </div>
            <h2 className={`text-xl sm:text-2xl font-bold mt-0.5 ${statusConfig.text}`}>
              {statusConfig.title}
            </h2>
            <p className="text-sm text-[#172033]/80 mt-0.5">{statusConfig.subtitle}</p>
          </div>
        </div>

        {overallState !== 'normal' && (
          <button
            onClick={resetAlarmsWithLog}
            className="px-4 py-2.5 rounded-lg bg-white hover:bg-[#F5F7FA] border border-[#D8DEE8] text-sm font-semibold text-[#172033] flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#2563EB]" />
            Reset Alarm &amp; Restore Normal
          </button>
        )}
      </div>

      {testToast && (
        <div className="px-4 py-3 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E40AF] flex items-center justify-between">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
            {testToast}
          </span>
          <button
            onClick={() => setTestToast(null)}
            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#D8DEE8] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">Total Sensors</span>
            <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#172033] mt-2">{totalSensors}</div>
          <div className="text-xs text-[#64748B] mt-1">Across 5 terminal levels</div>
        </div>

        <div className="bg-white rounded-xl border border-[#D8DEE8] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">Connected Sensors</span>
            <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center">
              <Wifi className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-[#16A34A] mt-2">{connectedSensors}</div>
          <div className="text-xs text-[#64748B] mt-1">
            {totalSensors - connectedSensors === 0
              ? '100% network communication healthy'
              : `${totalSensors - connectedSensors} sensor(s) disconnected`}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#D8DEE8] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">Active Alerts</span>
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                activeAlerts > 0
                  ? 'bg-[#FEF2F2] text-[#DC2626]'
                  : 'bg-[#F5F7FA] text-[#64748B]'
              }`}
            >
              <BellRing className="w-5 h-5" />
            </div>
          </div>
          <div
            className={`text-3xl font-bold mt-2 ${
              activeAlarmCount > 0
                ? 'text-[#DC2626]'
                : activeFaultCount > 0
                ? 'text-[#F59E0B]'
                : 'text-[#172033]'
            }`}
          >
            {activeAlerts}
          </div>
          <div className="text-xs text-[#64748B] mt-1">
            {activeAlarmCount} critical • {activeFaultCount} warnings
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#D8DEE8] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">System Status</span>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${statusConfig.bg} ${statusConfig.text}`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className={`text-lg font-bold mt-3 ${statusConfig.text}`}>
            {statusConfig.title}
          </div>
          <div className="text-xs text-[#64748B] mt-1">Simulation Mode Active</div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-white rounded-xl border border-[#D8DEE8] p-5 shadow-sm">
        <h3 className="text-sm font-bold text-[#172033] mb-3">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={handleTestAll}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Test All Sensors
          </button>

          <button
            onClick={() => setActiveViewMode('sensor_network')}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white hover:bg-[#F5F7FA] border border-[#D8DEE8] text-[#172033] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Network className="w-4 h-4 text-[#2563EB]" />
            View Sensor Network
          </button>

          <button
            onClick={() => setActiveViewMode('alarm_testing')}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white hover:bg-[#FEF2F2] border border-[#D8DEE8] hover:border-[#FCA5A5] text-[#172033] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Flame className="w-4 h-4 text-[#DC2626]" />
            Test Alarm
          </button>

          <button
            onClick={() => setFilterAlertsOnly((v) => !v)}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
              filterAlertsOnly
                ? 'bg-[#FFFBEB] border-[#F59E0B] text-[#B45309]'
                : 'bg-white hover:bg-[#F5F7FA] border-[#D8DEE8] text-[#172033]'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
            {filterAlertsOnly ? 'Showing Active Alerts' : 'View Active Alerts'}
          </button>
        </div>
      </div>

      {/* Main Content Split: Recent Events Log + Floor-by-Floor Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Events */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#D8DEE8] p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#172033]">Recent Events</h3>
              <p className="text-xs text-[#64748B]">
                Live record of sensor activations, tests, connection changes, and alarms
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#F5F7FA] border border-[#D8DEE8] text-xs font-semibold text-[#64748B]">
              {displayedEvents.length} shown
            </span>
          </div>

          {displayedEvents.length === 0 ? (
            <div className="py-10 text-center rounded-lg bg-[#F5F7FA] border border-dashed border-[#D8DEE8] space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto" />
              <div className="text-sm font-semibold text-[#172033]">No Recent Alerts or Events</div>
              <p className="text-xs text-[#64748B] max-w-md mx-auto">
                Click <strong>Test All Sensors</strong> above or visit <strong>Alarm Testing</strong> to run a simulated check and observe events here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {displayedEvents.map((evt) => {
                const badgeStyle =
                  evt.severity === 'CRITICAL'
                    ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
                    : evt.severity === 'WARNING'
                    ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                    : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]';

                return (
                  <div
                    key={evt.id}
                    className="p-3.5 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8] flex flex-wrap items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badgeStyle}`}>
                          {formatEventLabel(evt.eventType)}
                        </span>
                        <span className="text-xs font-mono font-semibold text-[#172033]">
                          {evt.deviceId}
                        </span>
                        <span className="text-xs text-[#64748B]">{evt.timestamp}</span>
                      </div>
                      <p className="text-sm text-[#172033]">{evt.message}</p>
                    </div>

                    {!evt.acknowledged ? (
                      <button
                        onClick={() => acknowledgeEvent(evt.id)}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#D8DEE8] hover:border-[#2563EB] text-xs font-semibold text-[#2563EB] shrink-0 cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-[#16A34A] flex items-center gap-1 shrink-0 pt-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Acknowledged
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Floor-wise Monitoring Summary */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#D8DEE8] p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-[#172033] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#2563EB]" />
                  Terminal 3 Levels Overview
                </h3>
                <p className="text-xs text-[#64748B]">
                  Conceptual demo layout • {T3_GROSS_AREA_REFERENCE.label}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {FLOORS_DATA.map((floor) => {
                const floorDevs = devices.filter((d) => d.floorId === floor.id);
                const floorAlarms = floorDevs.filter((d) => deviceStates[d.id]?.alarmState).length;
                const floorFaults = floorDevs.filter(
                  (d) => deviceStates[d.id]?.faultState || deviceStates[d.id]?.online === false
                ).length;
                const floorOnline = floorDevs.filter((d) => deviceStates[d.id]?.online !== false).length;

                return (
                  <button
                    key={floor.id}
                    onClick={() => setActiveViewMode('sensor_network')}
                    className="w-full p-3 rounded-lg bg-[#F5F7FA] hover:bg-[#EFF6FF] border border-[#D8DEE8] hover:border-[#BFDBFE] flex items-center justify-between text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#172033]">
                        Level {floor.levelNumber}: {floor.name}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {floorOnline}/{floorDevs.length} sensors connected
                      </div>
                    </div>
                    {floorAlarms > 0 ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                        {floorAlarms} Alarm
                      </span>
                    ) : floorFaults > 0 ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                        {floorFaults} Warning
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]">
                        Normal
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8] text-xs text-[#64748B]">
            <strong className="text-[#172033]">Need to inspect sensor wiring?</strong> Open{' '}
            <button
              onClick={() => setActiveViewMode('sensor_network')}
              className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
            >
              Sensor Network
            </button>{' '}
            to view live connections from sensors to controllers and the Control Room.
          </div>
        </div>
      </div>
    </div>
  );
};
