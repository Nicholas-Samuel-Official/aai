import React from 'react';
import { Settings2, X, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import { useELVStore } from '../../store/useELVStore';

interface FireAlarmConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FireAlarmConfigModal: React.FC<FireAlarmConfigModalProps> = ({
  isOpen,
  onClose,
}) => {
  const fireAlarmConfig = useELVStore((s) => s.fireAlarmConfig);
  const updateFireAlarmConfig = useELVStore((s) => s.updateFireAlarmConfig);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none">
      <div className="w-full max-w-lg bg-[#0d1322] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-950/80 border border-orange-700/60 flex items-center justify-center text-orange-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Project Fire Alarm & VESDA Specification Reference
              </h3>
              <p className="text-[11px] font-mono text-cyan-400">
                MAA Terminal 3 Renovation • Design Parameters
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs">
          {/* Engineering Disclaimer */}
          <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/40 text-amber-200/90 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed text-[11px]">
              <strong className="text-amber-300">Design Reference Notice:</strong> These settings represent project-specific design guidelines provided for MAA Terminal 3 Phase 2. They serve as visualization reference parameters only and do not replace statutory fire authority calculations or site-approved drawings.
            </div>
          </div>

          {/* Configurable Parameters */}
          <div className="space-y-3 font-mono">
            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                Detector Reference Radius (m)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  step="0.5"
                  min="1.0"
                  max="10.0"
                  value={fireAlarmConfig.referenceRadiusMeters}
                  onChange={(e) =>
                    updateFireAlarmConfig({
                      referenceRadiusMeters: parseFloat(e.target.value) || 3.0,
                    })
                  }
                  className="w-32 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-cyan-300 text-sm font-bold"
                />
                <span className="text-slate-400 text-xs font-sans">
                  Standard smoke detector spacing reference radius (default: 3.0m).
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                Ceiling Height Threshold (m)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  step="0.5"
                  min="2.0"
                  max="15.0"
                  value={fireAlarmConfig.ceilingHeightThresholdMeters}
                  onChange={(e) =>
                    updateFireAlarmConfig({
                      ceilingHeightThresholdMeters: parseFloat(e.target.value) || 3.0,
                    })
                  }
                  className="w-32 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-cyan-300 text-sm font-bold"
                />
                <span className="text-slate-400 text-xs font-sans">
                  Height above which point detection is supplemented with VESDA.
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                VESDA Designation Instruction
              </label>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <input
                  type="checkbox"
                  id="vesdaRequired"
                  checked={fireAlarmConfig.vesdaRequiredAboveThreshold}
                  onChange={(e) =>
                    updateFireAlarmConfig({
                      vesdaRequiredAboveThreshold: e.target.checked,
                    })
                  }
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer"
                />
                <label htmlFor="vesdaRequired" className="text-slate-200 text-xs cursor-pointer font-sans">
                  Designate high-volume airport halls (&gt; 3.0m ceiling) for VESDA aspirating pipe networks.
                </label>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                Specification Reference Notes
              </label>
              <textarea
                rows={3}
                value={fireAlarmConfig.designNotes}
                onChange={(e) =>
                  updateFireAlarmConfig({ designNotes: e.target.value })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-slate-200 text-xs font-sans resize-none"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono transition-colors"
          >
            Save & Close Reference
          </button>
        </div>
      </div>
    </div>
  );
};
