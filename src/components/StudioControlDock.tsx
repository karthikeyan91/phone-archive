import { useEffect, useRef } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileSpreadsheet,
  RotateCw,
  Unlock,
  Zap,
} from 'lucide-react';
import { FinishOption, IphoneModel, PhoneBrand } from '../data/iphones';
import { BRAND_META, BRAND_ORDER, getBrandForModel, getModelsForBrand } from '../data/allPhones';
import { getAdjacentModelId } from '../utils/iphoneDataHelpers';
import { CameraPresetId } from './Iphone3DStage';

interface StudioControlDockProps {
  model: IphoneModel;
  finish: FinishOption;
  cameraPreset: CameraPresetId;
  autoRotate: boolean;
  glyphsActive: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectBrand: (brand: PhoneBrand) => void;
  onSelectModel: (id: string) => void;
  onSelectFinish: (finishId: string) => void;
  onSelectCamera: (preset: CameraPresetId) => void;
  onToggleAutoRotate: () => void;
  onToggleGlyphs: () => void;
  onOpenSpecs: () => void;
  onUnlockOs: () => void;
}

const CAMERA_OPTIONS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'hero', label: '3/4' },
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'profile', label: 'Profile' },
  { id: 'camera', label: 'Cameras' },
];

export function StudioControlDock({
  model,
  finish,
  cameraPreset,
  autoRotate,
  glyphsActive,
  collapsed,
  onToggleCollapse,
  onSelectBrand,
  onSelectModel,
  onSelectFinish,
  onSelectCamera,
  onToggleAutoRotate,
  onToggleGlyphs,
  onOpenSpecs,
  onUnlockOs,
}: StudioControlDockProps) {
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);
  const activeBrand = getBrandForModel(model);
  const brandModels = getModelsForBrand(activeBrand);

  useEffect(() => {
    if (activeBtnRef.current && typeof activeBtnRef.current.scrollIntoView === 'function') {
      activeBtnRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [model.id]);

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(1120px,95vw)] flex flex-col items-center transition-transform duration-300 ease-out ${
        collapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand Zen Mode Tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show Controls' : 'Hide Controls'}
        className="mb-1.5 inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-medium text-[#374151] bg-white border border-[#DCE0E8] rounded-full shadow-xs hover:text-[#111318] hover:border-[#C5CCD6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            Show Controls
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            Hide Controls
          </>
        )}
      </button>

      {/* Main Dock Surface (Solid/RGBA, zero backdrop-filter over WebGL) */}
      <div className="w-full bg-white/96 border border-[#DCE0E8] rounded-2xl shadow-[0_14px_36px_rgba(15,23,42,0.10)] px-3.5 py-2.5 space-y-2">
        {/* Row 1: Brand Switcher + Brand-Scoped Generation Scrubber */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          {/* 4-Brand Segmented Switcher */}
          <div
            role="group"
            aria-label="Phone brand"
            className="flex items-center gap-0.5 p-0.5 bg-[#EEF0F4] rounded-lg shrink-0"
          >
            {BRAND_ORDER.map((b) => {
              const active = b === activeBrand;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => onSelectBrand(b)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#5A6070] hover:text-[#111318]'
                  }`}
                >
                  {BRAND_META[b].name}
                </button>
              );
            })}
          </div>

          <div className="hidden sm:block w-px h-5 bg-[#E4E6EB] shrink-0" />

          {/* Generation Scrubber for Active Brand */}
          <div className="flex-1 min-w-0 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectModel(getAdjacentModelId(model.id, -1))}
              aria-label={`Previous ${BRAND_META[activeBrand].lineupName} generation`}
              className="w-7 h-7 rounded-lg border border-[#E4E6EB] bg-[#F8F9FB] hover:bg-[#EEF0F4] text-[#111318] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              role="tablist"
              aria-label={`${BRAND_META[activeBrand].lineupName} generations`}
              className="flex-1 flex items-center gap-1 overflow-x-auto hide-scrollbar py-0.5"
            >
              {brandModels.map((item) => {
                const active = item.id === model.id;
                return (
                  <button
                    key={item.id}
                    ref={active ? activeBtnRef : null}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectModel(item.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#111318] text-white'
                        : 'text-[#4A5060] hover:bg-[#F1F3F6] hover:text-[#111318]'
                    }`}
                  >
                    {item.shortName}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSelectModel(getAdjacentModelId(model.id, 1))}
              aria-label={`Next ${BRAND_META[activeBrand].lineupName} generation`}
              className="w-7 h-7 rounded-lg border border-[#E4E6EB] bg-[#F8F9FB] hover:bg-[#EEF0F4] text-[#111318] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Color Finishes | Camera Presets | Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EEF0F4]">
          {/* Finishes */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5" role="group" aria-label="Color finishes">
              {model.finishes.map((opt) => {
                const active = opt.id === finish.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectFinish(opt.id)}
                    aria-label={`Color finish ${opt.name}`}
                    aria-pressed={active}
                    title={opt.name}
                    className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-offset-2 ring-[#0066CC] scale-105 border-black/25'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: opt.swatchHex }}
                  />
                );
              })}
            </div>
            <span className="text-xs font-medium text-[#4A5060] truncate max-w-[140px]">
              {finish.name}
            </span>
          </div>

          {/* Camera View Presets */}
          <div className="flex items-center gap-1 p-0.5 bg-[#F1F3F6] rounded-lg">
            {CAMERA_OPTIONS.map((cam) => {
              const active = cam.id === cameraPreset;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onSelectCamera(cam.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#5A6070] hover:text-[#111318]'
                  }`}
                >
                  {cam.label}
                </button>
              );
            })}
          </div>

          {/* Utility & Unlock Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {activeBrand === 'nothing' && (
              <button
                type="button"
                onClick={onToggleGlyphs}
                aria-pressed={glyphsActive}
                aria-label="Toggle Nothing Glyph LEDs"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  glyphsActive
                    ? 'bg-[#111318] text-white border-[#111318]'
                    : 'bg-white text-[#4A5060] border-[#DCE0E8] hover:text-[#111318]'
                }`}
              >
                <Zap className={`w-3.5 h-3.5 ${glyphsActive ? 'text-[#FF4D54]' : ''}`} />
                Glyphs
              </button>
            )}

            <button
              type="button"
              onClick={onToggleAutoRotate}
              aria-pressed={autoRotate}
              aria-label="Toggle turntable rotation"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoRotate
                  ? 'bg-[#111318] text-white border-[#111318]'
                  : 'bg-white text-[#4A5060] border-[#DCE0E8] hover:text-[#111318]'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              Spin
            </button>

            <button
              type="button"
              onClick={onOpenSpecs}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#DCE0E8] bg-white text-[#111318] hover:bg-[#F8F9FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Specs
            </button>

            <button
              type="button"
              onClick={onUnlockOs}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0066CC] text-white hover:bg-[#0055B3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              Unlock Screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
