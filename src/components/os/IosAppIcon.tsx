import { IosVisualProfile } from '../../utils/iosTheme';

export type IosIconId =
  | 'phone'
  | 'messages'
  | 'music'
  | 'camera'
  | 'photos'
  | 'weather'
  | 'notes'
  | 'calculator'
  | 'appstore'
  | 'settings'
  | 'calendar'
  | 'clock';

interface IosAppIconProps {
  id: IosIconId;
  profile: IosVisualProfile;
  darkMode: boolean;
  size?: 'grid' | 'dock';
}

/**
 * Renders historically accurate Apple iOS app icons across all major design eras:
 * - iPhone OS 2–iOS 6: Glossy skeuomorphic icons with curved glass shine & rich tactile art
 * - iOS 7–10: Vibrant flat gradients & thin geometric glyphs
 * - iOS 11–17: Refined modern Apple squircles
 * - iOS 18: Adaptive Dark Mode tinted icons
 * - iOS 26–27: Translucent specular Liquid Glass icon plates
 */
export function IosAppIcon({ id, profile, darkMode, size = 'grid' }: IosAppIconProps) {
  const isSkeuo = profile.iconStyle === 'skeuo-gloss';
  const isFlat = profile.iconStyle === 'flat-vivid';
  const isDarkTinted = profile.iconStyle === 'ios18-adaptive' && darkMode;
  const isLiquid = profile.iconStyle === 'liquid-glass';

  const dim = size === 'dock' ? 'w-11 h-11' : 'w-12 h-12';
  const radius = isSkeuo ? 'rounded-[11px]' : isLiquid ? 'rounded-[14px]' : 'rounded-[13px]';

  const containerStyle = isSkeuo
    ? 'shadow-[0_4px_8px_rgba(0,0,0,0.52),inset_0_1px_0.5px_rgba(255,255,255,0.45)] border border-black/35'
    : isLiquid
    ? 'shadow-[0_6px_16px_rgba(0,0,0,0.28),inset_0_1px_1px_rgba(255,255,255,0.65)] border border-white/40'
    : 'shadow-[0_3px_10px_rgba(0,0,0,0.22)]';

  return (
    <span className={`relative ${dim} ${radius} overflow-hidden inline-flex items-center justify-center shrink-0 ${containerStyle}`}>
      <svg viewBox="0 0 60 60" className="w-full h-full">
        {renderIconArtwork(id, profile, isSkeuo, isFlat, isDarkTinted, isLiquid)}

        {/* Signature iPhone OS 2–iOS 6 curved glossy acrylic top reflection */}
        {isSkeuo && (
          <path
            d="M0 0 H60 V25 Q30 34 0 25 Z"
            fill="rgba(255,255,255,0.28)"
          />
        )}

        {/* Signature iOS 26–27 Liquid Glass specular rim sheen */}
        {isLiquid && (
          <>
            <rect x="0.8" y="0.8" width="58.4" height="58.4" rx="14" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            <path d="M4 12 Q30 2 56 12 Q30 18 4 12 Z" fill="rgba(255,255,255,0.25)" />
          </>
        )}
      </svg>
    </span>
  );
}

