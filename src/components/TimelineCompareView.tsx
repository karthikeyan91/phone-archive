import { useMemo, useState } from 'react';
import { Box, Check, Plus, Search, Smartphone } from 'lucide-react';
import { ERA_LABELS, EraCategory, IphoneModel, PhoneBrand } from '../data/iphones';
import {
  ALL_PHONE_MODELS,
  BRAND_META,
  BRAND_ORDER,
  getBrandForModel,
  getModelsForBrand,
} from '../data/allPhones';
import {
  ComparisonMetricKey,
  TIMELINE_METRICS,
  computeModelDelta,
  filterModelsByEra,
  getModelById,
  getNormalizedSeries,
} from '../utils/iphoneDataHelpers';

interface TimelineCompareViewProps {
  selectedModelId: string;
  compareIds: [string, string, string];
  onChangeCompareIds: (ids: [string, string, string]) => void;
  onInspectModel: (id: string) => void;
  onUnlockModel: (id: string) => void;
}

const ERA_ORDER: Array<EraCategory | 'all'> = [
  'all',
  'classic-compact',
  'home-button-hd',
  'notch-face-id',
  'dynamic-island-pro',
];

function ScaleComparisonSvg({ models }: { models: IphoneModel[] }) {
  const maxHeightMm = 166;
  const pxPerMm = 1.1;
  const baselineY = 204;

  return (
    <svg
      viewBox="0 0 460 232"
      className="w-full max-w-[460px] h-auto mx-auto"
      role="img"
      aria-label="Proportional physical size comparison of selected phones"
    >
      <line x1="20" y1={baselineY} x2="440" y2={baselineY} stroke="#CBD5E1" strokeWidth="1" />
      {models.map((m, idx) => {
        const w = m.dimensions.widthMm * pxPerMm;
        const h = m.dimensions.heightMm * pxPerMm;
        const rx = m.dimensions.cornerRadiusMm * pxPerMm * 0.85;
        const cx = 92 + idx * 138;
        const x = cx - w / 2;
        const y = baselineY - h;
        const finish = m.finishes[0];
        const isClassicApple = m.hardware.frontStyle === 'classic-bezel';
        const isSamsungOval = m.hardware.frontStyle === 'samsung-oval-home';
        const isBezelClassic =
          isClassicApple || isSamsungOval || m.hardware.frontStyle === 'android-classic-bezel';

        return (
          <g key={`${m.id}-${idx}`}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={rx}
              fill={finish.frontBezelHex}
              stroke="#64748B"
              strokeWidth="1.4"
            />
            <rect
              x={x + (isBezelClassic ? w * 0.08 : w * 0.045)}
              y={y + (isBezelClassic ? h * 0.135 : h * 0.032)}
              width={isBezelClassic ? w * 0.84 : w * 0.91}
              height={isBezelClassic ? h * 0.73 : h * 0.936}
              rx={isBezelClassic ? 2 : rx * 0.78}
              fill={m.os.wallpaperGradient[1]}
              fillOpacity="0.88"
            />
            {isClassicApple ? (
              <circle
                cx={cx}
                cy={y + h * 0.93}
                r={w * 0.08}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1"
              />
            ) : isSamsungOval ? (
              <rect
                x={cx - w * 0.14}
                y={y + h * 0.91}
                width={w * 0.28}
                height="4.5"
                rx="2.2"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1"
              />
            ) : m.hardware.frontStyle === 'dynamic-island' ? (
              <rect x={cx - w * 0.15} y={y + h * 0.055} width={w * 0.3} height="5" rx="2.5" fill="#0A0B0D" />
            ) : m.hardware.frontStyle === 'under-display-pinhole' ||
              m.hardware.frontStyle === 'punch-hole-center' ? (
              <circle cx={cx} cy={y + h * 0.06} r="2" fill="#0A0B0D" />
            ) : m.hardware.frontStyle === 'punch-hole-left' ? (
              <circle cx={x + w * 0.15} cy={y + h * 0.06} r="2" fill="#0A0B0D" />
            ) : m.hardware.frontStyle === 'punch-hole-right' ? (
              <circle cx={x + w * 0.84} cy={y + h * 0.06} r="2.2" fill="#0A0B0D" />
            ) : m.hardware.frontStyle === 'notch-wide' || m.hardware.frontStyle === 'notch-narrow' ? (
              <rect x={cx - w * 0.22} y={y + h * 0.032} width={w * 0.44} height="6" rx="3" fill="#0A0B0D" />
            ) : null}

            <text
              x={cx}
              y={baselineY + 15}
              fill="#111318"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
              textAnchor="middle"
            >
              {m.name}
            </text>
            <text
              x={cx}
              y={y - 6}
              fill="#5A6070"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              {m.dimensions.heightMm}×{m.dimensions.widthMm}mm
            </text>
          </g>
        );
      })}
      {/* Subtle max reference scale tick */}
      <text
        x="12"
        y={baselineY - maxHeightMm * pxPerMm + 4}
        fill="#94A3B8"
        fontSize="8"
        fontFamily="JetBrains Mono, monospace"
      >
        165mm
      </text>
    </svg>
  );
}

