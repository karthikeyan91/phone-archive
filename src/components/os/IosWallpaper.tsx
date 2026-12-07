import { IphoneModel } from '../../data/iphones';
import { getBrandForModel } from '../../data/allPhones';
import { IosVersionKey } from '../../utils/iosTheme';

interface IosWallpaperProps {
  versionKey: IosVersionKey;
  isLockScreen: boolean;
  model?: IphoneModel;
}

/**
 * Renders iconic, era-faithful wallpapers for every archived Apple iPhone (iPhone OS 2.0 – iOS 27),
 * Google Pixel (Living Universe & Material You bloom), Nothing Phone (architectural dot-matrix matte),
 * and Samsung Galaxy S (Nature UX & Dynamic AMOLED Infinity prism).
 */
export function IosWallpaper({ versionKey, isLockScreen, model }: IosWallpaperProps) {
  const brand = model ? getBrandForModel(model) : 'apple';

  if (model && brand === 'google') {
    const [g0, g1, g2] = model.os.wallpaperGradient;
    const accent = model.os.wallpaperAccent;
    const isMaterialYou = model.os.eraStyle === 'pixel-material-you';
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ background: `linear-gradient(155deg, ${g0} 0%, ${g1} 52%, ${g2} 100%)` }}
      >
        <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="pxBloom1" cx="42%" cy="38%" r="58%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.88" />
              <stop offset="55%" stopColor={g1} stopOpacity="0.45" />
              <stop offset="100%" stopColor={g0} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pxBloom2" cx="68%" cy="72%" r="52%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="50%" stopColor={accent} stopOpacity="0.32" />
              <stop offset="100%" stopColor={g2} stopOpacity="0" />
            </radialGradient>
          </defs>
          {isMaterialYou ? (
            <>
              {/* Material You organic botanical sculpted petals */}
              <ellipse cx="115" cy="245" rx="165" ry="190" transform="rotate(-22 115 245)" fill="url(#pxBloom1)" />
              <ellipse cx="235" cy="430" rx="145" ry="175" transform="rotate(28 235 430)" fill="url(#pxBloom2)" />
              <path
                d="M-30 390 C65 250 190 270 350 185 L350 420 C215 470 95 450 -30 560 Z"
                fill="rgba(255,255,255,0.12)"
              />
              <path
                d="M25 560 C85 385 180 350 310 295"
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="3"
                fill="none"
              />
            </>
          ) : (
            <>
              {/* Classic Pixel Living Universe topographical shoreline waves */}
              <path
                d="M-20 300 Q115 225 220 300 T340 270 L340 620 L-20 620 Z"
                fill={g2}
                opacity="0.72"
              />
              <path
                d="M-20 355 Q130 285 245 360 T340 330"
                stroke={accent}
                strokeWidth="22"
                strokeOpacity="0.35"
                fill="none"
              />
              <circle cx="220" cy="180" r="88" fill="url(#pxBloom1)" />
            </>
          )}
        </svg>
      </div>
    );
  }

  if (model && brand === 'nothing') {
    const [g0, g1, g2] = model.os.wallpaperGradient;
    const accent = model.os.wallpaperAccent;
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ background: `linear-gradient(168deg, ${g0} 0%, ${g1} 54%, ${g2} 100%)` }}
      >
        <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="nothingDotGrid" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.9" fill="rgba(255,255,255,0.14)" />
            </pattern>
            <radialGradient id="nothingOrb" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="60%" stopColor="rgba(255,255,255,0.05)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <rect width="320" height="620" fill="url(#nothingDotGrid)" />
          {/* Architectural translucent glass circles */}
          <circle cx="160" cy="310" r="142" fill="url(#nothingOrb)" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <circle cx="160" cy="310" r="96" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="160" cy="310" r="52" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
          {/* Signature Nothing red micro-accent */}
          <circle cx="246" cy="218" r="5" fill={accent} opacity="0.9" />
          <circle cx="246" cy="218" r="12" fill={accent} opacity="0.2" />
        </svg>
      </div>
    );
  }

  if (model && brand === 'samsung') {
    const [g0, g1, g2] = model.os.wallpaperGradient;
    const accent = model.os.wallpaperAccent;
    const isOneUi = model.os.eraStyle === 'samsung-one-ui';
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ background: `linear-gradient(160deg, ${g0} 0%, ${g1} 50%, ${g2} 100%)` }}
      >
        <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="samPrism1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.92" />
              <stop offset="55%" stopColor={g1} stopOpacity="0.72" />
              <stop offset="100%" stopColor={g0} stopOpacity="0.1" />
            </linearGradient>
            <radialGradient id="samGlow" cx="50%" cy="48%" r="52%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.58" />
              <stop offset="65%" stopColor={g1} stopOpacity="0.22" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          {isOneUi ? (
            <>
              {/* Iconic Galaxy S Ultra faceted glass crystal / titanium ribbon */}
              <circle cx="160" cy="315" r="165" fill="url(#samGlow)" />
              <polygon
                points="160,130 278,305 160,485 42,305"
                fill="url(#samPrism1)"
                opacity="0.75"
              />
              <polygon
                points="160,130 278,305 160,305"
                fill="rgba(255,255,255,0.22)"
              />
              <polygon
                points="160,305 42,305 160,485"
                fill="rgba(0,0,0,0.24)"
              />
              <line x1="160" y1="130" x2="160" y2="485" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            </>
          ) : (
            <>
              {/* Classic Galaxy S TouchWiz luminous nature wave */}
              <path
                d="M-30 430 C55 245 190 230 350 140 L350 370 C215 440 70 430 -30 560 Z"
                fill="url(#samPrism1)"
                opacity="0.88"
              />
              <path
                d="M-20 435 C65 255 195 242 348 152"
                stroke="rgba(255,255,255,0.58)"
                strokeWidth="3.5"
                fill="none"
              />
              <circle cx="220" cy="220" r="64" fill="rgba(255,255,255,0.16)" />
            </>
          )}
        </svg>
      </div>
    );
  }

  // iPhone OS 2.0 & 3.0 had pure black Home Screen (wallpapers only appeared on Lock Screen)
  if ((versionKey === 'os2' || versionKey === 'os3') && !isLockScreen) {
    return <div className="absolute inset-0 bg-black" />;
  }

  switch (versionKey) {
    case 'os2':
    case 'os3':
      // Iconic Earth from space (iPhone OS 2 & 3 Lock Screen)
      return (
        <div className="absolute inset-0 bg-[#02050C] overflow-hidden">
          <svg viewBox="0 0 320 480" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="earthGlow" cx="50%" cy="76%" r="64%">
                <stop offset="0%" stopColor="#60D5FF" />
                <stop offset="32%" stopColor="#1B7CC4" />
                <stop offset="62%" stopColor="#0C3B75" />
                <stop offset="80%" stopColor="#051633" />
                <stop offset="100%" stopColor="#02050C" />
              </radialGradient>
              <radialGradient id="earthAtmo" cx="50%" cy="68%" r="48%">
                <stop offset="70%" stopColor="rgba(96,213,255,0)" />
                <stop offset="88%" stopColor="rgba(125,211,252,0.58)" />
                <stop offset="100%" stopColor="rgba(14,165,233,0)" />
              </radialGradient>
            </defs>
            <rect width="320" height="480" fill="#02050C" />
            {/* Subtle starfield */}
            {[
              [42, 68], [112, 42], [248, 56], [284, 118], [76, 148],
              [198, 92], [26, 198], [268, 174], [146, 134], [220, 144],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 1.2 : 0.8} fill="rgba(255,255,255,0.65)" />
            ))}
            {/* Planet Earth sphere */}
            <circle cx="160" cy="405" r="218" fill="url(#earthGlow)" />
            <circle cx="160" cy="405" r="224" fill="url(#earthAtmo)" />
            {/* Stylized land/cloud bands */}
            <path
              d="M20 315 Q95 270 165 292 T305 280 L320 345 Q235 335 160 355 T0 365 Z"
              fill="rgba(255,255,255,0.22)"
            />
            <path
              d="M40 265 Q120 225 195 250 T300 245 Q240 278 165 268 T40 265 Z"
              fill="rgba(255,255,255,0.34)"
            />
            <path
              d="M95 335 Q160 312 230 342 Q195 370 135 368 Z"
              fill="rgba(52,211,153,0.18)"
            />
          </svg>
        </div>
      );

    case 'ios4':
    case 'ios5':
      // Iconic iOS 4 / iOS 5 Raindrops on Cool Brushed Slate Glass
      return (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background:
              versionKey === 'ios4'
                ? 'linear-gradient(170deg, #56738C 0%, #7C9BB3 45%, #466177 100%)'
                : 'linear-gradient(170deg, #4E677D 0%, #86A3BA 50%, #3E5468 100%)',
          }}
        >
          <svg viewBox="0 0 320 480" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="dropGrad" cx="35%" cy="30%" r="68%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
                <stop offset="28%" stopColor="rgba(225,240,255,0.38)" />
                <stop offset="72%" stopColor="rgba(40,68,94,0.25)" />
                <stop offset="100%" stopColor="rgba(16,32,48,0.52)" />
              </radialGradient>
            </defs>
            {[
              [48, 72, 16, 19], [116, 56, 9, 11], [198, 84, 21, 25], [274, 62, 12, 14],
              [78, 152, 23, 27], [156, 134, 11, 13], [244, 168, 17, 21], [34, 224, 12, 15],
              [124, 228, 19, 23], [202, 212, 10, 12], [282, 244, 22, 26], [68, 304, 15, 18],
              [162, 294, 24, 28], [242, 316, 11, 13], [36, 378, 18, 22], [118, 386, 12, 15],
              [210, 392, 20, 24], [286, 368, 13, 16], [152, 438, 15, 18], [76, 444, 9, 11],
            ].map(([cx, cy, rx, ry], idx) => (
              <g key={idx}>
                <ellipse cx={cx + 2} cy={cy + 4} rx={rx} ry={ry} fill="rgba(12,24,36,0.28)" />
                <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#dropGrad)" />
                <ellipse
                  cx={cx - rx * 0.28}
                  cy={cy - ry * 0.32}
                  rx={rx * 0.28}
                  ry={ry * 0.2}
                  fill="rgba(255,255,255,0.85)"
                />
              </g>
            ))}
          </svg>
        </div>
      );

    case 'ios6':
      // Iconic iOS 6 Rippling Deep Blue Water Waves
      return (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #0D4B7A 0%, #2681B9 42%, #145D92 72%, #082947 100%)',
          }}
        >
          <svg viewBox="0 0 320 520" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <path
                key={i}
                d={`M-20 ${80 + i * 68} Q85 ${46 + i * 68} 170 ${84 + i * 68} T340 ${72 + i * 68} L340 ${122 + i * 68} Q240 ${152 + i * 68} 150 ${116 + i * 68} T-20 ${128 + i * 68} Z`}
                fill={i % 2 === 0 ? 'rgba(135, 214, 255, 0.16)' : 'rgba(6, 35, 68, 0.22)'}
              />
            ))}
            <ellipse cx="160" cy="180" rx="180" ry="70" fill="rgba(186,230,253,0.16)" />
          </svg>
        </div>
      );

    case 'ios7':
      // Iconic iOS 7 Airy Cyan-Blue-Lavender Floating Bokeh Circles
      return (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background: 'linear-gradient(165deg, #2784E8 0%, #56CCF2 38%, #8DE2F2 68%, #A29BFE 100%)',
          }}
        >
          <svg viewBox="0 0 320 520" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            {[
              [65, 95, 58, 'rgba(255,255,255,0.22)'],
              [245, 75, 72, 'rgba(196,181,253,0.32)'],
              [175, 195, 86, 'rgba(255,255,255,0.18)'],
              [42, 265, 64, 'rgba(56,189,248,0.35)'],
              [278, 278, 76, 'rgba(255,255,255,0.24)'],
              [135, 348, 92, 'rgba(167,243,208,0.24)'],
              [230, 445, 68, 'rgba(244,114,182,0.24)'],
              [55, 435, 52, 'rgba(255,255,255,0.26)'],
            ].map(([cx, cy, r, fill], i) => (
              <circle key={i} cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} />
            ))}
          </svg>
        </div>
      );

    case 'ios8':
      // Iconic iOS 8 Starlit Milky Way Over Snowy Alpine Mountain
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#0E1730]">
          <svg viewBox="0 0 320 520" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="ios8Sky" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stopColor="#091026" />
                <stop offset="45%" stopColor="#263D6E" />
                <stop offset="76%" stopColor="#6D7EB3" />
                <stop offset="100%" stopColor="#1B2A4A" />
              </linearGradient>
              <linearGradient id="milkyWay" x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="rgba(196,181,253,0.08)" />
                <stop offset="50%" stopColor="rgba(224,231,255,0.32)" />
                <stop offset="100%" stopColor="rgba(147,197,253,0.05)" />
              </linearGradient>
            </defs>
            <rect width="320" height="520" fill="url(#ios8Sky)" />
            <ellipse cx="170" cy="175" rx="75" ry="220" transform="rotate(24 170 175)" fill="url(#milkyWay)" />
            {[
              [40, 48], [86, 82], [154, 42], [214, 78], [268, 52], [122, 128],
              [192, 148], [248, 122], [62, 168], [282, 184], [148, 198], [218, 212],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 1.3 : 0.8} fill="rgba(255,255,255,0.8)" />
            ))}
            {/* Snow-covered alpine ridge */}
            <path d="M-10 385 L92 276 L154 316 L228 242 L330 356 L330 525 L-10 525 Z" fill="#182744" />
            <path d="M92 276 L118 338 L66 346 Z" fill="rgba(226,232,240,0.45)" />
            <path d="M228 242 L262 332 L182 320 Z" fill="rgba(226,232,240,0.52)" />
            <path d="M-10 430 L110 368 L215 415 L330 378 L330 525 L-10 525 Z" fill="#0F1B33" />
          </svg>
        </div>
      );

    case 'ios9':
      // Iconic iOS 9 Siamese Fighting Fish (Betta) Feathery Ink Plume on Pure Black
      return (
        <div className="absolute inset-0 bg-[#050608] overflow-hidden">
          <svg viewBox="0 0 320 520" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="bettaBlue" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="55%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="rgba(5,6,8,0)" />
              </radialGradient>
              <radialGradient id="bettaCoral" cx="62%" cy="42%" r="48%">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="52%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="rgba(5,6,8,0)" />
              </radialGradient>
            </defs>
            <rect width="320" height="520" fill="#050608" />
            <path
              d="M65 390 C45 270 120 190 215 160 C270 230 265 340 165 405 C120 430 85 430 65 390 Z"
              fill="url(#bettaBlue)"
              opacity="0.9"
            />
            <path
              d="M118 335 C125 225 200 135 288 152 C295 250 245 335 170 358 Z"
              fill="url(#bettaCoral)"
              opacity="0.88"
            />
            <path
              d="M108 352 Q175 268 258 192"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="2.5"
              fill="none"
            />
            <path
              d="M90 365 Q162 295 245 256"
              stroke="rgba(125,211,252,0.45)"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>
      );

    case 'ios10':
      // Iconic iOS 10 Overhead Curling Turquoise Ocean Wave
      return (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background: 'linear-gradient(155deg, #073B4C 0%, #0E7490 48%, #22D3EE 100%)',
          }}
        >
          <svg viewBox="0 0 320 520" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <path d="M-20 270 Q110 175 215 260 T340 210 L340 530 L-20 530 Z" fill="#084C61" />
            <path d="M-20 265 Q112 162 222 254 T340 202 L340 242 Q220 295 112 214 T-20 302 Z" fill="rgba(255,255,255,0.82)" />
            <path d="M-20 284 Q112 184 222 272 T340 220" stroke="rgba(165,243,252,0.65)" strokeWidth="8" fill="none" />
          </svg>
        </div>
      );

    case 'ios11':
      // Iconic iOS 11 iPhone 8 Coastal Sand & Turquoise Surf
      return (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background: 'linear-gradient(145deg, #0D5E78 0%, #1CA3A8 46%, #E7D2B8 72%, #D4B591 100%)',
          }}
        >
          <svg viewBox="0 0 320 520" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <path d="M-20 330 Q140 250 340 310 L340 530 L-20 530 Z" fill="#DFC3A0" />
            <path d="M-20 325 Q140 242 340 304 L340 330 Q140 272 -20 348 Z" fill="rgba(255,255,255,0.78)" />
          </svg>
        </div>
      );

    case 'ios11x':
      // Iconic iPhone X OLED Vivid Rainbow Liquid Paint Swirl on Pure Black
      return (
        <div className="absolute inset-0 bg-black overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="xSwirl1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FF2D55" />
                <stop offset="35%" stopColor="#FF9500" />
                <stop offset="68%" stopColor="#34C759" />
                <stop offset="100%" stopColor="#007AFF" />
              </linearGradient>
              <radialGradient id="xGlow" cx="50%" cy="54%" r="48%">
                <stop offset="0%" stopColor="#FFE600" />
                <stop offset="38%" stopColor="#FF2D55" />
                <stop offset="72%" stopColor="#5856D6" />
                <stop offset="100%" stopColor="#000000" />
              </radialGradient>
            </defs>
            <rect width="320" height="620" fill="#000000" />
            <circle cx="160" cy="340" r="145" fill="url(#xGlow)" />
            <path
              d="M40 340 C70 210 240 205 280 325 C300 390 230 475 145 450 C65 426 25 405 40 340 Z"
              fill="url(#xSwirl1)"
              opacity="0.72"
            />
            <path
              d="M65 365 C105 275 215 295 255 365"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
      );

    case 'ios12':
      // Iconic iPhone XS Soap Bubble / Metallic Planet on Pure OLED Black
      return (
        <div className="absolute inset-0 bg-black overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="xsPlanet" cx="38%" cy="34%" r="64%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="28%" stopColor="#D97706" />
                <stop offset="58%" stopColor="#0F766E" />
                <stop offset="84%" stopColor="#1E3A8A" />
                <stop offset="100%" stopColor="#05070B" />
              </radialGradient>
            </defs>
            <rect width="320" height="620" fill="#000000" />
            <circle cx="160" cy="330" r="142" fill="url(#xsPlanet)" />
            <path
              d="M36 310 Q145 252 288 338 Q195 398 52 368 Z"
              fill="rgba(251,191,36,0.28)"
            />
            <circle cx="160" cy="330" r="142" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'ios13':
      // Iconic iPhone 11 Pro Swirling Sculptural Light Ribbon on OLED Black
      return (
        <div className="absolute inset-0 bg-[#040707] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="p11Rib" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="48%" stopColor="#0F766E" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <rect width="320" height="620" fill="#040707" />
            <path
              d="M-30 430 C55 240 215 190 350 290 L350 410 C225 325 85 380 -30 515 Z"
              fill="url(#p11Rib)"
              opacity="0.86"
            />
            <path
              d="M-20 445 C70 265 220 220 345 315"
              stroke="rgba(167,243,208,0.68)"
              strokeWidth="4"
              fill="none"
            />
          </svg>
        </div>
      );

    case 'ios14':
      // Iconic iPhone 12 Pro Folded Sapphire & Gold Architectural Light Waves
      return (
        <div className="absolute inset-0 bg-[#050A14] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="p12Wave" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0EA5E9" />
                <stop offset="50%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="320" height="620" fill="#050A14" />
            <path d="M-20 180 Q150 280 340 160 L340 440 Q170 330 -20 450 Z" fill="url(#p12Wave)" opacity="0.88" />
            <path d="M-20 270 Q155 375 340 250" stroke="rgba(125,211,252,0.62)" strokeWidth="5" fill="none" />
            <path d="M-20 335 Q160 440 340 318" stroke="rgba(56,189,248,0.38)" strokeWidth="3" fill="none" />
          </svg>
        </div>
      );

    case 'ios15':
      // Iconic iPhone 13 Pro Sierra Blue Luminous Vertical Glass Pillars
      return (
        <div className="absolute inset-0 bg-[#070B12] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="p13Bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(186,230,253,0.05)" />
                <stop offset="35%" stopColor="#93C5FD" />
                <stop offset="65%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="rgba(7,11,18,0.1)" />
              </linearGradient>
            </defs>
            <rect width="320" height="620" fill="#070B12" />
            {[46, 102, 158, 214, 268].map((x, i) => (
              <rect
                key={x}
                x={x - 16}
                y={70 + (i % 2) * 35}
                width="32"
                height={430 - (i % 2) * 50}
                rx="16"
                fill="url(#p13Bar)"
                opacity={i === 2 ? 0.92 : 0.56}
              />
            ))}
          </svg>
        </div>
      );

    case 'ios16':
      // Iconic iPhone 14 Pro Deep Purple Sculpted Glass Arch (Depth Effect Era)
      return (
        <div className="absolute inset-0 bg-[#0A0514] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="p14Arch" x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="45%" stopColor="#7E22CE" />
                <stop offset="100%" stopColor="#1E1B4B" />
              </linearGradient>
            </defs>
            <rect width="320" height="620" fill="#0A0514" />
            <path
              d="M52 620 L52 300 A108 108 0 0 1 268 300 L268 620 Z"
              fill="url(#p14Arch)"
              opacity="0.86"
            />
            <path
              d="M84 620 L84 315 A76 76 0 0 1 236 315 L236 620 Z"
              fill="#0D061A"
            />
            <path
              d="M52 300 A108 108 0 0 1 268 300"
              stroke="rgba(233,213,255,0.72)"
              strokeWidth="3.5"
              fill="none"
            />
          </svg>
        </div>
      );

    case 'ios17':
      // Iconic iPhone 15 Pro Brushed Titanium Sculptural S-Wave
      return (
        <div className="absolute inset-0 bg-[#090B0E] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="p15Ti" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E5E1D8" />
                <stop offset="45%" stopColor="#7A766E" />
                <stop offset="78%" stopColor="#263B59" />
                <stop offset="100%" stopColor="#090B0E" />
              </linearGradient>
            </defs>
            <rect width="320" height="620" fill="#090B0E" />
            <path
              d="M-30 220 C85 160 155 370 340 270 L340 430 C165 510 85 320 -30 390 Z"
              fill="url(#p15Ti)"
              opacity="0.92"
            />
            <path
              d="M-20 265 C90 205 160 400 340 308"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        </div>
      );

    case 'ios18':
      // Iconic iPhone 16 Pro Desert Titanium Golden Luminous Optical Spheres
      return (
        <div className="absolute inset-0 bg-[#0A0806] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="p16Orb1" cx="42%" cy="38%" r="58%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="45%" stopColor="#C28853" />
                <stop offset="82%" stopColor="#4A2E1A" />
                <stop offset="100%" stopColor="#0A0806" />
              </radialGradient>
              <radialGradient id="p16Orb2" cx="55%" cy="48%" r="58%">
                <stop offset="0%" stopColor="#FED7AA" />
                <stop offset="50%" stopColor="#9A6238" />
                <stop offset="100%" stopColor="#0A0806" />
              </radialGradient>
            </defs>
            <rect width="320" height="620" fill="#0A0806" />
            <circle cx="110" cy="310" r="118" fill="url(#p16Orb1)" opacity="0.9" />
            <circle cx="222" cy="395" r="102" fill="url(#p16Orb2)" opacity="0.84" />
            <circle cx="165" cy="245" r="56" fill="rgba(253,230,138,0.16)" />
          </svg>
        </div>
      );

    case 'ios26':
      // iOS 26 (iPhone 17 Pro) Cosmic Liquid Glass Prismatic Ribbons
      return (
        <div className="absolute inset-0 bg-[#0B0C14] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="ios26Glass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FF7A38" />
                <stop offset="42%" stopColor="#F43F5E" />
                <stop offset="76%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            <rect width="320" height="620" fill="#0B0C14" />
            <path
              d="M-40 430 C45 200 220 220 350 110 L350 320 C220 420 75 400 -40 560 Z"
              fill="url(#ios26Glass)"
              opacity="0.88"
            />
            <path
              d="M-30 430 C50 210 220 228 348 118"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="4"
              fill="none"
            />
            <ellipse cx="168" cy="360" rx="140" ry="72" fill="rgba(255,255,255,0.12)" />
          </svg>
        </div>
      );

    case 'ios27':
    default:
      // iOS 27 (iPhone 18 Pro) Aurora Refractive Liquid Glass Waves
      return (
        <div className="absolute inset-0 bg-[#050812] overflow-hidden">
          <svg viewBox="0 0 320 620" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="ios27Wave" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="38%" stopColor="#6366F1" />
                <stop offset="72%" stopColor="#A855F7" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            <rect width="320" height="620" fill="#050812" />
            <path
              d="M-40 375 C60 180 210 340 350 165 L350 375 C215 510 70 385 -40 520 Z"
              fill="url(#ios27Wave)"
              opacity="0.88"
            />
            <path
              d="M-30 375 C62 186 210 344 348 172"
              stroke="rgba(255,255,255,0.78)"
              strokeWidth="4.5"
              fill="none"
            />
            <ellipse cx="160" cy="335" rx="135" ry="64" fill="rgba(224,242,254,0.14)" />
          </svg>
        </div>
      );
  }
}
