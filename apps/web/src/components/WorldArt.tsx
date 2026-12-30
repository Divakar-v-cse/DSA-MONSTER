import { cn } from '@/lib/utils';

type Props = { art: string; accent: string; accent2: string; className?: string; dim?: boolean };

function Scene({ art, accent, accent2 }: { art: string; accent: string; accent2: string }) {
  switch (art) {
    case 'forest':
      return (
        <g>
          <circle cx="312" cy="58" r="34" fill={accent2} opacity="0.16" />
          <circle cx="312" cy="58" r="22" fill={accent2} opacity="0.85" />
          <path d="M0 198 C70 168 130 182 200 196 C270 210 330 180 400 192 L400 240 L0 240Z" fill="#07110D" />
          {[60, 130, 210, 290, 360].map((x, i) => (
            <g key={x}>
              <rect x={x - 5} y={120 - i * 4} width="10" height="88" rx="4" fill="#0B1B16" />
              <path d={`M${x} ${70 - i * 4} L${x - 34} ${142 - i * 4} L${x + 34} ${142 - i * 4} Z`} fill="#0D241C" stroke={accent} strokeOpacity="0.28" />
              <path d={`M${x} ${96 - i * 4} L${x - 26} ${156 - i * 4} L${x + 26} ${156 - i * 4} Z`} fill="#103026" stroke={accent} strokeOpacity="0.18" />
              <circle cx={x - 14} cy={128 - i * 4} r="2.5" fill={accent} opacity="0.85" />
              <circle cx={x + 17} cy={148 - i * 4} r="2" fill={accent2} opacity="0.8" />
              <circle cx={x + 2} cy={110 - i * 4} r="1.6" fill={accent} opacity="0.7" />
            </g>
          ))}
          <path d="M20 208 C90 190 150 200 230 208" stroke={accent} strokeOpacity="0.35" strokeWidth="2" fill="none" strokeDasharray="4 8" />
          {[[80, 190], [250, 178], [330, 202], [180, 164], [290, 154]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 2.2 : 3} fill={accent} opacity="0.8" />
          ))}
        </g>
      );
    case 'cave':
      return (
        <g>
          <path d="M0 0 H400 V40 L360 24 L330 66 L300 30 L260 74 L230 36 L190 84 L160 42 L120 72 L90 34 L50 68 L20 28 L0 48Z" fill="#060B12" />
          <path d="M0 240 V150 C40 110 80 80 130 96 C170 110 190 140 210 156 C230 122 280 84 330 104 C360 116 380 140 400 156 V240Z" fill="#070C14" />
          <ellipse cx="200" cy="196" rx="120" ry="26" fill={accent2} opacity="0.22" />
          <ellipse cx="200" cy="194" rx="82" ry="15" fill={accent2} opacity="0.38" />
          {[[110, 160, 26], [150, 178, 18], [255, 152, 30], [300, 176, 16], [208, 130, 14]].map(([x, y, h], i) => (
            <g key={i}>
              <path d={`M${x} ${y} L${x - 11} ${y + 12} L${x - 4} ${y + h} L${x + 7} ${y + h - 6} L${x + 12} ${y + 10} Z`} fill={i % 2 ? accent2 : accent} opacity={0.5 + (i % 3) * 0.12} />
              <path d={`M${x} ${y} L${x - 2} ${y + h - 4}`} stroke="#fff" strokeOpacity="0.35" />
            </g>
          ))}
          {[[40, 120, 14], [72, 150, 9], [340, 126, 12], [368, 160, 8]].map(([x, y, h], i) => (
            <path key={i} d={`M${x - 6} 0 L${x} ${y + h} L${x + 6} 0 Z`} fill={i % 2 ? accent : accent2} opacity="0.25" />
          ))}
          <circle cx="200" cy="70" r="36" fill={accent2} opacity="0.1" />
          <circle cx="200" cy="70" r="20" fill={accent} opacity="0.18" />
        </g>
      );
    case 'kingdom':
      return (
        <g>
          <ellipse cx="200" cy="208" rx="150" ry="18" fill={accent} opacity="0.12" />
          <path d="M70 196 L200 184 L330 196 L300 218 L100 218 Z" fill="#0B1018" stroke={accent} strokeOpacity="0.3" />
          <g fill="#0D141E" stroke={accent} strokeOpacity="0.35">
            <rect x="150" y="122" width="26" height="76" />
            <rect x="224" y="122" width="26" height="76" />
            <rect x="178" y="150" width="44" height="48" />
            <rect x="188" y="104" width="24" height="46" />
            <path d="M142 122 L163 98 L184 122 Z" fill={accent} fillOpacity="0.55" />
            <path d="M216 122 L237 98 L258 122 Z" fill={accent} fillOpacity="0.55" />
            <path d="M182 104 L200 78 L218 104 Z" fill={accent2} fillOpacity="0.7" />
          </g>
          {[[163, 140], [163, 160], [237, 140], [237, 160], [196, 168], [208, 168]].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="5" height="9" rx="1" fill={i % 2 ? accent2 : accent} opacity="0.85" />
          ))}
          <path d="M200 78 V60 L214 66 L200 72" fill={accent} />
          <path d="M0 196 H400" stroke={accent} strokeOpacity="0.14" />
          <path d="M0 206 H400" stroke={accent} strokeOpacity="0.08" />
        </g>
      );
    case 'desert':
      return (
        <g>
          <circle cx="300" cy="72" r="46" fill={accent} opacity="0.16" />
          <circle cx="300" cy="72" r="28" fill={accent} opacity="0.9" />
          <path d="M0 174 C70 134 140 142 200 170 C260 198 320 150 400 160 L400 240 L0 240Z" fill="#1A1006" />
          <path d="M0 196 C80 168 160 176 230 200 C300 222 350 190 400 196 L400 240 L0 240Z" fill="#120B05" />
          <path d="M60 184 L120 92 L180 184 Z" fill="#241507" stroke={accent} strokeOpacity="0.3" />
          <path d="M120 92 L104 126 L136 126 Z" fill={accent} fillOpacity="0.35" />
          <path d="M220 184 L262 120 L304 184 Z" fill="#1D1106" stroke={accent} strokeOpacity="0.25" />
          <path d="M262 120 L250 148 L274 148 Z" fill={accent} fillOpacity="0.25" />
          <g stroke={accent} strokeOpacity="0.28" fill="none">
            <path d="M20 210 C80 198 130 214 190 218" />
            <path d="M210 224 C270 212 330 226 390 214" />
          </g>
          <path d="M342 186 V156 M342 168 C332 164 330 154 332 150 C340 152 342 160 342 168 M342 174 C352 170 354 160 352 156 C344 158 342 166 342 174" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'realm':
      return (
        <g>
          {[150, 122, 96, 70].map((w, i) => (
            <rect key={w} x={200 - w / 2} y={120 - w / 2} width={w} height={w + 14} rx={w / 2} fill="none" stroke={i % 2 ? accent2 : accent} strokeOpacity={0.18 + i * 0.13} strokeWidth="2" />
          ))}
          <ellipse cx="200" cy="122" rx="26" ry="40" fill={accent2} opacity="0.18" />
          <ellipse cx="200" cy="122" rx="14" ry="28" fill="#fff" opacity="0.14" />
          <path d="M0 206 H400 V240 H0Z" fill="#080C14" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <path d={`M${100 + i * 34} ${206 - i * 10} h38 l-14 10 h-38 Z`} fill={i % 2 ? accent : accent2} opacity={0.25 + i * 0.06} />
              <path d={`M${100 + i * 34} ${206 - i * 10} v10`} stroke={accent} strokeOpacity="0.35" />
            </g>
          ))}
          <path d="M200 36 V70" stroke={accent2} strokeOpacity="0.5" strokeDasharray="3 5" />
          <circle cx="200" cy="32" r="7" fill={accent2} opacity="0.7" />
        </g>
      );
    case 'dungeon':
      return (
        <g>
          <path d="M0 240 V96 C40 40 110 22 200 22 C290 22 360 40 400 96 V240 H330 V130 C310 88 260 66 200 66 C140 66 90 88 70 130 V240Z" fill="#06090F" />
          <path d="M70 240 V130 C90 88 140 66 200 66 C260 66 310 88 330 130 V240" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${70 + i * 65} 240 V${140 - Math.sin((i / 4) * Math.PI) * 30}`} stroke={accent} strokeOpacity="0.16" strokeWidth="2" />
          ))}
          {[[86, 150], [314, 150]].map(([x, y], i) => (
            <g key={i}>
              <rect x={x - 3} y={y} width="6" height="30" rx="3" fill="#1E293B" />
              <path d={`M${x} ${y - 18} C${x + 9} ${y - 8} ${x + 5} ${y + 2} ${x} ${y + 2} C${x - 5} ${y + 2} ${x - 9} ${y - 8} ${x} ${y - 18}Z`} fill={accent} opacity="0.85" />
              <circle cx={x} cy={y - 4} r="16" fill={accent} opacity="0.13" />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={160 + i * 27} cy={70 - (i % 2) * 6} rx="10" ry="6" fill="none" stroke={accent2} strokeOpacity="0.4" strokeWidth="2" />
          ))}
          <circle cx="200" cy="150" r="46" fill={accent2} opacity="0.07" />
          <circle cx="200" cy="150" r="22" fill={accent2} opacity="0.1" />
        </g>
      );
    case 'fortress':
      return (
        <g>
          <circle cx="82" cy="58" r="26" fill={accent2} opacity="0.2" />
          <path d="M0 240 V160 H52 V132 H68 V160 H92 V132 H108 V160 H292 V132 H308 V160 H332 V132 H348 V160 H400 V240Z" fill="#091018" stroke={accent} strokeOpacity="0.25" />
          <path d="M132 160 V96 H148 V76 H164 V96 H236 V76 H252 V96 H268 V160Z" fill="#0B131D" stroke={accent} strokeOpacity="0.35" />
          <path d="M120 96 H280 V110 H120Z" fill={accent} fillOpacity="0.12" />
          {[160, 200, 240].map((x) => (
            <rect key={x} x={x - 8} y="112" width="16" height="28" rx="8" fill={accent} opacity="0.55" />
          ))}
          <path d="M200 96 V54" stroke={accent} strokeWidth="2" />
          <path d="M200 56 L236 68 L200 82 Z" fill={accent} opacity="0.85" />
          {[20, 40, 60].map((x) => (
            <rect key={x} x={x} y="190" width="20" height="50" fill="none" stroke={accent} strokeOpacity="0.15" />
          ))}
          {[310, 340, 370].map((x) => (
            <rect key={x} x={x} y="190" width="20" height="50" fill="none" stroke={accent} strokeOpacity="0.15" />
          ))}
          <path d="M0 160 H400" stroke={accent} strokeOpacity="0.4" />
        </g>
      );
    case 'city':
      return (
        <g>
          <circle cx="318" cy="62" r="38" fill={accent} opacity="0.14" />
          <circle cx="318" cy="62" r="22" fill={accent} opacity="0.55" />
          {[[30, 120, 46], [84, 86, 38], [130, 140, 54], [192, 104, 44], [244, 68, 36], [288, 132, 50], [344, 108, 42]].map(([x, y, w], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={240 - y} fill={i % 2 ? '#0A1019' : '#0C1420'} stroke={i % 2 ? accent : accent2} strokeOpacity="0.28" />
              {Array.from({ length: 5 }).map((_, r) =>
                Array.from({ length: 3 }).map((_, c) =>
                  (r + c + i) % 3 !== 0 ? <rect key={`${r}-${c}`} x={x + 8 + c * 11} y={y + 12 + r * 15} width="5" height="6" fill={(r + c + i) % 2 ? accent2 : accent} opacity="0.6" /> : null
                )
              )}
            </g>
          ))}
          <path d="M0 226 H400" stroke={accent} strokeOpacity="0.4" strokeWidth="2" />
          <path d="M20 236 H380" stroke={accent2} strokeOpacity="0.25" strokeDasharray="10 12" />
          <path d="M120 62 C160 34 200 34 240 62" stroke={accent2} strokeOpacity="0.35" fill="none" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <circle cx="200" cy="104" r="76" fill={accent} opacity="0.1" />
          <path d="M200 210 C192 176 190 146 200 116 C206 144 208 174 210 210Z" fill="#0E1A12" stroke={accent} strokeOpacity="0.4" />
          <path d="M200 146 C168 128 142 110 118 92 M202 132 C232 112 258 96 282 86 M198 164 C162 156 130 146 102 138 M204 168 C238 158 270 146 300 132" stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.55" />
          {[[118, 88, 30], [160, 66, 34], [206, 56, 38], [252, 76, 34], [288, 86, 28], [96, 132, 24], [300, 128, 24]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? accent : accent2} opacity={0.13 + (i % 3) * 0.06} stroke={accent} strokeOpacity="0.18" />
          ))}
          {[[140, 70], [190, 44], [240, 62], [276, 100], [112, 108], [214, 92]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.5" fill={accent} opacity="0.9" />
          ))}
          <path d="M180 208 C150 220 120 224 92 226 M220 208 C252 220 284 224 314 224 M200 212 V230" stroke={accent} strokeOpacity="0.3" strokeWidth="3" fill="none" />
          <ellipse cx="200" cy="224" rx="160" ry="12" fill={accent} opacity="0.08" />
        </g>
      );
    case 'mountain':
      return (
        <g>
          <path d="M0 80 C80 30 160 44 240 72 C310 96 360 50 400 66" stroke={accent2} strokeOpacity="0.32" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M0 110 C90 64 180 76 260 98 C330 116 370 88 400 96" stroke={accent} strokeOpacity="0.18" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M0 240 L96 108 L170 190 L252 62 L400 240Z" fill="#091018" stroke={accent} strokeOpacity="0.3" />
          <path d="M252 62 L222 108 L246 102 L262 122 L280 98 L294 108 Z" fill="#E8F6FF" opacity="0.8" />
          <path d="M96 108 L72 142 L96 136 L108 148 L120 132 Z" fill="#DDF3FF" opacity="0.55" />
          <path d="M252 62 V30" stroke={accent} strokeWidth="2" />
          <path d="M252 32 L276 40 L252 50Z" fill={accent} />
          {[[60, 70], [330, 56], [370, 110], [30, 140]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.8" fill="#fff" opacity="0.6" />
          ))}
        </g>
      );
    case 'galaxy':
      return (
        <g>
          <circle cx="250" cy="110" r="54" fill={accent2} opacity="0.12" />
          <circle cx="250" cy="110" r="34" fill="url(#planet)" />
          <ellipse cx="250" cy="110" rx="64" ry="16" fill="none" stroke={accent2} strokeOpacity="0.55" strokeWidth="2" transform="rotate(-18 250 110)" />
          <ellipse cx="250" cy="110" rx="82" ry="22" fill="none" stroke={accent} strokeOpacity="0.22" strokeWidth="1.5" transform="rotate(-18 250 110)" />
          <circle cx="96" cy="160" r="20" fill={accent} opacity="0.55" />
          <circle cx="90" cy="154" r="6" fill="#fff" opacity="0.18" />
          <ellipse cx="96" cy="160" rx="34" ry="8" fill="none" stroke={accent} strokeOpacity="0.35" transform="rotate(22 96 160)" />
          <path d="M40 54 L110 86" stroke={accent2} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="2 5" />
          <circle cx="40" cy="54" r="3" fill={accent2} />
          {[[160, 40], [330, 60], [350, 160], [60, 200], [190, 200], [300, 200]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 1.5 : 2.2} fill={i % 2 ? accent2 : '#fff'} opacity="0.65" />
          ))}
          <path d="M0 210 C100 190 200 206 400 186" stroke={accent} strokeOpacity="0.14" />
        </g>
      );
    case 'dimension':
      return (
        <g>
          <path d="M0 190 L200 150 L400 190 L200 232Z" fill={accent} opacity="0.08" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${-40 + i * 70} 190 L200 150 L${240 + i * 70} 190`} stroke={accent} strokeOpacity="0.16" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={200 - 46 - i * 26} y={104 - 34 - i * 20} width={92 + i * 52} height={68 + i * 40} rx="8" fill="none" stroke={i % 2 ? accent2 : accent} strokeOpacity={0.45 - i * 0.09} strokeWidth="1.5" transform={`rotate(${i * 6} 200 104)`} />
          ))}
          <rect x="176" y="80" width="48" height="48" rx="10" fill={accent} opacity="0.18" stroke={accent} strokeOpacity="0.6" transform="rotate(45 200 104)" />
          <rect x="188" y="92" width="24" height="24" rx="6" fill={accent2} opacity="0.55" transform="rotate(45 200 104)" />
          {[[80, 90, 16], [320, 70, 12], [120, 150, 10]].map(([x, y, s], i) => (
            <g key={i} transform={`rotate(${i * 15} ${x} ${y})`}>
              <rect x={x} y={y} width={s} height={s} fill="none" stroke={i % 2 ? accent : accent2} strokeOpacity="0.5" />
              <rect x={x + 4} y={y + 4} width={s - 8} height={s - 8} fill={i % 2 ? accent : accent2} opacity="0.18" />
            </g>
          ))}
        </g>
      );
    case 'empire':
      return (
        <g>
          <circle cx="200" cy="86" r="58" fill={accent} opacity="0.12" />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d={`M200 86 L${200 + Math.cos((i * Math.PI) / 6) * 86} ${86 + Math.sin((i * Math.PI) / 6) * 86}`} stroke={accent} strokeOpacity="0.14" strokeWidth="2" />
          ))}
          <circle cx="200" cy="86" r="28" fill={accent} opacity="0.55" />
          <path d="M108 198 V118 H128 V198 M168 198 V96 H188 V198 M212 198 V96 H232 V198 M272 198 V118 H292 V198" fill="#0B111A" stroke={accent} strokeOpacity="0.35" />
          <path d="M98 118 H138 M158 96 H198 M202 96 H242 M262 118 H302" stroke={accent} strokeOpacity="0.6" strokeWidth="3" />
          <path d="M130 62 L142 86 L166 72 L180 98 L200 78 L220 98 L234 72 L258 86 L270 62 L246 70 L232 46 L214 64 L200 42 L186 64 L168 46 L154 70 Z" fill={accent} opacity="0.9" />
          <circle cx="200" cy="60" r="3" fill="#fff" opacity="0.8" />
          <path d="M0 206 H400 V240 H0Z" fill="#080B11" />
          <path d="M0 206 H400" stroke={accent} strokeOpacity="0.45" />
          <path d="M60 206 V176 M340 206 V176" stroke={accent2} strokeOpacity="0.4" strokeWidth="3" />
          <path d="M60 178 L80 184 L60 192Z" fill={accent2} opacity="0.7" />
          <path d="M340 178 L320 184 L340 192Z" fill={accent2} opacity="0.7" />
        </g>
      );
    case 'arena':
    default:
      return (
        <g>
          <ellipse cx="200" cy="210" rx="170" ry="22" fill={accent} opacity="0.1" />
          <path d="M20 240 V150 C20 96 90 60 200 60 C310 60 380 96 380 150 V240 H330 V150 C330 112 280 88 200 88 C120 88 70 112 70 150 V240Z" fill="#070B12" stroke={accent2} strokeOpacity="0.25" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${70 + i * 65} 240 V${150 - Math.sin((i / 4) * Math.PI) * 24}`} stroke={accent} strokeOpacity="0.16" strokeWidth="3" />
          ))}
          <ellipse cx="200" cy="142" rx="54" ry="58" fill={accent2} opacity="0.14" />
          <ellipse cx="200" cy="142" rx="34" ry="42" fill={accent2} opacity="0.2" />
          <path d="M182 132 L192 138 L182 144Z M218 132 L208 138 L218 144Z" fill={accent2} opacity="0.9" />
          <path d="M190 162 L200 168 L210 162" stroke={accent2} strokeOpacity="0.7" strokeWidth="2" fill="none" />
          <path d="M200 84 V60 M200 60 L222 68 L200 76" fill={accent} opacity="0.8" />
          {[120, 150, 250, 280].map((x, i) => (
            <circle key={x} cx={x} cy={196 + (i % 2) * 8} r="3" fill={i % 2 ? accent : accent2} opacity="0.8" />
          ))}
          <path d="M100 196 L300 196" stroke={accent} strokeOpacity="0.25" strokeDasharray="4 8" />
        </g>
      );
  }
}

export function WorldArt({ art, accent, accent2, className, dim = false }: Props) {
  const uid = `wa-${art}`;
  return (
    <div className={cn('relative overflow-hidden bg-[#07090D]', className)}>
      <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="400" y2="240" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0A111B" />
            <stop offset="0.55" stopColor="#0B1018" />
            <stop offset="1" stopColor={accent} stopOpacity="0.2" />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(200 120) rotate(90) scale(160 200)">
            <stop stopColor={accent} stopOpacity="0.28" />
            <stop offset="0.6" stopColor={accent2} stopOpacity="0.08" />
            <stop offset="1" stopColor="#07090D" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="planet" x1="220" y1="80" x2="286" y2="146" gradientUnits="userSpaceOnUse">
            <stop stopColor={accent2} />
            <stop offset="1" stopColor={accent} stopOpacity="0.55" />
          </linearGradient>
          <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <rect width="400" height="240" fill={`url(#${uid}-bg)`} />
        <rect width="400" height="240" fill={`url(#${uid}-glow)`} />
        {Array.from({ length: 28 }).map((_, i) => (
          <circle key={i} cx={(i * 73 + 17) % 400} cy={((i * i * 37) % 138) + 8} r={i % 5 === 0 ? 1.4 : 0.8} fill="#fff" opacity={0.16 + (i % 4) * 0.1} />
        ))}
        <Scene art={art} accent={accent} accent2={accent2} />
        <rect y="150" width="400" height="90" fill="url(#fade-vertical)" />
        <defs>
          <linearGradient id="fade-vertical" x1="0" y1="150" x2="0" y2="240" gradientUnits="userSpaceOnUse">
            <stop stopColor="#07090D" stopOpacity="0" />
            <stop offset="1" stopColor="#07090D" stopOpacity="0.86" />
          </linearGradient>
        </defs>
      </svg>
      {dim && <div className="absolute inset-0 bg-[#07090D]/55 backdrop-saturate-50" />}
    </div>
  );
}
