import { ArrowLeft, ArrowRight, Box, Smartphone } from 'lucide-react';
import { FinishOption, IphoneModel, PhoneBrand } from '../data/iphones';
import { BRAND_META, BRAND_ORDER, getBrandForModel, getModelsForBrand } from '../data/allPhones';
import { getAdjacentModelId } from '../utils/iphoneDataHelpers';

interface SpecsViewProps {
  model: IphoneModel;
  finish: FinishOption;
  onSelectBrand?: (brand: PhoneBrand) => void;
  onSelectModel: (id: string) => void;
  onSelectFinish: (finishId: string) => void;
  onOpen3D: () => void;
  onOpenSimulator: () => void;
}

function DimensionBlueprintSvg({ model, finish }: { model: IphoneModel; finish: FinishOption }) {
  // Proportional technical schematic scaled to fit 240x250 viewport (including 165mm Ultra phones)
  const scale = model.dimensions.heightMm > 158 ? 1.15 : 1.24;
  const w = model.dimensions.widthMm * scale;
  const h = model.dimensions.heightMm * scale;
  const d = Math.max(8, model.dimensions.depthMm * scale * 1.15);
  const rx = model.dimensions.cornerRadiusMm * scale * 0.88;

  const frontX = 44;
  const frontY = (218 - h) / 2;
  const sideX = frontX + w + 26;
  const isClassicApple = model.hardware.frontStyle === 'classic-bezel';
  const isSamsungOval = model.hardware.frontStyle === 'samsung-oval-home';
  const isAndroidBezel = model.hardware.frontStyle === 'android-classic-bezel';
  const isBezelClassic = isClassicApple || isSamsungOval || isAndroidBezel;

  return (
    <svg
      viewBox="0 0 240 250"
      className="w-full max-w-[240px] h-auto"
      role="img"
      aria-label={`${model.name} technical dimensional schematic`}
    >
      {/* Height dimension line */}
      <line x1="20" y1={frontY} x2="20" y2={frontY + h} stroke="#94A3B8" strokeWidth="1" />
      <line x1="15" y1={frontY} x2="25" y2={frontY} stroke="#94A3B8" strokeWidth="1" />
      <line x1="15" y1={frontY + h} x2="25" y2={frontY + h} stroke="#94A3B8" strokeWidth="1" />
      <text
        x="14"
        y={frontY + h / 2}
        fill="#475569"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
        textAnchor="middle"
        transform={`rotate(-90 14 ${frontY + h / 2})`}
      >
        {model.dimensions.heightMm} mm
      </text>

      {/* Front outline */}
      <rect
        x={frontX}
        y={frontY}
        width={w}
        height={h}
        rx={rx}
        fill={finish.frontBezelHex}
        stroke="#64748B"
        strokeWidth="1.5"
      />

      {/* Active display */}
      <rect
        x={frontX + (isBezelClassic ? w * 0.08 : w * 0.045)}
        y={frontY + (isBezelClassic ? h * 0.135 : h * 0.032)}
        width={isBezelClassic ? w * 0.84 : w * 0.91}
        height={isBezelClassic ? h * 0.73 : h * 0.936}
        rx={isBezelClassic ? 2 : rx * 0.78}
        fill="#1E293B"
      />

      {/* Cutout / Home Button */}
      {isBezelClassic ? (
        <>
          <rect
            x={frontX + w * 0.4}
            y={frontY + h * 0.065}
            width={w * 0.2}
            height="3"
            rx="1.5"
            fill="#64748B"
          />
          {isClassicApple && (
            <circle
              cx={frontX + w / 2}
              cy={frontY + h * 0.93}
              r={w * 0.085}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
          )}
          {isSamsungOval && (
            <rect
              x={frontX + w * 0.36}
              y={frontY + h * 0.91}
              width={w * 0.28}
              height={h * 0.038}
              rx={h * 0.019}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
          )}
        </>
      ) : model.hardware.frontStyle === 'notch-wide' || model.hardware.frontStyle === 'notch-narrow' ? (
        <rect
          x={frontX + w * (model.hardware.frontStyle === 'notch-wide' ? 0.26 : 0.31)}
          y={frontY + h * 0.03}
          width={w * (model.hardware.frontStyle === 'notch-wide' ? 0.48 : 0.38)}
          height="7"
          rx="3"
          fill="#090B0E"
        />
      ) : model.hardware.frontStyle === 'dynamic-island' ? (
        <rect
          x={frontX + w * 0.35}
          y={frontY + h * 0.055}
          width={w * 0.3}
          height="6"
          rx="3"
          fill="#090B0E"
        />
      ) : model.hardware.frontStyle === 'punch-hole-left' ? (
        <circle cx={frontX + w * 0.14} cy={frontY + h * 0.06} r="2.5" fill="#090B0E" />
      ) : model.hardware.frontStyle === 'punch-hole-right' ? (
        <circle cx={frontX + w * 0.84} cy={frontY + h * 0.06} r="2.8" fill="#090B0E" />
      ) : model.hardware.frontStyle === 'infinity-slim-bezel' ? (
        <rect x={frontX + w * 0.42} y={frontY + h * 0.018} width={w * 0.16} height="2" rx="1" fill="#64748B" />
      ) : (
        <circle cx={frontX + w / 2} cy={frontY + h * 0.06} r="2.3" fill="#090B0E" />
      )}

      {/* Width dimension line */}
      <line x1={frontX} y1={frontY + h + 14} x2={frontX + w} y2={frontY + h + 14} stroke="#94A3B8" strokeWidth="1" />
      <text
        x={frontX + w / 2}
        y={frontY + h + 26}
        fill="#475569"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
        textAnchor="middle"
      >
        {model.dimensions.widthMm} mm
      </text>

      {/* Side profile */}
      <rect
        x={sideX}
        y={frontY}
        width={d}
        height={h}
        rx={d / 2}
        fill={finish.frameHex}
        stroke="#64748B"
        strokeWidth="1.2"
      />
      <text
        x={sideX + d / 2}
        y={frontY + h + 26}
        fill="#475569"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
        textAnchor="middle"
      >
        {model.dimensions.depthMm} mm
      </text>
    </svg>
  );
}

