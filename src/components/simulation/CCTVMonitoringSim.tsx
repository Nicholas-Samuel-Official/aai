import React, { useMemo, useState } from 'react';
import {
  Camera,
  Eye,
  Grid,
  Move,
  PowerOff,
  RotateCcw,
  ZoomIn,
} from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useBuildingStore } from '../../store/useBuildingStore';
import { VirtualCameraFeed } from './VirtualCameraFeed';

type GridMode = 4 | 9 | 16;
type CameraCategoryFilter = 'all' | 'cctv_bullet' | 'cctv_dome' | 'cctv_ptz';

export const CCTVMonitoringSim: React.FC = () => {
  const devices = useELVStore((s) => s.devices);
  const selectedDeviceId = useELVStore((s) => s.selectedDeviceId);
  const setSelectedDeviceId = useELVStore((s) => s.setSelectedDeviceId);
  const setActiveViewMode = useELVStore((s) => s.setActiveViewMode);
  const setSelectedFloorId = useBuildingStore((s) => s.setSelectedFloorId);

  const deviceStates = useSimulationStore((s) => s.deviceStates);
  const toggleCameraOffline = useSimulationStore((s) => s.toggleCameraOffline);
  const setCameraPTZ = useSimulationStore((s) => s.setCameraPTZ);

  const [gridMode, setGridMode] = useState<GridMode>(4);
  const [categoryFilter, setCategoryFilter] = useState<CameraCategoryFilter>('all');

  const cctvDevices = useMemo(() => {
    return devices.filter((d) => {
      if (d.system !== 'cctv') return false;
      if (categoryFilter !== 'all' && d.deviceType !== categoryFilter) return false;
      return true;
    });
  }, [devices, categoryFilter]);

  const [activeCamId, setActiveCamId] = useState<string>(
    selectedDeviceId && cctvDevices.some((c) => c.id === selectedDeviceId)
      ? selectedDeviceId
      : cctvDevices[0]?.id || 'CCTV-L3-PTZ-01'
  );

  const selectedCamera =
    cctvDevices.find((c) => c.id === activeCamId) || cctvDevices[0];
  const selectedRt = selectedCamera ? deviceStates[selectedCamera.id] : undefined;

  const visibleGridCameras = cctvDevices.slice(0, gridMode);

  const handleSelectCamera = (camId: string) => {
    setActiveCamId(camId);
    setSelectedDeviceId(camId);
  };

  const handleLocateIn3D = (camId: string, floorId: any) => {
    setSelectedFloorId(floorId);
    setSelectedDeviceId(camId);
    setActiveViewMode('3d_viewer');
  };

  return (
    <div className="space-y-4">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-cyan-500/30">
        <div className="flex items-center gap-2.5">
          <Camera className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              Virtual Terminal CCTV Matrix ({cctvDevices.length} Demo Cameras)
            </h3>
            <p className="text-[10px] font-mono text-slate-400">
              Virtual 3D conceptual feeds · High-res active spotlight + cached secondary grid tiles
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* Category Filters */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
            {[
              { id: 'all', label: 'ALL' },
              { id: 'cctv_bullet', label: 'BULLET' },
              { id: 'cctv_dome', label: 'DOME' },
              { id: 'cctv_ptz', label: 'PTZ' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id as CameraCategoryFilter)}
                className={`px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* 4 / 9 / 16 Grid Selector */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
            <Grid className="w-3.5 h-3.5 text-cyan-400 mx-1.5" />
            {([4, 9, 16] as GridMode[]).map((g) => (
              <button
                key={g}
                onClick={() => setGridMode(g)}
                className={`px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer ${
                  gridMode === g
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {g}-VIEW
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Left Grid, Right Selected Spotlight + PTZ & Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Multi-View Camera Grid */}
        <div className="lg:col-span-8">
          <div
            className={`grid gap-2.5 ${
              gridMode === 4
                ? 'grid-cols-2'
                : gridMode === 9
                ? 'grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {visibleGridCameras.map((cam, idx) => {
              const rt = deviceStates[cam.id];
              const isSelected = selectedCamera?.id === cam.id;
              const isOnline = rt?.online ?? true;
              // Limit live WebGL rendering to selected camera + first 2 primary tiles (paused/cached for rest)
              const useLiveWebGL = isSelected || (gridMode === 4 && idx < 3);

              return (
                <div
                  key={cam.id}
                  onClick={() => handleSelectCamera(cam.id)}
                  className={`relative aspect-video rounded-xl overflow-hidden border cursor-pointer transition-all bg-[#070f1d] ${
                    isSelected
                      ? 'border-cyan-400 ring-2 ring-cyan-400/40'
                      : !isOnline
                      ? 'border-rose-500/70'
                      : 'border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <VirtualCameraFeed
                    cameraDevice={cam}
                    isPrimaryHighRes={false}
                    isLiveWebGL={useLiveWebGL}
                    isOnline={isOnline}
                    panDeg={rt?.panDeg ?? 0}
                    tiltDeg={rt?.tiltDeg ?? -15}
                    zoomLevel={rt?.zoomLevel ?? 1}
                  />

                  {/* Camera Overlay HUD */}
                  <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between pointer-events-none">
                    <span className="px-1.5 py-0.5 rounded bg-slate-950/85 text-[9px] font-mono font-bold text-cyan-300 border border-slate-800">
                      {cam.id}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold ${
                        isOnline ? 'bg-emerald-950/90 text-emerald-400' : 'bg-rose-950/90 text-rose-300'
                      }`}
                    >
                      {isOnline ? (useLiveWebGL ? 'LIVE 3D' : 'CACHED') : 'OFFLINE'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Camera High-Res Spotlight + PTZ + Info */}
        <div className="lg:col-span-4 space-y-3">
          {selectedCamera && (
            <div className="p-4 rounded-xl bg-slate-900/85 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-cyan-300">
                  SPOTLIGHT FEED · {selectedCamera.id}
                </span>
                <button
                  onClick={() => handleLocateIn3D(selectedCamera.id, selectedCamera.floorId)}
                  className="text-[10px] font-mono text-cyan-400 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Highlight in 3D
                </button>
              </div>

              <div className="aspect-video rounded-lg overflow-hidden border border-cyan-500/40 bg-[#070f1d]">
                <VirtualCameraFeed
                  cameraDevice={selectedCamera}
                  isPrimaryHighRes={true}
                  isLiveWebGL={true}
                  isOnline={selectedRt?.online ?? true}
                  panDeg={selectedRt?.panDeg ?? 0}
                  tiltDeg={selectedRt?.tiltDeg ?? -15}
                  zoomLevel={selectedRt?.zoomLevel ?? 1}
                />
              </div>

              <div className="text-xs space-y-1 font-mono">
                <div className="font-sans font-bold text-white text-sm">{selectedCamera.name}</div>
                <div className="text-[11px] text-slate-400">
                  Type: <span className="text-cyan-300">{selectedCamera.deviceType.replace('cctv_', '').toUpperCase()}</span> · Zone: <span className="text-slate-200">{selectedCamera.zone}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Model: {selectedCamera.manufacturer} {selectedCamera.model}
                </div>
                <div className="text-[11px] text-slate-400">
                  Address: {selectedCamera.deviceAddress} · Floor: {selectedCamera.floorId}
                </div>
              </div>

              {/* Camera Offline Simulation Toggle */}
              <button
                onClick={() => toggleCameraOffline(selectedCamera.id)}
                className={`w-full py-2 rounded-lg font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer border ${
                  selectedRt?.online === false
                    ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                    : 'bg-rose-950/80 border-rose-500/60 text-rose-300'
                }`}
              >
                <PowerOff className="w-3.5 h-3.5" />
                {selectedRt?.online === false
                  ? 'RESTORE CAMERA STREAM'
                  : 'SIMULATE CAMERA OFFLINE EVENT'}
              </button>

              {/* PTZ Controls (Active for PTZ devices, disabled notice for Fixed/Dome) */}
              <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="flex items-center gap-1.5 font-bold text-slate-200">
                    <Move className="w-3.5 h-3.5 text-cyan-400" />
                    PTZ Telemetry Controls
                  </span>
                  {selectedCamera.deviceType !== 'cctv_ptz' && (
                    <span className="text-[9px] text-slate-500">Fixed Optical Lens</span>
                  )}
                </div>

                {selectedCamera.deviceType === 'cctv_ptz' ? (
                  <div className="space-y-2 text-[10px] font-mono">
                    <div>
                      <div className="flex justify-between text-slate-400">
                        <span>Pan Angle</span>
                        <span className="text-cyan-300">{selectedRt?.panDeg ?? 0}°</span>
                      </div>
                      <input
                        type="range"
                        min={-120}
                        max={120}
                        step={5}
                        value={selectedRt?.panDeg ?? 0}
                        onChange={(e) =>
                          setCameraPTZ(
                            selectedCamera.id,
                            parseInt(e.target.value, 10),
                            selectedRt?.tiltDeg ?? -15,
                            selectedRt?.zoomLevel ?? 1
                          )
                        }
                        className="w-full accent-cyan-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-400">
                        <span>Tilt Angle</span>
                        <span className="text-cyan-300">{selectedRt?.tiltDeg ?? -15}°</span>
                      </div>
                      <input
                        type="range"
                        min={-60}
                        max={10}
                        step={5}
                        value={selectedRt?.tiltDeg ?? -15}
                        onChange={(e) =>
                          setCameraPTZ(
                            selectedCamera.id,
                            selectedRt?.panDeg ?? 0,
                            parseInt(e.target.value, 10),
                            selectedRt?.zoomLevel ?? 1
                          )
                        }
                        className="w-full accent-cyan-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-400">
                        <span className="flex items-center gap-1"><ZoomIn className="w-3 h-3" /> Optical Zoom</span>
                        <span className="text-cyan-300">{(selectedRt?.zoomLevel ?? 1).toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={4}
                        step={0.2}
                        value={selectedRt?.zoomLevel ?? 1}
                        onChange={(e) =>
                          setCameraPTZ(
                            selectedCamera.id,
                            selectedRt?.panDeg ?? 0,
                            selectedRt?.tiltDeg ?? -15,
                            parseFloat(e.target.value)
                          )
                        }
                        className="w-full accent-cyan-400"
                      />
                    </div>
                    <button
                      onClick={() => setCameraPTZ(selectedCamera.id, 0, -15, 1)}
                      className="w-full py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Center Home PTZ
                    </button>
                  </div>
                ) : (
                  <p className="text-[10px] font-mono text-slate-500">
                    Select a PTZ camera (e.g. CCTV-L3-PTZ-01) to test interactive Pan/Tilt/Zoom controls.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
