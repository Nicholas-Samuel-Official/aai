import React, { useState } from 'react';
import {
  Cpu,
  X,
  Copy,
  Trash2,
  CheckCircle,
  Sliders,
  Move,
  RotateCw,
  Layers,
  MapPin,
  HardDrive,
  FileText,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { ELV_SYSTEMS_LIST } from '../../data/systems';
import { DEVICE_TYPES } from '../../data/deviceTypes';
import { FLOORS_DATA } from '../../data/floors';
import { InstallationStatus, MountingType } from '../../types/device.types';

export const DeviceDetailsPanel: React.FC = () => {
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const devices = useELVStore((s) => s.devices);
  const updateDevice = useELVStore((s) => s.updateDevice);
  const deleteDevice = useELVStore((s) => s.deleteDevice);
  const duplicateDevice = useELVStore((s) => s.duplicateDevice);
  const openDeviceInSimulator = useELVStore((s) => s.openDeviceInSimulator);

  const device = devices.find((d) => d.id === selectedDeviceId);

  if (!device) {
    return null;
  }

  const systemMeta = ELV_SYSTEMS_LIST.find((s) => s.id === device.system);
  const deviceTypeMeta = DEVICE_TYPES.find((t) => t.id === device.deviceType);
  const floorMeta = FLOORS_DATA.find((f) => f.id === device.floorId);

  const statusOptions: InstallationStatus[] = [
    'Not Installed',
    'Installed',
    'Connected',
    'Tested',
    'Commissioned',
  ];

  const mountingOptions: MountingType[] = [
    'Ceiling',
    'Wall',
    'Floor/Rack',
    'Pole/Pendant',
  ];

  const getStatusColor = (status: InstallationStatus) => {
    switch (status) {
      case 'Commissioned':
        return 'bg-emerald-950/80 text-emerald-400 border-emerald-700/60';
      case 'Tested':
        return 'bg-teal-950/80 text-teal-300 border-teal-700/60';
      case 'Connected':
        return 'bg-cyan-950/80 text-cyan-400 border-cyan-700/60';
      case 'Installed':
        return 'bg-blue-950/80 text-blue-400 border-blue-700/60';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Device Header Card */}
      <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 relative overflow-hidden shadow-lg">
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: systemMeta?.color || '#00f2fe' }}
        />

        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: systemMeta?.color || '#00f2fe' }}
            />
            <span className="text-[10px] font-mono font-bold tracking-wider text-cyan-400 uppercase">
              {systemMeta?.shortCode} • {device.id}
            </span>
          </div>
          <button
            onClick={() => setSelectedDeviceId(null)}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Close Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Device Name Input */}
        <input
          type="text"
          value={device.name}
          onChange={(e) => updateDevice(device.id, { name: e.target.value })}
          className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500 rounded px-2 py-1 text-sm font-bold text-white mb-2"
          placeholder="Device Name"
        />

        {/* Quick Action Buttons: Duplicate / Delete */}
        <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
          <button
            onClick={() => duplicateDevice(device.id)}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-cyan-400" />
            Duplicate
          </button>
          <button
            onClick={() => deleteDevice(device.id)}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1 rounded bg-rose-950/50 hover:bg-rose-900/60 border border-rose-800/60 text-xs font-mono text-rose-300 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* SECTION 1: GENERAL INFORMATION */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
          General Information
        </span>
        <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-2 text-xs">
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-0.5">ELV System</label>
            <div className="font-semibold text-slate-200">{systemMeta?.name}</div>
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Device Type / Category</label>
            <div className="text-slate-300">{deviceTypeMeta?.name} ({deviceTypeMeta?.category})</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Floor Level</label>
              <div className="font-mono text-cyan-300">{floorMeta?.code} ({floorMeta?.name})</div>
            </div>
            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Functional Zone</label>
              <input
                type="text"
                value={device.zone}
                onChange={(e) => updateDevice(device.id, { zone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 font-mono text-slate-200"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Specific Location / Sector</label>
            <input
              type="text"
              value={device.location}
              onChange={(e) => updateDevice(device.id, { location: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200 text-xs"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: INSTALLATION & 3D COORDINATES */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
          Installation & Spatial Position
        </span>
        <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-2.5 text-xs">
          {/* Status selector badge */}
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-1">Installation Status</label>
            <select
              value={device.installationStatus}
              onChange={(e) => updateDevice(device.id, { installationStatus: e.target.value as InstallationStatus })}
              className={`w-full border rounded px-2 py-1 text-xs font-mono font-bold focus:outline-none cursor-pointer ${getStatusColor(
                device.installationStatus
              )}`}
            >
              {statusOptions.map((st) => (
                <option key={st} value={st} className="bg-slate-900 text-slate-200">
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Mounting Type */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-1">Mounting Type</label>
              <select
                value={device.mountingType}
                onChange={(e) => updateDevice(device.id, { mountingType: e.target.value as MountingType })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
              >
                {mountingOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-1">Mount Height (m)</label>
              <input
                type="number"
                step="0.1"
                value={device.mountingHeight}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  updateDevice(device.id, {
                    mountingHeight: val,
                    position: { ...device.position, y: val },
                  });
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-slate-200"
              />
            </div>
          </div>

          {/* 3D X, Y, Z Local Coordinates Inputs */}
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-1">
              Local Floor Coordinates (X, Y, Z meters)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <div>
                <span className="text-[9px] font-mono text-slate-500">X (Width)</span>
                <input
                  type="number"
                  step="0.5"
                  value={device.position.x}
                  onChange={(e) =>
                    updateDevice(device.id, {
                      position: { ...device.position, x: parseFloat(e.target.value) || 0 },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-xs font-mono text-cyan-300"
                />
              </div>
              <div>
                <span className="text-[9px] font-mono text-slate-500">Y (Elevation)</span>
                <input
                  type="number"
                  step="0.1"
                  value={device.position.y}
                  onChange={(e) =>
                    updateDevice(device.id, {
                      position: { ...device.position, y: parseFloat(e.target.value) || 0 },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-xs font-mono text-cyan-300"
                />
              </div>
              <div>
                <span className="text-[9px] font-mono text-slate-500">Z (Length)</span>
                <input
                  type="number"
                  step="0.5"
                  value={device.position.z}
                  onChange={(e) =>
                    updateDevice(device.id, {
                      position: { ...device.position, z: parseFloat(e.target.value) || 0 },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-xs font-mono text-cyan-300"
                />
              </div>
            </div>
          </div>

          {/* Rotation Controls */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono text-slate-500">Y-Axis Rotation</span>
              <span className="text-[10px] font-mono text-cyan-300">{device.rotation || 0}°</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[0, 90, 180, 270].map((deg) => (
                <button
                  key={deg}
                  onClick={() => updateDevice(device.id, { rotation: deg })}
                  className={`flex-1 py-1 rounded text-[10px] font-mono transition-colors ${
                    (device.rotation || 0) === deg
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: TECHNICAL INFORMATION */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
          Technical Hardware Specs
        </span>
        <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-2 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-0.5">OEM Manufacturer</label>
              <input
                type="text"
                value={device.manufacturer}
                onChange={(e) => updateDevice(device.id, { manufacturer: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Model Number</label>
              <input
                type="text"
                value={device.model}
                onChange={(e) => updateDevice(device.id, { model: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Serial Number</label>
            <input
              type="text"
              value={device.serialNumber}
              onChange={(e) => updateDevice(device.id, { serialNumber: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200 font-mono"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <label className="text-[9px] font-mono text-slate-500 block mb-0.5">Panel Ref</label>
              <input
                type="text"
                value={device.panelReference}
                onChange={(e) => updateDevice(device.id, { panelReference: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono text-slate-500 block mb-0.5">Loop / Bus</label>
              <input
                type="text"
                value={device.loopNumber}
                onChange={(e) => updateDevice(device.id, { loopNumber: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono text-slate-500 block mb-0.5">Address / IP</label>
              <input
                type="text"
                value={device.deviceAddress}
                onChange={(e) => updateDevice(device.id, { deviceAddress: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200 font-mono text-[11px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: PROJECT INFORMATION & QA */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
          Project & Commissioning QA
        </span>
        <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-2 text-xs">
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Drawing Reference</label>
            <input
              type="text"
              value={device.drawingReference}
              onChange={(e) => updateDevice(device.id, { drawingReference: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200 font-mono"
            />
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Testing Status & Remarks</label>
            <input
              type="text"
              value={device.testingStatus}
              onChange={(e) => updateDevice(device.id, { testingStatus: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200"
            />
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 block mb-0.5">Installation Notes</label>
            <textarea
              rows={2}
              value={device.remarks}
              onChange={(e) => updateDevice(device.id, { remarks: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-slate-200 text-xs resize-none"
            />
          </div>
          <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>Data Source:</span>
            <span className="text-cyan-400 font-bold">{device.dataSource}</span>
          </div>
        </div>
      </div>

      {/* Open Corresponding Subsystem Simulator */}
      <button
        onClick={() => openDeviceInSimulator(device)}
        className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
      >
        <Sliders className="w-4 h-4" />
        <span>OPEN IN SUBSYSTEM SIMULATOR</span>
      </button>
    </div>
  );
};
