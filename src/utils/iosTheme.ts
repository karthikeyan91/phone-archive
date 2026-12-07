import { IphoneModel } from '../data/iphones';

export type IosVersionKey =
  | 'os2'
  | 'os3'
  | 'ios4'
  | 'ios5'
  | 'ios6'
  | 'ios7'
  | 'ios8'
  | 'ios9'
  | 'ios10'
  | 'ios11'
  | 'ios11x'
  | 'ios12'
  | 'ios13'
  | 'ios14'
  | 'ios15'
  | 'ios16'
  | 'ios17'
  | 'ios18'
  | 'ios26'
  | 'ios27';

export interface IosVisualProfile {
  versionKey: IosVersionKey;
  signalStyle: 'classic-bars' | 'dots' | 'modern-bars';
  timePosition: 'center' | 'left';
  showAmPm: boolean;
  carrierLabel: string;
  networkLabel: string;
  homeHasWallpaper: boolean;
  dockStyle: 'metal-shelf' | 'glass-shelf' | 'frosted-bar' | 'floating-pill' | 'liquid-glass-pill';
  iconStyle: 'skeuo-gloss' | 'flat-vivid' | 'modern-squircle' | 'ios18-adaptive' | 'liquid-glass';
  lockClockStyle: 'skeuo-bar' | 'ultralight' | 'regular-clean' | 'bold-depth' | 'liquid-tall';
  unlockPrompt: 'slide-track' | 'slide-bare' | 'press-home' | 'swipe-bar';
  lockHasCornerButtons: boolean;
  lockHasCameraGrabber: boolean;
  lockNotificationStyle: 'skeuo-alert' | 'flat-strip' | 'ios10-card' | 'modern-stack' | 'bottom-stack' | 'liquid-glass';
  controlCenterStyle: 'none' | 'sheet-light' | 'card-rich' | 'modular-grid' | 'circular-grid' | 'liquid-glass-grid';
  siriStyle: 'none' | 'linen-mic' | 'waveform' | 'orb' | 'edge-glow';
  calcStyle: 'skeuo-lcd' | 'flat-tiles' | 'modern-circles' | 'liquid-circles';
  phonePadStyle: 'skeuo-grid' | 'thin-circles' | 'filled-circles' | 'liquid-circles';
  settingsStyle: 'pinstripe' | 'flat-grouped' | 'large-title' | 'liquid-glass';
  notesStyle: 'legal-pad' | 'flat-paper' | 'modern-notes' | 'liquid-glass';
  messagesStyle: 'skeuo-gloss' | 'flat-classic' | 'modern' | 'liquid-glass';
  musicLabel: 'iPod' | 'Music';
  musicIconVariant: 'ipod-classic' | 'orange-note' | 'pink-note' | 'white-gradient-note' | 'red-note';
  lockDateText: string;
  supportsDarkIcons: boolean;
}

const ID_TO_VERSION_KEY: Record<string, IosVersionKey> = {
  'iphone-3g': 'os2',
  'iphone-3gs': 'os3',
  'iphone-4': 'ios4',
  'iphone-4s': 'ios5',
  'iphone-5': 'ios6',
  'iphone-5s': 'ios7',
  'iphone-6': 'ios8',
  'iphone-6s': 'ios9',
  'iphone-7': 'ios10',
  'iphone-8': 'ios11',
  'iphone-x': 'ios11x',
  'iphone-xs': 'ios12',
  'iphone-11-pro': 'ios13',
  'iphone-12-pro': 'ios14',
  'iphone-13-pro': 'ios15',
  'iphone-14-pro': 'ios16',
  'iphone-15-pro': 'ios17',
  'iphone-16-pro': 'ios18',
  'iphone-17-pro': 'ios26',
  'iphone-18-pro': 'ios27',
};

const LOCK_DATES: Record<IosVersionKey, string> = {
  os2: 'Friday, July 11',
  os3: 'Friday, June 19',
  ios4: 'Thursday, June 24',
  ios5: 'Friday, October 14',
  ios6: 'Friday, September 21',
  ios7: 'Friday, September 20',
  ios8: 'Friday, September 19',
  ios9: 'Friday, September 25',
  ios10: 'Friday, September 16',
  ios11: 'Friday, September 22',
  ios11x: 'Friday, November 3',
  ios12: 'Friday, September 21',
  ios13: 'Friday, September 20',
  ios14: 'Friday, October 23',
  ios15: 'Friday, September 24',
  ios16: 'Friday, September 16',
  ios17: 'Friday, September 22',
  ios18: 'Friday, September 20',
  ios26: 'Friday, September 19',
  ios27: 'Friday, September 18',
};

