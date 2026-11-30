import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  Download,
  Upload,
  Eye,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  Trash2,
  RotateCcw,
  Sparkles,
  FileSpreadsheet,
  FileCode,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useELVStore } from '../store/useELVStore';
import { useBuildingStore } from '../store/useBuildingStore';
import { ELV_SYSTEMS_LIST } from '../data/systems';
import { DEVICE_TYPES } from '../data/deviceTypes';
import { FLOORS_DATA } from '../data/floors';
import { ELVDeviceData, InstallationStatus } from '../types/device.types';
import { ELVSystemId } from '../types/system.types';
import { FloorId } from '../types/floor';

export const DeviceRegister: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const deleteDevice = useELVStore((s) => s.deleteDevice);
  const updateDevice = useELVStore((s) => s.updateDevice);
  const importDevices = useELVStore((s) => s.importDevices);
  const resetToDemoData = useELVStore((s) => s.resetToDemoData);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);

  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  // Table controls state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSystem, setSelectedSystem] = useState<string>('all');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'id' | 'floor' | 'system' | 'status'>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // File upload input ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  // Filter & sort logic
  const filteredDevices = useMemo(() => {
    return devices
      .filter((d) => {
        // Search text
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const match =
            d.id.toLowerCase().includes(q) ||
            d.name.toLowerCase().includes(q) ||
            d.zone.toLowerCase().includes(q) ||
            d.location.toLowerCase().includes(q) ||
            d.manufacturer.toLowerCase().includes(q) ||
            d.model.toLowerCase().includes(q);
          if (!match) return false;
        }
        // Filter system
        if (selectedSystem !== 'all' && d.system !== selectedSystem) {
          return false;
        }
        // Filter floor
        if (selectedFloor !== 'all' && d.floorId !== selectedFloor) {
          return false;
        }
        // Filter status
        if (selectedStatus !== 'all' && d.installationStatus !== selectedStatus) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'id') comparison = a.id.localeCompare(b.id);
        if (sortBy === 'floor') comparison = a.floorId.localeCompare(b.floorId);
        if (sortBy === 'system') comparison = a.system.localeCompare(b.system);
        if (sortBy === 'status') comparison = a.installationStatus.localeCompare(b.installationStatus);
        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [devices, searchQuery, selectedSystem, selectedFloor, selectedStatus, sortBy, sortDirection]);

  // Navigate directly to 3D View and highlight device
  const handleViewIn3D = (device: ELVDeviceData) => {
    setSelectedFloorId(device.floorId);
    setSelectedDeviceId(device.id);
    setActiveViewMode('3d_viewer');
  };

  // Export to JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(devices, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `MAA-T3-ELV-DEVICES-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'id',
      'system',
      'deviceType',
      'name',
      'floorId',
      'zone',
      'location',
      'mountingType',
      'mountingHeight',
      'posX',
      'posY',
      'posZ',
      'manufacturer',
      'model',
      'serialNumber',
      'panelReference',
      'loopNumber',
      'deviceAddress',
      'installationStatus',
      'testingStatus',
      'commissioningStatus',
      'drawingReference',
      'dataSource',
    ];

    const rows = devices.map((d) => [
      `"${d.id}"`,
      `"${d.system}"`,
      `"${d.deviceType}"`,
      `"${d.name.replace(/"/g, '""')}"`,
      `"${d.floorId}"`,
      `"${d.zone}"`,
      `"${d.location.replace(/"/g, '""')}"`,
      `"${d.mountingType}"`,
      d.mountingHeight,
      d.position.x,
      d.position.y,
      d.position.z,
      `"${d.manufacturer}"`,
      `"${d.model}"`,
      `"${d.serialNumber}"`,
      `"${d.panelReference}"`,
      `"${d.loopNumber}"`,
      `"${d.deviceAddress}"`,
      `"${d.installationStatus}"`,
      `"${d.testingStatus}"`,
      `"${d.commissioningStatus}"`,
      `"${d.drawingReference}"`,
      `"${d.dataSource}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodedUri);
    downloadAnchor.setAttribute('download', `MAA-T3-ELV-DEVICES-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON / CSV Handler with Validation
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;

        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          if (!Array.isArray(parsed)) {
            throw new Error('Invalid JSON format: Expected an array of device objects.');
          }

          // Validate device items
          const validated: ELVDeviceData[] = parsed.map((item, idx) => {
            if (!item.id || !item.system || !item.floorId) {
              throw new Error(`Device at index ${idx} missing required fields (id, system, floorId).`);
            }
            return {
              ...item,
              position: item.position || { x: 0, y: 1.5, z: 0 },
              installationStatus: item.installationStatus || 'Not Installed',
              dataSource: 'IMPORTED_JSON',
            };
          });

          importDevices(validated, false);
          setImportSuccess(`Successfully imported ${validated.length} devices from JSON.`);
        } else {
          throw new Error('Supported formats: .json. Please upload a valid JSON device file.');
        }
      } catch (err: any) {
        setImportError(err.message || 'Failed to parse device file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const getStatusBadge = (status: InstallationStatus) => {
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
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem-4.5rem)] bg-[#080c14] overflow-hidden select-none">
      {/* Top Header & Action Controls Bar */}
      <div className="p-4 border-b border-slate-800 bg-[#0a0f1d] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
              ELV Equipment Register & Asset Database
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              Terminal 3 Renovation • {filteredDevices.length} matching / {devices.length} total components
            </span>
          </div>
        </div>

        {/* Import/Export & Reset Buttons */}
        <div className="flex items-center gap-2">
          {/* JSON Export */}
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/50 text-xs font-mono text-slate-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            Export JSON
          </button>

          {/* CSV Export */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/50 text-xs font-mono text-slate-200 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            Export CSV
          </button>

          {/* Import JSON Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/80 border border-cyan-700 hover:bg-cyan-900/60 text-xs font-mono text-cyan-300 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".json"
            className="hidden"
          />

          {/* Reset Demo Data */}
          <button
            onClick={resetToDemoData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors"
            title="Reset to Initial Demonstration Devices"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
        </div>
      </div>

      {/* Notifications Banner */}
      {importError && (
        <div className="px-4 py-2 bg-rose-950/80 border-b border-rose-800 text-rose-200 text-xs flex items-center justify-between font-mono">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            {importError}
          </span>
          <button onClick={() => setImportError(null)}>✕</button>
        </div>
      )}
      {importSuccess && (
        <div className="px-4 py-2 bg-emerald-950/80 border-b border-emerald-800 text-emerald-200 text-xs flex items-center justify-between font-mono">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {importSuccess}
          </span>
          <button onClick={() => setImportSuccess(null)}>✕</button>
        </div>
      )}

      {/* Filter and Search Controls Toolbar */}
      <div className="p-3 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search box */}
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, name, zone, model..."
              className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1 text-xs text-slate-200 placeholder-slate-500 font-mono focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* System filter */}
          <select
            value={selectedSystem}
            onChange={(e) => setSelectedSystem(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-mono"
          >
            <option value="all">All 6 Systems</option>
            {ELV_SYSTEMS_LIST.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          {/* Floor filter */}
          <select
            value={selectedFloor}
            onChange={(e) => setSelectedFloor(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-mono"
          >
            <option value="all">All 5 Levels</option>
            {FLOORS_DATA.map((f) => (
              <option key={f.id} value={f.id}>
                {f.code} • {f.name}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-mono"
          >
            <option value="all">All Installation Statuses</option>
            <option value="Not Installed">Not Installed</option>
            <option value="Installed">Installed</option>
            <option value="Connected">Connected</option>
            <option value="Tested">Tested</option>
            <option value="Commissioned">Commissioned</option>
          </select>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-slate-200 font-mono"
          >
            <option value="id">Device ID</option>
            <option value="floor">Floor Level</option>
            <option value="system">ELV System</option>
            <option value="status">Status</option>
          </select>
          <button
            onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
            className="p-1 rounded bg-slate-900 border border-slate-700 hover:text-cyan-300"
            title="Toggle Sort Direction"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Asset Table */}
      <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-slate-800">
        <table className="w-full text-left text-xs text-slate-300 border-collapse">
          <thead className="bg-[#0a0f1d] text-slate-400 uppercase font-mono text-[10px] tracking-wider sticky top-0 z-10 border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-3">Device ID</th>
              <th className="py-2.5 px-3">System</th>
              <th className="py-2.5 px-3">Device Name & Type</th>
              <th className="py-2.5 px-3">Floor</th>
              <th className="py-2.5 px-3">Zone & Sector</th>
              <th className="py-2.5 px-3">Mounting</th>
              <th className="py-2.5 px-3">Coordinates (X,Y,Z)</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
            {filteredDevices.map((device) => {
              const sysMeta = ELV_SYSTEMS_LIST.find((s) => s.id === device.system);
              const floorMeta = FLOORS_DATA.find((f) => f.id === device.floorId);

              return (
                <tr
                  key={device.id}
                  className="hover:bg-slate-900/60 transition-colors group cursor-pointer"
                  onClick={() => handleViewIn3D(device)}
                >
                  {/* ID */}
                  <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: sysMeta?.color }}
                      />
                      <span>{device.id}</span>
                    </div>
                  </td>

                  {/* System */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-bold"
                      style={{
                        backgroundColor: `${sysMeta?.color}20`,
                        color: sysMeta?.color,
                        border: `1px solid ${sysMeta?.color}40`,
                      }}
                    >
                      {sysMeta?.shortCode}
                    </span>
                  </td>

                  {/* Name & Type */}
                  <td className="py-2.5 px-3 font-sans text-xs">
                    <div className="font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {device.name}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {device.manufacturer} • {device.model}
                    </div>
                  </td>

                  {/* Floor */}
                  <td className="py-2.5 px-3 whitespace-nowrap text-cyan-300">
                    {floorMeta?.code}
                  </td>

                  {/* Zone & Location */}
                  <td className="py-2.5 px-3 text-slate-300">
                    <div className="font-bold text-slate-200">{device.zone}</div>
                    <div className="text-[10px] text-slate-500 line-clamp-1">{device.location}</div>
                  </td>

                  {/* Mounting */}
                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-400">
                    {device.mountingType} ({device.mountingHeight}m)
                  </td>

                  {/* 3D Coordinates */}
                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-400 font-mono">
                    [{device.position.x}, {device.position.y}, {device.position.z}]
                  </td>

                  {/* Status Badge */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadge(
                        device.installationStatus
                      )}`}
                    >
                      {device.installationStatus}
                    </span>
                  </td>

                  {/* Actions: View in 3D & Delete */}
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleViewIn3D(device)}
                        className="px-2 py-1 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-300 text-[10px] font-mono flex items-center gap-1 transition-colors"
                        title="Highlight in 3D Building"
                      >
                        <ExternalLink className="w-3 h-3" />
                        3D View
                      </button>
                      <button
                        onClick={() => deleteDevice(device.id)}
                        className="p-1 rounded hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Delete Device"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
  );
};
