import React, { useMemo } from 'react';
import {
  Activity,
  Building2,
  Cpu,
  Footprints,
  Info,
  Link2,
  Play,
  Radio,
  X,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { FLOORS_DATA } from '../../data/floors';
import { T3_GROSS_AREA_REFERENCE } from '../../types/floor';
import { ELV_SYSTEMS_LIST } from '../../data/systems';
import { resolveSensorConnections } from '../../utils/sensorConnections';
import { useViewportMetrics } from '../../utils/mobileDetect';

interface RightSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
  const isExploded = useBuildingStore((s) => s.isExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);

  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const openDeviceInSimulator = useELVStore((s) => s.openDeviceInSimulator);
  const devices = useELVStore((s) => s.devices);

  const enterWalkthrough = useFirstPersonStore((s) => s.enterWalkthrough);
  const deviceStates = useSimulationStore((s) => s.deviceStates);
  const runSensorTest = useSimulationStore((s) => s.runSensorTest);
  const toggleDeviceConnection = useSimulationStore((s) => s.toggleDeviceConnection);

  const selectedFloor = FLOORS_DATA.find((f) => f.id === selectedFloorId);
  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);
  const selectedRt = selectedDevice ? deviceStates[selectedDevice.id] : undefined;
  const { isLandscapeMobile } = useViewportMetrics();

  const connectionGraph = useMemo(() => {
    if (!selectedDevice) return null;
    return resolveSensorConnections(selectedDevice, devices, isExploded, explosionMultiplier);
  }, [selectedDevice, devices, isExploded, explosionMultiplier]);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#13294B]/40 backdrop-blur-[1px] z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`${
          isLandscapeMobile
            ? `${
                mobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
              } fixed lg:static inset-y-0 left-auto right-0 z-40 lg:z-20 w-80 h-full border-l rounded-none`
            : `${
                mobileOpen
                  ? 'translate-y-0 md:translate-x-0'
                  : 'translate-y-full md:translate-y-0 md:translate-x-full lg:translate-x-0'
              } fixed lg:static inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 z-40 lg:z-20 w-full md:w-80 h-[72dvh] md:h-full border-t md:border-t-0 md:border-l rounded-t-2xl md:rounded-none`
        } bg-[#FBF9F5] border-[#DDD5C5] flex flex-col select-none overflow-hidden shrink-0 transition-transform duration-200 shadow-2xl lg:shadow-none`}
      >
        {/* Mobile sheet drag handle (portrait phones only) */}
        {!isLandscapeMobile && (
          <div className="md:hidden w-10 h-1 rounded-full bg-[#CBD5E1] mx-auto mt-2 shrink-0" />
        )}
        <div className="p-3.5 border-b border-[#DDD5C5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {selectedDevice ? (
              <Cpu className="w-4 h-4 text-[#13294B]" />
            ) : (
              <Info className="w-4 h-4 text-[#13294B]" />
            )}
            <span className="text-xs font-display font-bold uppercase tracking-wider text-[#13294B]">
              {selectedDevice ? 'Sensor & Connections' : selectedFloor ? 'Floor Details' : 'Terminal Summary'}
            </span>
          </div>
          {(selectedDevice || onCloseMobile) && (
            <button
              onClick={() => {
                if (selectedDevice) setSelectedDeviceId(null);
                onCloseMobile?.();
              }}
              className={`p-1 rounded hover:bg-[#EFE9DD] text-[#526075] hover:text-[#172235] cursor-pointer ${
                !selectedDevice ? 'lg:hidden' : ''
              }`}
              aria-label="Close inspector"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {selectedDevice && connectionGraph ? (
          <div className="space-y-4">
            <div className="p-2.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] space-y-0.5">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="font-bold uppercase text-[#B45309]">
                  {ELV_SYSTEMS_LIST.find((s) => s.id === selectedDevice.system)?.shortCode}
                </span>
                <span className="text-[#526075]">{selectedDevice.id}</span>
              </div>
              <h3 className="text-sm font-display font-bold text-[#13294B] leading-tight truncate">
                {selectedDevice.name.replace(' [DEMO]', '')}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="p-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
                <span className="text-[#526075] block text-[10px]">Status</span>
                <strong className="text-[#172235]">
                  {selectedRt?.online === false ? 'Offline' : selectedRt?.status || 'Normal'}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
                <span className="text-[#526075] block text-[10px]">Zone / Panel</span>
                <strong className="text-[#172235] truncate block">{selectedDevice.zone}</strong>
              </div>
            </div>

            {/* Live Connections in This Place (Synced with 3D glowing wires!) */}
            <div className="p-3 rounded-xl bg-[#13294B] text-[#FBF9F5] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-display font-bold uppercase tracking-wider text-[#EAB308] flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  Connections in This Place
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-[#FDE68A]">
                  {connectionGraph.links.length + 1} linked
                </span>
              </div>

              <div className="text-[11px] text-[#CBD5E1] leading-snug">
                3D glowing conduits &amp; signal pulses are shown between this sensor and every connected device below:
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {connectionGraph.links.map((link) => {
                  const linkRt = deviceStates[link.target.id];
                  const isAlarm = linkRt?.alarmState;
                  const isOff = linkRt?.online === false;
                  return (
                    <button
                      key={link.target.id}
                      onClick={() => setSelectedDeviceId(link.target.id)}
                      className="w-full p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: link.color }}
                          />
                          <span className="text-[11px] font-mono font-bold text-[#FBF9F5] truncate">
                            {link.target.id}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#CBD5E1] truncate">
                          {link.label} · {link.target.name}
                        </div>
                      </div>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                          isAlarm
                            ? 'bg-red-500 text-white'
                            : isOff
                            ? 'bg-slate-600 text-slate-200'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {isAlarm ? 'ALARM' : isOff ? 'OFF' : 'OK'}
                      </span>
                    </button>
                  );
                })}

                {/* Central Control Room Uplink */}
                <div className="p-2 rounded-lg bg-[#EAB308]/15 border border-[#EAB308]/40 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-semibold text-[#FDE68A]">
                    <Radio className="w-3.5 h-3.5 text-[#EAB308]" />
                    CCR-01 Control Room TV Wall
                  </span>
                  <span className="font-mono text-[10px] text-[#FDE68A]">L2 MEZZ</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => runSensorTest(selectedDevice.id)}
                className="w-full py-2.5 px-3 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-[#FBF9F5] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-[#EAB308]" />
                Test This Sensor
              </button>
              <button
                onClick={() => toggleDeviceConnection(selectedDevice.id)}
                className="w-full py-2 px-3 rounded-lg bg-[#FBF9F5] hover:bg-[#EFE9DD] border border-[#DDD5C5] text-xs font-semibold text-[#172235] cursor-pointer"
              >
                {selectedRt?.online === false ? 'Reconnect Sensor' : 'Simulate Connection Lost'}
              </button>
              <button
                onClick={() => openDeviceInSimulator(selectedDevice)}
                className="w-full py-2 px-3 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#EAB308] text-xs font-bold text-[#13294B] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Activity className="w-3.5 h-3.5" />
                Open in Test Sensors
              </button>
            </div>
          </div>
        ) : selectedFloor ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F3EFE6] border border-[#DDD5C5] space-y-1">
              <span className="text-[11px] font-mono font-bold uppercase text-[#B45309]">
                Level {selectedFloor.levelNumber} • {selectedFloor.code}
              </span>
              <h3 className="text-lg font-display font-bold text-[#13294B] uppercase tracking-wide">{selectedFloor.name}</h3>
              <p className="text-xs text-[#526075] leading-relaxed">{selectedFloor.description}</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#172235] block">Spaces on This Level</span>
              {selectedFloor.zones.map((zone) => (
                <div
                  key={zone.id}
                  className="p-2.5 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5] flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-[#172235]">{zone.name}</span>
                  <span className="text-[11px] text-[#526075]">{zone.conceptualRole}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => enterWalkthrough(selectedFloor.id)}
              className="w-full py-2.5 px-3 rounded-lg bg-[#13294B] hover:bg-[#0D1E38] text-[#FBF9F5] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Footprints className="w-4 h-4 text-[#EAB308]" />
              Walk Inside {selectedFloor.name}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F3EFE6] border border-[#DDD5C5] space-y-2">
              <div className="flex items-center gap-2 text-base font-display font-bold text-[#13294B] uppercase tracking-wide">
                <Building2 className="w-4 h-4 text-[#D97706]" />
                Chennai Airport T3 (Demo)
              </div>
              <p className="text-xs text-[#526075] leading-relaxed">
                {T3_GROSS_AREA_REFERENCE.disclaimer}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
                <span className="text-[#526075] block">Levels</span>
                <strong className="text-lg font-display text-[#13294B]">5 Floors</strong>
              </div>
              <div className="p-3 rounded-lg bg-[#F3EFE6] border border-[#DDD5C5]">
                <span className="text-[#526075] block">Total Sensors</span>
                <strong className="text-lg font-display text-[#B45309]">{devices.length}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
    </>
  );
};
