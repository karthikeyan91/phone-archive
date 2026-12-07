import { useEffect, useState } from 'react';
import {
  Bluetooth,
  Box,
  Calculator,
  Calendar,
  Camera,
  ChevronRight,
  Clock,
  CloudSun,
  Fingerprint,
  Flashlight,
  Image,
  Lock,
  MessageSquare,
  Mic,
  Moon,
  Music,
  PenTool,
  Phone,
  Plane,
  RotateCcw,
  ScanFace,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Sun,
  Unlock,
  Volume2,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { FinishOption, IphoneModel, PhoneBrand } from '../data/iphones';
import { BRAND_META, BRAND_ORDER, getBrandForModel, getModelsForBrand } from '../data/allPhones';
import { getIosVisualProfile } from '../utils/iosTheme';
import { IosAppIcon, IosIconId } from './os/IosAppIcon';
import { IosWallpaper } from './os/IosWallpaper';
import {
  AppStoreApp,
  CalculatorApp,
  CameraApp,
  CapturedPhoto,
  DEMO_TRACKS,
  MessagesApp,
  MusicApp,
  NotesApp,
  PhoneApp,
  PhotosApp,
  SettingsApp,
  WeatherApp,
} from './os/OsApps';

type ActiveAppId =
  | null
  | 'phone'
  | 'messages'
  | 'camera'
  | 'photos'
  | 'music'
  | 'calculator'
  | 'notes'
  | 'weather'
  | 'appstore'
  | 'settings';

interface OsSimulatorViewProps {
  model: IphoneModel;
  finish: FinishOption;
  glyphsActive?: boolean;
  onToggleGlyphs?: () => void;
  onSelectBrand?: (brand: PhoneBrand) => void;
  onSelectModel: (id: string) => void;
  onSelectFinish: (finishId: string) => void;
  onOpen3D: () => void;
}

export function OsSimulatorView({
  model,
  finish,
  glyphsActive = true,
  onToggleGlyphs,
  onSelectBrand,
  onSelectModel,
  onSelectFinish,
  onOpen3D,
}: OsSimulatorViewProps) {
  const brand = getBrandForModel(model);
  const isApple = brand === 'apple';
  const isGoogle = brand === 'google';
  const isNothing = brand === 'nothing';
  const isSamsung = brand === 'samsung';
  const brandModels = getModelsForBrand(brand);
  const profile = getIosVisualProfile(model);
  const [localGlyphs, setLocalGlyphs] = useState(glyphsActive);
  const effectiveGlyphs = onToggleGlyphs ? glyphsActive : localGlyphs;
  const handleToggleGlyphs = () => {
    if (onToggleGlyphs) {
      onToggleGlyphs();
    } else {
      setLocalGlyphs((g) => !g);
    }
    showToast(!effectiveGlyphs ? 'Glyph Interface · Active' : 'Glyph Interface · Muted');
  };
  const [isLocked, setIsLocked] = useState(true);
  const [slideProgress, setSlideProgress] = useState(0);
  const [activeApp, setActiveApp] = useState<ActiveAppId>(null);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [siriOpen, setSiriOpen] = useState(false);
  const [siriReply, setSiriReply] = useState<string>('');
  const [islandExpanded, setIslandExpanded] = useState(false);

  // Live OS System Toggles
  const [darkMode, setDarkMode] = useState(false);
  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true);
  const [airplaneMode, setAirplaneMode] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [brightness, setBrightness] = useState(96);
  const [volume, setVolume] = useState(72);
  const [alwaysOn, setAlwaysOn] = useState(true);
  const [silentMode, setSilentMode] = useState(false);
  const [hardwareToast, setHardwareToast] = useState<string | null>(null);

  // Music & Live Activity State
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Installed Milestone Apps & Captured Photos
  const [installedApps, setInstalledApps] = useState<string[]>([]);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([
    {
      id: 'seed-1',
      title: `${model.shortName} Studio Sample`,
      lens: '1x',
      aperture: 'f/1.8',
      mode: 'PHOTO',
      gradient: [model.os.wallpaperGradient[0], model.os.wallpaperGradient[1]],
      timestamp: `${model.year}`,
    },
    {
      id: 'seed-2',
      title: 'Cupertino Dusk',
      lens: model.os.cameraLenses[0] ?? '1x',
      aperture: 'f/2.2',
      mode: 'PHOTO',
      gradient: ['#1E3A8A', '#F97316'],
      timestamp: `${model.year}`,
    },
  ]);

  const assistantName = isGoogle
    ? model.year >= 2024
      ? 'Gemini'
      : 'Google Assistant'
    : isNothing
    ? 'Essential AI'
    : isSamsung
    ? model.year >= 2024
      ? 'Galaxy AI'
      : 'Bixby'
    : 'Siri';
  const quickPanelLabel = isApple ? 'Control Center' : isSamsung ? 'Quick Panel' : 'Quick Settings';
  const brandCity = isGoogle ? 'Mountain View' : isNothing ? 'London' : isSamsung ? 'Seoul' : 'Cupertino';

  // Reset lock screen & era defaults when switching device generation
  useEffect(() => {
    setIsLocked(true);
    setSlideProgress(0);
    setActiveApp(null);
    setControlCenterOpen(false);
    setSiriOpen(false);
    setIslandExpanded(false);
    setDarkMode(isNothing ? true : model.os.darkMode && model.year >= 2022);
    setInstalledApps([]);
    setSiriReply(`Hi! I’m ${assistantName} on ${model.name} (${model.os.osVersion}). Ask me about this device.`);
  }, [model.id, model.name, model.os.darkMode, model.os.osVersion, model.year, assistantName, isNothing]);

  const showToast = (msg: string) => {
    setHardwareToast(msg);
    window.setTimeout(() => {
      setHardwareToast((curr) => (curr === msg ? null : curr));
    }, 1800);
  };

  const unlockDevice = () => {
    setIsLocked(false);
    setSlideProgress(0);
    setControlCenterOpen(false);
  };

  const lockDevice = () => {
    setIsLocked(true);
    setActiveApp(null);
    setControlCenterOpen(false);
    setSiriOpen(false);
    setIslandExpanded(false);
  };

  const goHome = () => {
    if (isLocked) {
      unlockDevice();
      return;
    }
    setActiveApp(null);
    setControlCenterOpen(false);
    setSiriOpen(false);
  };

  const triggerActionOrMute = () => {
    if (model.hardware.actionButton) {
      setFlashlightOn((f) => {
        const next = !f;
        showToast(next ? 'Action Button · Flashlight On' : 'Action Button · Flashlight Off');
        return next;
      });
    } else {
      setSilentMode((s) => {
        const next = !s;
        showToast(next ? 'Silent Mode On' : 'Ringer On');
        return next;
      });
    }
  };

  const triggerCameraControl = () => {
    setIsLocked(false);
    setControlCenterOpen(false);
    setActiveApp('camera');
    showToast('Camera Control · Launched');
  };

  const isClassicBezel = model.hardware.frontStyle === 'classic-bezel';
  const isSamsungOvalHome = model.hardware.frontStyle === 'samsung-oval-home';
  const isClassicAndroidBezel =
    model.hardware.frontStyle === 'android-classic-bezel' || isSamsungOvalHome;
  const isSlimBezel = model.hardware.frontStyle === 'infinity-slim-bezel';
  const hasBezelChin = isClassicBezel || isClassicAndroidBezel;
  const isBoxyUltra =
    model.hardware.chassisStyle === 'samsung-boxy-ultra' && model.dimensions.cornerRadiusMm <= 4.5;
  const isRoundedUltra =
    model.hardware.chassisStyle === 'samsung-boxy-ultra' && model.dimensions.cornerRadiusMm > 4.5;
  const isSkeuo = isApple && profile.iconStyle === 'skeuo-gloss';
  const isLiquid = isApple && profile.iconStyle === 'liquid-glass';
  const currentTrack = DEMO_TRACKS[trackIndex];

  const appGrid: Array<{
    id: ActiveAppId | 'calendar' | 'clock';
    iconId: IosIconId;
    label: string;
    available: boolean;
  }> = [
    { id: 'calendar', iconId: 'calendar', label: 'Calendar', available: true },
    { id: 'photos', iconId: 'photos', label: isSamsung ? 'Gallery' : 'Photos', available: true },
    { id: 'camera', iconId: 'camera', label: 'Camera', available: true },
    { id: 'weather', iconId: 'weather', label: 'Weather', available: true },
    { id: 'clock', iconId: 'clock', label: 'Clock', available: true },
    { id: 'notes', iconId: 'notes', label: isGoogle ? 'Keep' : 'Notes', available: true },
    { id: 'calculator', iconId: 'calculator', label: 'Calculator', available: true },
    {
      id: 'appstore',
      iconId: 'appstore',
      label: isApple ? 'App Store' : 'Play Store',
      available: model.os.appStore,
    },
    { id: 'settings', iconId: 'settings', label: 'Settings', available: true },
  ];

  const dockApps: Array<{ id: ActiveAppId; iconId: IosIconId; label: string }> = [
    { id: 'phone', iconId: 'phone', label: 'Phone' },
    { id: 'messages', iconId: 'messages', label: 'Messages' },
    { id: 'music', iconId: 'music', label: isApple ? profile.musicLabel : 'Music' },
    { id: 'camera', iconId: 'camera', label: 'Camera' },
  ];

  const renderBrandAppIcon = (iconId: IosIconId, size: 'grid' | 'dock' = 'grid') => {
    if (isApple) {
      return <IosAppIcon id={iconId} profile={profile} darkMode={darkMode} size={size} />;
    }
    const dim = size === 'dock' ? 'w-11 h-11' : 'w-12 h-12';
    const iconSize = size === 'dock' ? 'w-5 h-5' : 'w-5 h-5';
    const glyphMap: Record<IosIconId, typeof Phone> = {
      calendar: Calendar,
      photos: Image,
      camera: Camera,
      weather: CloudSun,
      clock: Clock,
      notes: StickyNote,
      calculator: Calculator,
      appstore: ShoppingBag,
      settings: Settings,
      phone: Phone,
      messages: MessageSquare,
      music: Music,
    };
    const IconComp = glyphMap[iconId];

    if (isNothing) {
      const hasRedDot = iconId === 'camera' || iconId === 'clock' || iconId === 'settings';
      return (
        <span
          className={`${dim} relative rounded-full bg-[#15171C]/95 border border-white/18 text-white flex items-center justify-center shadow-md`}
        >
          <IconComp className={`${iconSize} stroke-[1.7]`} />
          {hasRedDot && (
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#D71921]" />
          )}
        </span>
      );
    }

    if (isGoogle) {
      const isMaterialYou = model.os.eraStyle === 'pixel-material-you';
      const materialColors: Record<IosIconId, string> = {
        calendar: '#4285F4',
        photos: '#EA4335',
        camera: '#202124',
        weather: '#FBBC04',
        clock: '#1A73E8',
        notes: '#F9AB00',
        calculator: '#34A853',
        appstore: '#0F9D58',
        settings: '#5F6368',
        phone: '#1A73E8',
        messages: '#1A73E8',
        music: '#EA4335',
      };
      return (
        <span
          className={`${dim} rounded-full flex items-center justify-center shadow-md border ${
            isMaterialYou
              ? 'border-white/20 text-[#12161F]'
              : 'bg-white border-black/10'
          }`}
          style={
            isMaterialYou
              ? {
                  backgroundColor: darkMode ? '#222A35' : `${model.os.wallpaperAccent}E8`,
                  color: darkMode ? model.os.wallpaperAccent : '#111827',
                }
              : { color: materialColors[iconId] }
          }
        >
          <IconComp className={`${iconSize} stroke-[2]`} />
        </span>
      );
    }

    // Samsung One UI vibrant squircle / TouchWiz rounded tile
    const samsungColors: Record<IosIconId, string> = {
      calendar: '#E11D48',
      photos: '#EC4899',
      camera: '#DC2626',
      weather: '#0284C7',
      clock: '#4F46E5',
      notes: '#EA580C',
      calculator: '#0D9488',
      appstore: '#2563EB',
      settings: '#475569',
      phone: '#16A34A',
      messages: '#2563EB',
      music: '#9333EA',
    };
    return (
      <span
        className={`${dim} ${
          model.os.eraStyle === 'samsung-one-ui' ? 'rounded-[17px]' : 'rounded-[12px]'
        } text-white flex items-center justify-center shadow-md border border-white/15`}
        style={{ backgroundColor: samsungColors[iconId] }}
      >
        <IconComp className={`${iconSize} stroke-[2]`} />
      </span>
    );
  };

  const frameCornerRadius = isBoxyUltra
    ? 'rounded-[16px]'
    : isRoundedUltra
    ? 'rounded-[30px]'
    : hasBezelChin
    ? 'rounded-[38px]'
    : 'rounded-[48px]';
  const screenCornerRadius = isBoxyUltra
    ? 'rounded-[10px]'
    : isRoundedUltra
    ? 'rounded-[22px]'
    : hasBezelChin
    ? 'rounded-[4px]'
    : isSlimBezel
    ? 'rounded-[24px]'
    : 'rounded-[38px]';
  const showDockLabels = isApple && model.year <= 2016; // Classic iOS 2–10 showed dock labels; iOS 11+ removed them

  const renderSignalIndicator = () => {
    if (airplaneMode) {
      return <span className="text-[10px]">✈</span>;
    }
    if (profile.signalStyle === 'dots') {
      // Iconic iOS 7 – iOS 10 five circular signal dots
      return (
        <span className="inline-flex items-center gap-[2px]" aria-label="Signal strength">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`w-[4.5px] h-[4.5px] rounded-full ${
                i < 4 ? 'bg-white' : 'border border-white/85 bg-transparent'
              }`}
            />
          ))}
        </span>
      );
    }
    const barHeights = profile.signalStyle === 'classic-bars' ? [3, 5, 7, 9, 11] : [4, 6, 8, 10];
    return (
      <span className="inline-flex items-end gap-[1.5px] h-[11px]" aria-label="Signal strength">
        {barHeights.map((h, i) => (
          <span key={i} className="w-[2.2px] rounded-[0.5px] bg-white" style={{ height: `${h}px` }} />
        ))}
      </span>
    );
  };

  const renderBatteryIndicator = () => {
    if (profile.signalStyle === 'classic-bars') {
      // Classic iPhone OS 2–iOS 6 metallic green battery capsule
      return (
        <span className="inline-flex items-center gap-0.5">
          <span className="w-[18px] h-[9px] rounded-[2px] border border-white/85 p-[1px] flex items-center">
            <span className="w-full h-full bg-gradient-to-b from-[#86EFAC] to-[#22C55E] rounded-[0.5px]" />
          </span>
          <span className="w-[1.5px] h-[4px] bg-white/80 rounded-r-[1px]" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-[1.5px]">
        <span className="w-[20px] h-[9.5px] rounded-[2.5px] border border-white/80 p-[1px] flex items-center">
          <span className="w-full h-full bg-white rounded-[1px]" />
        </span>
        <span className="w-[1.5px] h-[4px] bg-white/75 rounded-r-[1px]" />
      </span>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Hardware-Accurate Interactive Device */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative flex items-center justify-center py-2">
            {/* Left Side Physical Hardware Buttons */}
            <div className="flex flex-col gap-2.5 mr-[-2px] z-10">
              {(isApple || model.hardware.actionButton) && (
                <button
                  type="button"
                  onClick={triggerActionOrMute}
                  title={
                    isNothing
                      ? 'Essential Key (Toggle Flashlight)'
                      : model.hardware.actionButton
                      ? 'Action Button (Toggle Flashlight)'
                      : 'Ring / Silent Switch'
                  }
                  aria-label={
                    model.hardware.actionButton ? 'Press Action Button' : 'Toggle Silent Switch'
                  }
                  className="w-1.5 h-6 rounded-l-sm bg-[#8C93A0] hover:bg-[#0066CC] transition-colors cursor-pointer"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setVolume((v) => Math.min(100, v + 10));
                  showToast('Volume Up');
                }}
                title="Volume Up"
                aria-label="Volume Up"
                className="w-1.5 h-10 rounded-l-sm bg-[#8C93A0] hover:bg-[#0066CC] transition-colors cursor-pointer"
              />
              <button
                type="button"
                onClick={() => {
                  setVolume((v) => Math.max(0, v - 10));
                  showToast('Volume Down');
                }}
                title="Volume Down"
                aria-label="Volume Down"
                className="w-1.5 h-10 rounded-l-sm bg-[#8C93A0] hover:bg-[#0066CC] transition-colors cursor-pointer"
              />
            </div>

            {/* Physical Phone Chassis */}
            <div
              data-testid="os-simulator-device"
              data-locked={isLocked ? 'true' : 'false'}
              data-os-version={model.os.osVersion}
              data-ios-key={profile.versionKey}
              className={`relative w-[312px] sm:w-[328px] p-2.5 shadow-2xl transition-all duration-300 ${frameCornerRadius}`}
              style={{
                backgroundColor: finish.frameHex,
                boxShadow: '0 24px 55px rgba(15, 23, 42, 0.22), inset 0 0 0 1.5px rgba(255,255,255,0.35)',
              }}
            >
              {/* Front Glass Bezel */}
              <div
                className={`relative flex flex-col overflow-hidden ${
                  hasBezelChin
                    ? 'rounded-[30px] px-3 pt-6 pb-4'
                    : isSlimBezel
                    ? 'rounded-[32px] px-2 pt-3.5 pb-3.5'
                    : isBoxyUltra
                    ? 'rounded-[12px] p-1.5'
                    : isRoundedUltra
                    ? 'rounded-[26px] p-1.5'
                    : 'rounded-[40px] p-1.5'
                }`}
                style={{ backgroundColor: finish.frontBezelHex }}
              >
                {/* Classic Top Earpiece Bezel */}
                {(hasBezelChin || isSlimBezel) && (
                  <div className={`flex items-center justify-center gap-3 ${isSlimBezel ? 'pb-2' : 'pb-4'}`}>
                    {(model.year >= 2010 || !isApple) && (
                      <span className="w-2 h-2 rounded-full bg-[#1E2430] ring-1 ring-white/15" />
                    )}
                    <span className="w-12 h-1.5 rounded-full bg-[#242830] ring-1 ring-white/10" />
                  </div>
                )}

                {/* Active Interactive Screen */}
                <div
                  className={`relative w-full overflow-hidden flex flex-col ${screenCornerRadius} ${
                    hasBezelChin ? 'h-[458px]' : isSlimBezel ? 'h-[556px]' : 'h-[602px]'
                  }`}
                  style={{
                    filter: `brightness(${Math.max(45, brightness)}%)`,
                  }}
                >
                  {/* Era-Authentic Wallpaper Layer */}
                  <IosWallpaper versionKey={profile.versionKey} isLockScreen={isLocked} model={model} />

                  {/* iOS 18–27 Apple Intelligence Rainbow Edge Glow when Siri active */}
                  {siriOpen && profile.siriStyle === 'edge-glow' && (
                    <div
                      className="absolute inset-0 z-50 pointer-events-none rounded-[inherit]"
                      style={{
                        boxShadow:
                          'inset 0 0 16px 3px rgba(168,85,247,0.85), inset 0 0 28px 6px rgba(56,189,248,0.65), inset 0 0 10px 2px rgba(244,63,94,0.75)',
                      }}
                    />
                  )}

                  {/* ==================== ERA-AUTHENTIC STATUS BAR ==================== */}
                  <div
                    className={`relative z-30 px-3.5 flex items-center justify-between text-[10.5px] font-semibold text-white select-none ${
                      isSkeuo
                        ? 'py-1 bg-black/75 border-b border-white/15'
                        : hasBezelChin
                        ? 'pt-1.5 pb-1'
                        : 'pt-2.5 pb-1.5 px-4'
                    }`}
                  >
                    {/* Left Status Cluster */}
                    {isApple && profile.timePosition === 'center' ? (
                      <div className="flex items-center gap-1.5">
                        {renderSignalIndicator()}
                        {profile.carrierLabel && <span className="text-[10px] font-medium">{profile.carrierLabel}</span>}
                        {wifiEnabled && !airplaneMode ? (
                          <Wifi className="w-3 h-3" />
                        ) : (
                          <span className="text-[9.5px]">{profile.networkLabel}</span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        {model.hardware.frontStyle === 'punch-hole-left' && (
                          <span className="w-3 h-3 rounded-full bg-black ring-1 ring-white/25 shrink-0" />
                        )}
                        <span
                          className={`font-semibold tabular-nums text-[12px] pl-0.5 ${
                            isNothing ? 'font-mono tracking-wider' : ''
                          }`}
                        >
                          9:41
                        </span>
                      </div>
                    )}

                    {/* Center Status: Centered Time (Classic iOS) OR Front Cutout */}
                    {isApple && profile.timePosition === 'center' ? (
                      <span className="tabular-nums font-semibold tracking-tight">
                        {profile.showAmPm ? '9:41 AM' : '9:41'}
                      </span>
                    ) : !isApple ? (
                      model.hardware.frontStyle === 'punch-hole-center' ? (
                        <span className="w-3 h-3 bg-black rounded-full ring-1 ring-white/25 mx-auto" />
                      ) : (
                        <span className="mx-auto" />
                      )
                    ) : model.hardware.frontStyle === 'notch-wide' || model.hardware.frontStyle === 'notch-narrow' ? (
                      <div
                        className={`h-5 bg-[#050608] rounded-b-2xl mx-auto -mt-2.5 ${
                          model.hardware.frontStyle === 'notch-wide' ? 'w-32' : 'w-24'
                        }`}
                      />
                    ) : model.hardware.frontStyle === 'dynamic-island' ? (
                      <button
                        type="button"
                        onClick={() => setIslandExpanded((e) => !e)}
                        aria-label="Interact with Dynamic Island"
                        className={`mx-auto bg-black text-white rounded-full transition-all duration-200 flex items-center justify-between px-2.5 cursor-pointer border border-white/10 ${
                          islandExpanded
                            ? 'w-44 h-11 py-1.5'
                            : isPlaying
                            ? 'w-28 h-6'
                            : 'w-20 h-6'
                        }`}
                      >
                        {islandExpanded ? (
                          <div className="w-full flex items-center justify-between text-[10px]">
                            <div className="text-left truncate pr-2">
                              <div className="font-semibold truncate">{currentTrack.title}</div>
                              <div className="text-[9px] text-white/60">{isPlaying ? 'Playing' : 'Paused'}</div>
                            </div>
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsPlaying((p) => !p);
                              }}
                              className="px-2 py-0.5 rounded-full bg-white/15 text-[9px]"
                            >
                              {isPlaying ? 'Pause' : 'Play'}
                            </span>
                          </div>
                        ) : (
                          <>
                            <span className="w-2 h-2 rounded-full bg-[#1C2A45]" />
                            {isPlaying && <span className="text-[9px] font-mono text-emerald-400">♪</span>}
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIslandExpanded((e) => !e)}
                        aria-label="Expand Liquid Glass Live Activity"
                        className={`mx-auto transition-all cursor-pointer flex items-center justify-center ${
                          islandExpanded
                            ? 'w-44 h-10 bg-black/70 border border-white/35 rounded-full px-3 text-[10px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]'
                            : 'w-3 h-3 bg-black rounded-full ring-1 ring-white/25'
                        }`}
                      >
                        {islandExpanded && (
                          <span className="truncate">{currentTrack.title} · {isPlaying ? 'Playing' : 'Ready'}</span>
                        )}
                      </button>
                    )}

                    {/* Right Status Cluster (+ Control Center / Quick Settings trigger) */}
                    <button
                      type="button"
                      onClick={() => {
                        if (model.os.controlCenter && !isLocked) {
                          setControlCenterOpen((o) => !o);
                        }
                      }}
                      aria-label={model.os.controlCenter ? `Toggle ${quickPanelLabel}` : 'Battery status'}
                      className="flex items-center gap-1.5 text-[10px] cursor-pointer"
                    >
                      {(!isApple || profile.timePosition === 'left') && (
                        <>
                          {renderSignalIndicator()}
                          {wifiEnabled && !airplaneMode ? <Wifi className="w-3 h-3" /> : <span>5G</span>}
                        </>
                      )}
                      {renderBatteryIndicator()}
                      {model.hardware.frontStyle === 'punch-hole-right' && (
                        <span className="w-3 h-3 rounded-full bg-black ring-1 ring-white/25 ml-0.5 shrink-0" />
                      )}
                    </button>
                  </div>

                  {/* Hardware action toast */}
                  {hardwareToast && (
                    <div className="absolute top-11 left-1/2 -translate-x-1/2 z-50 px-3 py-1 rounded-full bg-black/80 text-white text-[10px] font-medium whitespace-nowrap border border-white/15">
                      {hardwareToast}
                    </div>
                  )}

                  {/* ==================== LOCK SCREEN vs UNLOCKED SCREEN ==================== */}
                  {isLocked ? (
                    !isApple ? (
                      <div className="relative z-10 flex-1 flex flex-col justify-between text-white">
                        {/* BRAND-AUTHENTIC NON-APPLE LOCK SCREEN */}
                        {isGoogle ? (
                          model.os.eraStyle === 'pixel-material-you' ? (
                            // Pixel Material You: Top-left At a Glance + Oversized Two-Line Stacked Clock
                            <div className="pt-5 px-5">
                              <div className="text-left space-y-0.5">
                                <div className="text-xs font-medium text-white/95">Thu, Oct 16</div>
                                <div className="inline-flex items-center gap-1 text-[11px] text-white/85">
                                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                                  <span>68°F · {brandCity}</span>
                                </div>
                              </div>
                              <div
                                className="mt-7 text-center font-bold leading-[0.86] tracking-[-0.04em] tabular-nums select-none"
                                style={{
                                  fontSize: '78px',
                                  color: `${model.os.wallpaperAccent}`,
                                  textShadow: '0 6px 24px rgba(0,0,0,0.32)',
                                }}
                              >
                                <div>09</div>
                                <div>41</div>
                              </div>
                            </div>
                          ) : (
                            // Classic Pixel Lock Screen
                            <div className="pt-7 px-5 text-center">
                              <div className="text-[62px] font-light leading-none tracking-tight tabular-nums">
                                9:41
                              </div>
                              <div className="text-xs text-white/90 mt-2">Thu, Oct 16 · 68°F</div>
                            </div>
                          )
                        ) : isNothing ? (
                          // Nothing OS Dot-Matrix Monochrome Lock Screen + Circular Widgets
                          <div className="pt-5 px-5 text-center space-y-4">
                            <div>
                              <div className="text-[10px] font-mono tracking-[0.26em] text-white/75 uppercase">
                                THU · JUL 17 · LONDON
                              </div>
                              <div
                                className="text-[68px] font-mono font-bold leading-none tracking-[0.06em] mt-1.5 text-white tabular-nums"
                                style={{ textShadow: '0 0 18px rgba(255,255,255,0.22)' }}
                              >
                                09:41
                              </div>
                            </div>
                            <div className="flex items-center justify-center gap-3">
                              <div className="w-12 h-12 rounded-full bg-white/10 border border-white/25 flex flex-col items-center justify-center">
                                <span className="text-[11px] font-mono font-bold">64°</span>
                                <span className="text-[8px] font-mono text-white/65">LDN</span>
                              </div>
                              <button
                                type="button"
                                onClick={handleToggleGlyphs}
                                className="px-3 h-12 rounded-full bg-white/10 border border-white/25 flex items-center gap-1.5 text-[10px] font-mono cursor-pointer hover:bg-white/18"
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    effectiveGlyphs ? 'bg-[#D71921]' : 'bg-white/30'
                                  }`}
                                />
                                <span>GLYPHS {effectiveGlyphs ? 'ON' : 'OFF'}</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          // Samsung One UI / TouchWiz Lock Screen
                          <div className="pt-6 px-5 text-center">
                            <div className="text-[64px] font-light leading-none tracking-tight tabular-nums">
                              9:41
                            </div>
                            <div className="text-xs font-medium text-white/90 mt-1.5">
                              Thu, Jan 22 · 64° {brandCity}
                            </div>
                            <div className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-0.5 rounded-full bg-white/12 border border-white/15 text-[10px] font-medium">
                              <span>{model.os.osVersion}</span>
                            </div>
                          </div>
                        )}

                        {/* Brand Notification Card */}
                        <div className="px-4 my-auto">
                          <div
                            className={`p-3 text-left shadow-md ${
                              isNothing
                                ? 'rounded-2xl bg-[#111318]/90 border border-white/25 font-mono'
                                : isGoogle
                                ? 'rounded-[22px] bg-[#1C212B]/82 border border-white/16'
                                : 'rounded-2xl bg-black/38 border border-white/18'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] text-white/75 mb-0.5">
                              <span className="inline-flex items-center gap-1.5 font-semibold">
                                {isNothing && <span className="w-1.5 h-1.5 rounded-full bg-[#D71921]" />}
                                {model.os.osVersion}
                              </span>
                              <span>now</span>
                            </div>
                            <p className="text-xs text-white/95 leading-snug">
                              {model.os.keySoftwareFeatures[0]}
                            </p>
                          </div>
                        </div>

                        {/* Brand Bottom Unlock Area + Samsung Now Bar */}
                        <div className="px-5 pb-3.5 space-y-3">
                          {isSamsung && model.year >= 2025 && (
                            <button
                              type="button"
                              onClick={() => {
                                setIsPlaying((p) => !p);
                                showToast('Now Bar · Live Media Control');
                              }}
                              className="mx-auto flex items-center justify-between gap-2 w-48 px-3 py-1.5 rounded-full bg-black/75 border border-white/25 text-[10px] cursor-pointer hover:bg-black/90"
                            >
                              <span className="inline-flex items-center gap-1.5 truncate">
                                <Sparkles className="w-3 h-3 text-sky-400 shrink-0" />
                                <span className="truncate font-medium">Now Bar · {currentTrack.title}</span>
                              </span>
                              <span className="text-sky-300 font-mono">{isPlaying ? '❚❚' : '▶'}</span>
                            </button>
                          )}

                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => setFlashlightOn((f) => !f)}
                              aria-label="Toggle Torch"
                              className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                                flashlightOn
                                  ? 'bg-white text-black'
                                  : isNothing
                                  ? 'bg-[#14161B] border border-white/25 text-white'
                                  : 'bg-black/40 text-white'
                              }`}
                            >
                              <Flashlight className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={unlockDevice}
                              aria-label="Unlock Screen"
                              className={`px-3.5 py-2 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95 ${
                                isNothing
                                  ? 'bg-[#14161B] border border-white/35 text-white font-mono hover:bg-white hover:text-black'
                                  : isGoogle
                                  ? 'bg-white/95 text-[#111827] shadow-md hover:bg-white'
                                  : 'bg-white/92 text-[#111318] shadow-md hover:bg-white'
                              }`}
                            >
                              <Fingerprint
                                className={`w-4 h-4 ${isNothing ? 'text-[#D71921]' : ''}`}
                              />
                              <span>{isNothing ? 'UNLOCK' : 'Tap to unlock'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setIsLocked(false);
                                setActiveApp('camera');
                              }}
                              aria-label="Quick launch Camera"
                              className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                                isNothing
                                  ? 'bg-[#14161B] border border-white/25 text-white'
                                  : 'bg-black/40 text-white'
                              }`}
                            >
                              <Camera className="w-4 h-4" />
                            </button>
                          </div>
                          {!hasBezelChin && <div className="w-24 h-1 rounded-full bg-white/75 mx-auto" />}
                        </div>
                      </div>
                    ) : (
                    <div className="relative z-10 flex-1 flex flex-col justify-between text-white">
                      {/* TOP CLOCK AREA (Era-Authentic!) */}
                      {profile.lockClockStyle === 'skeuo-bar' ? (
                        // iPhone OS 2–iOS 6 Glossy Translucent Top Clock Box
                        <div className="bg-gradient-to-b from-black/55 via-black/45 to-black/60 border-b border-white/25 py-3 px-4 text-center shadow-md relative">
                          <div className="absolute inset-x-0 top-0 h-1/2 bg-white/10 pointer-events-none" />
                          <div className="text-[52px] font-light leading-none tracking-tight drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] tabular-nums">
                            9:41
                          </div>
                          <div className="text-xs font-medium text-white/95 mt-1 drop-shadow">
                            {profile.lockDateText}
                          </div>
                        </div>
                      ) : profile.lockClockStyle === 'ultralight' ? (
                        // iOS 7–9 Airy Helvetica UltraLight Clock
                        <div className="pt-5 px-5 text-center">
                          <div className="text-[62px] font-extralight leading-none tracking-[-0.03em] tabular-nums">
                            9:41
                          </div>
                          <div className="text-xs font-light text-white/95 mt-1">
                            {profile.lockDateText}
                          </div>
                        </div>
                      ) : profile.lockClockStyle === 'bold-depth' ? (
                        // iOS 16–18 Customizable Bold Depth Clock + Lock Screen Widgets
                        <div className="pt-4 px-5 text-center">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/90">
                            <Lock className="w-3 h-3" />
                            <span>{profile.lockDateText}</span>
                          </div>
                          <div className="text-[68px] font-bold leading-[0.95] tracking-tight tabular-nums mt-0.5 drop-shadow">
                            9:41
                          </div>
                          {/* Iconic iOS 16–18 Monochrome Translucent Lock Screen Widgets */}
                          <div className="flex items-center justify-center gap-2.5 mt-3">
                            <div className="px-2.5 py-1 rounded-xl bg-white/14 border border-white/15 text-[10px] font-medium flex items-center gap-1">
                              <Sun className="w-3 h-3" /> 72° Cupertino
                            </div>
                            <div className="px-2.5 py-1 rounded-xl bg-white/14 border border-white/15 text-[10px] font-mono">
                              100% · {model.silicon.chip.split(' ')[1] ?? 'A-Series'}
                            </div>
                          </div>
                        </div>
                      ) : profile.lockClockStyle === 'liquid-tall' ? (
                        // iOS 26–27 Liquid Glass Refractive Tall Translucent Clock
                        <div className="pt-5 px-5 text-center">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/90 tracking-wide">
                            <ScanFace className="w-3.5 h-3.5" />
                            <span>{profile.lockDateText}</span>
                          </div>
                          <div
                            className="text-[76px] font-semibold leading-[0.92] tracking-[-0.04em] tabular-nums mt-1 text-white/85"
                            style={{
                              textShadow: '0 2px 18px rgba(255,255,255,0.45), 0 1px 0 rgba(255,255,255,0.9)',
                            }}
                          >
                            9:41
                          </div>
                          <div className="flex items-center justify-center gap-2 mt-3">
                            <span className="px-3 py-1 rounded-full bg-white/16 border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)] text-[10px] font-medium">
                              72° Clear
                            </span>
                            <span className="px-3 py-1 rounded-full bg-white/16 border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)] text-[10px] font-mono">
                              {model.os.osVersion} Liquid Glass
                            </span>
                          </div>
                        </div>
                      ) : (
                        // iOS 10–15 Clean Regular Lock Screen Clock
                        <div className="pt-5 px-5 text-center">
                          {model.os.faceId && (
                            <div className="flex justify-center mb-1">
                              <Lock className="w-4 h-4 text-white/90" />
                            </div>
                          )}
                          <div className="text-[60px] font-light leading-none tracking-tight tabular-nums">
                            9:41
                          </div>
                          <div className="text-xs font-normal text-white/95 mt-1.5">
                            {profile.lockDateText}
                          </div>
                        </div>
                      )}

                      {/* MIDDLE / BOTTOM LOCK SCREEN NOTIFICATION (Era-Authentic!) */}
                      <div
                        className={`px-4 ${
                          profile.lockNotificationStyle === 'bottom-stack' || profile.lockNotificationStyle === 'liquid-glass'
                            ? 'mt-auto mb-3'
                            : 'my-auto'
                        }`}
                      >
                        {profile.lockNotificationStyle === 'skeuo-alert' ? (
                          // Classic iPhone OS 2–iOS 6 Glossy Blue Modal / Linen Banner
                          <div className="rounded-xl bg-gradient-to-b from-[#2A497A]/95 to-[#162C52]/95 border-2 border-white/75 p-3 shadow-xl text-center">
                            <div className="text-[11px] font-bold text-white">{model.os.osVersion}</div>
                            <p className="text-[11px] text-white/90 mt-1 leading-snug">
                              {model.os.keySoftwareFeatures[0]}
                            </p>
                          </div>
                        ) : profile.lockNotificationStyle === 'ios10-card' ? (
                          // Iconic iOS 10 Frosted Light-White Rounded Notification Card
                          <div className="rounded-2xl bg-white/88 text-[#111318] p-3 shadow-lg">
                            <div className="flex items-center justify-between text-[10px] font-semibold text-[#5A6070] uppercase tracking-wide mb-1">
                              <span>{model.os.osVersion}</span>
                              <span>now</span>
                            </div>
                            <p className="text-xs font-medium text-[#111318] leading-snug">
                              {model.os.keySoftwareFeatures[0]}
                            </p>
                          </div>
                        ) : profile.lockNotificationStyle === 'liquid-glass' ? (
                          // iOS 26–27 Specular Liquid Glass Notification Card
                          <div className="rounded-[22px] bg-white/16 border border-white/40 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.28),inset_0_1px_1px_rgba(255,255,255,0.6)]">
                            <div className="flex items-center justify-between text-[10px] text-white/80 mb-0.5">
                              <span className="font-semibold">{model.name}</span>
                              <span>now</span>
                            </div>
                            <p className="text-xs text-white leading-snug">{model.os.keySoftwareFeatures[0]}</p>
                          </div>
                        ) : (
                          // iOS 7–9 & iOS 11–18 Translucent Notification Banner
                          <div className="rounded-2xl bg-black/35 border border-white/18 p-3 text-left shadow-md">
                            <div className="flex items-center justify-between text-[10px] text-white/75 mb-0.5">
                              <span className="font-semibold">{model.os.osVersion}</span>
                              <span>now</span>
                            </div>
                            <p className="text-xs text-white/95 leading-snug">{model.os.keySoftwareFeatures[0]}</p>
                          </div>
                        )}
                      </div>

                      {/* BOTTOM UNLOCK MECHANISM (Era-Authentic!) */}
                      {profile.unlockPrompt === 'slide-track' ? (
                        // Iconic iPhone OS 2–iOS 6 Glossy Dark Bottom Bar + Brushed Silver "slide to unlock" Track
                        <div className="bg-gradient-to-b from-black/65 to-black/85 border-t border-white/25 px-3.5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="relative flex-1 h-11 rounded-[10px] bg-gradient-to-b from-[#0E1014] to-[#232730] border border-white/25 shadow-inner flex items-center px-1.5 overflow-hidden">
                              <span className="absolute inset-0 flex items-center justify-center pl-8 text-sm font-light tracking-wide text-white/75 pointer-events-none select-none">
                                slide to unlock
                              </span>
                              <button
                                type="button"
                                onClick={unlockDevice}
                                aria-label="Slide to unlock"
                                className="relative z-10 h-8 w-12 rounded-[7px] bg-gradient-to-b from-[#FFFFFF] via-[#E5E9F0] to-[#B7C0CE] border border-black/40 shadow flex items-center justify-center text-[#566070] font-bold text-base cursor-pointer hover:brightness-105"
                                style={{
                                  transform: `translateX(${slideProgress * 1.45}px)`,
                                }}
                              >
                                →
                              </button>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={slideProgress}
                                aria-label="Slide to unlock track"
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  setSlideProgress(v);
                                  if (v >= 80) unlockDevice();
                                }}
                                className="absolute inset-0 opacity-0 cursor-pointer z-20"
                              />
                            </div>
                            {profile.lockHasCameraGrabber && (
                              <button
                                type="button"
                                onClick={() => {
                                  setIsLocked(false);
                                  setActiveApp('camera');
                                }}
                                aria-label="Quick launch Camera"
                                className="w-10 h-11 rounded-[10px] bg-gradient-to-b from-[#3B404B] to-[#1A1D24] border border-white/25 flex items-center justify-center text-white/85 cursor-pointer"
                              >
                                <Camera className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ) : profile.unlockPrompt === 'slide-bare' ? (
                        // Iconic iOS 7–9 Bare Minimalist "> slide to unlock"
                        <div className="px-5 pb-4 pt-2 flex items-center justify-between">
                          <div className="w-7" />
                          <button
                            type="button"
                            onClick={unlockDevice}
                            className="inline-flex items-center gap-1 text-base font-extralight tracking-wide text-white/95 hover:text-white cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4 opacity-75" />
                            <span>slide to unlock</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsLocked(false);
                              setActiveApp('camera');
                            }}
                            aria-label="Quick launch Camera"
                            className="w-7 h-7 flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
                          >
                            <Camera className="w-4 h-4" />
                          </button>
                        </div>
                      ) : profile.unlockPrompt === 'press-home' ? (
                        // Iconic iOS 10–11 Classic "Press home to unlock"
                        <div className="px-5 pb-4 pt-2 flex items-center justify-between">
                          <div className="w-7" />
                          <button
                            type="button"
                            onClick={unlockDevice}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/25 text-xs font-medium text-white hover:bg-black/40 cursor-pointer"
                          >
                            <Fingerprint className="w-3.5 h-3.5" />
                            <span>Press home to unlock</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsLocked(false);
                              setActiveApp('camera');
                            }}
                            aria-label="Quick launch Camera"
                            className="w-7 h-7 flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
                          >
                            <Camera className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        // Modern iPhone X – 18 Pro Corner Flashlight & Camera + Swipe Up Bar
                        <div className="px-6 pb-3 pt-1 space-y-3">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => setFlashlightOn((f) => !f)}
                              aria-label="Toggle Lock Screen Flashlight"
                              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                                flashlightOn
                                  ? 'bg-white text-black'
                                  : isLiquid
                                  ? 'bg-white/18 border border-white/40 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)]'
                                  : 'bg-black/40 text-white'
                              }`}
                            >
                              <Flashlight className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={unlockDevice}
                              className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                                isLiquid
                                  ? 'bg-white/22 border border-white/45 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)] hover:bg-white/30'
                                  : 'bg-white/92 text-[#111318] hover:bg-white shadow-md'
                              }`}
                            >
                              <Unlock className="w-3 h-3" />
                              Swipe up to open
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setIsLocked(false);
                                setActiveApp('camera');
                              }}
                              aria-label="Quick launch Camera"
                              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer ${
                                isLiquid
                                  ? 'bg-white/18 border border-white/40 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)]'
                                  : 'bg-black/40 text-white hover:bg-black/60'
                              }`}
                            >
                              <Camera className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="w-28 h-1 rounded-full bg-white/85 mx-auto" />
                        </div>
                      )}
                    </div>
                    )
                  ) : (
                    /* ==================== UNLOCKED OS CONTENT ==================== */
                    <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
                      {activeApp ? (
                        <div className="flex-1 flex flex-col overflow-hidden">
                          {/* Subtle top return bar for one-click navigation */}
                          <div
                            className={`px-3 py-1 text-white flex items-center justify-between text-[10px] ${
                              isSkeuo ? 'bg-[#181B22] border-b border-white/10' : 'bg-black/85'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={goHome}
                              className="text-sky-400 font-medium hover:underline cursor-pointer"
                            >
                              ← Home Screen
                            </button>
                            <span className="font-mono opacity-65 capitalize">{activeApp}</span>
                          </div>
                          <div className="flex-1 overflow-hidden">
                            {activeApp === 'calculator' && <CalculatorApp model={model} darkMode={darkMode} />}
                            {activeApp === 'camera' && (
                              <CameraApp
                                model={model}
                                photoCount={photos.length}
                                onCapture={(p) => setPhotos((prev) => [p, ...prev])}
                                onOpenPhotos={() => setActiveApp('photos')}
                              />
                            )}
                            {activeApp === 'photos' && <PhotosApp model={model} photos={photos} darkMode={darkMode} />}
                            {activeApp === 'messages' && <MessagesApp model={model} darkMode={darkMode} />}
                            {activeApp === 'phone' && <PhoneApp model={model} darkMode={darkMode} />}
                            {activeApp === 'music' && (
                              <MusicApp
                                model={model}
                                darkMode={darkMode}
                                trackIndex={trackIndex}
                                isPlaying={isPlaying}
                                onTogglePlay={() => setIsPlaying((p) => !p)}
                                onChangeTrack={(dir) =>
                                  setTrackIndex((i) => (i + dir + DEMO_TRACKS.length) % DEMO_TRACKS.length)
                                }
                              />
                            )}
                            {activeApp === 'notes' && <NotesApp model={model} darkMode={darkMode} />}
                            {activeApp === 'weather' && <WeatherApp model={model} />}
                            {activeApp === 'appstore' && (
                              <AppStoreApp
                                model={model}
                                darkMode={darkMode}
                                installedApps={installedApps}
                                onInstallApp={(name) =>
                                  setInstalledApps((prev) => (prev.includes(name) ? prev : [...prev, name]))
                                }
                              />
                            )}
                            {activeApp === 'settings' && (
                              <SettingsApp
                                model={model}
                                darkMode={darkMode}
                                onToggleDarkMode={() => setDarkMode((d) => !d)}
                                airplaneMode={airplaneMode}
                                onToggleAirplane={() => setAirplaneMode((a) => !a)}
                                wifiEnabled={wifiEnabled}
                                onToggleWifi={() => setWifiEnabled((w) => !w)}
                                alwaysOn={alwaysOn}
                                onToggleAlwaysOn={() => setAlwaysOn((a) => !a)}
                              />
                            )}
                          </div>
                        </div>
                      ) : (
                        /* ==================== ERA-AUTHENTIC HOME SCREEN ==================== */
                        <div className="flex-1 flex flex-col justify-between pt-3 px-3.5 pb-2.5 relative">
                          {/* Samsung Edge Panel translucent handle */}
                          {isSamsung && model.os.eraStyle === 'samsung-one-ui' && (
                            <button
                              type="button"
                              onClick={() => showToast('Edge Panel · Quick Apps & Smart Select')}
                              aria-label="Open Samsung Edge Panel"
                              className="absolute right-0 top-28 w-1.5 h-16 rounded-l-full bg-white/45 hover:bg-white/80 cursor-pointer z-20"
                            />
                          )}

                          <div className="space-y-3">
                            {/* Brand-Authentic Home Screen Widgets */}
                            {isGoogle ? (
                              // Pixel "At a Glance" header widget
                              <button
                                type="button"
                                onClick={() => setActiveApp('weather')}
                                className="w-full px-1 py-1.5 text-left text-white cursor-pointer"
                              >
                                <div className="text-sm font-medium tracking-tight drop-shadow">
                                  Thu, Oct 16
                                </div>
                                <div className="inline-flex items-center gap-1.5 text-xs text-white/90 drop-shadow mt-0.5">
                                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                                  <span>68°F · Sunny in {brandCity}</span>
                                </div>
                              </button>
                            ) : isNothing ? (
                              // Nothing OS Monochrome Circular Widgets + Glyph Quick Switch
                              <div className="grid grid-cols-3 gap-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveApp('weather')}
                                  className="h-16 rounded-2xl bg-[#15171C]/92 border border-white/20 text-white flex flex-col items-center justify-center cursor-pointer hover:border-white/40"
                                >
                                  <span className="text-lg font-mono font-bold leading-none">64°</span>
                                  <span className="text-[8.5px] font-mono text-white/65 mt-1">LDN · CLEAR</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={handleToggleGlyphs}
                                  className="col-span-2 h-16 rounded-2xl bg-[#15171C]/92 border border-white/20 text-white px-3 flex items-center justify-between cursor-pointer hover:border-white/40"
                                >
                                  <div className="text-left">
                                    <div className="text-[9px] font-mono text-white/60 tracking-widest">
                                      GLYPH INTERFACE
                                    </div>
                                    <div className="text-xs font-mono font-bold mt-0.5">
                                      {effectiveGlyphs ? 'LIGHTS ON' : 'MUTED'}
                                    </div>
                                  </div>
                                  <span
                                    className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                                      effectiveGlyphs
                                        ? 'bg-[#D71921] border-[#D71921] text-white'
                                        : 'bg-white/8 border-white/25 text-white/60'
                                    }`}
                                  >
                                    <Zap className="w-3.5 h-3.5" />
                                  </span>
                                </button>
                              </div>
                            ) : isSamsung ? (
                              // Samsung One UI Weather + Search Bar Widget
                              <div className="space-y-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveApp('weather')}
                                  className="w-full px-3 py-2.5 rounded-2xl bg-black/35 border border-white/15 text-white flex items-center justify-between cursor-pointer"
                                >
                                  <div className="text-left">
                                    <div className="text-[11px] font-semibold">{brandCity}</div>
                                    <div className="text-[9.5px] text-white/75">{model.os.osVersion}</div>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <Sun className="w-4 h-4 text-amber-300" />
                                    <span className="text-xl font-light tabular-nums">64°</span>
                                  </div>
                                </button>
                              </div>
                            ) : (
                              model.os.widgets && (
                                <button
                                  type="button"
                                  onClick={() => setActiveApp('weather')}
                                  className={`w-full p-3 rounded-[22px] text-left text-white flex items-center justify-between cursor-pointer transition-transform active:scale-98 ${
                                    isLiquid
                                      ? 'bg-white/16 border border-white/40 shadow-[0_8px_24px_rgba(0,0,0,0.28),inset_0_1px_1px_rgba(255,255,255,0.6)]'
                                      : 'bg-gradient-to-br from-[#2B6CB0]/90 to-[#1A365D]/90 border border-white/15 shadow-lg'
                                  }`}
                                >
                                  <div>
                                    <div className="text-[11px] font-semibold">Cupertino</div>
                                    <div className="text-3xl font-light tabular-nums leading-none mt-0.5">72°</div>
                                  </div>
                                  <div className="text-right">
                                    <Sun className="w-5 h-5 text-amber-300 ml-auto mb-0.5" />
                                    <div className="text-[11px] font-medium">Sunny</div>
                                    <div className="text-[9.5px] text-white/80 font-mono">H:76° L:55°</div>
                                  </div>
                                </button>
                              )
                            )}

                            {/* Home Screen Icon Grid */}
                            <div className="grid grid-cols-4 gap-x-2.5 gap-y-3">
                              {appGrid
                                .filter((a) => a.available)
                                .map((app) => (
                                  <button
                                    key={app.label}
                                    type="button"
                                    onClick={() => {
                                      if (app.id === 'calendar') {
                                        showToast(`${profile.lockDateText}, ${model.year}`);
                                      } else if (app.id === 'clock') {
                                        showToast(`9:41 AM · ${brandCity}`);
                                      } else {
                                        setActiveApp(app.id);
                                      }
                                    }}
                                    className="flex flex-col items-center gap-1 group cursor-pointer"
                                  >
                                    <span className="transition-transform group-hover:scale-105">
                                      {renderBrandAppIcon(app.iconId, 'grid')}
                                    </span>
                                    <span
                                      className={`text-[10px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] truncate max-w-[60px] ${
                                        isNothing ? 'font-mono text-[9px] uppercase tracking-wide' : ''
                                      }`}
                                    >
                                      {app.label}
                                    </span>
                                  </button>
                                ))}

                              {/* Dynamically installed milestone apps */}
                              {installedApps.map((appName) => {
                                const meta = model.os.milestoneApps.find((m) => m.name === appName);
                                return (
                                  <button
                                    key={appName}
                                    type="button"
                                    onClick={() => showToast(`Running ${appName} (${model.year})`)}
                                    className="flex flex-col items-center gap-1 group cursor-pointer"
                                  >
                                    <span
                                      className={`w-12 h-12 flex items-center justify-center text-white text-xs font-bold shadow-md group-hover:scale-105 transition-transform ${
                                        isGoogle || isNothing
                                          ? 'rounded-full border border-white/20'
                                          : isSkeuo
                                          ? 'rounded-[11px] border border-white/30'
                                          : 'rounded-[13px]'
                                      }`}
                                      style={{ backgroundColor: isNothing ? '#181A20' : meta?.color ?? '#0066CC' }}
                                    >
                                      {appName.slice(0, 2).toUpperCase()}
                                    </span>
                                    <span className="text-[10px] font-medium text-white drop-shadow truncate max-w-[60px]">
                                      {appName}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Bottom Search Pill / Dock Area */}
                          <div className="space-y-2">
                            {isGoogle ? (
                              <>
                                {/* Pixel Dock Row + Iconic Persistent Google Search Bar */}
                                <div className="grid grid-cols-4 gap-2 px-1">
                                  {dockApps.map((app) => (
                                    <button
                                      key={app.label}
                                      type="button"
                                      onClick={() => setActiveApp(app.id)}
                                      aria-label={`Open ${app.label}`}
                                      className="flex flex-col items-center cursor-pointer group"
                                    >
                                      <span className="transition-transform group-hover:scale-105">
                                        {renderBrandAppIcon(app.iconId, 'dock')}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSiriOpen(true)}
                                  className="w-full h-10 rounded-full bg-white/92 text-[#202124] px-3.5 flex items-center justify-between shadow-md cursor-pointer hover:bg-white"
                                >
                                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                                    <span className="font-bold text-[#4285F4]">G</span>
                                    <span className="text-[#5F6368] font-normal">Search Google or ask {assistantName}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 text-[#5F6368]">
                                    <Mic className="w-3.5 h-3.5 text-[#EA4335]" />
                                    <Search className="w-3.5 h-3.5 text-[#34A853]" />
                                  </span>
                                </button>
                              </>
                            ) : isNothing ? (
                              <>
                                {/* Nothing OS Dock Row + Minimal Search Pill */}
                                <div className="grid grid-cols-4 gap-2 px-1">
                                  {dockApps.map((app) => (
                                    <button
                                      key={app.label}
                                      type="button"
                                      onClick={() => setActiveApp(app.id)}
                                      aria-label={`Open ${app.label}`}
                                      className="flex flex-col items-center cursor-pointer group"
                                    >
                                      <span className="transition-transform group-hover:scale-105">
                                        {renderBrandAppIcon(app.iconId, 'dock')}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSiriOpen(true)}
                                  className="w-full h-9 rounded-full bg-[#15171C]/92 border border-white/20 text-white/85 px-3.5 flex items-center justify-between font-mono text-[10px] cursor-pointer"
                                >
                                  <span className="inline-flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D71921]" />
                                    <span>ESSENTIAL SEARCH</span>
                                  </span>
                                  <Search className="w-3.5 h-3.5 text-white/70" />
                                </button>
                              </>
                            ) : isSamsung ? (
                              <>
                                {/* Samsung Google Search Pill + S Pen Air Command shortcut + Dock */}
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setSiriOpen(true)}
                                    className="flex-1 h-9 rounded-full bg-white/20 border border-white/25 text-white px-3 flex items-center justify-between text-[11px] cursor-pointer hover:bg-white/28"
                                  >
                                    <span className="inline-flex items-center gap-1.5">
                                      <Search className="w-3.5 h-3.5" />
                                      <span>Circle to Search · {assistantName}</span>
                                    </span>
                                    <Sparkles className="w-3.5 h-3.5 text-sky-300" />
                                  </button>
                                  {model.hardware.hasSPen && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        showToast('S Pen Air Command · Create Note & Smart Select')
                                      }
                                      aria-label="Open S Pen Air Command"
                                      className="w-9 h-9 rounded-full bg-white/22 border border-white/30 text-white flex items-center justify-center cursor-pointer hover:bg-white/35"
                                    >
                                      <PenTool className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                                <div className="grid grid-cols-4 gap-2 px-1 pt-0.5">
                                  {dockApps.map((app) => (
                                    <button
                                      key={app.label}
                                      type="button"
                                      onClick={() => setActiveApp(app.id)}
                                      aria-label={`Open ${app.label}`}
                                      className="flex flex-col items-center cursor-pointer group"
                                    >
                                      <span className="transition-transform group-hover:scale-105">
                                        {renderBrandAppIcon(app.iconId, 'dock')}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </>
                            ) : (
                              <>
                                {/* Page indicator dots or iOS 16–27 Search Pill */}
                                <div className="flex items-center justify-center">
                                  {model.year >= 2022 ? (
                                    <span
                                      className={`px-3 py-0.5 rounded-full text-[9.5px] font-medium text-white/90 ${
                                        isLiquid
                                          ? 'bg-white/18 border border-white/35 shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.5)]'
                                          : 'bg-white/20'
                                      }`}
                                    >
                                      Search
                                    </span>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                      <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                                    </div>
                                  )}
                                </div>

                                {/* HOME SCREEN DOCK (5 distinct historical Apple styles!) */}
                                {profile.dockStyle === 'metal-shelf' ? (
                                  <div className="-mx-3.5 -mb-2.5 px-3.5 pt-2 pb-2.5 relative bg-gradient-to-b from-[#9CA3AF]/70 via-[#6B7280]/75 to-[#374151]/90 border-t-2 border-white/55 shadow-[inset_0_2px_4px_rgba(255,255,255,0.35)]">
                                    <div className="grid grid-cols-4 gap-2">
                                      {dockApps.map((app) => (
                                        <button
                                          key={app.label}
                                          type="button"
                                          onClick={() => setActiveApp(app.id)}
                                          aria-label={`Open ${app.label}`}
                                          className="flex flex-col items-center gap-0.5 cursor-pointer group"
                                        >
                                          <span className="transition-transform group-hover:scale-105">
                                            <IosAppIcon id={app.iconId} profile={profile} darkMode={darkMode} size="dock" />
                                          </span>
                                          <span className="text-[9.5px] text-white font-semibold drop-shadow">
                                            {app.label}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ) : profile.dockStyle === 'glass-shelf' ? (
                                  <div className="-mx-3.5 -mb-2.5 px-3.5 pt-2 pb-2.5 bg-gradient-to-b from-white/45 via-white/25 to-white/35 border-t border-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                                    <div className="grid grid-cols-4 gap-2">
                                      {dockApps.map((app) => (
                                        <button
                                          key={app.label}
                                          type="button"
                                          onClick={() => setActiveApp(app.id)}
                                          aria-label={`Open ${app.label}`}
                                          className="flex flex-col items-center gap-0.5 cursor-pointer group"
                                        >
                                          <span className="transition-transform group-hover:scale-105">
                                            <IosAppIcon id={app.iconId} profile={profile} darkMode={darkMode} size="dock" />
                                          </span>
                                          <span className="text-[9.5px] text-white font-semibold drop-shadow">
                                            {app.label}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ) : profile.dockStyle === 'frosted-bar' ? (
                                  <div className="-mx-3.5 -mb-2.5 px-3.5 py-2.5 bg-white/30 border-t border-white/20">
                                    <div className="grid grid-cols-4 gap-2">
                                      {dockApps.map((app) => (
                                        <button
                                          key={app.label}
                                          type="button"
                                          onClick={() => setActiveApp(app.id)}
                                          aria-label={`Open ${app.label}`}
                                          className="flex flex-col items-center gap-0.5 cursor-pointer group"
                                        >
                                          <span className="transition-transform group-hover:scale-105">
                                            <IosAppIcon id={app.iconId} profile={profile} darkMode={darkMode} size="dock" />
                                          </span>
                                          {showDockLabels && (
                                            <span className="text-[9.5px] text-white font-medium drop-shadow-sm">
                                              {app.label}
                                            </span>
                                          )}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ) : (
                                  <div
                                    className={`p-2 grid grid-cols-4 gap-2 rounded-[26px] ${
                                      isLiquid
                                        ? 'bg-white/18 border border-white/45 shadow-[0_10px_28px_rgba(0,0,0,0.32),inset_0_1px_1px_rgba(255,255,255,0.65)]'
                                        : 'bg-white/24 border border-white/15'
                                    }`}
                                  >
                                    {dockApps.map((app) => (
                                      <button
                                        key={app.label}
                                        type="button"
                                        onClick={() => setActiveApp(app.id)}
                                        aria-label={`Open ${app.label}`}
                                        className="flex flex-col items-center cursor-pointer group"
                                      >
                                        <span className="transition-transform group-hover:scale-105">
                                          <IosAppIcon id={app.iconId} profile={profile} darkMode={darkMode} size="dock" />
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {/* ==================== ERA-AUTHENTIC CONTROL CENTER (iOS 7+) ==================== */}
                      {controlCenterOpen && model.os.controlCenter && (
                        <>
                          {profile.controlCenterStyle === 'sheet-light' || profile.controlCenterStyle === 'card-rich' ? (
                            // iOS 7–9 Translucent Light Bottom Sheet / iOS 10 Floating White Card
                            <div className="absolute inset-0 z-40 bg-black/35 flex flex-col justify-end">
                              <div
                                className={`bg-[#F4F5F8]/95 text-[#111318] p-3.5 space-y-3 shadow-2xl ${
                                  profile.controlCenterStyle === 'card-rich'
                                    ? 'mx-2 mb-2 rounded-2xl border border-black/10'
                                    : 'rounded-t-2xl border-t border-white'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-semibold text-[#5A6070]">
                                    Control Center · {model.os.osVersion}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setControlCenterOpen(false)}
                                    aria-label="Close Control Center"
                                    className="p-1 rounded-full bg-black/8 hover:bg-black/15 cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                {/* Top 5 Circular Toggles */}
                                <div className="grid grid-cols-5 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setAirplaneMode((a) => !a)}
                                    aria-label="Toggle Airplane Mode"
                                    className={`h-10 rounded-full flex items-center justify-center cursor-pointer border ${
                                      airplaneMode
                                        ? 'bg-[#FF9500] text-white border-[#FF9500]'
                                        : 'bg-black/6 border-black/15 text-[#111318]'
                                    }`}
                                  >
                                    <Plane className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setWifiEnabled((w) => !w)}
                                    aria-label="Toggle Wi-Fi"
                                    className={`h-10 rounded-full flex items-center justify-center cursor-pointer border ${
                                      wifiEnabled && !airplaneMode
                                        ? profile.controlCenterStyle === 'card-rich'
                                          ? 'bg-[#007AFF] text-white border-[#007AFF]'
                                          : 'bg-white text-[#111318] border-black/20 shadow-sm'
                                        : 'bg-black/6 border-black/15 text-[#5A6070]'
                                    }`}
                                  >
                                    <Wifi className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setBluetoothEnabled((b) => !b)}
                                    aria-label="Toggle Bluetooth"
                                    className={`h-10 rounded-full flex items-center justify-center cursor-pointer border ${
                                      bluetoothEnabled
                                        ? profile.controlCenterStyle === 'card-rich'
                                          ? 'bg-[#007AFF] text-white border-[#007AFF]'
                                          : 'bg-white text-[#111318] border-black/20 shadow-sm'
                                        : 'bg-black/6 border-black/15 text-[#5A6070]'
                                    }`}
                                  >
                                    <Bluetooth className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => showToast('Do Not Disturb toggled')}
                                    aria-label="Do Not Disturb"
                                    className="h-10 rounded-full flex items-center justify-center cursor-pointer bg-black/6 border border-black/15 text-[#111318]"
                                  >
                                    <Moon className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => showToast('Rotation Lock toggled')}
                                    aria-label="Rotation Lock"
                                    className="h-10 rounded-full flex items-center justify-center cursor-pointer bg-black/6 border border-black/15 text-[#111318]"
                                  >
                                    <RotateCcw className="w-4 h-4" />
                                  </button>
                                </div>

                                {/* Horizontal Brightness Slider */}
                                <div className="flex items-center gap-2 py-1 border-y border-black/10">
                                  <Sun className="w-3.5 h-3.5 text-[#5A6070]" />
                                  <input
                                    type="range"
                                    min={45}
                                    max={100}
                                    value={brightness}
                                    aria-label="Display brightness"
                                    onChange={(e) => setBrightness(Number(e.target.value))}
                                    className="flex-1 accent-[#007AFF]"
                                  />
                                  <span className="text-[10px] font-mono text-[#5A6070]">{brightness}%</span>
                                </div>

                                {/* Bottom 4 Square Quick Shortcuts */}
                                <div className="grid grid-cols-4 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setFlashlightOn((f) => !f)}
                                    aria-label="Toggle Flashlight"
                                    className={`h-11 rounded-xl flex items-center justify-center cursor-pointer ${
                                      flashlightOn ? 'bg-[#007AFF] text-white' : 'bg-black/8 text-[#111318]'
                                    }`}
                                  >
                                    <Flashlight className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsPlaying((p) => !p)}
                                    className="h-11 rounded-xl bg-black/8 text-[#111318] text-[10px] font-semibold cursor-pointer"
                                  >
                                    {isPlaying ? 'Pause' : 'Play'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setControlCenterOpen(false);
                                      setActiveApp('calculator');
                                    }}
                                    className="h-11 rounded-xl bg-black/8 text-[#111318] text-[10px] font-semibold cursor-pointer"
                                  >
                                    Calc
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setControlCenterOpen(false);
                                      setActiveApp('camera');
                                    }}
                                    aria-label="Launch Camera"
                                    className="h-11 rounded-xl bg-black/8 text-[#111318] flex items-center justify-center cursor-pointer"
                                  >
                                    <Camera className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            // iOS 11–17 Modular Dark Glass Grid | iOS 18 Circular Grid | iOS 26–27 Liquid Glass Bubbles
                            <div
                              className={`absolute inset-0 z-40 text-white p-4 flex flex-col justify-between ${
                                isNothing
                                  ? 'bg-[#0C0D10]/94 font-mono'
                                  : isLiquid
                                  ? 'bg-black/55'
                                  : 'bg-black/78'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold">
                                  {quickPanelLabel} · {model.os.osVersion}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setControlCenterOpen(false)}
                                  aria-label={`Close ${quickPanelLabel}`}
                                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="grid grid-cols-2 gap-2.5">
                                <div
                                  className={`p-3 grid grid-cols-2 gap-2 ${
                                    isLiquid
                                      ? 'rounded-[26px] bg-white/14 border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]'
                                      : 'rounded-2xl bg-white/12'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => setAirplaneMode((a) => !a)}
                                    aria-label="Toggle Airplane Mode"
                                    className={`h-10 rounded-full flex items-center justify-center cursor-pointer ${
                                      airplaneMode ? 'bg-amber-500 text-white' : 'bg-white/15'
                                    }`}
                                  >
                                    <Plane className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setWifiEnabled((w) => !w)}
                                    aria-label="Toggle Wi-Fi"
                                    className={`h-10 rounded-full flex items-center justify-center cursor-pointer ${
                                      wifiEnabled && !airplaneMode ? 'bg-[#007AFF] text-white' : 'bg-white/15'
                                    }`}
                                  >
                                    <Wifi className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setBluetoothEnabled((b) => !b)}
                                    aria-label="Toggle Bluetooth"
                                    className={`h-10 rounded-full flex items-center justify-center cursor-pointer ${
                                      bluetoothEnabled ? 'bg-[#007AFF] text-white' : 'bg-white/15'
                                    }`}
                                  >
                                    <Bluetooth className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setFlashlightOn((f) => !f)}
                                    aria-label="Toggle Flashlight"
                                    className={`h-10 rounded-full flex items-center justify-center cursor-pointer ${
                                      flashlightOn ? 'bg-white text-black' : 'bg-white/15'
                                    }`}
                                  >
                                    <Flashlight className="w-4 h-4" />
                                  </button>
                                </div>

                                <div
                                  className={`p-3 flex flex-col justify-between ${
                                    isLiquid
                                      ? 'rounded-[26px] bg-white/14 border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]'
                                      : 'rounded-2xl bg-white/12'
                                  }`}
                                >
                                  <div className="text-[10px] opacity-75 truncate">{currentTrack.title}</div>
                                  <button
                                    type="button"
                                    onClick={() => setIsPlaying((p) => !p)}
                                    className="py-2 rounded-full bg-white/18 hover:bg-white/28 text-xs font-semibold cursor-pointer"
                                  >
                                    {isPlaying ? 'Pause' : 'Play'}
                                  </button>
                                </div>
                              </div>

                              {/* Brightness & Volume Pill Sliders */}
                              <div className="grid grid-cols-2 gap-2.5">
                                <div
                                  className={`p-3 space-y-2 ${
                                    isLiquid
                                      ? 'rounded-[24px] bg-white/14 border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]'
                                      : 'rounded-2xl bg-white/12'
                                  }`}
                                >
                                  <div className="flex items-center justify-between text-[10px]">
                                    <Sun className="w-3.5 h-3.5" />
                                    <span className="font-mono">{brightness}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={45}
                                    max={100}
                                    value={brightness}
                                    aria-label="Display brightness"
                                    onChange={(e) => setBrightness(Number(e.target.value))}
                                    className="w-full accent-white"
                                  />
                                </div>
                                <div
                                  className={`p-3 space-y-2 ${
                                    isLiquid
                                      ? 'rounded-[24px] bg-white/14 border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]'
                                      : 'rounded-2xl bg-white/12'
                                  }`}
                                >
                                  <div className="flex items-center justify-between text-[10px]">
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span className="font-mono">{volume}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={volume}
                                    aria-label="System volume"
                                    onChange={(e) => setVolume(Number(e.target.value))}
                                    className="w-full accent-white"
                                  />
                                </div>
                              </div>

                              {/* Bottom Row (Circles on iOS 18 & Liquid Glass, Rounded Squares on iOS 11–17) */}
                              <div className="flex items-center justify-between gap-2">
                                {model.os.darkMode && (
                                  <button
                                    type="button"
                                    onClick={() => setDarkMode((d) => !d)}
                                    className={`flex-1 py-2.5 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                                      profile.controlCenterStyle === 'circular-grid' || isLiquid
                                        ? 'rounded-full border border-white/30'
                                        : 'rounded-xl'
                                    } ${darkMode ? 'bg-[#007AFF] text-white' : 'bg-white/15 text-white'}`}
                                  >
                                    <Moon className="w-3.5 h-3.5" />
                                    {darkMode ? 'Dark On' : 'Dark Off'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setControlCenterOpen(false);
                                    setActiveApp('calculator');
                                  }}
                                  className={`flex-1 py-2.5 bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer ${
                                    profile.controlCenterStyle === 'circular-grid' || isLiquid
                                      ? 'rounded-full border border-white/30'
                                      : 'rounded-xl'
                                  }`}
                                >
                                  Calculator
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {/* ==================== ERA-AUTHENTIC SIRI OVERLAY (4S+) ==================== */}
                      {siriOpen && model.os.siri && (
                        <div
                          className={`absolute inset-x-2 bottom-2 z-40 text-white p-3.5 shadow-xl space-y-2.5 ${
                            profile.siriStyle === 'linen-mic'
                              ? 'rounded-t-2xl inset-x-0 bottom-0 bg-[#2C2F36] border-t-2 border-white/25'
                              : profile.siriStyle === 'edge-glow'
                              ? 'rounded-[24px] bg-black/75 border border-white/35 shadow-[0_8px_28px_rgba(168,85,247,0.35)]'
                              : 'rounded-2xl bg-[#111521]/95 border border-sky-400/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs font-semibold inline-flex items-center gap-1.5 ${
                                isNothing ? 'text-[#FF4D54] font-mono' : 'text-sky-300'
                              }`}
                            >
                              <Mic className="w-3.5 h-3.5" />
                              {isApple
                                ? profile.siriStyle === 'edge-glow'
                                  ? 'Apple Intelligence · Siri'
                                  : `Siri · ${model.os.osVersion}`
                                : `${assistantName} · ${model.os.osVersion}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSiriOpen(false)}
                              aria-label={`Close ${assistantName}`}
                              className="p-1 text-white/60 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs leading-relaxed text-white/95">{siriReply}</p>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setSiriReply(
                                  `${model.name} is powered by ${model.silicon.chip} (${model.silicon.processNm}nm) with ${model.camera.mainMp}MP main optics.`
                                )
                              }
                              className="px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/24 text-[10px] cursor-pointer"
                            >
                              Specs?
                            </button>
                            <button
                              type="button"
                              onClick={() => setSiriReply(`In ${model.year}, ${model.historicalMilestone}`)}
                              className="px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/24 text-[10px] cursor-pointer"
                            >
                              History?
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSiriOpen(false);
                                setActiveApp('camera');
                              }}
                              className="px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/24 text-[10px] cursor-pointer"
                            >
                              Open Camera
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Modern Swipe-Up Home Indicator Bar (Edge-to-Edge Models) */}
                      {!hasBezelChin && (
                        <button
                          type="button"
                          onClick={goHome}
                          aria-label="Home Indicator"
                          className="w-full py-1.5 bg-transparent flex items-center justify-center cursor-pointer"
                        >
                          <span className="w-28 h-1 rounded-full bg-white/80" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Classic Apple Circular Home Button (3G–8) */}
                {isClassicBezel && (
                  <div className="pt-3.5 pb-0.5 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={goHome}
                      aria-label="Press Home Button"
                      className={`w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                        model.hardware.homeButton === 'concave-squircle'
                          ? 'border border-white/15 shadow-inner'
                          : 'border-2 shadow-inner'
                      }`}
                      style={{
                        backgroundColor:
                          model.hardware.homeButton === 'concave-squircle'
                            ? finish.frontBezelHex === '#F5F6F8' || finish.frontBezelHex === '#F6F7F9'
                              ? '#EEF0F4'
                              : '#121418'
                            : finish.frontBezelHex,
                        borderColor:
                          model.hardware.homeButton !== 'concave-squircle'
                            ? finish.frameHex
                            : undefined,
                      }}
                    >
                      {model.hardware.homeButton === 'concave-squircle' && (
                        <span
                          className={`w-4 h-4 rounded-[4px] border ${
                            finish.frontBezelHex === '#F5F6F8' || finish.frontBezelHex === '#F6F7F9'
                              ? 'border-slate-400'
                              : 'border-white/40'
                          }`}
                        />
                      )}
                    </button>
                  </div>
                )}

                {/* Classic Samsung Horizontal Oval Home Button (Galaxy S1 – S6 edge) */}
                {isSamsungOvalHome && (
                  <div className="pt-3.5 pb-1 flex items-center justify-center gap-8">
                    <span className="w-2.5 h-2.5 rounded-xs border border-white/25 opacity-60" />
                    <button
                      type="button"
                      onClick={goHome}
                      aria-label="Press Samsung Oval Home Button"
                      className="w-16 h-6 rounded-full border-2 shadow-inner cursor-pointer transition-transform active:scale-95"
                      style={{
                        backgroundColor: finish.frontBezelHex,
                        borderColor: finish.frameHex,
                      }}
                    />
                    <span className="text-[10px] text-white/40 select-none">↩</span>
                  </div>
                )}

                {/* Classic Android Chin Bezel (Pixel 1 / Pixel 2 XL) */}
                {model.hardware.frontStyle === 'android-classic-bezel' && (
                  <div className="pt-4 pb-1 flex items-center justify-center">
                    <span className="w-14 h-1 rounded-full bg-white/15" />
                  </div>
                )}
              </div>
            </div>

            {/* Right Side Physical Hardware Buttons */}
            <div className="flex flex-col gap-10 ml-[-2px] z-10">
              <button
                type="button"
                onClick={isLocked ? unlockDevice : lockDevice}
                title={isLocked ? 'Wake & Unlock' : 'Lock Screen'}
                aria-label={isLocked ? 'Press Side Button to Unlock' : 'Press Side Button to Lock'}
                className="w-1.5 h-14 rounded-r-sm transition-colors cursor-pointer"
                style={{ backgroundColor: finish.powerButtonAccentHex ?? '#8C93A0' }}
              />
              {model.hardware.cameraControl && (
                <button
                  type="button"
                  onClick={triggerCameraControl}
                  title="Camera Control (Launch Camera)"
                  aria-label="Press Camera Control Button"
                  className="w-1.5 h-11 rounded-r-sm bg-[#5B6475] hover:bg-[#0066CC] transition-colors cursor-pointer"
                />
              )}
            </div>
          </div>

          <p className="text-xs text-[#5A6070] mt-2 text-center">
            Click hardware buttons on the frame, slide/tap to unlock, and explore built-in {model.os.osVersion} apps.
          </p>
        </div>

        {/* RIGHT COLUMN: OS Era Control Panel & Software Guide */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-[#E4E6EB] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-[#5A6070]">
                  {model.year} · {model.os.osVersion} ({model.os.osCodename})
                </div>
                <h1 className="text-2xl font-bold text-[#111318] mt-0.5">
                  {model.name} Interactive OS
                </h1>
              </div>
              <button
                type="button"
                onClick={onOpen3D}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111318] bg-[#F4F5F7] hover:bg-[#E8EBF0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                Back to 3D Studio
              </button>
            </div>

            {/* Brand Switcher + Device & Finish Selector right inside Simulator */}
            <div className="space-y-3.5 pt-3 border-t border-[#EEF0F4]">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F3F6] rounded-xl">
                {BRAND_ORDER.map((b) => {
                  const active = b === brand;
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
                      className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#5A6070]">
                    {BRAND_META[brand].lineupName} Generation
                  </span>
                  <select
                    aria-label="Choose device generation to simulate"
                    value={model.id}
                    onChange={(e) => onSelectModel(e.target.value)}
                    className="px-3 py-2 text-xs font-medium text-[#111318] bg-[#F8F9FB] border border-[#D8DCE3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0066CC]"
                  >
                    {brandModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.year}) — {m.os.osVersion}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#5A6070]">
                    Frame Finish: <strong className="text-[#111318]">{finish.name}</strong>
                  </span>
                  <div className="flex items-center gap-2 py-1">
                    {model.finishes.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectFinish(opt.id)}
                        aria-label={`Use ${opt.name} finish`}
                        className={`w-6 h-6 rounded-full border cursor-pointer ${
                          opt.id === finish.id
                            ? 'ring-2 ring-offset-2 ring-[#0066CC] border-black/20'
                            : 'border-black/15'
                        }`}
                        style={{ backgroundColor: opt.swatchHex }}
                        title={opt.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick System Feature Triggers */}
            <div className="space-y-2.5 pt-3 border-t border-[#EEF0F4]">
              <div className="text-xs font-medium text-[#5A6070]">System Controls & Quick Triggers</div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={isLocked ? unlockDevice : lockDevice}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0066CC] text-white hover:bg-[#0055B3] transition-colors cursor-pointer"
                >
                  {isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {isLocked ? 'Unlock Screen' : 'Lock Screen'}
                </button>

                <button
                  type="button"
                  onClick={goHome}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F5F7] text-[#111318] hover:bg-[#E8EBF0] transition-colors cursor-pointer"
                >
                  Home Screen
                </button>

                {model.os.controlCenter && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLocked(false);
                      setControlCenterOpen((o) => !o);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F5F7] text-[#111318] hover:bg-[#E8EBF0] transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    {quickPanelLabel}
                  </button>
                )}

                {model.os.siri && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLocked(false);
                      setSiriOpen((o) => !o);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F5F7] text-[#111318] hover:bg-[#E8EBF0] transition-colors cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Invoke {assistantName}
                  </button>
                )}

                {isNothing && (
                  <button
                    type="button"
                    onClick={handleToggleGlyphs}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F5F7] text-[#111318] hover:bg-[#E8EBF0] transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-[#D71921]" />
                    Glyphs {effectiveGlyphs ? 'On' : 'Off'}
                  </button>
                )}

                {model.hardware.hasSPen && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLocked(false);
                      showToast('S Pen Air Command · Smart Select & Notes');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F5F7] text-[#111318] hover:bg-[#E8EBF0] transition-colors cursor-pointer"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    S Pen Air Command
                  </button>
                )}

                {model.os.dynamicIsland && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLocked(false);
                      setIsPlaying(true);
                      setIslandExpanded((e) => !e);
                    }}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F5F7] text-[#111318] hover:bg-[#E8EBF0] transition-colors cursor-pointer"
                  >
                    Dynamic Island Live Activity
                  </button>
                )}

                {model.hardware.cameraControl && (
                  <button
                    type="button"
                    onClick={triggerCameraControl}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F5F7] text-[#111318] hover:bg-[#E8EBF0] transition-colors cursor-pointer"
                  >
                    Camera Control Key
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Era Capabilities Matrix */}
          <div className="bg-white border border-[#E4E6EB] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#111318]">
              What Debuted in {model.os.osVersion}
            </h2>
            <ul className="space-y-2.5">
              {model.os.keySoftwareFeatures.map((feat) => (
                <li key={feat} className="text-sm text-[#4A5060] flex items-start gap-2.5">
                  <span className="text-xs font-mono text-[#0066CC] mt-0.5">—</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-[#EEF0F4] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {[
                { label: quickPanelLabel, on: model.os.controlCenter },
                { label: assistantName, on: model.os.siri },
                { label: 'Dark Mode', on: model.os.darkMode },
                { label: 'Home Widgets', on: model.os.widgets },
                {
                  label: isNothing ? 'Glyph Interface' : isSamsung ? 'Built-in S Pen' : 'Dynamic Island',
                  on: isNothing ? true : isSamsung ? Boolean(model.hardware.hasSPen) : model.os.dynamicIsland,
                },
                {
                  label: isApple ? 'Liquid Glass UI' : isGoogle ? 'Material You' : isNothing ? 'Dot-Matrix OS' : 'One UI',
                  on: isApple
                    ? model.os.liquidGlass
                    : isGoogle
                    ? model.os.eraStyle === 'pixel-material-you'
                    : isNothing
                    ? true
                    : model.os.eraStyle === 'samsung-one-ui',
                },
              ].map((cap) => (
                <div key={cap.label} className="flex items-center justify-between py-1.5 border-b border-[#F1F3F6]">
                  <span className="text-[#5A6070]">{cap.label}</span>
                  <span className={`font-mono font-medium ${cap.on ? 'text-[#0066CC]' : 'text-[#94A3B8]'}`}>
                    {cap.on ? 'Yes' : 'No'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
