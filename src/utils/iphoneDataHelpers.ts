import { EraCategory, IphoneModel, PhoneBrand } from '../data/iphones';
import { ALL_PHONE_MODELS, getBrandForModel, getModelsForBrand } from '../data/allPhones';

export type ComparisonMetricKey =
  | 'screenSize'
  | 'cameraMp'
  | 'batteryMah'
  | 'performanceIndex'
  | 'weightGrams'
  | 'depthMm';

export interface MetricDefinition {
  key: ComparisonMetricKey;
  label: string;
  unit: string;
  getValue: (m: IphoneModel) => number;
  format: (val: number) => string;
}

export const TIMELINE_METRICS: MetricDefinition[] = [
  {
    key: 'screenSize',
    label: 'Display Diagonal',
    unit: 'in',
    getValue: (m) => m.display.sizeInches,
    format: (v) => `${v.toFixed(1)}"`,
  },
  {
    key: 'cameraMp',
    label: 'Main Camera',
    unit: 'MP',
    getValue: (m) => m.camera.mainMp,
    format: (v) => `${v} MP`,
  },
  {
    key: 'batteryMah',
    label: 'Battery Capacity',
    unit: 'mAh',
    getValue: (m) => m.connectivity.batteryMah,
    format: (v) => `${v.toLocaleString()} mAh`,
  },
  {
    key: 'performanceIndex',
    label: 'Relative Compute',
    unit: '× 3G',
    getValue: (m) => m.silicon.performanceIndex,
    format: (v) => `${v}×`,
  },
  {
    key: 'weightGrams',
    label: 'Weight',
    unit: 'g',
    getValue: (m) => m.dimensions.weightGrams,
    format: (v) => `${v} g`,
  },
  {
    key: 'depthMm',
    label: 'Thickness',
    unit: 'mm',
    getValue: (m) => m.dimensions.depthMm,
    format: (v) => `${v.toFixed(1)} mm`,
  },
];

export function getModelById(id: string): IphoneModel {
  return ALL_PHONE_MODELS.find((m) => m.id === id) ?? ALL_PHONE_MODELS[19];
}

/**
 * Cycles smoothly within the active brand's chronological lineup.
 */
export function getAdjacentModelId(currentId: string, direction: -1 | 1): string {
  const current = getModelById(currentId);
  const brandModels = getModelsForBrand(getBrandForModel(current));
  const index = brandModels.findIndex((m) => m.id === currentId);
  if (index === -1) return brandModels[0].id;
  const nextIndex = (index + direction + brandModels.length) % brandModels.length;
  return brandModels[nextIndex].id;
}

export function filterModelsByEra(
  models: IphoneModel[],
  era: EraCategory | 'all',
  searchQuery = '',
  brand: PhoneBrand | 'all' = 'all'
): IphoneModel[] {
  const normalized = searchQuery.trim().toLowerCase();
  return models.filter((model) => {
    const brandMatch = brand === 'all' || getBrandForModel(model) === brand;
    if (!brandMatch) return false;
    const eraMatch = era === 'all' || model.era === era;
    if (!eraMatch) return false;
    if (!normalized) return true;
    const haystack = [
      model.name,
      getBrandForModel(model),
      String(model.year),
      model.silicon.chip,
      model.os.osVersion,
      model.hardware.port,
      model.display.biometrics,
      model.tagline,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export interface ComparisonDeltaSummary {
  yearSpan: number;
  screenDeltaInches: number;
  cameraMultiplier: number;
  computeMultiplier: number;
  batteryDeltaPercent: number;
  thicknessDeltaMm: number;
  ppiDelta: number;
}

export function computeModelDelta(older: IphoneModel, newer: IphoneModel): ComparisonDeltaSummary {
  const yearSpan = newer.year - older.year;
  const screenDeltaInches = Number((newer.display.sizeInches - older.display.sizeInches).toFixed(1));
  const cameraMultiplier = Number((newer.camera.mainMp / Math.max(1, older.camera.mainMp)).toFixed(1));
  const computeMultiplier = Number(
    (newer.silicon.performanceIndex / Math.max(1, older.silicon.performanceIndex)).toFixed(1)
  );
  const batteryDeltaPercent = Math.round(
    ((newer.connectivity.batteryMah - older.connectivity.batteryMah) /
      Math.max(1, older.connectivity.batteryMah)) *
      100
  );
  const thicknessDeltaMm = Number((newer.dimensions.depthMm - older.dimensions.depthMm).toFixed(2));
  const ppiDelta = newer.display.ppi - older.display.ppi;

  return {
    yearSpan,
    screenDeltaInches,
    cameraMultiplier,
    computeMultiplier,
    batteryDeltaPercent,
    thicknessDeltaMm,
    ppiDelta,
  };
}

export function getNormalizedSeries(
  models: IphoneModel[],
  metricKey: ComparisonMetricKey
): Array<{ id: string; shortName: string; year: number; value: number; ratio: number }> {
  const def = TIMELINE_METRICS.find((m) => m.key === metricKey) ?? TIMELINE_METRICS[0];
  const raw = models.map((m) => ({
    id: m.id,
    shortName: m.shortName,
    year: m.year,
    value: def.getValue(m),
  }));
  const maxVal = Math.max(...raw.map((r) => r.value), 1);
  return raw.map((r) => ({
    ...r,
    ratio: Number((r.value / maxVal).toFixed(4)),
  }));
}
