import React, { useId } from 'react';
import type { GarmentType, WeavePattern } from '../types';

interface GarmentArtProps {
  type: GarmentType;
  colorHex: string;
  secondaryHex?: string;
  weavePattern?: WeavePattern;
  className?: string;
  label?: string;
}

function getLuminance(hex: string): number {
  const c = hex.replace('#', '').padEnd(6, '0').slice(0, 6);
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function GarmentArt({
  type,
  colorHex,
  secondaryHex = '#C8A464',
  weavePattern = 'plain',
  className = '',
  label,
}: GarmentArtProps) {
  const rawId = useId().replace(/:/g, '');
  const patId = `weave-${rawId}`;
  const shadeId = `shade-${rawId}`;
  const isLight = getLuminance(colorHex) > 0.62;
  const strokeColor = isLight ? 'rgba(26,25,24,0.34)' : 'rgba(160,156,148,0.48)';
  const accentStroke = secondaryHex;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#EFEDE8] dark:bg-[#1E1E1B] ${className}`}
      aria-label={label || `${type} studio preview`}
    >
      {/* Subtle architectural plinth shadow */}
      <div
        className="pointer-events-none absolute inset-x-[20%] bottom-[11%] h-3 rounded-[50%] bg-black/10 dark:bg-black/40 blur-md"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 240 300"
        className="relative w-full h-full max-w-[82%] max-h-[84%] transition-transform duration-300 ease-out"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={shadeId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLight ? '0.28' : '0.16'} />
            <stop offset="50%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity={isLight ? '0.12' : '0.28'} />
          </linearGradient>

          {weavePattern === 'zari' && (
            <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M6 1L11 6L6 11L1 6Z" stroke={secondaryHex} strokeWidth="0.65" opacity="0.55" fill="none" />
              <circle cx="6" cy="6" r="1" fill={secondaryHex} opacity="0.5" />
            </pattern>
          )}
          {weavePattern === 'check' && (
            <pattern id={patId} width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M0 8H16M8 0V16" stroke={secondaryHex} strokeWidth="0.7" opacity="0.38" />
            </pattern>
          )}
          {weavePattern === 'striped' && (
            <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
              <line x1="5" y1="0" x2="5" y2="10" stroke={secondaryHex} strokeWidth="0.75" opacity="0.38" />
            </pattern>
          )}
          {weavePattern === 'pleated' && (
            <pattern id={patId} width="9" height="10" patternUnits="userSpaceOnUse">
              <line x1="2" y1="0" x2="2" y2="10" stroke={strokeColor} strokeWidth="0.9" opacity="0.55" />
              <line x1="6" y1="0" x2="6" y2="10" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.22" />
            </pattern>
          )}
          {weavePattern === 'textured' && (
            <pattern id={patId} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M0 2H4M4 6H8" stroke={strokeColor} strokeWidth="0.55" opacity="0.45" />
            </pattern>
          )}
        </defs>

        {/* Render silhouette per garment type */}
        {type === 'kurta' && (
          <g>
            {/* Hanger */}
            <path d="M120 34C120 26 128 24 128 19C128 15 123 13 118 16" stroke={strokeColor} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M84 56L120 34L156 56" stroke={strokeColor} strokeWidth="1.6" strokeLinecap="round" />
            {/* Body */}
            <path
              d="M84 56L52 80L64 148L80 144L78 248H162L160 144L176 148L188 80L156 56L138 48C134 59 106 59 102 48L84 56Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.1"
            />
            {weavePattern !== 'plain' && (
              <path
                d="M84 56L52 80L64 148L80 144L78 248H162L160 144L176 148L188 80L156 56L138 48C134 59 106 59 102 48L84 56Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M84 56L52 80L64 148L80 144L78 248H162L160 144L176 148L188 80L156 56L138 48C134 59 106 59 102 48L84 56Z"
              fill={`url(#${shadeId})`}
            />
            {/* Placket & collar piping */}
            <path d="M120 56V122" stroke={accentStroke} strokeWidth="2.2" />
            <path d="M102 48C106 59 134 59 138 48" stroke={accentStroke} strokeWidth="2" />
            <line x1="78" y1="241" x2="162" y2="241" stroke={accentStroke} strokeWidth="2" opacity="0.8" />
            {/* Side slits */}
            <line x1="82" y1="205" x2="82" y2="248" stroke={strokeColor} strokeWidth="1.2" />
            <line x1="158" y1="205" x2="158" y2="248" stroke={strokeColor} strokeWidth="1.2" />
          </g>
        )}

        {type === 'saree' && (
          <g>
            {/* Draped architectural silk folds */}
            <path
              d="M72 44C98 38 142 38 168 44L184 252C150 264 90 264 56 252L72 44Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.1"
            />
            {weavePattern !== 'plain' && (
              <path
                d="M72 44C98 38 142 38 168 44L184 252C150 264 90 264 56 252L72 44Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M72 44C98 38 142 38 168 44L184 252C150 264 90 264 56 252L72 44Z"
              fill={`url(#${shadeId})`}
            />
            {/* Pallu cross drape */}
            <path
              d="M76 58L168 134L174 176L66 106L76 58Z"
              fill={colorHex}
              opacity="0.92"
              stroke={accentStroke}
              strokeWidth="2.5"
            />
            {/* Pleat lines */}
            {[94, 108, 122, 136, 150].map((x) => (
              <path key={x} d={`M${x} 46L${x + (x - 120) * 0.14} 254`} stroke={strokeColor} strokeWidth="1" opacity="0.5" />
            ))}
            {/* Rich zari bottom border */}
            <path d="M58 228C92 238 148 238 182 228L184 252C150 264 90 264 56 252L58 228Z" fill={accentStroke} opacity="0.82" />
          </g>
        )}

        {type === 'jacket' && (
          <g>
            <path d="M120 34C120 26 127 24 127 19" stroke={strokeColor} strokeWidth="1.6" strokeLinecap="round" />
            <path
              d="M82 54L50 76L44 198L72 200L76 122L74 236H166L164 122L168 200L196 198L190 76L158 54L138 42L120 50L102 42L82 54Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.1"
            />
            {weavePattern !== 'plain' && (
              <path
                d="M82 54L50 76L44 198L72 200L76 122L74 236H166L164 122L168 200L196 198L190 76L158 54L138 42L120 50L102 42L82 54Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M82 54L50 76L44 198L72 200L76 122L74 236H166L164 122L168 200L196 198L190 76L158 54L138 42L120 50L102 42L82 54Z"
              fill={`url(#${shadeId})`}
            />
            {/* Lapels */}
            <path d="M102 42L120 128L88 86L102 42Z" stroke={accentStroke} strokeWidth="1.3" fill={colorHex} />
            <path d="M138 42L120 128L152 86L138 42Z" stroke={accentStroke} strokeWidth="1.3" fill={colorHex} />
            {/* Buttons */}
            <circle cx="120" cy="144" r="2.8" fill={accentStroke} />
            <circle cx="120" cy="168" r="2.8" fill={accentStroke} />
            {/* Pocket welts */}
            <line x1="86" y1="184" x2="108" y2="184" stroke={strokeColor} strokeWidth="1.5" />
            <line x1="132" y1="184" x2="154" y2="184" stroke={strokeColor} strokeWidth="1.5" />
          </g>
        )}

        {type === 'trousers' && (
          <g>
            <rect x="78" y="42" width="84" height="18" rx="1" fill={colorHex} stroke={strokeColor} strokeWidth="1.1" />
            <path
              d="M78 60L64 252H108L120 112L132 252H176L162 60H78Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.1"
            />
            {weavePattern !== 'plain' && (
              <path d="M78 60L64 252H108L120 112L132 252H176L162 60H78Z" fill={`url(#${patId})`} />
            )}
            <path d="M78 60L64 252H108L120 112L132 252H176L162 60H78Z" fill={`url(#${shadeId})`} />
            {/* Pressed center creases */}
            <line x1="94" y1="74" x2="86" y2="246" stroke={strokeColor} strokeWidth="1" opacity="0.5" />
            <line x1="146" y1="74" x2="154" y2="246" stroke={strokeColor} strokeWidth="1" opacity="0.5" />
            {/* Belt tab */}
            <rect x="116" y="45" width="8" height="12" fill={accentStroke} opacity="0.7" />
          </g>
        )}

        {type === 'dress' && (
          <g>
            <path d="M100 44V62M140 44V62" stroke={strokeColor} strokeWidth="1.5" />
            <path
              d="M94 62L86 112L54 254C96 266 144 266 186 254L154 112L146 62C132 70 108 70 94 62Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.1"
            />
            {weavePattern !== 'plain' && (
              <path
                d="M94 62L86 112L54 254C96 266 144 266 186 254L154 112L146 62C132 70 108 70 94 62Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M94 62L86 112L54 254C96 266 144 266 186 254L154 112L146 62C132 70 108 70 94 62Z"
              fill={`url(#${shadeId})`}
            />
            {/* Waistband */}
            <line x1="86" y1="112" x2="154" y2="112" stroke={accentStroke} strokeWidth="2.4" />
            {/* Vertical drape lines */}
            <path d="M108 114L96 256M120 114V259M132 114L144 256" stroke={strokeColor} strokeWidth="0.9" opacity="0.4" />
          </g>
        )}

        {type === 'shirt' && (
          <g>
            <path
              d="M84 62L46 92L60 156L80 148L78 228C104 238 136 238 162 228L160 148L180 156L194 92L156 62L138 48H102L84 62Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.1"
            />
            {weavePattern !== 'plain' && (
              <path
                d="M84 62L46 92L60 156L80 148L78 228C104 238 136 238 162 228L160 148L180 156L194 92L156 62L138 48H102L84 62Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M84 62L46 92L60 156L80 148L78 228C104 238 136 238 162 228L160 148L180 156L194 92L156 62L138 48H102L84 62Z"
              fill={`url(#${shadeId})`}
            />
            {/* Collar */}
            <path d="M102 48L120 72L138 48" stroke={strokeColor} strokeWidth="1.3" fill="none" />
            {/* Placket buttons */}
            {[84, 108, 132, 156, 180, 204].map((y) => (
              <circle key={y} cx="120" cy={y} r="2" fill={accentStroke} />
            ))}
            <rect x="132" y="102" width="18" height="20" stroke={strokeColor} strokeWidth="0.9" fill="none" />
          </g>
        )}

        {type === 'shoe' && (
          <g transform="translate(0, 14)">
            {/* Sole */}
            <path
              d="M42 184H198C204 184 206 176 202 172L194 166H46L42 184Z"
              fill={secondaryHex}
              stroke={strokeColor}
              strokeWidth="1"
            />
            {/* Upper vamp */}
            <path
              d="M46 168L54 118C68 128 84 134 102 130C122 126 138 118 156 126C174 134 190 150 202 170H46V168Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M46 168L54 118C68 128 84 134 102 130C122 126 138 118 156 126C174 134 190 150 202 170H46V168Z"
              fill={`url(#${shadeId})`}
            />
            {/* Penny strap */}
            <path d="M122 128L138 152" stroke={strokeColor} strokeWidth="1.6" />
            <path d="M138 128L154 152" stroke={strokeColor} strokeWidth="1.6" />
          </g>
        )}

        {type === 'bag' && (
          <g>
            {/* Handles */}
            <path d="M90 112V74C90 54 150 54 150 74V112" stroke={colorHex} strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M90 112V74C90 54 150 54 150 74V112" stroke={strokeColor} strokeWidth="1.2" fill="none" />
            {/* Structured body */}
            <path
              d="M54 112H186L194 238H46L54 112Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M54 112H186L194 238H46L54 112Z"
              fill={`url(#${shadeId})`}
            />
            {/* Brass clasp */}
            <rect x="112" y="138" width="16" height="10" rx="1.5" fill={accentStroke} />
            <line x1="60" y1="126" x2="180" y2="126" stroke={strokeColor} strokeWidth="0.9" opacity="0.5" />
          </g>
        )}

        {type === 'scarf' && (
          <g>
            <path
              d="M74 62C96 52 144 52 166 62L144 236H118L128 112L106 250H78L92 108L74 62Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="1.1"
            />
            {weavePattern !== 'plain' && (
              <path
                d="M74 62C96 52 144 52 166 62L144 236H118L128 112L106 250H78L92 108L74 62Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M74 62C96 52 144 52 166 62L144 236H118L128 112L106 250H78L92 108L74 62Z"
              fill={`url(#${shadeId})`}
            />
            {/* Fringes */}
            <line x1="80" y1="250" x2="80" y2="262" stroke={accentStroke} strokeWidth="1.5" />
            <line x1="90" y1="250" x2="90" y2="262" stroke={accentStroke} strokeWidth="1.5" />
            <line x1="100" y1="250" x2="100" y2="262" stroke={accentStroke} strokeWidth="1.5" />
            <line x1="122" y1="236" x2="122" y2="248" stroke={accentStroke} strokeWidth="1.5" />
            <line x1="136" y1="236" x2="136" y2="248" stroke={accentStroke} strokeWidth="1.5" />
          </g>
        )}

        {type === 'jewelry' && (
          <g>
            {/* Sculptural open cuff */}
            <ellipse cx="120" cy="146" rx="54" ry="38" stroke={colorHex} strokeWidth="20" fill="none" />
            <ellipse cx="120" cy="146" rx="54" ry="38" stroke={`url(#${shadeId})`} strokeWidth="20" fill="none" />
            <rect x="106" y="168" width="28" height="30" fill="#EFEDE8" className="dark:fill-[#1E1E1B]" />
            {/* Companion accent pearl/drop */}
            <circle cx="120" cy="212" r="10" fill={secondaryHex} stroke={strokeColor} strokeWidth="1" />
          </g>
        )}
      </svg>

      {/* Subtle corner fabric swatch dot */}
      <span
        className="pointer-events-none absolute bottom-3 left-3 w-2.5 h-2.5 border border-black/20 dark:border-white/25"
        style={{ backgroundColor: colorHex }}
        aria-hidden="true"
      />
    </div>
  );
}