export function TimelineCompareView({
  selectedModelId,
  compareIds,
  onChangeCompareIds,
  onInspectModel,
  onUnlockModel,
}: TimelineCompareViewProps) {
  const [brandFilter, setBrandFilter] = useState<PhoneBrand | 'all'>('all');
  const [eraFilter, setEraFilter] = useState<EraCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [metricKey, setMetricKey] = useState<ComparisonMetricKey>('screenSize');

  const filteredModels = useMemo(() => {
    const list = filterModelsByEra(ALL_PHONE_MODELS, eraFilter, searchQuery, brandFilter);
    return [...list].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name));
  }, [brandFilter, eraFilter, searchQuery]);

  const activeMetric =
    TIMELINE_METRICS.find((m) => m.key === metricKey) ?? TIMELINE_METRICS[0];

  const series = useMemo(
    () => getNormalizedSeries(filteredModels.length > 0 ? filteredModels : ALL_PHONE_MODELS, metricKey),
    [filteredModels, metricKey]
  );

  const comparedModels = useMemo(
    () => compareIds.map((id) => getModelById(id)),
    [compareIds]
  );

  const delta = useMemo(
    () => computeModelDelta(comparedModels[0], comparedModels[2]),
    [comparedModels]
  );

  const setCompareSlot = (slotIdx: 0 | 1 | 2, newId: string) => {
    const next: [string, string, string] = [...compareIds] as [string, string, string];
    next[slotIdx] = newId;
    onChangeCompareIds(next);
  };

  const toggleIntoComparison = (modelId: string) => {
    if (compareIds.includes(modelId)) return;
    const next: [string, string, string] = [compareIds[0], compareIds[1], modelId];
    onChangeCompareIds(next);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-10">
      {/* Header */}
      <header className="space-y-2 pb-6 border-b border-[#E4E6EB]">
        <div className="text-xs font-mono tabular-nums text-[#5A6070]">
          2008 – 2026 · {ALL_PHONE_MODELS.length} Flagships Across 4 Brands
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#111318]">
          Virtual Timeline & Cross-Brand Comparison
        </h1>
        <p className="text-sm md:text-base text-[#4A5060] max-w-2xl">
          Trace 18 years of Apple iPhone, Google Pixel, Nothing Phone, and Samsung Galaxy S design, then compare any three phones side by side.
        </p>
      </header>

      {/* Section 1: Interactive Evolution Chart & Filterable Timeline */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3">
          {/* Brand Filter Bar + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E9ECF1] rounded-xl">
              {(['all', ...BRAND_ORDER] as Array<PhoneBrand | 'all'>).map((b) => {
                const active = brandFilter === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrandFilter(b)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#111318] shadow-xs'
                        : 'text-[#5A6070] hover:text-[#111318]'
                    }`}
                  >
                    {b === 'all' ? `All Brands (${ALL_PHONE_MODELS.length})` : `${BRAND_META[b].name} (${getModelsForBrand(b).length})`}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="w-4 h-4 text-[#717889] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter brand, chip, year..."
                aria-label="Filter phone generations"
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#D8DCE3] rounded-lg text-[#111318] placeholder:text-[#868E9E] focus:outline-none focus:ring-2 focus:ring-[#0066CC]"
              />
            </div>
          </div>

          {/* Era Filter Strip */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F3F6] rounded-xl self-start">
            {ERA_ORDER.map((era) => {
              const active = eraFilter === era;
              return (
                <button
                  key={era}
                  type="button"
                  onClick={() => setEraFilter(era)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#5A6070] hover:text-[#111318]'
                  }`}
                >
                  {ERA_LABELS[era]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Metric Evolution Visualizer */}
        <div className="bg-white border border-[#E4E6EB] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#111318]">
                Hardware Evolution Curve — {activeMetric.label}
              </h2>
              <p className="text-xs text-[#5A6070]">
                Click any generation bar to load it into the 3D Studio.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F3F6] rounded-lg">
              {TIMELINE_METRICS.map((metric) => {
                const active = metric.key === metricKey;
                return (
                  <button
                    key={metric.key}
                    type="button"
                    onClick={() => setMetricKey(metric.key)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#0066CC] shadow-xs'
                        : 'text-[#5A6070] hover:text-[#111318]'
                    }`}
                  >
                    {metric.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bar Chart */}
          <div className="overflow-x-auto pb-2">
            <div
              className="grid items-end gap-2 h-48 pt-6"
              style={{
                minWidth: `${Math.max(640, series.length * 52)}px`,
                gridTemplateColumns: `repeat(${series.length}, minmax(44px, 1fr))`,
              }}
            >
              {series.map((point) => {
                const isSelected = point.id === selectedModelId;
                const isCompared = compareIds.includes(point.id);
                const heightPct = Math.max(10, Math.round(point.ratio * 100));
                return (
                  <button
                    key={point.id}
                    type="button"
                    onClick={() => onInspectModel(point.id)}
                    aria-label={`${point.shortName} (${point.year}): ${activeMetric.format(point.value)}`}
                    className="group flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer focus:outline-none"
                  >
                    <span className="text-[10px] font-mono tabular-nums text-[#5A6070] group-hover:text-[#111318] transition-colors">
                      {activeMetric.format(point.value)}
                    </span>
                    <div className="w-full flex-1 flex items-end justify-center px-0.5">
                      <div
                        className={`w-full max-w-[26px] rounded-t-md transition-all ${
                          isSelected
                            ? 'bg-[#0066CC]'
                            : isCompared
                            ? 'bg-[#334155]'
                            : 'bg-[#CBD5E1] group-hover:bg-[#64748B]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-medium whitespace-nowrap ${
                        isSelected ? 'text-[#0066CC] font-semibold' : 'text-[#475569]'
                      }`}
                    >
                      {point.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chronological Timeline Cards */}
        {filteredModels.length === 0 ? (
          <div className="bg-white border border-[#E4E6EB] rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#111318]">No archived phones matched "{searchQuery}".</p>
            <button
              type="button"
              onClick={() => {
                setBrandFilter('all');
                setEraFilter('all');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-[#0066CC] hover:underline cursor-pointer"
            >
              Reset timeline filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredModels.map((item) => {
              const inCompare = compareIds.includes(item.id);
              const isCurrent = item.id === selectedModelId;
              const itemBrand = getBrandForModel(item);
              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-colors ${
                    isCurrent ? 'border-[#0066CC]' : 'border-[#E4E6EB]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#5A6070]">
                      <span>{item.year} · {BRAND_META[itemBrand].name}</span>
                      <span className="truncate max-w-[110px] text-right">{item.os.osVersion}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#111318]">{item.name}</h3>
                    <div className="text-xs text-[#5A6070] font-mono tabular-nums">
                      {item.display.sizeInches}" · {item.camera.mainMp}MP · {item.hardware.port}
                    </div>
                    <p className="text-xs text-[#4A5060] leading-relaxed line-clamp-2">
                      {item.tagline}
                    </p>
                    <div className="flex items-center gap-1.5 pt-1">
                      {item.finishes.map((f) => (
                        <span
                          key={f.id}
                          title={f.name}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: f.swatchHex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-3 border-t border-[#EEF0F4]">
                    <button
                      type="button"
                      onClick={() => onInspectModel(item.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#111318] bg-[#F4F5F7] hover:bg-[#E8EBF0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Box className="w-3 h-3" />
                      3D
                    </button>
                    <button
                      type="button"
                      onClick={() => onUnlockModel(item.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0066CC] bg-[#0066CC]/8 hover:bg-[#0066CC]/15 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Smartphone className="w-3 h-3" />
                      OS
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleIntoComparison(item.id)}
                      aria-label={inCompare ? `${item.name} in comparison` : `Add ${item.name} to comparison`}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        inCompare
                          ? 'bg-[#111318] text-white'
                          : 'text-[#5A6070] border border-[#D8DCE3] hover:text-[#111318]'
                      }`}
                    >
                      {inCompare ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Side-by-Side Comparison Matrix */}
      <section className="bg-white border border-[#E4E6EB] rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#EEF0F4]">
          <div>
            <h2 className="text-xl font-bold text-[#111318]">Side-by-Side Cross-Brand Comparison</h2>
            <p className="text-xs text-[#5A6070] mt-1">
              Choose any three models across Apple, Google, Nothing, and Samsung to compare scale and engineering specs.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {([0, 1, 2] as const).map((slotIdx) => (
              <label key={slotIdx} className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-[#5A6070]">
                  Device {slotIdx + 1}
                </span>
                <select
                  aria-label={`Comparison slot ${slotIdx + 1}`}
                  value={compareIds[slotIdx]}
                  onChange={(e) => setCompareSlot(slotIdx, e.target.value)}
                  className="px-3 py-2 text-xs font-medium text-[#111318] bg-[#F8F9FB] border border-[#D8DCE3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0066CC]"
                >
                  {BRAND_ORDER.map((b) => (
                    <optgroup key={b} label={`${BRAND_META[b].name} ${BRAND_META[b].lineupName}`}>
                      {getModelsForBrand(b).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.year})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>

        {/* Scale Overlay + Delta Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 bg-[#F8F9FB] rounded-xl p-4 border border-[#EEF0F4]">
            <ScaleComparisonSvg models={comparedModels} />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-medium text-[#5A6070]">
              Delta: {comparedModels[0].shortName} ({comparedModels[0].year}) → {comparedModels[2].shortName} ({comparedModels[2].year})
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EEF0F4]">
                <div className="text-xs text-[#5A6070]">Generational Span</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#111318]">
                  {delta.yearSpan >= 0 ? `+${delta.yearSpan}` : delta.yearSpan} yrs
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EEF0F4]">
                <div className="text-xs text-[#5A6070]">Display Growth</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#111318]">
                  {delta.screenDeltaInches >= 0 ? `+${delta.screenDeltaInches}"` : `${delta.screenDeltaInches}"`}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EEF0F4]">
                <div className="text-xs text-[#5A6070]">Main Camera</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#0066CC]">
                  {delta.cameraMultiplier}× MP
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EEF0F4]">
                <div className="text-xs text-[#5A6070]">Compute Leap</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#0066CC]">
                  {delta.computeMultiplier}×
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EEF0F4]">
                <div className="text-xs text-[#5A6070]">Battery Capacity</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#111318]">
                  {delta.batteryDeltaPercent >= 0 ? `+${delta.batteryDeltaPercent}%` : `${delta.batteryDeltaPercent}%`}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EEF0F4]">
                <div className="text-xs text-[#5A6070]">Thickness Change</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#111318]">
                  {delta.thicknessDeltaMm >= 0 ? `+${delta.thicknessDeltaMm}` : delta.thicknessDeltaMm} mm
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#E4E6EB]">
                <th className="py-3 pr-4 text-xs font-medium text-[#5A6070] w-44">Specification</th>
                {comparedModels.map((m, i) => (
                  <th key={`${m.id}-${i}`} className="py-3 px-4 text-sm font-bold text-[#111318]">
                    {m.name}
                    <span className="ml-2 text-xs font-mono font-normal text-[#5A6070]">{m.year}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F4] text-xs">
              {[
                { label: 'Display', render: (m: IphoneModel) => `${m.display.sizeInches}" ${m.display.panelType}` },
                { label: 'Resolution & PPI', render: (m: IphoneModel) => `${m.display.resolution} (${m.display.ppi} PPI)`, mono: true },
                { label: 'Refresh Rate', render: (m: IphoneModel) => `${m.display.refreshRateHz} Hz`, mono: true },
                { label: 'Biometrics', render: (m: IphoneModel) => m.display.biometrics },
                { label: 'Processor', render: (m: IphoneModel) => `${m.silicon.chip} (${m.silicon.processNm}nm)` },
                { label: 'Memory (RAM)', render: (m: IphoneModel) => (m.silicon.ramGb < 1 ? `${Math.round(m.silicon.ramGb * 1024)} MB` : `${m.silicon.ramGb} GB`), mono: true },
                { label: 'Rear Camera', render: (m: IphoneModel) => m.camera.rearSummary },
                { label: 'Video Capture', render: (m: IphoneModel) => m.camera.videoSummary },
                { label: 'Enclosure', render: (m: IphoneModel) => m.hardware.enclosureMaterial },
                { label: 'Dimensions', render: (m: IphoneModel) => `${m.dimensions.heightMm} × ${m.dimensions.widthMm} × ${m.dimensions.depthMm} mm`, mono: true },
                { label: 'Weight', render: (m: IphoneModel) => `${m.dimensions.weightGrams} g`, mono: true },
                { label: 'Port & Battery', render: (m: IphoneModel) => `${m.hardware.port} · ${m.connectivity.batteryMah.toLocaleString()} mAh`, mono: true },
                { label: 'Water Resistance', render: (m: IphoneModel) => m.hardware.waterResistance },
                { label: 'Launch OS', render: (m: IphoneModel) => m.os.osVersion },
              ].map((row) => (
                <tr key={row.label} className="hover:bg-[#F9FAFB]">
                  <td className="py-3 pr-4 font-medium text-[#5A6070]">{row.label}</td>
                  {comparedModels.map((m, i) => (
                    <td
                      key={`${row.label}-${m.id}-${i}`}
                      className={`py-3 px-4 text-[#111318] ${row.mono ? 'font-mono tabular-nums' : ''}`}
                    >
                      {row.render(m)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
