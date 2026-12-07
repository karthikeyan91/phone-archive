import { useState } from 'react';
import {
  Camera,
  ChevronLeft,
  Cloud,
  CloudRain,
  Delete,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Send,
  SkipBack,
  SkipForward,
  Sun,
  Trash2,
  Video,
  Volume2,
} from 'lucide-react';
import { IphoneModel } from '../../data/iphones';
import {
  CalcOperator,
  INITIAL_CALC_STATE,
  calculatorChooseOperator,
  calculatorClear,
  calculatorEvaluate,
  calculatorInputDigit,
  calculatorPercent,
  calculatorToggleSign,
} from '../../utils/calculatorEngine';
import { getIosVisualProfile } from '../../utils/iosTheme';

export interface CapturedPhoto {
  id: string;
  title: string;
  lens: string;
  aperture: string;
  mode: string;
  gradient: [string, string];
  timestamp: string;
}

export interface OsTrack {
  title: string;
  artist: string;
  album: string;
  duration: string;
  accent: string;
}

export const DEMO_TRACKS: OsTrack[] = [
  { title: 'Infinite Loop', artist: 'Cupertino Studio', album: 'Keynote Sessions', duration: '3:42', accent: '#0066CC' },
  { title: 'Retina Horizon', artist: 'Glass & Steel', album: 'Industrial Echoes', duration: '4:15', accent: '#7C3AED' },
  { title: 'Titanium Pulse', artist: 'Silicon Valley Ensemble', album: '2nm Dreams', duration: '3:18', accent: '#EA580C' },
];

