import React, { useState } from 'react';
import {
  Camera,
  Columns,
  Eye,
  Gauge,
  Grid,
  HelpCircle,
  Layers,
  LayoutGrid,
  Tag,
} from 'lucide-react';
import { useBuildingStore, CameraPreset } from '../../store/useBuildingStore';
import { useGraphicsStore } from '../../store/useGraphicsStore';
import { GraphicsDebugPanel } from './GraphicsDebugPanel';
import { useViewportMetrics } from '../../utils/mobileDetect';

export const ControlsOverlay: React.FC = () => {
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

  const quality = useGraphicsStore((s) => s.quality);
  const showDebugPanel = useGraphicsStore((s) => s.showDebugPanel);
  const toggleDebugPanel = useGraphicsStore((s) => s.toggleDebugPanel);

  const [showHelp, setShowHelp] = useState(false);
  const [showMobileLegend, setShowMobileLegend] = useState(false);
  const { isLandscapeMobile } = useViewportMetrics();

  const cameraPresets: { id: CameraPreset; label: string }[] = [
    { id: 'iso', label: '3D Angle' },
    { id: 'top', label: 'Top Plan' },
    { id: 'front', label: 'Front' },
    { id: 'side', label: 'Side' },
  ];

  return (
    <div
      className={`absolute inset-0 pointer-events-none flex flex-col justify-between z-10 select-none ${
        isLandscapeMobile ? 'p-2' : 'p-2.5 sm:p-3.5'
      }`}
    >
      {/* Top Floating Bar */}
      <div className="flex flex-wrap items-center justify-between w-full pointer-events-auto gap-1.5 sm:gap-2">
        <div className="flex items-center gap-0.5 sm:gap-1 p-1 bg-[#FBF9F5]/95 border border-[#DDD5C5] rounded-lg shadow-sm overflow-x-auto max-w-full">
          <span className="hidden sm:flex text-[11px] font-display font-bold uppercase tracking-wider text-[#526075] px-2 items-center gap-1">
            <Camera className="w-3.5 h-3.5 text-[#13294B]" /> Camera
          </span>
          {cameraPresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => setCameraPreset(preset.id)}
              className={`px-2 sm:px-2.5 py-1 rounded text-[11px] sm:text-xs font-semibold cursor-pointer whitespace-nowrap ${
                cameraPreset === preset.id
                  ? 'bg-[#13294B] text-[#FBF9F5]'
                  : 'text-[#172235] hover:bg-[#EFE9DD]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1 p-1 bg-[#FBF9F5]/95 border border-[#DDD5C5] rounded-lg shadow-sm overflow-x-auto max-w-full">
          <button
            onClick={toggleGrid}
            className={`p-1.5 rounded cursor-pointer ${
              showGrid ? 'bg-[#13294B] text-[#EAB308]' : 'text-[#526075] hover:bg-[#EFE9DD]'
            }`}
            title="Toggle Ground Grid"
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={toggleLabels}
            className={`p-1.5 rounded cursor-pointer ${
              showLabels ? 'bg-[#13294B] text-[#EAB308]' : 'text-[#526075] hover:bg-[#EFE9DD]'
            }`}
            title="Toggle Floor Labels"
          >
            <Tag className="w-4 h-4" />
          </button>
          <button
            onClick={toggleColumns}
            className={`p-1.5 rounded cursor-pointer ${
              showColumns ? 'bg-[#13294B] text-[#EAB308]' : 'text-[#526075] hover:bg-[#EFE9DD]'
            }`}
            title="Toggle Structural Columns"
          >
            <Columns className="w-4 h-4" />
          </button>
          <button
            onClick={togglePartitions}
            className={`p-1.5 rounded cursor-pointer ${
              showPartitions ? 'bg-[#13294B] text-[#EAB308]' : 'text-[#526075] hover:bg-[#EFE9DD]'
            }`}
            title="Toggle Interior Rooms"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={toggleCeiling}
            className={`p-1.5 rounded cursor-pointer ${
              showCeiling ? 'bg-[#13294B] text-[#EAB308]' : 'text-[#526075] hover:bg-[#EFE9DD]'
            }`}
            title="Toggle Ceiling"
          >
            <Layers className="w-4 h-4" />
          </button>
          <button
            onClick={toggleTransparentWalls}
            className={`p-1.5 rounded cursor-pointer ${
              transparentWalls ? 'bg-[#13294B] text-[#EAB308]' : 'text-[#526075] hover:bg-[#EFE9DD]'
            }`}
            title="Toggle Glass Transparency"
          >
            <Eye className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-[#DDD5C5] mx-0.5" />

          <button
            onClick={toggleDebugPanel}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
              showDebugPanel
                ? 'bg-[#13294B] text-[#EAB308]'
                : 'text-[#172235] hover:bg-[#EFE9DD]'
            }`}
            title="Graphics Quality & FPS"
          >
            <Gauge className="w-3.5 h-3.5" />
            <span className="capitalize">{quality}</span>
          </button>

          <button
            onClick={() => setShowHelp((s) => !s)}
            className="p-1.5 rounded text-[#526075] hover:text-[#13294B] hover:bg-[#EFE9DD] cursor-pointer"
            title="Controls Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showHelp && (
        <div className="self-center p-4 rounded-xl bg-[#FBF9F5] border border-[#DDD5C5] text-xs text-[#172235] shadow-lg pointer-events-auto max-w-sm space-y-2">
          <div className="flex items-center justify-between font-display font-bold text-sm uppercase tracking-wide text-[#13294B]">
            <span>3D Terminal Controls</span>
            <button onClick={() => setShowHelp(false)} className="text-[#526075] cursor-pointer">✕</button>
          </div>
          <div className="space-y-1 text-[#526075]">
            <div><strong className="text-[#172235]">Rotate:</strong> Left-drag / 1-finger drag</div>
            <div><strong className="text-[#172235]">Pan / Zoom:</strong> Right-drag &amp; scroll / 2-finger pinch</div>
            <div><strong className="text-[#172235]">Inspect:</strong> Click or tap any floor or sensor</div>
          </div>
        </div>
      )}

      <GraphicsDebugPanel />

      {/* Clean Wayfinding Color Legend (collapsible on portrait & landscape phones) */}
      <div className="pointer-events-auto self-start flex flex-col items-start gap-1.5">
        <button
          type="button"
          onClick={() => setShowMobileLegend((s) => !s)}
          className={`${
            isLandscapeMobile ? 'inline-flex' : 'sm:hidden'
          } px-2.5 py-1 rounded-lg bg-[#FBF9F5]/95 border border-[#DDD5C5] shadow-sm text-[11px] font-semibold text-[#13294B] cursor-pointer`}
        >
          {showMobileLegend ? 'Hide Legend' : 'Sensor Legend'}
        </button>
        <div
          className={`${
            isLandscapeMobile
              ? showMobileLegend
                ? 'block'
                : 'hidden'
              : showMobileLegend
              ? 'block'
              : 'hidden sm:block'
          } bg-[#FBF9F5]/95 border border-[#DDD5C5] rounded-xl px-3 sm:px-3.5 py-2 sm:py-2.5 shadow-sm text-[11px]`}
        >
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-[#172235] font-medium">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" /> Fire Sensors</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#f97316]" /> VESDA Pipes</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#eab308]" /> Voice Speakers</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#06b6d4]" /> Cameras</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#13294B]" /> Door Readers</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Climate Sensors</span>
          </div>
        </div>
      </div>
    </div>
  );
};
