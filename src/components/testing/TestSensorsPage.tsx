import React, { useMemo, useState } from 'react';
import {
  Activity,
  Camera,
  CheckCircle2,
  Cpu,
  CreditCard,
  DoorOpen,
  Flame,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
  Wind,
} from 'lucide-react';
import { TestSensorsSubTab, useELVStore } from '../../store/useELVStore';
import {
  FICTIONAL_DEMO_CARDS,
  useSimulationStore,
} from '../../store/useSimulationStore';
import { FLOORS_DATA } from '../../data/floors';
import { VESDA_NETWORKS } from '../../data/vesdaNetworks';
import { VirtualCameraFeed } from '../simulation/VirtualCameraFeed';

export const TestSensorsPage: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const testSensorsSubTab = useELVStore((s) => s.testSensorsSubTab);
  const setTestSensorsSubTab = useELVStore((s) => s.setTestSensorsSubTab);

  const deviceStates = useSimulationStore((s) => s.deviceStates);
  const bmsPoints = useSimulationStore((s) => s.bmsPoints);
  const doors = useSimulationStore((s) => s.doors);
  const vesdaRuntime = useSimulationStore((s) => s.vesdaRuntime);

  const runSensorTest = useSimulationStore((s) => s.runSensorTest);
  const runAllSensorsTest = useSimulationStore((s) => s.runAllSensorsTest);
  const toggleDeviceConnection = useSimulationStore((s) => s.toggleDeviceConnection);
  const setDetectorReading = useSimulationStore((s) => s.setDetectorReading);
  const triggerVesdaAction = useSimulationStore((s) => s.triggerVesdaAction);
  const setBmsOverride = useSimulationStore((s) => s.setBmsOverride);
  const toggleBmsPointComms = useSimulationStore((s) => s.toggleBmsPointComms);
  const toggleCameraOffline = useSimulationStore((s) => s.toggleCameraOffline);
  const setCameraPTZ = useSimulationStore((s) => s.setCameraPTZ);
  const presentDemoCard = useSimulationStore((s) => s.presentDemoCard);
  const triggerDoorCondition = useSimulationStore((s) => s.triggerDoorCondition);

  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [selectedFireId, setSelectedFireId] = useState<string>('FAS-L3-DET-01');
  const [cctvGrid, setCctvGrid] = useState<4 | 9 | 16>(4);
  const [activeCamId, setActiveCamId] = useState<string>('CCTV-L3-PTZ-01');
  const [selectedDoorId, setSelectedDoorId] = useState<string>('D-L2-CCR');
  const [selectedCardId, setSelectedCardId] = useState<string>(FICTIONAL_DEMO_CARDS[0].cardId);

  const fireAndVesdaSensors = useMemo(
    () =>
      devices.filter(
        (d) =>
          (d.system === 'fire_alarm' || d.system === 'vesda') &&
          (floorFilter === 'all' || d.floorId === floorFilter)
      ),
    [devices, floorFilter]
  );

  const selectedFireDev =
    devices.find((d) => d.id === selectedFireId) || fireAndVesdaSensors[0];
  const selectedFireRt = selectedFireDev ? deviceStates[selectedFireDev.id] : undefined;

  const cctvDevices = useMemo(
    () => devices.filter((d) => d.system === 'cctv'),
    [devices]
  );
  const activeCam = cctvDevices.find((c) => c.id === activeCamId) || cctvDevices[0];
  const activeCamRt = activeCam ? deviceStates[activeCam.id] : undefined;

  const activeDoor = doors.find((d) => d.doorId === selectedDoorId) || doors[0];

  const subTabs: { id: TestSensorsSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'fire_sensors', label: 'Fire & Smoke Sensors', icon: Flame },
    { id: 'bms_climate', label: 'Gas & Climate (BMS)', icon: Cpu },
    { id: 'cctv', label: 'Security Cameras', icon: Camera },
    { id: 'access_control', label: 'Door Badge Readers', icon: ShieldCheck },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-transparent">
      {/* Page Header */}
      <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#172235] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#13294B]" />
            Test Sensors &amp; Diagnostics
          </h2>
          <p className="text-sm text-[#526075] mt-0.5">
            Run self-tests on individual devices, adjust sensor readings, or test disconnections. All results update the Dashboard and Sensor Network immediately.
          </p>
        </div>

        <button
          onClick={runAllSensorsTest}
          className="px-4 py-2.5 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <Play className="w-4 h-4" />
          Test All Sensors
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-[#FBF9F5]/95 p-2 rounded-xl border border-[#DDD5C5] shadow-sm">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = testSensorsSubTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTestSensorsSubTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#13294B] text-white'
                  : 'text-[#172235] hover:bg-[#F3EFE6]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: FIRE & SMOKE SENSORS */}
      {testSensorsSubTab === 'fire_sensors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Sensor List */}
          <div className="lg:col-span-7 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#172235]">
                Fire &amp; Smoke Sensors ({fireAndVesdaSensors.length})
              </h3>
              <select
                value={floorFilter}
                onChange={(e) => setFloorFilter(e.target.value)}
                className="bg-[#F3EFE6] border border-[#DDD5C5] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#172235]"
              >
                <option value="all">All 5 Levels</option>
                {FLOORS_DATA.map((f) => (
                  <option key={f.id} value={f.id}>
                    Level {f.levelNumber}: {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[#F3EFE6] text-[#526075] border-b border-[#DDD5C5]">
                  <tr>
                    <th className="py-2.5 px-3">Sensor</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Reading</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {fireAndVesdaSensors.map((dev) => {
                    const rt = deviceStates[dev.id];
                    const online = rt?.online ?? true;
                    const reading =
                      rt?.smokeObscuration !== undefined
                        ? `${rt.smokeObscuration.toFixed(2)} %/m`
                        : rt?.temperatureC !== undefined
                        ? `${rt.temperatureC.toFixed(1)} °C`
                        : rt?.airflowLpm !== undefined
                        ? `${rt.airflowLpm.toFixed(1)} L/min`
                        : 'Normal';
                    const isSel = selectedFireDev?.id === dev.id;

                    return (
                      <tr
                        key={dev.id}
                        onClick={() => setSelectedFireId(dev.id)}
                        className={`cursor-pointer hover:bg-[#F3EFE6] ${isSel ? 'bg-[#FEF3C7]' : ''}`}
                      >
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-[#172235]">{dev.name}</div>
                          <div className="text-[11px] font-mono text-[#526075]">{dev.id}</div>
                        </td>
                        <td className="py-2.5 px-3 text-[#526075]">{dev.zone}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              !online
                                ? 'bg-[#F1F5F9] text-[#526075]'
                                : rt?.alarmState
                                ? 'bg-[#FEF2F2] text-[#DC2626]'
                                : rt?.faultState || rt?.status === 'Pre-Alarm'
                                ? 'bg-[#FFFBEB] text-[#B45309]'
                                : 'bg-[#F0FDF4] text-[#16A34A]'
                            }`}
                          >
                            {!online ? 'Disconnected' : rt?.status || 'Normal'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#172235]">{reading}</td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                runSensorTest(dev.id);
                              }}
                              className="px-2.5 py-1 rounded bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#13294B] font-semibold cursor-pointer"
                            >
                              Test
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleDeviceConnection(dev.id);
                              }}
                              className="px-2 py-1 rounded bg-[#F3EFE6] hover:bg-[#E2E8F0] border border-[#DDD5C5] text-[#172235] cursor-pointer"
                              title={online ? 'Simulate disconnection' : 'Reconnect sensor'}
                            >
                              {online ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5 text-[#16A34A]" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Sensor Tester */}
          <div className="lg:col-span-5 space-y-5">
            {selectedFireDev && selectedFireRt && (
              <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
                <div className="border-b border-[#E2E8F0] pb-3">
                  <div className="text-xs font-semibold uppercase text-[#13294B]">
                    Individual Sensor Diagnostic
                  </div>
                  <div className="text-base font-bold text-[#172235] mt-0.5">
                    {selectedFireDev.name}
                  </div>
                  <div className="text-xs font-mono text-[#526075]">
                    {selectedFireDev.id} • Panel: {selectedFireDev.panelReference}
                  </div>
                </div>

                {selectedFireRt.lastTestedAt && (
                  <div className="p-3 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#15803D] flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Last Test: {selectedFireRt.lastTestResult}
                    </span>
                    <span className="font-mono">{selectedFireRt.lastTestedAt}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#172235] mb-1">
                      <span>Simulate Smoke Level</span>
                      <span className="font-mono font-bold">
                        {(selectedFireRt.smokeObscuration ?? 0.12).toFixed(2)} %/m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={4.5}
                      step={0.1}
                      value={selectedFireRt.smokeObscuration ?? 0.12}
                      onChange={(e) =>
                        setDetectorReading(selectedFireDev.id, parseFloat(e.target.value), undefined)
                      }
                      className="w-full accent-[#13294B]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#172235] mb-1">
                      <span>Simulate Heat / Temperature</span>
                      <span className="font-mono font-bold">
                        {(selectedFireRt.temperatureC ?? 24.0).toFixed(1)} °C
                      </span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={80}
                      step={0.5}
                      value={selectedFireRt.temperatureC ?? 24.0}
                      onChange={(e) =>
                        setDetectorReading(selectedFireDev.id, undefined, parseFloat(e.target.value))
                      }
                      className="w-full accent-[#F59E0B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    onClick={() => runSensorTest(selectedFireDev.id)}
                    className="py-2.5 px-3 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-semibold cursor-pointer"
                  >
                    Run Sensor Test
                  </button>
                  <button
                    onClick={() => toggleDeviceConnection(selectedFireDev.id)}
                    className="py-2.5 px-3 rounded-lg bg-white hover:bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235] text-xs font-semibold cursor-pointer"
                  >
                    {selectedFireRt.online ? 'Simulate Connection Lost' : 'Reconnect Sensor'}
                  </button>
                </div>
              </div>
            )}

            {/* VESDA Air Sampling Quick Test */}
            <div className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#172235]">
                <Wind className="w-4 h-4 text-[#F59E0B]" />
                VESDA Early Smoke Sampling Units
              </div>
              <div className="space-y-2">
                {VESDA_NETWORKS.map((net) => {
                  const rt = vesdaRuntime[net.id];
                  return (
                    <div
                      key={net.id}
                      className="p-3 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-[#172235]">{net.unitDeviceId}</strong>
                        <span className="font-mono text-[#526075]">
                          Airflow: {rt?.airflowLpm ?? net.aspiratingFlowLpm} L/min • {rt?.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                        <button
                          onClick={() => triggerVesdaAction(net.id, 'pre_alarm')}
                          className="px-2.5 py-1 rounded bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] cursor-pointer"
                        >
                          Pre-Alarm
                        </button>
                        <button
                          onClick={() => triggerVesdaAction(net.id, 'fault')}
                          className="px-2.5 py-1 rounded bg-white border border-[#DDD5C5] text-[#172235] cursor-pointer"
                        >
                          Airflow Fault
                        </button>
                        <button
                          onClick={() => triggerVesdaAction(net.id, 'normal')}
                          className="px-2.5 py-1 rounded bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] cursor-pointer"
                        >
                          Normal
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GAS & CLIMATE (BMS) */}
      {testSensorsSubTab === 'bms_climate' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bmsPoints.map((pt) => {
            const isAlarm = pt.value >= pt.alarmThreshold;
            const isWarning = !isAlarm && pt.value >= pt.warningThreshold;
            const sliderMin = Math.floor(pt.minNormal * 0.6);
            const sliderMax = Math.ceil(pt.alarmThreshold * 1.25);

            return (
              <div
                key={pt.id}
                className="bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#172235]">{pt.name}</div>
                    <div className="text-xs font-mono text-[#526075]">{pt.deviceId} • {pt.zone}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      !pt.commOnline
                        ? 'bg-[#F1F5F9] text-[#526075]'
                        : isAlarm
                        ? 'bg-[#FEF2F2] text-[#DC2626]'
                        : isWarning
                        ? 'bg-[#FFFBEB] text-[#B45309]'
                        : 'bg-[#F0FDF4] text-[#16A34A]'
                    }`}
                  >
                    {!pt.commOnline ? 'Disconnected' : isAlarm ? 'Alarm' : isWarning ? 'Warning' : 'Normal'}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-[#526075]">{pt.category}</div>
                    <div className="text-2xl font-bold text-[#172235]">
                      {pt.commOnline ? `${pt.value} ${pt.unit}` : 'Offline'}
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-[#526075]">
                    <div>Warn: {pt.warningThreshold} {pt.unit}</div>
                    <div>Alarm: {pt.alarmThreshold} {pt.unit}</div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#526075]">
                    <span>Adjust Simulated Reading</span>
                    {pt.manualOverride !== null && (
                      <button
                        onClick={() => setBmsOverride(pt.id, null)}
                        className="text-[#13294B] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Auto
                      </button>
                    )}
                  </div>
                  <input
                    type="range"
                    min={sliderMin}
                    max={sliderMax}
                    step={pt.category === 'Air Quality (CO2)' ? 10 : 0.5}
                    value={pt.value}
                    onChange={(e) => setBmsOverride(pt.id, parseFloat(e.target.value))}
                    className="w-full accent-[#13294B]"
                  />
                </div>

                <div className="flex justify-between pt-1">
                  <button
                    onClick={() => toggleBmsPointComms(pt.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#F3EFE6] hover:bg-[#E2E8F0] border border-[#DDD5C5] text-xs font-semibold text-[#172235] cursor-pointer"
                  >
                    {pt.commOnline ? 'Simulate Offline' : 'Reconnect'}
                  </button>
                  <button
                    onClick={() => runSensorTest(pt.deviceId)}
                    className="px-3 py-1.5 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] text-xs font-semibold text-[#13294B] cursor-pointer"
                  >
                    Test Sensor
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: SECURITY CAMERAS */}
      {testSensorsSubTab === 'cctv' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#172235]">
                Virtual Security Cameras ({cctvDevices.length})
              </h3>
              <div className="flex gap-1.5">
                {([4, 9, 16] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setCctvGrid(g)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      cctvGrid === g
                        ? 'bg-[#13294B] text-white'
                        : 'bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235]'
                    }`}
                  >
                    {g}-View Grid
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`grid gap-3 ${
                cctvGrid === 4 ? 'grid-cols-2' : cctvGrid === 9 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {cctvDevices.slice(0, cctvGrid).map((cam, idx) => {
                const rt = deviceStates[cam.id];
                const online = rt?.online ?? true;
                const isSel = activeCam?.id === cam.id;
                const useLiveWebGL = isSel || (cctvGrid === 4 && idx < 3);

                return (
                  <div
                    key={cam.id}
                    onClick={() => setActiveCamId(cam.id)}
                    className={`relative aspect-video rounded-lg overflow-hidden border-2 cursor-pointer ${
                      isSel
                        ? 'border-[#13294B]'
                        : !online
                        ? 'border-[#DC2626]'
                        : 'border-[#DDD5C5]'
                    }`}
                  >
                    <VirtualCameraFeed
                      cameraDevice={cam}
                      isPrimaryHighRes={false}
                      isLiveWebGL={useLiveWebGL}
                      isOnline={online}
                      panDeg={rt?.panDeg ?? 0}
                      tiltDeg={rt?.tiltDeg ?? -15}
                      zoomLevel={rt?.zoomLevel ?? 1}
                    />
                    <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-white/90 text-[10px] font-mono font-bold text-[#172235]">
                      {cam.id}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
            {activeCam && (
              <>
                <div>
                  <div className="text-xs font-semibold uppercase text-[#13294B]">
                    Selected Camera Feed
                  </div>
                  <div className="text-base font-bold text-[#172235]">{activeCam.name}</div>
                  <div className="text-xs font-mono text-[#526075]">{activeCam.id} • {activeCam.zone}</div>
                </div>

                <div className="aspect-video rounded-lg overflow-hidden border border-[#DDD5C5]">
                  <VirtualCameraFeed
                    cameraDevice={activeCam}
                    isPrimaryHighRes={true}
                    isLiveWebGL={true}
                    isOnline={activeCamRt?.online ?? true}
                    panDeg={activeCamRt?.panDeg ?? 0}
                    tiltDeg={activeCamRt?.tiltDeg ?? -15}
                    zoomLevel={activeCamRt?.zoomLevel ?? 1}
                  />
                </div>

                <button
                  onClick={() => toggleCameraOffline(activeCam.id)}
                  className="w-full py-2.5 px-3 rounded-lg bg-[#F3EFE6] hover:bg-[#E2E8F0] border border-[#DDD5C5] text-xs font-semibold text-[#172235] cursor-pointer"
                >
                  {activeCamRt?.online === false ? 'Reconnect Camera Stream' : 'Simulate Camera Offline'}
                </button>

                {activeCam.deviceType === 'cctv_ptz' && (
                  <div className="p-3 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] space-y-2 text-xs">
                    <div className="font-bold text-[#172235]">PTZ Controls</div>
                    <label className="block">
                      Pan ({activeCamRt?.panDeg ?? 0}°)
                      <input
                        type="range"
                        min={-120}
                        max={120}
                        step={5}
                        value={activeCamRt?.panDeg ?? 0}
                        onChange={(e) =>
                          setCameraPTZ(
                            activeCam.id,
                            parseInt(e.target.value, 10),
                            activeCamRt?.tiltDeg ?? -15,
                            activeCamRt?.zoomLevel ?? 1
                          )
                        }
                        className="w-full accent-[#13294B]"
                      />
                    </label>
                    <label className="block">
                      Zoom ({(activeCamRt?.zoomLevel ?? 1).toFixed(1)}x)
                      <input
                        type="range"
                        min={1}
                        max={4}
                        step={0.2}
                        value={activeCamRt?.zoomLevel ?? 1}
                        onChange={(e) =>
                          setCameraPTZ(
                            activeCam.id,
                            activeCamRt?.panDeg ?? 0,
                            activeCamRt?.tiltDeg ?? -15,
                            parseFloat(e.target.value)
                          )
                        }
                        className="w-full accent-[#13294B]"
                      />
                    </label>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: DOOR BADGE READERS */}
      {testSensorsSubTab === 'access_control' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#172235]">
              Select a Terminal Door &amp; Swipe a Demo Badge
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {doors.map((door) => (
                <button
                  key={door.doorId}
                  onClick={() => setSelectedDoorId(door.doorId)}
                  className={`p-3 rounded-lg border text-left cursor-pointer ${
                    activeDoor.doorId === door.doorId
                      ? 'bg-[#FEF3C7] border-[#13294B]'
                      : 'bg-[#F3EFE6] border-[#DDD5C5]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#172235]">
                    <span>{door.doorId}</span>
                    <span className="text-[11px] font-semibold text-[#13294B]">
                      {door.physicalState}
                    </span>
                  </div>
                  <div className="text-xs text-[#526075] mt-0.5">{door.name}</div>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] space-y-3">
              <div className="text-xs font-bold text-[#172235]">Present Fictional Demo Smartcard</div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={selectedCardId}
                  onChange={(e) => setSelectedCardId(e.target.value)}
                  className="flex-1 min-w-[220px] bg-white border border-[#DDD5C5] rounded-lg px-3 py-2 text-xs text-[#172235]"
                >
                  {FICTIONAL_DEMO_CARDS.map((c) => (
                    <option key={c.cardId} value={c.cardId}>
                      {c.cardId} — {c.holderName} ({c.clearance})
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => presentDemoCard(activeDoor.doorId, selectedCardId)}
                  className="px-4 py-2 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  Swipe Card
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'HELD_OPEN')}
                className="px-3 py-1.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <DoorOpen className="w-3.5 h-3.5" /> Door Held Open
              </button>
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'FORCED_OPEN')}
                className="px-3 py-1.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" /> Door Forced Open
              </button>
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'READER_OFFLINE')}
                className="px-3 py-1.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] text-[#172235] text-xs font-semibold cursor-pointer"
              >
                Reader Offline
              </button>
              <button
                onClick={() => triggerDoorCondition(activeDoor.doorId, 'RESET')}
                className="px-3 py-1.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] text-xs font-semibold cursor-pointer"
              >
                Reset Door
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FBF9F5]/95 rounded-xl border border-[#DDD5C5] p-5 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-[#172235] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#13294B]" />
              Fictional Permissions Table
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-[#F3EFE6] text-[#526075] border-b border-[#DDD5C5]">
                  <tr>
                    <th className="py-2 px-2">Profile</th>
                    {doors.map((d) => (
                      <th key={d.doorId} className="py-2 px-1 text-center font-mono text-[10px]">
                        {d.doorId.replace('D-', '')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {FICTIONAL_DEMO_CARDS.map((card) => (
                    <tr key={card.cardId}>
                      <td className="py-2 px-2">
                        <div className="font-semibold text-[#172235]">{card.holderName}</div>
                        <div className="text-[10px] text-[#526075]">{card.clearance}</div>
                      </td>
                      {doors.map((d) => {
                        const allowed = card.active && card.allowedDoorIds.includes(d.doorId);
                        return (
                          <td key={d.doorId} className="py-2 px-1 text-center font-semibold text-[10px]">
                            {allowed ? (
                              <span className="text-[#16A34A]">ALLOW</span>
                            ) : (
                              <span className="text-[#DC2626]">DENY</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