/* ======================== CALCULATOR ======================== */
export function CalculatorApp({ model, darkMode }: { model: IphoneModel; darkMode: boolean }) {
  const [calc, setCalc] = useState(INITIAL_CALC_STATE);
  const profile = getIosVisualProfile(model);
  const style = profile.calcStyle;

  // Authentic iOS 7–10 Flat Edge-to-Edge Square Tile Calculator
  if (style === 'flat-tiles') {
    const opActive = (op: CalcOperator) => calc.operator === op && calc.waitingForOperand;
    return (
      <div className="h-full flex flex-col justify-end bg-[#1D1E22] select-none">
        <div className="px-4 py-4 text-right">
          <div className="text-[10px] font-mono text-white/45 h-3.5 truncate">{calc.history}</div>
          <div
            data-testid="calc-display"
            className="text-5xl font-extralight text-white tracking-tight truncate tabular-nums"
          >
            {calc.display}
          </div>
        </div>
        <div className="grid grid-cols-4 bg-[#8E8E93] gap-[1px] border-t border-[#8E8E93]">
          <button type="button" onClick={() => setCalc(calculatorClear())} className="h-12 bg-[#D1D2D6] active:bg-[#BDBEC4] text-[#111318] text-sm font-normal cursor-pointer">
            {calc.display === '0' ? 'AC' : 'C'}
          </button>
          <button type="button" onClick={() => setCalc((s) => calculatorToggleSign(s))} className="h-12 bg-[#D1D2D6] active:bg-[#BDBEC4] text-[#111318] text-sm font-normal cursor-pointer">
            +/-
          </button>
          <button type="button" onClick={() => setCalc((s) => calculatorPercent(s))} className="h-12 bg-[#D1D2D6] active:bg-[#BDBEC4] text-[#111318] text-sm font-normal cursor-pointer">
            %
          </button>
          <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '÷'))} className={`h-12 text-lg font-normal cursor-pointer ${opActive('÷') ? 'bg-[#F59E0B] text-white ring-2 ring-inset ring-black' : 'bg-[#F68E26] text-white'}`}>
            ÷
          </button>

          {['7', '8', '9'].map((d) => (
            <button key={d} type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, d))} className="h-12 bg-[#E0E1E5] active:bg-[#CBCCD2] text-[#111318] text-lg font-light cursor-pointer">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '×'))} className={`h-12 text-lg font-normal cursor-pointer ${opActive('×') ? 'bg-[#F59E0B] text-white ring-2 ring-inset ring-black' : 'bg-[#F68E26] text-white'}`}>
            ×
          </button>

          {['4', '5', '6'].map((d) => (
            <button key={d} type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, d))} className="h-12 bg-[#E0E1E5] active:bg-[#CBCCD2] text-[#111318] text-lg font-light cursor-pointer">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '-'))} className={`h-12 text-lg font-normal cursor-pointer ${opActive('-') ? 'bg-[#F59E0B] text-white ring-2 ring-inset ring-black' : 'bg-[#F68E26] text-white'}`}>
            −
          </button>

          {['1', '2', '3'].map((d) => (
            <button key={d} type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, d))} className="h-12 bg-[#E0E1E5] active:bg-[#CBCCD2] text-[#111318] text-lg font-light cursor-pointer">
              {d}
            </button>
          ))}
          <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '+'))} className={`h-12 text-lg font-normal cursor-pointer ${opActive('+') ? 'bg-[#F59E0B] text-white ring-2 ring-inset ring-black' : 'bg-[#F68E26] text-white'}`}>
            +
          </button>

          <button type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, '0'))} className="col-span-2 h-12 bg-[#E0E1E5] active:bg-[#CBCCD2] text-[#111318] text-lg font-light text-left pl-6 cursor-pointer">
            0
          </button>
          <button type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, '.'))} className="h-12 bg-[#E0E1E5] active:bg-[#CBCCD2] text-[#111318] text-lg font-light cursor-pointer">
            .
          </button>
          <button type="button" onClick={() => setCalc((s) => calculatorEvaluate(s))} className="h-12 bg-[#F68E26] active:bg-[#D97706] text-white text-lg font-normal cursor-pointer">
            =
          </button>
        </div>
      </div>
    );
  }

  const isSkeuo = style === 'skeuo-lcd';
  const isLiquid = style === 'liquid-circles';

  const bg = isSkeuo
    ? 'bg-gradient-to-b from-[#2E323A] to-[#14161A]'
    : isLiquid
    ? 'bg-gradient-to-b from-[#0E1320] to-[#05070C]'
    : darkMode || model.year >= 2017
    ? 'bg-black'
    : 'bg-[#111216]';

  const numBtnClass = isSkeuo
    ? 'bg-gradient-to-b from-[#5F6673] via-[#464C57] to-[#343942] text-white border border-black/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_3px_rgba(0,0,0,0.45)] rounded-[7px]'
    : isLiquid
    ? 'bg-white/14 hover:bg-white/24 text-white border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] rounded-full'
    : 'bg-[#333336] hover:bg-[#46464B] text-white rounded-full';

  const utilBtnClass = isSkeuo
    ? 'bg-gradient-to-b from-[#8A92A0] to-[#636B78] text-white border border-black/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] rounded-[7px]'
    : isLiquid
    ? 'bg-white/28 hover:bg-white/36 text-white border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)] rounded-full'
    : 'bg-[#A5A5A8] hover:bg-[#BDBDC2] text-black rounded-full';

  const opBtnClass = (op: CalcOperator) => {
    const active = calc.operator === op && calc.waitingForOperand;
    if (isSkeuo) {
      return active
        ? 'bg-gradient-to-b from-[#FBBF24] to-[#D97706] text-white border border-white/50 rounded-[7px]'
        : 'bg-gradient-to-b from-[#E08A22] to-[#B45309] text-white border border-black/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] rounded-[7px]';
    }
    if (isLiquid) {
      return active
        ? 'bg-white text-[#FF9F0A] border border-white rounded-full'
        : 'bg-[#FF9F0A]/85 hover:bg-[#FF9F0A] text-white border border-amber-200/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)] rounded-full';
    }
    return active
      ? 'bg-white text-[#FF9F0A] rounded-full'
      : 'bg-[#FF9F0A] hover:bg-[#FFB340] text-white rounded-full';
  };

  return (
    <div className={`h-full flex flex-col justify-end p-3.5 select-none ${bg}`}>
      <div className="mb-3 text-right px-1">
        <div className="text-[11px] font-mono text-white/50 h-4 truncate">{calc.history}</div>
        <div
          data-testid="calc-display"
          className={`tabular-nums tracking-tight truncate ${
            isSkeuo
              ? 'bg-gradient-to-b from-[#D2DEC0] to-[#BAC9A3] text-[#172112] px-3 py-2 rounded-[6px] border-2 border-[#0F1115] text-3xl shadow-[inset_0_3px_6px_rgba(0,0,0,0.35)] font-mono font-semibold'
              : 'text-5xl font-light text-white'
          }`}
        >
          {calc.display}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button type="button" onClick={() => setCalc(calculatorClear())} className={`h-11 text-sm font-semibold cursor-pointer ${utilBtnClass}`}>
          {calc.display === '0' ? 'AC' : 'C'}
        </button>
        <button type="button" onClick={() => setCalc((s) => calculatorToggleSign(s))} className={`h-11 text-sm font-semibold cursor-pointer ${utilBtnClass}`}>
          +/-
        </button>
        <button type="button" onClick={() => setCalc((s) => calculatorPercent(s))} className={`h-11 text-sm font-semibold cursor-pointer ${utilBtnClass}`}>
          %
        </button>
        <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '÷'))} className={`h-11 text-lg font-semibold cursor-pointer ${opBtnClass('÷')}`}>
          ÷
        </button>

        {['7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, d))} className={`h-11 text-lg font-medium cursor-pointer ${numBtnClass}`}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '×'))} className={`h-11 text-lg font-semibold cursor-pointer ${opBtnClass('×')}`}>
          ×
        </button>

        {['4', '5', '6'].map((d) => (
          <button key={d} type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, d))} className={`h-11 text-lg font-medium cursor-pointer ${numBtnClass}`}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '-'))} className={`h-11 text-lg font-semibold cursor-pointer ${opBtnClass('-')}`}>
          −
        </button>

        {['1', '2', '3'].map((d) => (
          <button key={d} type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, d))} className={`h-11 text-lg font-medium cursor-pointer ${numBtnClass}`}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => setCalc((s) => calculatorChooseOperator(s, '+'))} className={`h-11 text-lg font-semibold cursor-pointer ${opBtnClass('+')}`}>
          +
        </button>

        <button
          type="button"
          onClick={() => setCalc((s) => calculatorInputDigit(s, '0'))}
          className={`col-span-2 h-11 text-lg font-medium text-left pl-5 cursor-pointer ${numBtnClass}`}
        >
          0
        </button>
        <button type="button" onClick={() => setCalc((s) => calculatorInputDigit(s, '.'))} className={`h-11 text-lg font-medium cursor-pointer ${numBtnClass}`}>
          .
        </button>
        <button
          type="button"
          onClick={() => setCalc((s) => calculatorEvaluate(s))}
          className={`h-11 text-lg font-semibold cursor-pointer ${
            isSkeuo
              ? 'bg-gradient-to-b from-[#E08A22] to-[#B45309] text-white border border-black/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] rounded-[7px]'
              : isLiquid
              ? 'bg-[#FF9F0A]/90 text-white border border-amber-200/45 rounded-full'
              : 'bg-[#FF9F0A] hover:bg-[#FFB340] text-white rounded-full'
          }`}
        >
          =
        </button>
      </div>
    </div>
  );
}

