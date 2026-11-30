import React, { useState } from 'react';
import {
  Split,
  Minimize2,
  Grid,
  Tag,
  Box,
  Columns,
  LayoutGrid,
  Layers,
  Eye,
  Sliders,
  HelpCircle,
  Camera,
  Compass,
} from 'lucide-react';
import { useBuildingStore, CameraPreset } from '../../store/useBuildingStore';

export const ControlsOverlay: React.FC = () => {
  const isExploded = useBuildingStore((s) => s.isExploded);
  const toggleExploded = useBuildingStore((s) => s.toggleExploded);
  const explosionMultiplier = useBuildingStore((s) => s.explosionMultiplier);
  const setExplosionMultiplier = useBuildingStore((s) => s.setExplosionMultiplier);

  const wireframeMode = useBuildingStore((s) => s.wireframeMode);
  const toggleWireframe = useBuildingStore((s) => s.toggleWireframe);

  const showGrid = useBuildingStore((s) => s.showGrid);
  const toggleGrid = useBuildingStore((s) => s.toggleGrid);

  const showLabels = useBuildingStore((s) => s.showLabels);
  const toggleLabels = useBuildingStore((s) => s.toggleLabels);

  const showColumns = useBuildingStore((s) => s.showColumns);
  const toggleColumns = useBuildingStore((s) => s.toggleColumns);

  const showPartitions = useBuildingStore((s) => s.showPartitions);
  const togglePartitions = useBuildingStore((s) => s.togglePartitions);

  const showCeiling = useBuildingStore((s) => s.showCeiling);
  const toggleCeiling = useBuildingStore((s) => s.toggleCeiling);

  const transparentWalls = useBuildingStore((s) => s.transparentWalls);
  const toggleTransparentWalls = useBuildingStore((s) => s.toggleTransparentWalls);

  const cameraPreset = useBuildingStore((s) => s.cameraPreset);
  const setCameraPreset = useBuildingStore((s) => s.setCameraPreset);

  const [showHelp, setShowHelp] = useState(false);

  const cameraPresets: { id: CameraPreset; label: string }[] = [
    { id: 'iso', label: 'ISO' },
    { id: 'top', label: 'TOP (PLAN)' },
    { id: 'front', label: 'FRONT (ELEV)' },
    { id: 'side', label: 'SIDE' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between z-10 select-none">
      {/* Top Floating Controls Bar */}
      <div className="flex items-center justify-between w-full pointer-events-auto">
        {/* Left: Camera Angle Presets */}
        <div className="flex items-center gap-1 p-1 bg-[#0a0f1d]/85 backdrop-blur-md border border-slate-800 rounded-lg shadow-xl">
          <span className="text-[10px] font-mono font-bold text-slate-500 px-2 flex items-center gap-1">
            <Camera className="w-3 h-3 text-cyan-400" /> CAM
          </span>
          {cameraPresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => setCameraPreset(preset.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold tracking-wider transition-all cursor-pointer ${
                cameraPreset === preset.id
                  ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Right: Quick Viewport Layer Toggles */}
        <div className="flex items-center gap-1 p-1 bg-[#0a0f1d]/85 backdrop-blur-md border border-slate-800 rounded-lg shadow-xl">
          <button
            onClick={toggleWireframe}
            className={`p-1.5 rounded text-xs transition-all cursor-pointer ${
              wireframeMode ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Toggle Wireframe Mode"
          >
            <Box className="w-4 h-4" />
          </button>

          <button
            onClick={toggleGrid}
            className={`p-1.5 rounded text-xs transition-all cursor-pointer ${
              showGrid ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Toggle Ground Engineering Grid"
          >
            <Grid className="w-4 h-4" />
          </button>

          <button
            onClick={toggleLabels}
            className={`p-1.5 rounded text-xs transition-all cursor-pointer ${
              showLabels ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Toggle 3D Floor Labels"
          >
            <Tag className="w-4 h-4" />
          </button>

          <button
            onClick={toggleColumns}
            className={`p-1.5 rounded text-xs transition-all cursor-pointer ${
              showColumns ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Toggle Structural Columns"
          >
            <Columns className="w-4 h-4" />
          </button>

          <button
            onClick={togglePartitions}
            className={`p-1.5 rounded text-xs transition-all cursor-pointer ${
              showPartitions ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Toggle Interior Partitions"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          <button
            onClick={toggleCeiling}
            className={`p-1.5 rounded text-xs transition-all cursor-pointer ${
              showCeiling ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Toggle Ceiling Grid & MEP Trays"
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            onClick={toggleTransparentWalls}
            className={`p-1.5 rounded text-xs transition-all cursor-pointer ${
              transparentWalls ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Toggle Facade Glass Transparency"
          >
            <Eye className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-slate-800 mx-0.5" />

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-1.5 rounded text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-all cursor-pointer"
            title="Viewport Controls Guide"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Modal / Tooltip for Navigation Help */}
      {showHelp && (
        <div className="self-center p-4 rounded-xl bg-slate-900/95 backdrop-blur-md border border-cyan-500/40 text-slate-200 text-xs shadow-2xl pointer-events-auto max-w-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-cyan-400" /> 3D Viewport Controls
            </span>
            <button
              onClick={() => setShowHelp(false)}
              className="text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="space-y-1.5 font-mono text-[11px] text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-400">Orbit / Rotate:</span>
              <span className="text-cyan-300">Left Click + Drag</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Pan Camera:</span>
              <span className="text-cyan-300">Right Click + Drag</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Zoom In/Out:</span>
              <span className="text-cyan-300">Scroll Wheel / Pinch</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Select Floor:</span>
              <span className="text-cyan-300">Click Slab / 3D Label</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Deselect / Reset:</span>
              <span className="text-cyan-300">Click empty background</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Floating Bar: Explode Slider Controls */}
      <div className="flex items-center justify-center w-full pointer-events-auto">
        <div className="flex items-center gap-3 px-4 py-2 bg-[#0a0f1d]/90 backdrop-blur-md border border-slate-800 rounded-xl shadow-2xl">
          <button
            onClick={toggleExploded}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider transition-all cursor-pointer ${
              isExploded
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-cyan-300'
            }`}
          >
            {isExploded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>ASSEMBLE VIEW</span>
              </>
            ) : (
              <>
                <Split className="w-3.5 h-3.5" />
                <span>EXPLODE BUILDING</span>
              </>
            )}
          </button>

          {isExploded && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <span className="text-[10px] font-mono text-slate-400">SPACING:</span>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={explosionMultiplier}
                onChange={(e) => setExplosionMultiplier(parseFloat(e.target.value))}
                className="w-24 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <span className="text-[10px] font-mono text-cyan-300 w-8 text-right">
                {explosionMultiplier.toFixed(1)}x
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