export function getIosVisualProfile(model: IphoneModel): IosVisualProfile {
  const versionKey: IosVersionKey = ID_TO_VERSION_KEY[model.id] ?? 'ios27';
  const isClassicBezel = model.hardware.frontStyle === 'classic-bezel';

  const isOs2To3 = versionKey === 'os2' || versionKey === 'os3';
  const isIos4To6 = versionKey === 'ios4' || versionKey === 'ios5' || versionKey === 'ios6';
  const isSkeuo = isOs2To3 || isIos4To6;
  const isIos7To9 = versionKey === 'ios7' || versionKey === 'ios8' || versionKey === 'ios9';
  const isIos10 = versionKey === 'ios10';
  const isIos7To10 = isIos7To9 || isIos10;
  const isIos16To18 = versionKey === 'ios16' || versionKey === 'ios17' || versionKey === 'ios18';
  const isLiquid = versionKey === 'ios26' || versionKey === 'ios27';

  const signalStyle: IosVisualProfile['signalStyle'] = isSkeuo
    ? 'classic-bars'
    : isIos7To10
    ? 'dots'
    : 'modern-bars';

  const dockStyle: IosVisualProfile['dockStyle'] = isOs2To3
    ? 'metal-shelf'
    : isIos4To6
    ? 'glass-shelf'
    : isIos7To10 || versionKey === 'ios11'
    ? 'frosted-bar'
    : isLiquid
    ? 'liquid-glass-pill'
    : 'floating-pill';

  const iconStyle: IosVisualProfile['iconStyle'] = isSkeuo
    ? 'skeuo-gloss'
    : isIos7To10
    ? 'flat-vivid'
    : versionKey === 'ios18'
    ? 'ios18-adaptive'
    : isLiquid
    ? 'liquid-glass'
    : 'modern-squircle';

  const lockClockStyle: IosVisualProfile['lockClockStyle'] = isSkeuo
    ? 'skeuo-bar'
    : isIos7To9
    ? 'ultralight'
    : isIos16To18
    ? 'bold-depth'
    : isLiquid
    ? 'liquid-tall'
    : 'regular-clean';

  const unlockPrompt: IosVisualProfile['unlockPrompt'] = isSkeuo
    ? 'slide-track'
    : isIos7To9
    ? 'slide-bare'
    : isClassicBezel
    ? 'press-home'
    : 'swipe-bar';

  const lockNotificationStyle: IosVisualProfile['lockNotificationStyle'] = isSkeuo
    ? 'skeuo-alert'
    : isIos7To9
    ? 'flat-strip'
    : isIos10
    ? 'ios10-card'
    : isLiquid
    ? 'liquid-glass'
    : isIos16To18
    ? 'bottom-stack'
    : 'modern-stack';

  const controlCenterStyle: IosVisualProfile['controlCenterStyle'] = isSkeuo
    ? 'none'
    : isIos7To9
    ? 'sheet-light'
    : isIos10
    ? 'card-rich'
    : versionKey === 'ios18'
    ? 'circular-grid'
    : isLiquid
    ? 'liquid-glass-grid'
    : 'modular-grid';

  const siriStyle: IosVisualProfile['siriStyle'] = !model.os.siri
    ? 'none'
    : isSkeuo
    ? 'linen-mic'
    : model.year <= 2019
    ? 'waveform'
    : model.year <= 2023
    ? 'orb'
    : 'edge-glow';

  const musicIconVariant: IosVisualProfile['musicIconVariant'] =
    versionKey === 'os2' || versionKey === 'os3' || versionKey === 'ios4'
      ? 'ipod-classic'
      : versionKey === 'ios5' || versionKey === 'ios6'
      ? 'orange-note'
      : versionKey === 'ios7' || versionKey === 'ios8'
      ? 'pink-note'
      : versionKey === 'ios9' || versionKey === 'ios10' || versionKey === 'ios11' || versionKey === 'ios11x' || versionKey === 'ios12' || versionKey === 'ios13'
      ? 'white-gradient-note'
      : 'red-note';

  return {
    versionKey,
    signalStyle,
    timePosition: isClassicBezel ? 'center' : 'left',
    showAmPm: isSkeuo || isIos7To9,
    carrierLabel: model.year <= 2010 ? 'AT&T' : model.year <= 2016 ? 'Carrier' : '',
    networkLabel: model.year < 2012 ? '3G' : model.year < 2020 ? 'LTE' : '5G',
    homeHasWallpaper: !isOs2To3,
    dockStyle,
    iconStyle,
    lockClockStyle,
    unlockPrompt,
    lockHasCornerButtons: !isClassicBezel,
    lockHasCameraGrabber: versionKey === 'ios5' || versionKey === 'ios6' || isIos7To9,
    lockNotificationStyle,
    controlCenterStyle,
    siriStyle,
    calcStyle: isSkeuo
      ? 'skeuo-lcd'
      : isIos7To10
      ? 'flat-tiles'
      : isLiquid
      ? 'liquid-circles'
      : 'modern-circles',
    phonePadStyle: isSkeuo
      ? 'skeuo-grid'
      : isIos7To10
      ? 'thin-circles'
      : isLiquid
      ? 'liquid-circles'
      : 'filled-circles',
    settingsStyle: isSkeuo
      ? 'pinstripe'
      : isIos7To10
      ? 'flat-grouped'
      : isLiquid
      ? 'liquid-glass'
      : 'large-title',
    notesStyle: isSkeuo
      ? 'legal-pad'
      : isIos7To10
      ? 'flat-paper'
      : isLiquid
      ? 'liquid-glass'
      : 'modern-notes',
    messagesStyle: isSkeuo
      ? 'skeuo-gloss'
      : isIos7To10
      ? 'flat-classic'
      : isLiquid
      ? 'liquid-glass'
      : 'modern',
    musicLabel: versionKey === 'os2' || versionKey === 'os3' || versionKey === 'ios4' ? 'iPod' : 'Music',
    musicIconVariant,
    lockDateText: LOCK_DATES[versionKey],
    supportsDarkIcons: versionKey === 'ios18' || isLiquid,
  };
}