/* ======================== CAMERA ======================== */
export function CameraApp({
  model,
  onCapture,
  photoCount,
  onOpenPhotos,
}: {
  model: IphoneModel;
  onCapture: (photo: CapturedPhoto) => void;
  photoCount: number;
  onOpenPhotos: () => void;
}) {
  const profile = getIosVisualProfile(model);
  const isSkeuo = profile.iconStyle === 'skeuo-gloss';
  const [lens, setLens] = useState(model.os.cameraLenses.includes('1x') ? '1x' : model.os.cameraLenses[0]);
  const [mode, setMode] = useState<'PHOTO' | 'PORTRAIT' | 'VIDEO' | 'NIGHT'>('PHOTO');
  const [aperture, setAperture] = useState(1.6);
  const [flashing, setFlashing] = useState(false);

  const zoomScale =
    lens === '0.5x' ? 0.85 : lens === '2x' ? 1.2 : lens === '3x' ? 1.35 : lens === '4x' ? 1.45 : lens === '5x' ? 1.55 : lens === '8x' || lens === '10x' ? 1.75 : 1;

  const availableModes: Array<'PHOTO' | 'PORTRAIT' | 'VIDEO' | 'NIGHT'> =
    model.year === 2008
      ? ['PHOTO']
      : model.year < 2017
      ? ['PHOTO', 'VIDEO']
      : model.year < 2019
      ? ['PHOTO', 'PORTRAIT', 'VIDEO']
      : ['PHOTO', 'PORTRAIT', 'NIGHT', 'VIDEO'];

  const handleSnap = () => {
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 180);
    const palettes: Array<[string, string]> = [
      ['#0F2942', '#38BDF8'],
      ['#3B1F2B', '#F97316'],
      ['#133C36', '#34D399'],
      ['#1E1B4B', '#818CF8'],
    ];
    const palette = palettes[photoCount % palettes.length];
    onCapture({
      id: `snap-${Date.now()}`,
      title: `${model.shortName} ${mode} (${lens})`,
      lens,
      aperture: model.os.variableAperture ? `f/${aperture.toFixed(1)}` : 'f/1.8',
      mode,
      gradient: palette,
      timestamp: 'Just now',
    });
  };

  return (
    <div className="h-full bg-black text-white flex flex-col justify-between relative overflow-hidden">
      {/* Top optical HUD */}
      <div className="px-3.5 pt-2 pb-1.5 flex items-center justify-between text-[10px] font-mono text-white/80 z-10">
        <span>{model.camera.mainMp}MP {mode}</span>
        <span>{model.os.variableAperture ? `IRIS f/${aperture.toFixed(1)}` : model.year >= 2020 ? '4K · 60' : 'HDR'}</span>
      </div>

      {/* Live viewfinder */}
      <div className="relative flex-1 mx-1.5 rounded-lg overflow-hidden bg-[#0D1420] border border-white/10">
        <div
          className="absolute inset-0 transition-transform duration-300"
          style={{
            transform: `scale(${zoomScale})`,
            background:
              mode === 'NIGHT'
                ? 'radial-gradient(circle at 60% 35%, #1E3A8A, #090D16 70%)'
                : 'linear-gradient(150deg, #1E3A5F 0%, #3B82F6 45%, #F59E0B 100%)',
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full border border-white/40 flex items-center justify-center">
              <div
                className="rounded-full bg-white/20 border border-white/60 transition-all"
                style={{
                  width: `${Math.max(18, 56 - aperture * 8)}px`,
                  height: `${Math.max(18, 56 - aperture * 8)}px`,
                }}
              />
            </div>
          </div>
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-25">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="border border-white/30" />
            ))}
          </div>
        </div>

        {/* Lens Switcher Overlay */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/60 px-2 py-1 rounded-full">
          {model.os.cameraLenses.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLens(l)}
              className={`px-2 py-0.5 text-[10px] font-mono rounded-full transition-colors cursor-pointer ${
                lens === l ? 'bg-[#F59E0B] text-black font-bold' : 'text-white/80 hover:text-white'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {flashing && <div className="absolute inset-0 bg-white/90 pointer-events-none" />}
      </div>

      {model.os.variableAperture && (
        <div className="px-4 pt-2 flex items-center gap-2 text-[10px] font-mono text-amber-300">
          <span>f/1.4</span>
          <input
            type="range"
            min={1.4}
            max={4.0}
            step={0.2}
            value={aperture}
            aria-label="Variable aperture"
            onChange={(e) => setAperture(parseFloat(e.target.value))}
            className="flex-1 accent-amber-400 h-1"
          />
          <span>f/4.0</span>
        </div>
      )}

      {/* Mode strip & Shutter bar (Metallic brushed chrome bar on OS 2–6 vs Black Pro UI on iOS 7+) */}
      <div
        className={`px-4 py-3 space-y-2.5 ${
          isSkeuo
            ? 'bg-gradient-to-b from-[#D5D9E0] via-[#B4BBC6] to-[#8F97A4] border-t border-white/60 text-[#1E222A]'
            : 'bg-black text-white'
        }`}
      >
        {!isSkeuo && (
          <div className="flex items-center justify-center gap-3">
            {availableModes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`text-[10px] font-semibold tracking-wider cursor-pointer ${
                  mode === m ? 'text-[#F59E0B]' : 'text-white/60 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={onOpenPhotos}
            aria-label="Open captured photos"
            className={`w-10 h-10 rounded-lg border flex items-center justify-center text-[11px] font-mono cursor-pointer ${
              isSkeuo
                ? 'bg-[#2C313A] border-black/40 text-white shadow-inner'
                : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
            }`}
          >
            {photoCount}
          </button>

          {isSkeuo ? (
            <button
              type="button"
              onClick={handleSnap}
              aria-label="Capture photo"
              className="px-7 py-2.5 rounded-full bg-gradient-to-b from-[#F4F6F9] to-[#B6BDC8] border border-[#5B6370] shadow-md flex items-center justify-center text-[#1F242D] cursor-pointer active:scale-95"
            >
              <Camera className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSnap}
              aria-label="Capture photo"
              className="w-14 h-14 rounded-full border-4 border-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              <span className={`w-11 h-11 rounded-full ${mode === 'VIDEO' ? 'bg-red-500' : 'bg-white'}`} />
            </button>
          )}

          <div className="w-10 text-right text-[10px] font-mono opacity-70">
            {model.camera.opticalZoom.split(' ')[0]}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================== PHOTOS ======================== */
export function PhotosApp({
  model,
  photos,
  darkMode,
}: {
  model?: IphoneModel;
  photos: CapturedPhoto[];
  darkMode: boolean;
}) {
  const [selected, setSelected] = useState<CapturedPhoto | null>(null);
  const isSkeuo = model ? getIosVisualProfile(model).iconStyle === 'skeuo-gloss' : false;
  const bg = !isSkeuo && darkMode ? 'bg-black text-white' : 'bg-white text-[#111318]';

  if (selected) {
    return (
      <div className="h-full bg-black text-white flex flex-col">
        <div className="px-3 py-2 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-1 text-xs text-sky-400 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Camera Roll
          </button>
          <span className="text-[11px] font-mono text-white/70">{selected.lens} · {selected.aperture}</span>
        </div>
        <div
          className="flex-1 m-3 rounded-xl flex flex-col items-center justify-center p-4 text-center"
          style={{
            background: `linear-gradient(135deg, ${selected.gradient[0]}, ${selected.gradient[1]})`,
          }}
        >
          <Camera className="w-8 h-8 text-white/80 mb-2" />
          <div className="text-sm font-semibold text-white">{selected.title}</div>
          <div className="text-[11px] text-white/80 mt-1">{selected.mode} · {selected.timestamp}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col ${bg}`}>
      <div
        className={`px-3.5 py-2.5 border-b flex items-center justify-between ${
          isSkeuo
            ? 'bg-gradient-to-b from-[#A8BAD0] via-[#839BB8] to-[#6882A3] text-white border-[#4A5F7A] shadow-sm'
            : darkMode
            ? 'border-white/10'
            : 'border-[#E4E6EB]'
        }`}
      >
        <h3 className={isSkeuo ? 'text-xs font-bold drop-shadow-sm' : 'text-base font-bold'}>
          {isSkeuo ? 'Camera Roll' : 'Photos'}
        </h3>
        <span className="text-[11px] font-mono opacity-75">{photos.length}</span>
      </div>
      <div className="p-2 grid grid-cols-3 gap-1.5 overflow-y-auto flex-1 content-start">
        {photos.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelected(p)}
            aria-label={`View photo ${p.title}`}
            className="aspect-square rounded-[4px] p-1.5 flex flex-col justify-end text-left cursor-pointer hover:opacity-90 transition-opacity"
            style={{
              background: `linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})`,
            }}
          >
            <span className="text-[9px] font-mono text-white/95 truncate">{p.lens}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ======================== MESSAGES ======================== */
export function MessagesApp({ model, darkMode }: { model: IphoneModel; darkMode: boolean }) {
  const profile = getIosVisualProfile(model);
  const isImessage = model.year >= 2011;
  const isSkeuo = profile.messagesStyle === 'skeuo-gloss';
  const isLiquid = profile.messagesStyle === 'liquid-glass';
  const [messages, setMessages] = useState<Array<{ id: string; from: 'them' | 'me'; text: string }>>([
    {
      id: 'm1',
      from: 'them',
      text: `Just picked up the new ${model.name}! Running ${model.os.osVersion}.`,
    },
    {
      id: 'm2',
      from: 'me',
      text: `How is the ${model.display.sizeInches}" display and ${model.camera.mainMp}MP camera?`,
    },
  ]);
  const [draft, setDraft] = useState('');

  const send = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const reply =
      model.year >= 2022
        ? `Sent from ${model.name} — ${model.camera.signatureFeature} is unreal.`
        : `Sent via ${isImessage ? 'iMessage' : 'SMS'} on ${model.os.osVersion}!`;
    setMessages((prev) => [
      ...prev,
      { id: `me-${Date.now()}`, from: 'me', text: trimmed },
      { id: `them-${Date.now() + 1}`, from: 'them', text: reply },
    ]);
    setDraft('');
  };

  return (
    <div
      className={`h-full flex flex-col ${
        isSkeuo
          ? 'bg-[#DBE2ED] text-[#111318]'
          : darkMode
          ? 'bg-black text-white'
          : 'bg-white text-[#111318]'
      }`}
    >
      <div
        className={`px-3.5 py-2.5 flex items-center justify-between border-b ${
          isSkeuo
            ? 'bg-gradient-to-b from-[#A8BAD0] via-[#839BB8] to-[#6882A3] text-white border-[#4F6580] shadow-sm'
            : isLiquid
            ? darkMode
              ? 'bg-white/10 border-white/20 text-white'
              : 'bg-slate-100/90 border-slate-200 text-[#111318]'
            : darkMode
            ? 'bg-[#16171B] border-white/10'
            : 'bg-[#F8F9FB] border-[#E4E6EB]'
        }`}
      >
        <span className="text-xs font-bold">Alex (Cupertino)</span>
        <span className="text-[10px] opacity-80">{isImessage ? 'iMessage' : 'Text Message'}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((msg) => {
          const isMe = msg.from === 'me';
          const bubbleClass = isMe
            ? isSkeuo
              ? isImessage
                ? 'bg-gradient-to-b from-[#66B8FF] via-[#2B8CFF] to-[#1A73E8] text-white border border-[#1459B8] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_1px_2px_rgba(0,0,0,0.2)]'
                : 'bg-gradient-to-b from-[#B3EC62] via-[#84D633] to-[#65BA1D] text-[#0E2405] border border-[#519A15] shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_1px_2px_rgba(0,0,0,0.18)]'
              : isImessage
              ? 'bg-[#007AFF] text-white'
              : 'bg-[#34C759] text-white'
            : isSkeuo
            ? 'bg-gradient-to-b from-[#FFFFFF] to-[#DFE3EA] text-[#111318] border border-[#B8C0CC] shadow-sm'
            : darkMode
            ? 'bg-[#262629] text-white'
            : 'bg-[#E9E9EB] text-[#111318]';

          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[84%] px-3 py-1.5 rounded-2xl text-xs leading-snug ${bubbleClass}`}>
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className={`p-2 flex items-center gap-1.5 border-t ${
          isSkeuo
            ? 'bg-gradient-to-b from-[#E5E9F0] to-[#C8CFD9] border-[#9AA4B2]'
            : darkMode
            ? 'border-white/10 bg-[#121316]'
            : 'border-black/10 bg-[#F4F5F7]'
        }`}
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={isImessage ? 'iMessage' : 'Text Message'}
          aria-label="Message text"
          className={`flex-1 px-3 py-1.5 text-xs rounded-full border focus:outline-none ${
            darkMode && !isSkeuo
              ? 'bg-[#1F2229] border-white/15 text-white placeholder:text-white/40'
              : 'bg-white border-[#B9C2CE] text-[#111318] shadow-inner'
          }`}
        />
        <button
          type="submit"
          aria-label="Send message"
          className={`h-7 rounded-full text-white flex items-center justify-center shrink-0 cursor-pointer ${
            isSkeuo
              ? 'px-3 text-[10px] font-bold bg-gradient-to-b from-[#5EA8FF] to-[#1A73E8] border border-[#1455B0]'
              : 'w-7 bg-[#007AFF] hover:bg-[#0066CC]'
          }`}
        >
          {isSkeuo ? 'Send' : <Send className="w-3.5 h-3.5" />}
        </button>
      </form>
    </div>
  );
}

/* ======================== PHONE ======================== */
export function PhoneApp({ model, darkMode }: { model: IphoneModel; darkMode: boolean }) {
  const profile = getIosVisualProfile(model);
  const padStyle = profile.phonePadStyle;
  const [dialed, setDialed] = useState('');
  const [inCall, setInCall] = useState(false);
  const [muted, setMuted] = useState(false);

  if (inCall) {
    return (
      <div className="h-full bg-gradient-to-b from-[#16202E] to-[#0B0E14] text-white p-5 flex flex-col items-center justify-between">
        <div className="text-center mt-4 space-y-1">
          <div className="text-xs text-emerald-400 font-mono">00:08 · {model.connectivity.cellular.split(' ')[0]}</div>
          <div className="text-xl font-semibold font-mono tabular-nums">{dialed || '1-800-MY-APPLE'}</div>
          <div className="text-xs text-white/60">{muted ? 'Microphone Muted' : 'Connected'}</div>
        </div>

        <div className="grid grid-cols-3 gap-4 w-full max-w-[210px]">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`h-14 rounded-2xl flex flex-col items-center justify-center text-[10px] gap-1 cursor-pointer ${
              muted ? 'bg-white text-black' : 'bg-white/15 text-white'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            Mute
          </button>
          <div className="h-14 rounded-2xl bg-white/15 flex flex-col items-center justify-center text-[10px] gap-1 text-white/80">
            <Video className="w-4 h-4" />
            {model.year >= 2010 ? 'FaceTime' : 'Hold'}
          </div>
          <div className="h-14 rounded-2xl bg-white/15 flex flex-col items-center justify-center text-[10px] gap-1 text-white/80">
            <Phone className="w-4 h-4" />
            Speaker
          </div>
        </div>

        <button
          type="button"
          onClick={() => setInCall(false)}
          aria-label="End call"
          className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center mb-2 cursor-pointer"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    );
  }

  const keys = [
    { d: '1', sub: '' },
    { d: '2', sub: 'ABC' },
    { d: '3', sub: 'DEF' },
    { d: '4', sub: 'GHI' },
    { d: '5', sub: 'JKL' },
    { d: '6', sub: 'MNO' },
    { d: '7', sub: 'PQRS' },
    { d: '8', sub: 'TUV' },
    { d: '9', sub: 'WXYZ' },
    { d: '*', sub: '' },
    { d: '0', sub: '+' },
    { d: '#', sub: '' },
  ];

  // Classic iPhone OS 2–iOS 6 Dark Metallic Rectangular Keypad + Glossy Green Call Bar
  if (padStyle === 'skeuo-grid') {
    return (
      <div className="h-full flex flex-col bg-[#12161E] text-white select-none">
        <div className="h-14 bg-gradient-to-b from-[#496A94] to-[#264266] border-b border-black flex items-center justify-center text-2xl font-normal tracking-wider px-3 truncate shadow-inner">
          {dialed || <span className="text-xs text-white/55">Keypad</span>}
        </div>
        <div className="flex-1 grid grid-cols-3 bg-[#090B0F] gap-[1px] p-[1px]">
          {keys.map((k) => (
            <button
              key={k.d}
              type="button"
              onClick={() => setDialed((d) => (d.length < 14 ? d + k.d : d))}
              className="bg-gradient-to-b from-[#2E3645] to-[#1D232E] active:from-[#3B82F6] active:to-[#1D4ED8] flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-xl font-bold leading-none">{k.d}</span>
              <span className="text-[8px] tracking-widest text-white/60 mt-0.5">{k.sub || '\u00A0'}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-[1px] bg-black h-12">
          <div className="bg-gradient-to-b from-[#333B4A] to-[#1F2530]" />
          <button
            type="button"
            onClick={() => setInCall(true)}
            aria-label="Start call"
            className="col-span-2 bg-gradient-to-b from-[#6ED642] via-[#3FB721] to-[#299312] text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          >
            <Phone className="w-4 h-4" /> Call
          </button>
          <button
            type="button"
            onClick={() => setDialed((d) => d.slice(0, -1))}
            aria-label="Backspace digit"
            className="bg-gradient-to-b from-[#333B4A] to-[#1F2530] flex items-center justify-center text-white/80 cursor-pointer"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const isThinCircles = padStyle === 'thin-circles';
  const isLiquid = padStyle === 'liquid-circles';

  return (
    <div className={`h-full flex flex-col justify-between p-4 ${!isThinCircles && darkMode ? 'bg-black text-white' : 'bg-white text-[#111318]'}`}>
      <div className="h-11 flex items-center justify-center text-2xl font-light tabular-nums tracking-wider truncate">
        {dialed || <span className="text-xs opacity-40">Enter a number</span>}
      </div>

      <div className="grid grid-cols-3 gap-2.5 max-w-[224px] mx-auto w-full">
        {keys.map((k) => (
          <button
            key={k.d}
            type="button"
            onClick={() => setDialed((d) => (d.length < 14 ? d + k.d : d))}
            className={`h-13 rounded-full flex flex-col items-center justify-center transition-colors cursor-pointer ${
              isThinCircles
                ? 'border border-[#007AFF]/65 text-[#111318] hover:bg-[#007AFF]/10'
                : isLiquid
                ? darkMode
                  ? 'bg-white/14 border border-white/25 text-white hover:bg-white/24'
                  : 'bg-slate-200/75 border border-white text-[#111318] shadow-sm'
                : darkMode
                ? 'bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white'
                : 'bg-[#E5E5EA] hover:bg-[#D1D1D6] text-[#111318]'
            }`}
          >
            <span className={isThinCircles ? 'text-xl font-extralight leading-none' : 'text-lg font-medium leading-none'}>{k.d}</span>
            {k.sub && <span className="text-[7px] tracking-widest opacity-60 mt-0.5">{k.sub}</span>}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-center gap-6 pb-1">
        <div className="w-10" />
        <button
          type="button"
          onClick={() => setInCall(true)}
          aria-label="Start call"
          className="w-12 h-12 rounded-full bg-[#34C759] hover:bg-[#2DB84E] text-white flex items-center justify-center cursor-pointer"
        >
          <Phone className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setDialed((d) => d.slice(0, -1))}
          aria-label="Backspace digit"
          className="w-10 h-10 flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
        >
          <Delete className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

/* ======================== MUSIC / IPOD ======================== */
export function MusicApp({
  model,
  darkMode,
  trackIndex,
  isPlaying,
  onTogglePlay,
  onChangeTrack,
}: {
  model: IphoneModel;
  darkMode: boolean;
  trackIndex: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onChangeTrack: (dir: -1 | 1) => void;
}) {
  const profile = getIosVisualProfile(model);
  const isSkeuo = profile.iconStyle === 'skeuo-gloss';
  const track = DEMO_TRACKS[trackIndex];

  return (
    <div
      className={`h-full flex flex-col justify-between p-4 ${
        isSkeuo
          ? 'bg-gradient-to-b from-[#1C1F26] via-[#111318] to-[#08090C] text-white'
          : darkMode
          ? 'bg-[#101217] text-white'
          : 'bg-[#F8F9FB] text-[#111318]'
      }`}
    >
      <div className="text-center text-xs font-semibold opacity-75">{profile.musicLabel}</div>

      <div
        className="w-40 h-40 mx-auto rounded-xl shadow-lg flex flex-col items-center justify-center p-4 text-white text-center border border-white/15"
        style={{
          background: `linear-gradient(135deg, ${track.accent}, #0F172A)`,
        }}
      >
        <div className="flex items-end gap-1 h-8 mb-3">
          {[0.4, 0.9, 0.6, 1, 0.5].map((h, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full bg-white/85 transition-all duration-300"
              style={{ height: isPlaying ? `${Math.round(h * 28)}px` : '6px' }}
            />
          ))}
        </div>
        <div className="text-xs font-bold leading-tight">{track.title}</div>
        <div className="text-[10px] text-white/75 mt-0.5">{track.album}</div>
      </div>

      <div className="space-y-3">
        <div className="text-center">
          <div className="text-sm font-bold">{track.title}</div>
          <div className="text-xs opacity-65">{track.artist}</div>
        </div>

        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: isPlaying ? '62%' : '28%', backgroundColor: isSkeuo ? '#38BDF8' : '#FA233B' }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono opacity-55">
            <span>{isPlaying ? '2:14' : '0:58'}</span>
            <span>{track.duration}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button type="button" onClick={() => onChangeTrack(-1)} aria-label="Previous track" className="p-2 cursor-pointer opacity-80 hover:opacity-100">
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            className={`w-12 h-12 rounded-full text-white flex items-center justify-center cursor-pointer ${
              isSkeuo
                ? 'bg-gradient-to-b from-[#6B7280] to-[#374151] border border-white/30'
                : 'bg-[#FA233B] hover:bg-[#E11D48]'
            }`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
          <button type="button" onClick={() => onChangeTrack(1)} aria-label="Next track" className="p-2 cursor-pointer opacity-80 hover:opacity-100">
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======================== NOTES ======================== */
export function NotesApp({ model, darkMode }: { model: IphoneModel; darkMode: boolean }) {
  const profile = getIosVisualProfile(model);
  const isLegalPad = profile.notesStyle === 'legal-pad';
  const [notes, setNotes] = useState<Array<{ id: string; text: string }>>([
    { id: 'n1', text: `${model.name} (${model.year}) — ${model.silicon.chip} notes & specs.` },
    { id: 'n2', text: `Key feature: ${model.os.keySoftwareFeatures[0]}` },
  ]);
  const [input, setInput] = useState('');

  const addNote = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setNotes((prev) => [{ id: `note-${Date.now()}`, text: trimmed }, ...prev]);
    setInput('');
  };

  return (
    <div
      className={`h-full flex flex-col relative ${
        isLegalPad
          ? 'bg-[#FDF5BE] text-[#3B2A1A]'
          : darkMode
          ? 'bg-black text-white'
          : 'bg-white text-[#111318]'
      }`}
    >
      {/* Iconic red vertical margin double-line on iPhone OS 2–iOS 6 Legal Pad */}
      {isLegalPad && (
        <div className="absolute top-10 bottom-0 left-7 w-[3px] border-x border-red-400/45 pointer-events-none" />
      )}

      <div
        className={`px-3.5 py-2.5 flex items-center justify-between border-b ${
          isLegalPad
            ? 'bg-gradient-to-b from-[#744828] via-[#59341B] to-[#422511] text-amber-100 border-[#2D1709] shadow-sm'
            : darkMode
            ? 'border-white/10'
            : 'border-[#E4E6EB]'
        }`}
      >
        <span className={isLegalPad ? 'text-xs font-bold tracking-wide' : 'text-base font-bold'}>Notes</span>
        <span className="text-[10px] font-mono opacity-75">{notes.length}</span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addNote();
        }}
        className={`p-2.5 flex items-center gap-1.5 border-b ${isLegalPad ? 'border-amber-700/20 pl-9' : 'border-black/10'}`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Write a note..."
          aria-label="New note"
          className={`flex-1 px-2.5 py-1.5 text-xs rounded-lg border focus:outline-none ${
            isLegalPad
              ? 'bg-[#FFFBE0] border-amber-900/25 text-[#3B2A1A]'
              : darkMode
              ? 'bg-[#1C1C1E] border-white/15 text-white'
              : 'bg-[#F8F9FB] border-[#D8DCE3] text-[#111318]'
          }`}
        />
        <button
          type="submit"
          aria-label="Add note"
          className="px-2.5 py-1.5 rounded-lg bg-[#EAB308] text-white text-xs font-semibold cursor-pointer hover:bg-[#CA8A04]"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </form>

      <div className={`flex-1 overflow-y-auto divide-y ${isLegalPad ? 'divide-amber-700/20' : 'divide-black/10'}`}>
        {notes.map((n) => (
          <div
            key={n.id}
            className={`px-3.5 py-2.5 flex items-start justify-between gap-2 text-xs ${
              isLegalPad ? 'pl-9 italic font-medium' : ''
            }`}
          >
            <p className="leading-snug">{n.text}</p>
            <button
              type="button"
              onClick={() => setNotes((prev) => prev.filter((item) => item.id !== n.id))}
              aria-label="Delete note"
              className="opacity-45 hover:opacity-100 shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ======================== WEATHER ======================== */
const CITIES = [
  { name: 'Cupertino', temp: 72, condition: 'Clear Skies', hi: 76, lo: 55, icon: 'sun' as const },
  { name: 'Tokyo', temp: 66, condition: 'Partly Cloudy', hi: 70, lo: 59, icon: 'cloud' as const },
  { name: 'London', temp: 57, condition: 'Light Rain', hi: 61, lo: 50, icon: 'rain' as const },
  { name: 'New York', temp: 68, condition: 'Sunny Breeze', hi: 73, lo: 58, icon: 'sun' as const },
];

export function WeatherApp({ model }: { model?: IphoneModel }) {
  const isSkeuo = model ? getIosVisualProfile(model).iconStyle === 'skeuo-gloss' : false;
  const [idx, setIdx] = useState(0);
  const city = CITIES[idx];
  const Icon = city.icon === 'sun' ? Sun : city.icon === 'rain' ? CloudRain : Cloud;

  if (isSkeuo) {
    // Classic iPhone OS 2–iOS 6 Floating Rounded Weather Card on Black Background
    return (
      <div className="h-full bg-[#090B0E] p-3.5 flex flex-col justify-between text-white">
        <div className="flex items-center justify-center gap-1.5">
          {CITIES.map((c, i) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setIdx(i)}
              className={`px-2 py-0.5 text-[10px] rounded-full cursor-pointer ${
                i === idx ? 'bg-[#38BDF8] text-[#090B0E] font-bold' : 'bg-white/12 text-white/75'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden border border-white/25 shadow-xl bg-gradient-to-b from-[#3A84D4] via-[#2563A8] to-[#1A3E6E] flex-1 my-2.5 flex flex-col">
          <div className="p-4 flex items-center justify-between border-b border-white/20">
            <div>
              <div className="text-base font-bold drop-shadow">{city.name}</div>
              <div className="text-[11px] text-sky-100">{city.condition}</div>
            </div>
            <div className="text-4xl font-bold tabular-nums drop-shadow">{city.temp}°</div>
          </div>
          <div className="divide-y divide-white/15 text-xs flex-1">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day, i) => (
              <div key={day} className="px-4 py-2 flex items-center justify-between bg-black/15">
                <span className="font-semibold">{day}</span>
                <Icon className="w-3.5 h-3.5 text-amber-300" />
                <span className="font-mono">
                  {city.hi - (i % 3)}° <span className="opacity-60">{city.lo + (i % 2)}°</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="text-center text-[9px] text-white/45">Classic Yahoo! Weather Card</div>
      </div>
    );
  }

  return (
    <div className="h-full bg-gradient-to-b from-[#1D4E89] via-[#2B6CB0] to-[#1A365D] text-white p-4 flex flex-col justify-between">
      <div className="flex items-center justify-center gap-1.5">
        {CITIES.map((c, i) => (
          <button
            key={c.name}
            type="button"
            onClick={() => setIdx(i)}
            className={`px-2 py-0.5 text-[10px] rounded-full cursor-pointer ${
              i === idx ? 'bg-white text-[#1A365D] font-semibold' : 'bg-white/15 text-white/85'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="text-center space-y-1">
        <div className="text-base font-semibold">{city.name}</div>
        <div className="text-5xl font-extralight tabular-nums">{city.temp}°</div>
        <div className="inline-flex items-center gap-1.5 text-xs text-white/90">
          <Icon className="w-4 h-4" />
          <span>{city.condition}</span>
        </div>
        <div className="text-[11px] font-mono text-white/75">
          H:{city.hi}°  L:{city.lo}°
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 bg-white/14 border border-white/15 rounded-2xl p-2.5 text-center text-[10px] font-mono">
        {['Now', '12PM', '3PM', '6PM'].map((hr, i) => (
          <div key={hr} className="space-y-1">
            <div className="opacity-75">{hr}</div>
            <div className="font-semibold">{city.temp + (i === 1 ? 3 : i === 2 ? 4 : i === 3 ? -2 : 0)}°</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ======================== APP STORE ======================== */
export function AppStoreApp({
  model,
  darkMode,
  installedApps,
  onInstallApp,
}: {
  model: IphoneModel;
  darkMode: boolean;
  installedApps: string[];
  onInstallApp: (appName: string) => void;
}) {
  const isSkeuo = getIosVisualProfile(model).iconStyle === 'skeuo-gloss';
  return (
    <div className={`h-full flex flex-col ${!isSkeuo && darkMode ? 'bg-black text-white' : 'bg-white text-[#111318]'}`}>
      <div
        className={`px-3.5 py-2.5 border-b flex items-center justify-between ${
          isSkeuo
            ? 'bg-gradient-to-b from-[#A8BAD0] via-[#839BB8] to-[#6882A3] text-white border-[#4A5F7A]'
            : darkMode
            ? 'border-white/10'
            : 'border-[#E4E6EB]'
        }`}
      >
        <h3 className={isSkeuo ? 'text-xs font-bold' : 'text-base font-bold'}>
          {isSkeuo ? 'Featured' : 'Today · App Store'}
        </h3>
        <span className="text-[10px] font-mono opacity-75">{model.year}</span>
      </div>
      <div className="p-3 space-y-2.5 overflow-y-auto flex-1">
        <div className="p-3 rounded-xl bg-gradient-to-br from-[#0066CC] to-[#1D4ED8] text-white">
          <div className="text-[10px] font-mono opacity-80">{model.os.osVersion} Showcase</div>
          <div className="text-sm font-bold mt-0.5">Era Milestone Apps</div>
          <div className="text-[11px] opacity-85 mt-0.5">
            Tap {isSkeuo ? 'FREE' : 'GET'} to add classic {model.year} apps directly to your Home Screen.
          </div>
        </div>

        {model.os.milestoneApps.map((app) => {
          const installed = installedApps.includes(app.name);
          return (
            <div
              key={app.name}
              className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 ${
                !isSkeuo && darkMode ? 'border-white/10 bg-[#1C1C1E]' : 'border-[#E4E6EB] bg-[#F8F9FB]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0 shadow"
                  style={{ backgroundColor: app.color }}
                >
                  {app.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{app.name}</div>
                  <div className="text-[10px] opacity-65 truncate">{app.tagline}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onInstallApp(app.name)}
                disabled={installed}
                className={`px-2.5 py-1 text-[10px] font-bold shrink-0 cursor-pointer ${
                  isSkeuo ? 'rounded-md' : 'rounded-full'
                } ${
                  installed
                    ? 'bg-emerald-500/15 text-emerald-600'
                    : isSkeuo
                    ? 'bg-gradient-to-b from-[#699BF7] to-[#2563EB] text-white border border-[#1E40AF]'
                    : 'bg-[#007AFF] text-white hover:bg-[#0066CC]'
                }`}
              >
                {installed ? 'INSTALLED' : isSkeuo ? 'FREE' : 'GET'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ======================== SETTINGS ======================== */
export function SettingsApp({
  model,
  darkMode,
  onToggleDarkMode,
  airplaneMode,
  onToggleAirplane,
  wifiEnabled,
  onToggleWifi,
  alwaysOn,
  onToggleAlwaysOn,
}: {
  model: IphoneModel;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  airplaneMode: boolean;
  onToggleAirplane: () => void;
  wifiEnabled: boolean;
  onToggleWifi: () => void;
  alwaysOn: boolean;
  onToggleAlwaysOn: () => void;
}) {
  const profile = getIosVisualProfile(model);
  const isPinstripe = profile.settingsStyle === 'pinstripe';
  const isLiquid = profile.settingsStyle === 'liquid-glass';

  const rowClass = isPinstripe
    ? 'bg-white border-[#B2BCC8] text-[#111318] shadow-sm'
    : isLiquid
    ? darkMode
      ? 'bg-white/10 border-white/25 text-white'
      : 'bg-white/80 border-white text-[#111318] shadow-sm'
    : darkMode
    ? 'bg-[#1C1C1E] border-white/10'
    : 'bg-white border-[#E4E6EB]';

  const renderToggle = (checked: boolean, onClick: () => void, activeColor = 'bg-[#34C759]') => {
    if (isPinstripe) {
      // Classic iPhone OS 2–iOS 6 Glossy Blue ON / Gray OFF Switch
      return (
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={onClick}
          className={`w-14 h-6 rounded-full border border-black/35 flex items-center justify-between px-1 text-[9px] font-bold cursor-pointer shadow-inner ${
            checked
              ? 'bg-gradient-to-b from-[#2563EB] to-[#60A5FA] text-white flex-row'
              : 'bg-gradient-to-b from-[#D1D5DB] to-[#F3F4F6] text-[#6B7280] flex-row-reverse'
          }`}
        >
          <span className="px-1">{checked ? 'ON' : 'OFF'}</span>
          <span className="w-5 h-5 rounded-full bg-gradient-to-b from-white to-[#CBD5E1] border border-black/30 shadow" />
        </button>
      );
    }
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onClick}
        className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${checked ? activeColor : 'bg-slate-400/50'}`}
      >
        <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : ''}`} />
      </button>
    );
  };

  return (
    <div
      className={`h-full overflow-y-auto flex flex-col ${
        isPinstripe
          ? 'text-[#111318]'
          : darkMode
          ? 'bg-black text-white'
          : 'bg-[#F2F2F7] text-[#111318]'
      }`}
      style={
        isPinstripe
          ? {
              backgroundColor: '#C5CCD4',
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 6px)',
            }
          : undefined
      }
    >
      {isPinstripe ? (
        <div className="px-3.5 py-2.5 bg-gradient-to-b from-[#A8BAD0] via-[#839BB8] to-[#6882A3] text-white border-b border-[#4A5F7A] text-center text-xs font-bold shadow-sm">
          Settings
        </div>
      ) : (
        <div className="px-4 pt-3 pb-1">
          <h3 className={profile.settingsStyle === 'flat-grouped' ? 'text-sm font-semibold text-center' : 'text-xl font-bold'}>
            Settings
          </h3>
        </div>
      )}

      <div className="p-3 space-y-3">
        <div className={`rounded-xl border divide-y ${!isPinstripe && darkMode ? 'divide-white/10' : 'divide-[#E5E5EA]'} ${rowClass}`}>
          <div className="px-3 py-2 flex items-center justify-between text-xs">
            <span>Airplane Mode</span>
            {renderToggle(airplaneMode, onToggleAirplane, 'bg-amber-500')}
          </div>

          <div className="px-3 py-2 flex items-center justify-between text-xs">
            <span>Wi-Fi</span>
            {renderToggle(wifiEnabled && !airplaneMode, onToggleWifi)}
          </div>

          {model.os.darkMode && (
            <div className="px-3 py-2 flex items-center justify-between text-xs">
              <span>{profile.supportsDarkIcons ? 'Dark Mode & Icons' : 'Dark Mode'}</span>
              {renderToggle(darkMode, onToggleDarkMode, 'bg-[#007AFF]')}
            </div>
          )}

          {model.os.alwaysOnDisplay && (
            <div className="px-3 py-2 flex items-center justify-between text-xs">
              <span>Always-On Display</span>
              {renderToggle(alwaysOn, onToggleAlwaysOn)}
            </div>
          )}
        </div>

        <div className={`rounded-xl border p-3 space-y-1.5 text-xs ${rowClass}`}>
          <div className="font-semibold mb-1">About This {model.name}</div>
          <div className="flex justify-between"><span className="opacity-65">Software</span><span className="font-mono">{model.os.osVersion}</span></div>
          <div className="flex justify-between"><span className="opacity-65">Silicon</span><span className="font-mono truncate max-w-[140px]">{model.silicon.chip}</span></div>
          <div className="flex justify-between"><span className="opacity-65">Display</span><span className="font-mono">{model.display.sizeInches}" {model.display.refreshRateHz}Hz</span></div>
          <div className="flex justify-between"><span className="opacity-65">Connector</span><span className="font-mono">{model.hardware.port}</span></div>
          <div className="flex justify-between"><span className="opacity-65">Biometrics</span><span className="truncate max-w-[140px]">{model.display.biometrics}</span></div>
        </div>
      </div>
    </div>
  );
}
