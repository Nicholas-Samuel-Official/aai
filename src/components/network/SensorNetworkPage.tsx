import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  Flame,
  Lock,
  MapPin,
  Monitor,
  Network,
  Play,
  Radio,
  Server,
  Thermometer,
  Volume2,
  WifiOff,
  Wind,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { FLOORS_DATA } from '../../data/floors';
import { FIRE_ALARM_LOOPS } from '../../data/faLoops';
import { ELVDeviceData } from '../../types/device.types';

type NetworkCategoryFilter = 'fire_vesda' | 'bms_gas' | 'security' | 'pava' | 'all';

type ConnStatus = 'normal' | 'warning' | 'alarm' | 'disconnected';

const STATUS_STYLE: Record<
  ConnStatus,
  { stroke: string; badgeBg: string; badgeText: string; border: string; label: string }
> = {
  normal: {
    stroke: '#16A34A',
    badgeBg: 'bg-[#F0FDF4]',
    badgeText: 'text-[#16A34A]',
    border: 'border-[#BBF7D0]',
    label: 'Connected',
  },
  warning: {
    stroke: '#F59E0B',
    badgeBg: 'bg-[#FFFBEB]',
    badgeText: 'text-[#B45309]',
    border: 'border-[#FDE68A]',
    label: 'Warning',
  },
  alarm: {
    stroke: '#DC2626',
    badgeBg: 'bg-[#FEF2F2]',
    badgeText: 'text-[#DC2626]',
    border: 'border-[#FCA5A5]',
    label: 'Alarm',
  },
  disconnected: {
    stroke: '#94A3B8',
    badgeBg: 'bg-[#F1F5F9]',
    badgeText: 'text-[#526075]',
    border: 'border-[#CBD5E1]',
    label: 'Disconnected',
  },
};

function getFriendlySensorCategory(dev: ELVDeviceData): string {
  if (dev.id.includes('HEAT')) return 'Heat Detector';
  if (dev.id.includes('SPRK')) return 'Sprinkler Sensor';
  if (dev.deviceType === 'mcp') return 'Manual Call Point';
  if (dev.deviceType === 'facp') return 'Fire Control Panel';
  if (dev.deviceType === 'fa_addressable_field') return 'Smoke Detector';
  if (dev.deviceType === 'vesda_unit') return 'VESDA Aspirating Unit';
  if (dev.deviceType === 'vesda_field_component') return 'Air Sampling Point';
  if (dev.id.includes('AQI')) return 'Gas / CO2 Sensor';
  if (dev.id.includes('TEMP')) return 'Temperature Sensor';
  if (dev.id.includes('HUM')) return 'Humidity Sensor';
  if (dev.system === 'bms') return 'BMS Controller / Meter';
  if (dev.system === 'cctv') return 'Security Camera';
  if (dev.system === 'access_control') return 'Door Access Reader';
  if (dev.system === 'pava') return 'Voice Alarm Speaker';
  return 'ELV Device';
}

function getSensorIcon(dev: ELVDeviceData) {
  if (dev.id.includes('HEAT')) return Thermometer;
  if (dev.system === 'fire_alarm') return Flame;
  if (dev.system === 'vesda') return Wind;
  if (dev.system === 'bms') return Cpu;
  if (dev.system === 'cctv') return Camera;
  if (dev.system === 'access_control') return Lock;
  if (dev.system === 'pava') return Volume2;
  return Activity;
}