function renderIconArtwork(
  id: IosIconId,
  profile: IosVisualProfile,
  isSkeuo: boolean,
  isFlat: boolean,
  isDarkTinted: boolean,
  isLiquid: boolean
) {
  const darkPlate = '#1C1D22';

  switch (id) {
    case 'phone': {
      const bg = isDarkTinted
        ? darkPlate
        : isLiquid
        ? 'rgba(34,197,94,0.72)'
        : isSkeuo
        ? '#2EAD25'
        : isFlat
        ? '#4CD964'
        : '#30D158';
      const glyph = isDarkTinted ? '#34D399' : '#FFFFFF';
      return (
        <>
          <rect width="60" height="60" fill={bg} />
          {isSkeuo && (
            <>
              <rect width="60" height="60" fill="url(#phoneSkeuo)" opacity="0.9" />
              {/* Classic vertical pinstripe texture */}
              {[6, 12, 18, 24, 30, 36, 42, 48, 54].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="60" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
              ))}
            </>
          )}
          <path
            d="M21 15 C18 15 15 18 15 21 C15 34 26 45 39 45 C42 45 45 42 45 39 L45 35 C45 33.5 43.8 32.5 42.3 32.5 L36.8 32.5 C35.5 32.5 34.5 33.3 34 34.4 L32.8 36.8 C28.2 34.6 25.4 31.8 23.2 27.2 L25.6 26 C26.7 25.5 27.5 24.5 27.5 23.2 L27.5 17.7 C27.5 16.2 26.5 15 25 15 Z"
            fill={glyph}
          />
        </>
      );
    }

    case 'messages': {
      const bg = isDarkTinted
        ? darkPlate
        : isLiquid
        ? 'rgba(48,209,88,0.74)'
        : isSkeuo
        ? '#39C32A'
        : isFlat
        ? '#53E169'
        : '#34C759';
      const glyph = isDarkTinted ? '#4ADE80' : '#FFFFFF';
      return (
        <>
          <rect width="60" height="60" fill={bg} />
          {isSkeuo && <rect width="60" height="30" fill="rgba(255,255,255,0.12)" />}
          <path
            d="M30 14 C19.5 14 11 20.6 11 28.8 C11 33.5 13.8 37.7 18.2 40.4 L15.5 47.5 L23.5 43.3 C25.5 43.8 27.7 44 30 44 C40.5 44 49 37.2 49 28.8 C49 20.6 40.5 14 30 14 Z"
            fill={glyph}
          />
        </>
      );
    }

    case 'music': {
      const variant = profile.musicIconVariant;
      if (variant === 'ipod-classic') {
        // Iconic iPhone OS 2–iOS 4 Orange iPod icon with white iPod silhouette
        return (
          <>
            <defs>
              <linearGradient id="ipodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF9F2E" />
                <stop offset="100%" stopColor="#D84A05" />
              </linearGradient>
            </defs>
            <rect width="60" height="60" fill="url(#ipodGrad)" />
            <rect x="19" y="10" width="22" height="40" rx="4" fill="#FFFFFF" />
            <rect x="22" y="13" width="16" height="12" rx="1.5" fill="#E85D04" />
            <circle cx="30" cy="38" r="7.5" fill="#E85D04" />
            <circle cx="30" cy="38" r="2.8" fill="#FFFFFF" />
          </>
        );
      }
      if (variant === 'orange-note') {
        // iOS 5–6 Orange-Red Glossy Music Note
        return (
          <>
            <defs>
              <linearGradient id="ios5Music" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF862E" />
                <stop offset="100%" stopColor="#D92D12" />
              </linearGradient>
            </defs>
            <rect width="60" height="60" fill="url(#ios5Music)" />
            <path d="M24 41 V19 L43 15 V37" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20.5" cy="41.5" r="5" fill="#FFFFFF" />
            <circle cx="39.5" cy="37.5" r="5" fill="#FFFFFF" />
          </>
        );
      }
      if (variant === 'white-gradient-note' && !isDarkTinted) {
        // iOS 9–13 White icon with pink-purple-blue Apple Music note
        return (
          <>
            <defs>
              <linearGradient id="amGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FF2D55" />
                <stop offset="55%" stopColor="#AF52DE" />
                <stop offset="100%" stopColor="#5AC8FA" />
              </linearGradient>
            </defs>
            <rect width="60" height="60" fill="#FFFFFF" />
            <path d="M24 41 V19 L43 15 V37" stroke="url(#amGrad)" strokeWidth="4.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20.5" cy="41.5" r="5.2" fill="url(#amGrad)" />
            <circle cx="39.5" cy="37.5" r="5.2" fill="url(#amGrad)" />
          </>
        );
      }
      // iOS 7–8 Pink or iOS 14–27 Apple Music Red
      const bg = isDarkTinted ? darkPlate : isLiquid ? 'rgba(250,45,72,0.78)' : variant === 'pink-note' ? '#FF2D55' : '#FA233B';
      const glyph = isDarkTinted ? '#FB7185' : '#FFFFFF';
      return (
        <>
          <rect width="60" height="60" fill={bg} />
          <path d="M24 41 V19 L43 15 V37" stroke={glyph} strokeWidth="4.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20.5" cy="41.5" r="5.2" fill={glyph} />
          <circle cx="39.5" cy="37.5" r="5.2" fill={glyph} />
        </>
      );
    }

    case 'camera': {
      if (isSkeuo) {
        // Iconic iPhone OS 2–iOS 6 realistic circular camera lens filling the icon!
        return (
          <>
            <rect width="60" height="60" fill="#B6BDC6" />
            <circle cx="30" cy="30" r="22" fill="#2A2E35" stroke="#E2E8F0" strokeWidth="2.5" />
            <circle cx="30" cy="30" r="15" fill="#10141C" />
            <circle cx="30" cy="30" r="9" fill="#1E3A5F" />
            <circle cx="30" cy="30" r="4.5" fill="#05070A" />
            <circle cx="26" cy="25" r="2.5" fill="rgba(255,255,255,0.75)" />
            <circle cx="34" cy="34" r="1.5" fill="rgba(56,189,248,0.65)" />
          </>
        );
      }
      const bg = isDarkTinted ? darkPlate : isLiquid ? 'rgba(180,188,200,0.65)' : '#D5D8DE';
      const body = isDarkTinted ? '#E2E8F0' : '#1E2024';
      return (
        <>
          <rect width="60" height="60" fill={bg} />
          <path d="M13 21 H20 L23 16 H37 L40 21 H47 C49 21 50 22.5 50 24.5 V43 C50 45 49 46 47 46 H13 C11 46 10 45 10 43 V24.5 C10 22.5 11 21 13 21 Z" fill={body} />
          <circle cx="30" cy="33.5" r="8.5" fill={bg} />
          <circle cx="30" cy="33.5" r="6" fill={body} />
          <circle cx="43.5" cy="25.5" r="1.8" fill="#F59E0B" />
        </>
      );
    }

    case 'photos': {
      if (isSkeuo) {
        // Iconic iPhone OS 2–iOS 6 Sunflower on blue sky!
        return (
          <>
            <rect width="60" height="60" fill="#8CD0FA" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <ellipse
                key={deg}
                cx="30"
                cy="15"
                rx="4.2"
                ry="11"
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="0.8"
                transform={`rotate(${deg} 30 30)`}
              />
            ))}
            <circle cx="30" cy="30" r="9.5" fill="#5C3A1B" />
            <circle cx="30" cy="30" r="6.5" fill="#3D240E" />
          </>
        );
      }
      // Iconic iOS 7–27 8-petal translucent color pinwheel
      const petals = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#5AC8FA', '#007AFF', '#AF52DE', '#FF2D55'];
      return (
        <>
          <rect width="60" height="60" fill={isDarkTinted ? darkPlate : isLiquid ? 'rgba(255,255,255,0.75)' : '#FFFFFF'} />
          {petals.map((color, idx) => (
            <ellipse
              key={color}
              cx="30"
              cy="17"
              rx="5.4"
              ry="10.5"
              fill={color}
              opacity="0.82"
              transform={`rotate(${idx * 45} 30 30)`}
            />
          ))}
        </>
      );
    }

    case 'weather': {
      if (isSkeuo) {
        // Iconic iPhone OS 2–iOS 6 Blue Sky + Golden Sun + "73°"
        return (
          <>
            <defs>
              <linearGradient id="skWeather" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B6EC2" />
                <stop offset="100%" stopColor="#65B8F6" />
              </linearGradient>
            </defs>
            <rect width="60" height="60" fill="url(#skWeather)" />
            <circle cx="30" cy="21" r="11" fill="#FDE047" />
            <text x="30" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="700" fontFamily="sans-serif">
              73°
            </text>
          </>
        );
      }
      const bg = isDarkTinted ? darkPlate : isLiquid ? 'rgba(37,150,255,0.72)' : '#1D9BF0';
      return (
        <>
          <rect width="60" height="60" fill={bg} />
          <circle cx="24" cy="23" r="9.5" fill="#FACC15" />
          <path
            d="M21 43 H43 C47.5 43 51 39.6 51 35.5 C51 31.8 48.2 28.8 44.6 28.2 C43.4 23.6 39.2 20.5 34.4 20.5 C28.6 20.5 24 25 24 30.8 C20.4 31.2 17.5 34 17.5 37.5 C17.5 40.6 19.2 43 21 43 Z"
            fill={isDarkTinted ? '#E2E8F0' : 'rgba(255,255,255,0.92)'}
          />
        </>
      );
    }

    case 'notes': {
      if (isSkeuo) {
        // Iconic Yellow Legal Pad with Brown Leather Top
        return (
          <>
            <rect width="60" height="60" fill="#FEF08A" />
            <rect width="60" height="16" fill="#5C3419" />
            <line x1="0" y1="16" x2="60" y2="16" stroke="#B91C1C" strokeWidth="1.5" />
            {[24, 32, 40, 48].map((y) => (
              <line key={y} x1="6" y1={y} x2="54" y2={y} stroke="#CA8A04" strokeWidth="1" opacity="0.55" />
            ))}
          </>
        );
      }
      return (
        <>
          <rect width="60" height="60" fill={isDarkTinted ? darkPlate : isLiquid ? 'rgba(255,255,255,0.78)' : '#FFFFFF'} />
          <rect width="60" height="17" fill="#F5B800" />
          {[26, 36, 46].map((y) => (
            <line key={y} x1="8" y1={y} x2="52" y2={y} stroke={isDarkTinted ? '#4B5563' : '#CBD5E1'} strokeWidth="1.5" />
          ))}
        </>
      );
    }

    case 'calculator': {
      if (isSkeuo) {
        // Iconic 4-quadrant glossy skeuo Calculator (+ - × =)
        return (
          <>
            <rect width="60" height="60" fill="#2E323A" />
            <rect x="6" y="6" width="21" height="21" rx="4" fill="#636A75" />
            <rect x="33" y="6" width="21" height="21" rx="4" fill="#636A75" />
            <rect x="6" y="33" width="21" height="21" rx="4" fill="#636A75" />
            <rect x="33" y="33" width="21" height="21" rx="4" fill="#EA7B15" />
            <text x="16.5" y="21.5" textAnchor="middle" fill="#FFF" fontSize="15" fontWeight="700">+</text>
            <text x="43.5" y="21" textAnchor="middle" fill="#FFF" fontSize="16" fontWeight="700">−</text>
            <text x="16.5" y="48.5" textAnchor="middle" fill="#FFF" fontSize="15" fontWeight="700">×</text>
            <text x="43.5" y="48.5" textAnchor="middle" fill="#FFF" fontSize="15" fontWeight="700">=</text>
          </>
        );
      }
      return (
        <>
          <rect width="60" height="60" fill={isDarkTinted ? darkPlate : '#1C1D22'} />
          <rect x="10" y="9" width="40" height="12" rx="3" fill="#3A3D46" />
          <circle cx="16" cy="31" r="4.5" fill="#9CA3AF" />
          <circle cx="30" cy="31" r="4.5" fill="#9CA3AF" />
          <circle cx="44" cy="31" r="4.5" fill="#FF9F0A" />
          <circle cx="16" cy="45" r="4.5" fill="#4B5563" />
          <circle cx="30" cy="45" r="4.5" fill="#4B5563" />
          <circle cx="44" cy="45" r="4.5" fill="#FF9F0A" />
        </>
      );
    }

    case 'appstore': {
      const bg = isDarkTinted ? darkPlate : isLiquid ? 'rgba(0,122,255,0.76)' : isSkeuo ? '#1565C0' : '#0A84FF';
      const stroke = isDarkTinted ? '#38BDF8' : '#FFFFFF';
      return (
        <>
          <rect width="60" height="60" fill={bg} />
          {(isSkeuo || isFlat) && (
            <circle cx="30" cy="30" r="22" fill="none" stroke={stroke} strokeWidth={isSkeuo ? 2.4 : 1.6} opacity="0.85" />
          )}
          <line x1="30" y1="16" x2="18" y2="42" stroke={stroke} strokeWidth={isFlat ? 3 : 4.2} strokeLinecap="round" />
          <line x1="30" y1="16" x2="42" y2="42" stroke={stroke} strokeWidth={isFlat ? 3 : 4.2} strokeLinecap="round" />
          <line x1="15" y1="35" x2="45" y2="35" stroke={stroke} strokeWidth={isFlat ? 3 : 4.2} strokeLinecap="round" />
        </>
      );
    }

    case 'settings': {
      const bg = isDarkTinted ? darkPlate : isLiquid ? 'rgba(148,163,184,0.68)' : isSkeuo ? '#8E95A0' : '#C7CBD2';
      const gear = isDarkTinted ? '#94A3B8' : isSkeuo ? '#333842' : '#4B505A';
      return (
        <>
          <rect width="60" height="60" fill={bg} />
          <circle cx="30" cy="30" r="17" fill="none" stroke={gear} strokeWidth="6" strokeDasharray="5 3.8" />
          <circle cx="30" cy="30" r="11" fill="none" stroke={gear} strokeWidth="3.5" />
          <circle cx="30" cy="30" r="4" fill={gear} />
        </>
      );
    }

    case 'calendar': {
      return (
        <>
          <rect width="60" height="60" fill={isDarkTinted ? darkPlate : isLiquid ? 'rgba(255,255,255,0.82)' : '#FFFFFF'} />
          {isSkeuo && <rect width="60" height="17" fill="#C81E1E" />}
          <text
            x="30"
            y={isSkeuo ? '13' : '16'}
            textAnchor="middle"
            fill={isSkeuo ? '#FFFFFF' : '#EF4444'}
            fontSize="10"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            TUE
          </text>
          <text
            x="30"
            y="47"
            textAnchor="middle"
            fill={isDarkTinted ? '#FFFFFF' : '#111827'}
            fontSize="28"
            fontWeight={isFlat ? '200' : '600'}
            fontFamily="sans-serif"
          >
            9
          </text>
        </>
      );
    }

    case 'clock':
    default: {
      return (
        <>
          <rect width="60" height="60" fill={isDarkTinted ? darkPlate : '#111318'} />
          <circle cx="30" cy="30" r="22" fill={isDarkTinted ? '#272A33' : '#FFFFFF'} />
          <line x1="30" y1="30" x2="30" y2="17" stroke={isDarkTinted ? '#FFF' : '#111827'} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="30" y1="30" x2="40" y2="30" stroke={isDarkTinted ? '#FFF' : '#111827'} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="30" y1="30" x2="21" y2="41" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="30" cy="30" r="2" fill="#F59E0B" />
        </>
      );
    }
  }
}
