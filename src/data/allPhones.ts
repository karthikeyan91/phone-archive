import { IPHONE_MODELS, IphoneModel, PhoneBrand } from './iphones';
import { GOOGLE_MODELS } from './googlePhones';
import { NOTHING_MODELS } from './nothingPhones';
import { SAMSUNG_MODELS } from './samsungPhones';

export { GOOGLE_MODELS, NOTHING_MODELS, SAMSUNG_MODELS };

export interface BrandMeta {
  id: PhoneBrand;
  name: string;
  shortName: string;
  lineupName: string;
  osLabel: string;
  unlockCta: string;
  accentHex: string;
  defaultModelId: string;
}

export const BRAND_ORDER: PhoneBrand[] = ['apple', 'google', 'nothing', 'samsung'];

export const BRAND_META: Record<PhoneBrand, BrandMeta> = {
  apple: {
    id: 'apple',
    name: 'Apple',
    shortName: 'Apple',
    lineupName: 'iPhone',
    osLabel: 'iOS',
    unlockCta: 'Unlock iOS',
    accentHex: '#0066CC',
    defaultModelId: 'iphone-18-pro',
  },
  google: {
    id: 'google',
    name: 'Google',
    shortName: 'Google',
    lineupName: 'Pixel',
    osLabel: 'Pixel OS',
    unlockCta: 'Unlock Pixel OS',
    accentHex: '#4285F4',
    defaultModelId: 'pixel-10-pro',
  },
  nothing: {
    id: 'nothing',
    name: 'Nothing',
    shortName: 'Nothing',
    lineupName: 'Nothing Phone',
    osLabel: 'Nothing OS',
    unlockCta: 'Unlock Nothing OS',
    accentHex: '#D71921',
    defaultModelId: 'nothing-phone-3',
  },
  samsung: {
    id: 'samsung',
    name: 'Samsung',
    shortName: 'Samsung',
    lineupName: 'Galaxy S',
    osLabel: 'One UI',
    unlockCta: 'Unlock One UI',
    accentHex: '#1428A0',
    defaultModelId: 'galaxy-s26-ultra',
  },
};

export const APPLE_MODELS: IphoneModel[] = IPHONE_MODELS.map((m) => ({
  ...m,
  brand: 'apple',
}));

export const MODELS_BY_BRAND: Record<PhoneBrand, IphoneModel[]> = {
  apple: APPLE_MODELS,
  google: GOOGLE_MODELS,
  nothing: NOTHING_MODELS,
  samsung: SAMSUNG_MODELS,
};

export const ALL_PHONE_MODELS: IphoneModel[] = [
  ...APPLE_MODELS,
  ...GOOGLE_MODELS,
  ...NOTHING_MODELS,
  ...SAMSUNG_MODELS,
];

export function getBrandForModel(model: IphoneModel): PhoneBrand {
  return model.brand ?? 'apple';
}

export function getModelsForBrand(brand: PhoneBrand): IphoneModel[] {
  return MODELS_BY_BRAND[brand];
}