export const SensorNetworkPage: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const deviceStates = useSimulationStore((s) => s.deviceStates);
  const loopStatus = useSimulationStore((s) => s.loopStatus);
  const vesdaRuntime = useSimulationStore((s) => s.vesdaRuntime);
  const bmsPoints = useSimulationStore((s) => s.bmsPoints);
  const activeAlarmCount = useSimulationStore((s) => s.activeAlarmCount);
  const activeFaultCount = useSimulationStore((s) => s.activeFaultCount);

  const runSensorTest = useSimulationStore((s) => s.runSensorTest);
  const toggleDeviceConnection = useSimulationStore((s) => s.toggleDeviceConnection);
  const triggerFireEvent = useSimulationStore((s) => s.triggerFireEvent);

  const [categoryFilter, setCategoryFilter] = useState<NetworkCategoryFilter>('fire_vesda');
  const [floorFilter, setFloorFilter] = useState<string>('l3_departure');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const getDeviceConnStatus = (dev: ELVDeviceData): ConnStatus => {
    const rt = deviceStates[dev.id];
    if (!rt || !rt.online) return 'disconnected';
    if (rt.alarmState) return 'alarm';
    if (rt.faultState || rt.status === 'Pre-Alarm' || rt.status === 'Supervisory') return 'warning';
    return 'normal';
  };

  const getDeviceReading = (dev: ELVDeviceData): string | null => {
    const rt = deviceStates[dev.id];
    if (rt?.smokeObscuration !== undefined) return `${rt.smokeObscuration.toFixed(2)} %/m`;
    if (rt?.temperatureC !== undefined) return `${rt.temperatureC.toFixed(1)} °C`;
    if (rt?.airflowLpm !== undefined) return `${rt.airflowLpm.toFixed(1)} L/min`;
    const bmsPt = bmsPoints.find((p) => p.deviceId === dev.id);
    if (bmsPt) return bmsPt.commOnline ? `${bmsPt.value} ${bmsPt.unit}` : 'Offline';
    return null;
  };

  // Filtered field sensors (Column 1)
  const fieldSensors = useMemo(() => {
    return devices
      .filter((d) => {
        if (d.deviceType === 'facp') return false; // FACPs belong in Column 3
        if (floorFilter !== 'all' && d.floorId !== floorFilter) return false;
        if (categoryFilter === 'fire_vesda') return d.system === 'fire_alarm' || d.system === 'vesda';
        if (categoryFilter === 'bms_gas') return d.system === 'bms';
        if (categoryFilter === 'security') return d.system === 'cctv' || d.system === 'access_control';
        if (categoryFilter === 'pava') return d.system === 'pava';
        return true;
      })
      .slice(0, 12); // Keep diagram structured and uncrowded
  }, [devices, floorFilter, categoryFilter]);

  // Column 2: Controllers / Gateways serving the visible sensors
  const controllers = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; sub: string; status: ConnStatus }
    >();

    for (const s of fieldSensors) {
      const ctrlKey =
        s.system === 'vesda' && s.deviceType === 'vesda_field_component'
          ? s.panelReference
          : s.loopNumber && s.loopNumber !== 'N/A'
          ? s.loopNumber
          : s.panelReference;

      if (!map.has(ctrlKey)) {
        let status: ConnStatus = 'normal';
        if (loopStatus[ctrlKey] === 'Alarm') status = 'alarm';
        else if (loopStatus[ctrlKey] === 'Fault') status = 'warning';

        // Check if any attached sensor is alarm/warning/disconnected
        const attached = fieldSensors.filter((fs) => {
          const k =
            fs.system === 'vesda' && fs.deviceType === 'vesda_field_component'
              ? fs.panelReference
              : fs.loopNumber && fs.loopNumber !== 'N/A'
              ? fs.loopNumber
              : fs.panelReference;
          return k === ctrlKey;
        });
        const statuses = attached.map(getDeviceConnStatus);
        if (statuses.includes('alarm')) status = 'alarm';
        else if (statuses.includes('warning') || statuses.includes('disconnected')) status = 'warning';

        map.set(ctrlKey, {
          id: ctrlKey,
          name: ctrlKey.startsWith('LOOP')
            ? `Loop Controller (${ctrlKey})`
            : ctrlKey.startsWith('VES')
            ? `VESDA Unit (${ctrlKey})`
            : `Gateway (${ctrlKey})`,
          sub: `${attached.length} connected device(s)`,
          status,
        });
      }
    }
    return Array.from(map.values());
  }, [fieldSensors, loopStatus, deviceStates, vesdaRuntime]);

  // Column 3: Fire Alarm System Panels (FACPs)
  const facpPanels = useMemo(() => {
    const panels = devices.filter(
      (d) => d.deviceType === 'facp' && (floorFilter === 'all' || d.floorId === floorFilter)
    );
    const list = panels.length > 0 ? panels : devices.filter((d) => d.deviceType === 'facp').slice(0, 2);
    return list.map((p) => {
      const lp = FIRE_ALARM_LOOPS.find((l) => l.facpId === p.id);
      let status: ConnStatus = getDeviceConnStatus(p);
      if (lp && loopStatus[lp.id] === 'Alarm') status = 'alarm';
      else if (lp && loopStatus[lp.id] === 'Fault' && status === 'normal') status = 'warning';
      return { device: p, status };
    });
  }, [devices, floorFilter, loopStatus, deviceStates]);

  // Column 4: Central Control Room
  const controlRoomStatus: ConnStatus =
    activeAlarmCount > 0 ? 'alarm' : activeFaultCount > 0 ? 'warning' : 'normal';

  const selectedSensor = useMemo(
    () => devices.find((d) => d.id === selectedNodeId) || fieldSensors[0] || null,
    [devices, selectedNodeId, fieldSensors]
  );

  const selectedConnStatus = selectedSensor ? getDeviceConnStatus(selectedSensor) : 'normal';

  // Compute aggregated status for SVG links between columns
  const overallSensorsToCtrl: ConnStatus = fieldSensors.some((s) => getDeviceConnStatus(s) === 'alarm')
    ? 'alarm'
    : fieldSensors.some((s) => {
        const st = getDeviceConnStatus(s);
        return st === 'warning' || st === 'disconnected';
      })
    ? 'warning'
    : 'normal';

  const overallCtrlToFacp: ConnStatus = controllers.some((c) => c.status === 'alarm')
    ? 'alarm'
    : controllers.some((c) => c.status === 'warning')
    ? 'warning'
    : 'normal';

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-transparent">
      {/* Header & Filters */}
      <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#172235] flex items-center gap-2">
            <Network className="w-5 h-5 text-[#13294B]" />
            Sensor Network &amp; System Connections
          </h2>
          <p className="text-sm text-[#526075] mt-0.5">
            Visual connection map showing how field sensors report through controllers and the Fire Alarm System to the Control Room.
          </p>
        </div>

        {/* Status Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-[#172235]">
            <span className="w-3 h-3 rounded-full bg-[#16A34A]" /> Connected &amp; Normal
          </span>
          <span className="flex items-center gap-1.5 text-[#172235]">
            <span className="w-3 h-3 rounded-full bg-[#F59E0B]" /> Warning
          </span>
          <span className="flex items-center gap-1.5 text-[#172235]">
            <span className="w-3 h-3 rounded-full bg-[#DC2626]" /> Critical / Alarm
          </span>
          <span className="flex items-center gap-1.5 text-[#172235]">
            <span className="w-3 h-3 rounded-full bg-[#94A3B8]" /> Disconnected
          </span>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-[#526075] mr-1">Sensor Group:</span>
          {[
            { id: 'fire_vesda', label: 'Fire, Smoke & Heat' },
            { id: 'bms_gas', label: 'Gas, Temp & Climate' },
            { id: 'security', label: 'Cameras & Door Access' },
            { id: 'pava', label: 'Voice Speakers' },
            { id: 'all', label: 'All Sensors' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategoryFilter(tab.id as NetworkCategoryFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-[#13294B] text-white'
                  : 'bg-[#F3EFE6] text-[#172235] hover:bg-[#E2E8F0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-[#526075]">Floor:</label>
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="bg-[#F3EFE6] border border-[#DDD5C5] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#172235]"
          >
            <option value="all">All 5 Levels</option>
            {FLOORS_DATA.map((fl) => (
              <option key={fl.id} value={fl.id}>
                Level {fl.levelNumber}: {fl.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Architecture Diagram + Selected Sensor Details */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* 4-Tier Visual Flow Diagram */}
        <div className="xl:col-span-8 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm overflow-x-auto">
          {/* Top Architecture Flow Header */}
          <div className="min-w-[760px] mb-5">
            <div className="grid grid-cols-7 items-center text-center text-xs font-bold uppercase tracking-wider text-[#526075]">
              <div className="py-2 px-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235]">
                1. Sensors ({fieldSensors.length})
              </div>
              <div className="flex items-center justify-center">
                <svg width="70" height="20" viewBox="0 0 70 20">
                  <line x1="2" y1="10" x2="58" y2="10" stroke={STATUS_STYLE[overallSensorsToCtrl].stroke} strokeWidth="3" />
                  <polygon points="58,4 69,10 58,16" fill={STATUS_STYLE[overallSensorsToCtrl].stroke} />
                </svg>
              </div>
              <div className="py-2 px-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235]">
                2. Controller / Gateway
              </div>
              <div className="flex items-center justify-center">
                <svg width="70" height="20" viewBox="0 0 70 20">
                  <line x1="2" y1="10" x2="58" y2="10" stroke={STATUS_STYLE[overallCtrlToFacp].stroke} strokeWidth="3" />
                  <polygon points="58,4 69,10 58,16" fill={STATUS_STYLE[overallCtrlToFacp].stroke} />
                </svg>
              </div>
              <div className="py-2 px-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235]">
                3. Fire Alarm System
              </div>
              <div className="flex items-center justify-center">
                <svg width="70" height="20" viewBox="0 0 70 20">
                  <line x1="2" y1="10" x2="58" y2="10" stroke={STATUS_STYLE[controlRoomStatus].stroke} strokeWidth="3" />
                  <polygon points="58,4 69,10 58,16" fill={STATUS_STYLE[controlRoomStatus].stroke} />
                </svg>
              </div>
              <div className="py-2 px-2 rounded-lg bg-[#FEF3C7] border border-[#EAB308] text-[#13294B]">
                4. Control Room
              </div>
            </div>
          </div>

          {/* 4 Structured Columns with Per-Node Connector Lines */}
          <div className="min-w-[760px] grid grid-cols-7 gap-2 items-center">
            {/* COLUMN 1: SENSORS */}
            <div className="col-span-2 space-y-2.5">
              {fieldSensors.length === 0 ? (
                <div className="p-4 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] text-xs text-[#526075] text-center">
                  No sensors match this filter.
                </div>
              ) : (
                fieldSensors.map((sensor) => {
                  const st = getDeviceConnStatus(sensor);
                  const sty = STATUS_STYLE[st];
                  const Icon = getSensorIcon(sensor);
                  const reading = getDeviceReading(sensor);
                  const isSelected = selectedSensor?.id === sensor.id;

                  return (
                    <div key={sensor.id} className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedNodeId(sensor.id)}
                        className={`flex-1 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FEF3C7] border-[#13294B] ring-2 ring-[#2563EB]/20'
                            : `bg-white ${sty.border} hover:bg-[#F3EFE6]`
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-[#172235] truncate">
                            <Icon className="w-3.5 h-3.5 text-[#13294B] shrink-0" />
                            <span className="truncate">{getFriendlySensorCategory(sensor)}</span>
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${sty.badgeBg} ${sty.badgeText}`}>
                            {sty.label}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-[#526075] mt-0.5 truncate">
                          {sensor.id}
                        </div>
                        {reading && (
                          <div className="text-[11px] font-semibold text-[#172235] mt-1">
                            Reading: {reading}
                          </div>
                        )}
                      </button>

                      {/* Directional Connector Line */}
                      <svg width="26" height="14" viewBox="0 0 26 14" className="shrink-0">
                        <line
                          x1="0"
                          y1="7"
                          x2="19"
                          y2="7"
                          stroke={sty.stroke}
                          strokeWidth="2.5"
                          strokeDasharray={st === 'disconnected' ? '3 3' : undefined}
                        />
                        <polygon points="18,3 26,7 18,11" fill={sty.stroke} />
                      </svg>
                    </div>
                  );
                })
              )}
            </div>

            {/* COLUMN 2: CONTROLLER / GATEWAY */}
            <div className="col-span-2 space-y-3">
              {controllers.map((ctrl) => {
                const sty = STATUS_STYLE[ctrl.status];
                return (
                  <div key={ctrl.id} className="flex items-center gap-1.5">
                    <div className={`flex-1 p-3 rounded-xl bg-white border ${sty.border} shadow-sm`}>
                      <div className="flex items-center justify-between gap-1">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[#172235]">
                          <Server className="w-4 h-4 text-[#0EA5E9]" />
                          <span className="truncate">{ctrl.name}</span>
                        </span>
                      </div>
                      <div className="text-[11px] text-[#526075] mt-1">{ctrl.sub}</div>
                      <div className="mt-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${sty.badgeBg} ${sty.badgeText}`}>
                          {sty.label}
                        </span>
                      </div>
                    </div>

                    <svg width="26" height="14" viewBox="0 0 26 14" className="shrink-0">
                      <line x1="0" y1="7" x2="19" y2="7" stroke={sty.stroke} strokeWidth="2.5" />
                      <polygon points="18,3 26,7 18,11" fill={sty.stroke} />
                    </svg>
                  </div>
                );
              })}
            </div>

            {/* COLUMN 3: FIRE ALARM SYSTEM */}
            <div className="col-span-2 space-y-3">
              {facpPanels.map(({ device, status }) => {
                const sty = STATUS_STYLE[status];
                return (
                  <div key={device.id} className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSelectedNodeId(device.id)}
                      className={`flex-1 p-3.5 rounded-xl bg-white border text-left shadow-sm cursor-pointer hover:bg-[#F3EFE6] ${sty.border}`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-[#172235]">
                        <Flame className="w-4 h-4 text-[#DC2626] shrink-0" />
                        <span>Fire Alarm Panel</span>
                      </div>
                      <div className="text-[11px] font-mono text-[#526075] mt-1">{device.id}</div>
                      <div className="text-[11px] text-[#526075] truncate">{device.location}</div>
                      <div className="mt-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${sty.badgeBg} ${sty.badgeText}`}>
                          {sty.label}
                        </span>
                      </div>
                    </button>

                    <svg width="26" height="14" viewBox="0 0 26 14" className="shrink-0">
                      <line x1="0" y1="7" x2="19" y2="7" stroke={sty.stroke} strokeWidth="2.5" />
                      <polygon points="18,3 26,7 18,11" fill={sty.stroke} />
                    </svg>
                  </div>
                );
              })}
            </div>

            {/* COLUMN 4: CONTROL ROOM */}
            <div className="col-span-1">
              <div
                className={`p-3.5 rounded-xl bg-white border ${STATUS_STYLE[controlRoomStatus].border} shadow-sm text-center space-y-2`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#13294B] flex items-center justify-center mx-auto">
                  <Monitor className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-[#172235]">Main Control Room</div>
                <div className="text-[11px] text-[#526075]">Mezzanine CCR-01</div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${STATUS_STYLE[controlRoomStatus].badgeBg} ${STATUS_STYLE[controlRoomStatus].badgeText}`}
                >
                  {STATUS_STYLE[controlRoomStatus].label}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Sensor Details Panel */}
        <div className="xl:col-span-4 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h3 className="text-base font-bold text-[#172235]">Selected Node Details</h3>
            {selectedSensor && (
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLE[selectedConnStatus].badgeBg} ${STATUS_STYLE[selectedConnStatus].badgeText}`}
              >
                {STATUS_STYLE[selectedConnStatus].label}
              </span>
            )}
          </div>

          {!selectedSensor ? (
            <div className="py-8 text-center text-sm text-[#526075]">
              Select any sensor or panel node in the diagram to inspect its details and connections.
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[#13294B]">
                  {getFriendlySensorCategory(selectedSensor)}
                </div>
                <div className="text-base font-bold text-[#172235] mt-0.5">
                  {selectedSensor.name}
                </div>
                <div className="text-xs font-mono text-[#526075] mt-0.5">
                  ID: {selectedSensor.id}
                </div>
              </div>

              {/* Explicit Path Tracing Box */}
              <div className="p-3.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] space-y-2 text-xs">
                <div className="font-bold text-[#172235] flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-[#13294B]" />
                  Data &amp; Alert Connection Path
                </div>
                <div className="space-y-1 text-[#526075]">
                  <div>
                    <strong className="text-[#172235]">1. Sensor:</strong> {selectedSensor.id} ({selectedSensor.zone})
                  </div>
                  <div>
                    <strong className="text-[#172235]">2. Controller / Loop:</strong>{' '}
                    {selectedSensor.loopNumber !== 'N/A' ? selectedSensor.loopNumber : selectedSensor.panelReference}
                  </div>
                  <div>
                    <strong className="text-[#172235]">3. Fire Alarm / System Panel:</strong>{' '}
                    {selectedSensor.panelReference}
                  </div>
                  <div>
                    <strong className="text-[#172235]">4. Destination:</strong> Main Control Room (CCR-01)
                  </div>
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
                  <span className="text-[#526075] block">Floor</span>
                  <strong className="text-[#172235]">
                    {FLOORS_DATA.find((f) => f.id === selectedSensor.floorId)?.name}
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
                  <span className="text-[#526075] block">Current Reading</span>
                  <strong className="text-[#172235]">
                    {getDeviceReading(selectedSensor) || 'Digital State'}
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] col-span-2">
                  <span className="text-[#526075] block">Location</span>
                  <strong className="text-[#172235]">{selectedSensor.location}</strong>
                </div>
              </div>

              {/* Node Actions */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => runSensorTest(selectedSensor.id)}
                  className="w-full py-2.5 px-3 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Run Diagnostic Sensor Test
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => toggleDeviceConnection(selectedSensor.id)}
                    className="py-2 px-3 rounded-lg bg-white hover:bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <WifiOff className="w-3.5 h-3.5 text-[#526075]" />
                    {selectedConnStatus === 'disconnected' ? 'Reconnect' : 'Disconnect'}
                  </button>

                  <button
                    onClick={() => {
                      setSelectedFloorId(selectedSensor.floorId);
                      setSelectedDeviceId(selectedSensor.id);
                      setActiveViewMode('location_view');
                    }}
                    className="py-2 px-3 rounded-lg bg-white hover:bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#13294B]" />
                    Location View
                  </button>
                </div>

                {(selectedSensor.system === 'fire_alarm' || selectedSensor.system === 'vesda') && (
                  <button
                    onClick={() =>
                      triggerFireEvent(
                        selectedSensor.deviceType === 'mcp'
                          ? 'mcp'
                          : selectedSensor.id.includes('HEAT')
                          ? 'heat'
                          : 'smoke',
                        selectedSensor.id
                      )
                    }
                    className="w-full py-2 px-3 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FCA5A5] text-[#DC2626] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Simulate Alert on This Sensor
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
