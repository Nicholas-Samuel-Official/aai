import React, { useState } from 'react';
import { FileCode, Image, Info, Layers, Trash2, Upload, X } from 'lucide-react';
import { FLOORS_DATA } from '../../data/floors';
import { FloorId } from '../../types/floor';
import { useFloorModelStore } from '../../store/useFloorModelStore';

export const FloorManagerModal: React.FC = () => {
  const isOpen = useFloorModelStore((s) => s.isFloorManagerOpen);
  const setOpen = useFloorModelStore((s) => s.setFloorManagerOpen);
  const customModels = useFloorModelStore((s) => s.customModels);
  const underlays = useFloorModelStore((s) => s.underlays);
  const setCustomModel = useFloorModelStore((s) => s.setCustomModel);
  const updateCustomModel = useFloorModelStore((s) => s.updateCustomModel);
  const removeCustomModel = useFloorModelStore((s) => s.removeCustomModel);
  const setUnderlay = useFloorModelStore((s) => s.setUnderlay);
  const updateUnderlay = useFloorModelStore((s) => s.updateUnderlay);
  const removeUnderlay = useFloorModelStore((s) => s.removeUnderlay);

  const [selectedFloorId, setSelectedFloorId] = useState<FloorId>('l3_departure');

  if (!isOpen) return null;

  const activeFloor = FLOORS_DATA.find((f) => f.id === selectedFloorId) || FLOORS_DATA[3];
  const model = customModels[selectedFloorId];
  const underlay = underlays[selectedFloorId];

  const handleModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb';
    const objectUrl = URL.createObjectURL(file);
    setCustomModel({
      floorId: selectedFloorId,
      fileName: file.name,
      objectUrl,
      format: ext,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0,
      rotationYDeg: 0,
      replaceProceduralInterior: true,
      visible: true,
    });
    e.target.value = '';
  };

  const handleUnderlayUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const imageUrl = URL.createObjectURL(file);
    setUnderlay({
      floorId: selectedFloorId,
      fileName: file.name,
      imageUrl,
      widthMeters: activeFloor.dimensions.width,
      lengthMeters: activeFloor.dimensions.length,
      opacity: 0.65,
      offsetX: 0,
      offsetZ: 0,
      visible: true,
    });
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm select-none">
      <div className="w-full max-w-3xl rounded-2xl bg-white border border-[#D8DEE8] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-4 border-b border-[#D8DEE8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-bold text-[#172033]">
                Floor Plan &amp; Local 3D Geometry Import
              </h3>
              <p className="text-xs text-[#64748B]">
                Local browser-only import • Drawings never leave your device
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg hover:bg-[#F5F7FA] text-[#64748B] hover:text-[#172033] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {FLOORS_DATA.map((fl) => (
              <button
                key={fl.id}
                onClick={() => setSelectedFloorId(fl.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold text-xs cursor-pointer border ${
                  selectedFloorId === fl.id
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[#F5F7FA] text-[#172033] border-[#D8DEE8]'
                }`}
              >
                Level {fl.levelNumber}: {fl.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F5F7FA] border border-[#D8DEE8] space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#172033]">
                <FileCode className="w-4 h-4 text-[#2563EB]" />
                <span>3D Floor Model (.GLB / .GLTF)</span>
              </div>
              <p className="text-xs text-[#64748B]">
                Load an approved GLB/GLTF architectural file for <strong>{activeFloor.name}</strong>.
              </p>

              <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Import .GLB / .GLTF</span>
                <input type="file" accept=".glb,.gltf" onChange={handleModelUpload} className="hidden" />
              </label>

              {model && (
                <div className="p-3 rounded-lg bg-white border border-[#D8DEE8] space-y-2 text-[11px]">
                  <div className="flex items-center justify-between text-[#16A34A] font-semibold">
                    <span className="truncate">{model.fileName}</span>
                    <button onClick={() => removeCustomModel(selectedFloorId)} className="text-[#DC2626] cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[#64748B]">
                      Scale: {model.scale.toFixed(2)}
                      <input type="range" min={0.1} max={5} step={0.05} value={model.scale} onChange={(e) => updateCustomModel(selectedFloorId, { scale: parseFloat(e.target.value) })} className="w-full accent-[#2563EB]" />
                    </label>
                    <label className="text-[#64748B]">
                      Rotation: {model.rotationYDeg}°
                      <input type="range" min={-180} max={180} step={5} value={model.rotationYDeg} onChange={(e) => updateCustomModel(selectedFloorId, { rotationYDeg: parseInt(e.target.value, 10) })} className="w-full accent-[#2563EB]" />
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-[#172033] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={model.replaceProceduralInterior}
                      onChange={(e) => updateCustomModel(selectedFloorId, { replaceProceduralInterior: e.target.checked })}
                      className="accent-[#2563EB]"
                    />
                    Replace conceptual interior on this floor
                  </label>
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#F5F7FA] border border-[#D8DEE8] space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#172033]">
                <Image className="w-4 h-4 text-[#F59E0B]" />
                <span>Floor-Plan Image Underlay</span>
              </div>
              <p className="text-xs text-[#64748B]">
                Place a PNG/JPG/SVG drawing underlay onto the <strong>{activeFloor.name}</strong> floor slab.
              </p>

              <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#D8DEE8] text-[#172033] text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Import Floor-Plan Image</span>
                <input type="file" accept="image/*" onChange={handleUnderlayUpload} className="hidden" />
              </label>

              {underlay && (
                <div className="p-3 rounded-lg bg-white border border-[#D8DEE8] space-y-2 text-[11px]">
                  <div className="flex items-center justify-between text-[#172033] font-semibold">
                    <span className="truncate">{underlay.fileName}</span>
                    <button onClick={() => removeUnderlay(selectedFloorId)} className="text-[#DC2626] cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <label className="block text-[#64748B]">
                    Opacity: {Math.round(underlay.opacity * 100)}%
                    <input type="range" min={0.1} max={1} step={0.05} value={underlay.opacity} onChange={(e) => updateUnderlay(selectedFloorId, { opacity: parseFloat(e.target.value) })} className="w-full accent-[#2563EB]" />
                  </label>
                </div>
              )}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E40AF] space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <Info className="w-4 h-4" />
              <span>Supported Local Architectural Formats</span>
            </div>
            <p>
              Convert approved IFC or DXF/DWG drawings locally to compressed <code>.glb</code> or PNG/SVG underlays before importing above.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