interface SpecRow {
  label: string;
  value: string;
  mono?: boolean;
}

function SpecSection({ title, rows }: { title: string; rows: SpecRow[] }) {
  return (
    <section className="bg-white border border-[#E4E6EB] rounded-2xl p-6">
      <h2 className="text-base font-semibold text-[#111318] tracking-tight mb-4">{title}</h2>
      <dl className="divide-y divide-[#EEF0F4]">
        {rows.map((row) => (
          <div key={row.label} className="py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
            <dt className="text-sm text-[#5A6070] shrink-0">{row.label}</dt>
            <dd
              className={`text-sm font-medium text-[#111318] sm:text-right ${
                row.mono ? 'font-mono tabular-nums' : ''
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function SpecsView({
  model,
  finish,
  onSelectBrand,
  onSelectModel,
  onSelectFinish,
  onOpen3D,
  onOpenSimulator,
}: SpecsViewProps) {
  const activeBrand = getBrandForModel(model);
  const brandModels = getModelsForBrand(activeBrand);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Brand Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter specifications by brand"
          className="inline-flex items-center gap-1 p-1 bg-[#E9ECF1] rounded-xl"
        >
          {BRAND_ORDER.map((b) => {
            const active = b === activeBrand;
            return (
              <button
                key={b}
                type="button"
                onClick={() => {
                  if (onSelectBrand) {
                    onSelectBrand(b);
                  } else {
                    onSelectModel(BRAND_META[b].defaultModelId);
                  }
                }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-white text-[#111318] shadow-xs' : 'text-[#5A6070] hover:text-[#111318]'
                }`}
              >
                {BRAND_META[b].name}
              </button>
            );
          })}
        </div>
        <span className="text-xs font-mono text-[#5A6070]">
          {BRAND_META[activeBrand].lineupName} · {brandModels.length} archived models
        </span>
      </div>

      {/* Generation Switcher Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E4E6EB]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#5A6070] font-mono tabular-nums">
            <span>{BRAND_META[activeBrand].name}</span>
            <span aria-hidden="true">·</span>
            <span>{model.releaseDate}</span>
            <span aria-hidden="true">·</span>
            <span>{model.os.osVersion}</span>
            <span aria-hidden="true">·</span>
            <span>Launch ${model.launchPriceUsd}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#111318]">
            {model.name}
          </h1>
          <p className="text-base text-[#4A5060] max-w-2xl">{model.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectModel(getAdjacentModelId(model.id, -1))}
            aria-label="Previous generation"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111318] bg-white border border-[#D8DCE3] rounded-lg hover:bg-[#F8F9FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Prev
          </button>
          <select
            aria-label="Select device generation"
            value={model.id}
            onChange={(e) => onSelectModel(e.target.value)}
            className="px-3 py-2 text-xs font-medium text-[#111318] bg-white border border-[#D8DCE3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0066CC]"
          >
            {brandModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.year})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onSelectModel(getAdjacentModelId(model.id, 1))}
            aria-label="Next generation"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111318] bg-white border border-[#D8DCE3] rounded-lg hover:bg-[#F8F9FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpen3D}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111318] bg-white border border-[#D8DCE3] rounded-lg hover:bg-[#F8F9FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Box className="w-3.5 h-3.5" />
            Inspect 3D
          </button>
          <button
            type="button"
            onClick={onOpenSimulator}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0066CC] rounded-lg hover:bg-[#0055B3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5" />
            Unlock {model.os.osVersion}
          </button>
        </div>
      </div>

      {/* Overview Row: Dimensional Blueprint + Industrial Design Commentary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-4 bg-white border border-[#E4E6EB] rounded-2xl p-6 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#5A6070]">Scale Schematic</span>
            <span className="text-xs font-mono tabular-nums text-[#5A6070]">
              {model.dimensions.weightGrams} g
            </span>
          </div>
          <DimensionBlueprintSvg model={model} finish={finish} />
          <div className="w-full pt-4 mt-4 border-t border-[#EEF0F4]">
            <div className="text-xs text-[#5A6070] mb-2">
              Finish: <span className="font-medium text-[#111318]">{finish.name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {model.finishes.map((opt) => {
                const active = opt.id === finish.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectFinish(opt.id)}
                    aria-label={`Select finish ${opt.name}`}
                    aria-pressed={active}
                    className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-offset-2 ring-[#0066CC] scale-105 border-black/20'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: opt.swatchHex }}
                    title={opt.name}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#E4E6EB] rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#111318] mb-1.5">Industrial Design</h2>
              <p className="text-sm leading-relaxed text-[#4A5060]">{model.designSummary}</p>
            </div>
            <div className="pt-4 border-t border-[#EEF0F4]">
              <h2 className="text-base font-semibold text-[#111318] mb-1.5">Historical Milestone</h2>
              <p className="text-sm leading-relaxed text-[#4A5060]">{model.historicalMilestone}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#EEF0F4]">
            <div>
              <div className="text-xs text-[#5A6070]">Display</div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#111318]">
                {model.display.sizeInches}"
              </div>
              <div className="text-xs text-[#5A6070]">{model.display.refreshRateHz} Hz</div>
            </div>
            <div>
              <div className="text-xs text-[#5A6070]">Silicon</div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#111318]">
                {model.silicon.processNm} nm
              </div>
              <div className="text-xs text-[#5A6070] truncate">{model.silicon.chip}</div>
            </div>
            <div>
              <div className="text-xs text-[#5A6070]">Main Camera</div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#111318]">
                {model.camera.mainMp} MP
              </div>
              <div className="text-xs text-[#5A6070]">{model.camera.opticalZoom}</div>
            </div>
            <div>
              <div className="text-xs text-[#5A6070]">Battery</div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#111318]">
                {model.connectivity.batteryMah.toLocaleString()}
              </div>
              <div className="text-xs text-[#5A6070]">mAh · {model.hardware.port}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Hardware Datasheet Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SpecSection
          title="Silicon & Architecture"
          rows={[
            { label: 'System-on-Chip', value: model.silicon.chip },
            { label: 'Process Node', value: `${model.silicon.processNm} nm`, mono: true },
            { label: 'CPU Configuration', value: model.silicon.cpuSummary },
            { label: 'Graphics (GPU)', value: model.silicon.gpuSummary },
            { label: 'Neural Engine', value: model.silicon.neuralEngine },
            { label: 'Memory (RAM)', value: model.silicon.ramGb < 1 ? `${Math.round(model.silicon.ramGb * 1024)} MB` : `${model.silicon.ramGb} GB`, mono: true },
            { label: 'Storage Tiers', value: model.silicon.storageOptions, mono: true },
            { label: 'Compute Index vs 3G', value: `${model.silicon.performanceIndex}×`, mono: true },
          ]}
        />

        <SpecSection
          title="Display & Biometrics"
          rows={[
            { label: 'Diagonal Size', value: `${model.display.sizeInches} inches`, mono: true },
            { label: 'Resolution', value: `${model.display.resolution} px`, mono: true },
            { label: 'Pixel Density', value: `${model.display.ppi} PPI`, mono: true },
            { label: 'Panel Technology', value: model.display.panelType },
            { label: 'Refresh Rate', value: `${model.display.refreshRateHz} Hz`, mono: true },
            { label: 'Peak Brightness', value: `${model.display.peakBrightnessNits.toLocaleString()} nits`, mono: true },
            { label: 'Biometric Security', value: model.display.biometrics },
            { label: 'Launch OS', value: `${model.os.osVersion} (${model.os.osCodename})` },
          ]}
        />

        <SpecSection
          title="Camera & Optical System"
          rows={[
            { label: 'Rear Optics', value: model.camera.rearSummary },
            { label: 'Front Camera', value: model.camera.frontSummary },
            { label: 'Video Recording', value: model.camera.videoSummary },
            { label: 'Optical Zoom Range', value: model.camera.opticalZoom, mono: true },
            { label: 'Signature Capability', value: model.camera.signatureFeature },
          ]}
        />

        <SpecSection
          title="Enclosure, Power & Connectivity"
          rows={[
            { label: 'Materials', value: model.hardware.enclosureMaterial },
            {
              label: 'Dimensions (H × W × D)',
              value: `${model.dimensions.heightMm} × ${model.dimensions.widthMm} × ${model.dimensions.depthMm} mm`,
              mono: true,
            },
            { label: 'Weight', value: `${model.dimensions.weightGrams} g`, mono: true },
            { label: 'Water & Dust Rating', value: model.hardware.waterResistance },
            { label: 'Connector Port', value: model.hardware.port },
            { label: '3.5mm Headphone Jack', value: model.hardware.headphoneJack ? 'Included' : 'Removed' },
            { label: 'Cellular & Radios', value: `${model.connectivity.cellular} · ${model.connectivity.wifi}` },
            { label: 'Battery & Charging', value: `${model.connectivity.batteryMah.toLocaleString()} mAh · ${model.connectivity.charging}` },
          ]}
        />
      </div>

      {/* Launch Software Highlights */}
      <section className="bg-white border border-[#E4E6EB] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#111318]">
              {model.os.osVersion} Software Highlights
            </h2>
            <p className="text-xs text-[#5A6070]">
              Experience these era-defining features directly inside the interactive simulator.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSimulator}
            className="text-xs font-semibold text-[#0066CC] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Launch {model.os.osVersion} Simulator →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {model.os.keySoftwareFeatures.map((feat, idx) => (
            <div key={feat} className="pt-3 border-t border-[#EEF0F4]">
              <div className="text-xs font-mono text-[#5A6070] mb-1">0{idx + 1}</div>
              <p className="text-sm text-[#111318] leading-snug">{feat}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
