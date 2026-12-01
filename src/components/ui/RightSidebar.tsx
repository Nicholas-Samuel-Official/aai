import React from 'react';
import {
  Activity,
  Building2,
  Cpu,
  Footprints,
  Info,
  Play,
  X,
} from 'lucide-react';
import { useBuildingStore } from '../../store/useBuildingStore';
import { useELVStore } from '../../store/useELVStore';
import { useFirstPersonStore } from '../../store/useFirstPersonStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { FLOORS_DATA } from '../../data/floors';
import { T3_GROSS_AREA_REFERENCE } from '../../types/floor';
import { ELV_SYSTEMS_LIST } from '../../data/systems';

export const RightSidebar: React.FC = () => {
  const selectedFloorId = useBuildingStore((s) => s.selectedFloorId);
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

  return (
    <aside className="w-80 h-full bg-white border-l border-[#D8DEE8] flex flex-col z-20 select-none overflow-hidden shrink-0">
      <div className="p-3.5 border-b border-[#D8DEE8] flex items-center justify-between">
        <div className="flex items-center gap-2">
          {selectedDevice ? (
            <Cpu className="w-4 h-4 text-[#2563EB]" />
          ) : (
            <Info className="w-4 h-4 text-[#2563EB]" />
          )}
          <span className="text-xs font-bold uppercase tracking-wider text-[#172033]">
            {selectedDevice ? 'Sensor Details' : selectedFloor ? 'Floor Details' : 'Terminal Summary'}
          </span>
        </div>
        {selectedDevice && (
          <button
            onClick={() => setSelectedDeviceId(null)}
            className="p-1 rounded hover:bg-[#F5F7FA] text-[#64748B] hover:text-[#172033] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {selectedDevice ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-[#D8DEE8] space-y-1">
              <div className="text-[11px] font-semibold uppercase text-[#2563EB]">
                {ELV_SYSTEMS_LIST.find((s) => s.id === selectedDevice.system)?.name}
              </div>
              <h3 className="text-sm font-bold text-[#172033]">{selectedDevice.name}</h3>
              <div className="text-xs font-mono text-[#64748B]">{selectedDevice.id}</div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8]">
                <span className="text-[#64748B] block">Status</span>
                <strong className="text-[#172033]">
                  {selectedRt?.online === false ? 'Disconnected' : selectedRt?.status || 'Normal'}
                </strong>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8]">
                <span className="text-[#64748B] block">Zone</span>
                <strong className="text-[#172033]">{selectedDevice.zone}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8] col-span-2">
                <span className="text-[#64748B] block">Connected Panel / Loop</span>
                <strong className="text-[#172033] font-mono">
                  {selectedDevice.panelReference} • {selectedDevice.loopNumber}
                </strong>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8] col-span-2">
                <span className="text-[#64748B] block">Location</span>
                <strong className="text-[#172033]">{selectedDevice.location}</strong>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => runSensorTest(selectedDevice.id)}
                className="w-full py-2.5 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Test This Sensor
              </button>
              <button
                onClick={() => toggleDeviceConnection(selectedDevice.id)}
                className="w-full py-2 px-3 rounded-lg bg-white hover:bg-[#F5F7FA] border border-[#D8DEE8] text-xs font-semibold text-[#172033] cursor-pointer"
              >
                {selectedRt?.online === false ? 'Reconnect Sensor' : 'Simulate Connection Lost'}
              </button>
              <button
                onClick={() => openDeviceInSimulator(selectedDevice)}
                className="w-full py-2 px-3 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Activity className="w-3.5 h-3.5" />
                Open in Test Sensors
              </button>
            </div>
          </div>
        ) : selectedFloor ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-[#D8DEE8] space-y-1">
              <span className="text-[11px] font-bold uppercase text-[#2563EB]">
                Level {selectedFloor.levelNumber} • {selectedFloor.code}
              </span>
              <h3 className="text-base font-bold text-[#172033]">{selectedFloor.name}</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">{selectedFloor.description}</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#172033] block">Spaces on This Level</span>
              {selectedFloor.zones.map((zone) => (
                <div
                  key={zone.id}
                  className="p-2.5 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8] flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-[#172033]">{zone.name}</span>
                  <span className="text-[11px] text-[#64748B]">{zone.conceptualRole}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => enterWalkthrough(selectedFloor.id)}
              className="w-full py-2.5 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Footprints className="w-4 h-4" />
              Walk Inside {selectedFloor.name}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-[#D8DEE8] space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#172033]">
                <Building2 className="w-4 h-4 text-[#2563EB]" />
                Chennai Airport T3 (Demo)
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {T3_GROSS_AREA_REFERENCE.disclaimer}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8]">
                <span className="text-[#64748B] block">Levels</span>
                <strong className="text-base text-[#172033]">5 Floors</strong>
              </div>
              <div className="p-3 rounded-lg bg-[#F5F7FA] border border-[#D8DEE8]">
                <span className="text-[#64748B] block">Total Sensors</span>
                <strong className="text-base text-[#2563EB]">{devices.length}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
