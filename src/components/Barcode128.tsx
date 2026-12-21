import { useMemo } from 'react';

const CODE128_PATTERNS: readonly string[] = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312',
  '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222',
  '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131',
  '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321',
  '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121',
  '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321',
  '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224',
  '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114',
  '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112',
  '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113',
  '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412',
  '211214', '211232', '2331112',
];

const START_B = 104;
const STOP_CODE = 106;
const QUIET_ZONE = 10;

export function normalizeBarcodeValue(raw: string): string {
  const unified = raw
    .replace(/[∗✱✕×•·]/g, '*')
    .replace(/[–—−]/g, '-')
    .replace(/\s+/g, '');

  let out = '';
  for (let i = 0; i < unified.length; i += 1) {
    const code = unified.charCodeAt(i);
    if (code >= 32 && code <= 126) {
      out += unified[i];
    }
  }
  return out;
}

interface BarRect {
  x: number;
  width: number;
}

function encodeCode128B(value: string): { bars: BarRect[]; totalWidth: number } {
  const clean = normalizeBarcodeValue(value);
  if (!clean) {
    return { bars: [], totalWidth: 0 };
  }

  const symbols: number[] = [START_B];
  let checksum = START_B;

  for (let i = 0; i < clean.length; i += 1) {
    const sym = clean.charCodeAt(i) - 32;
    symbols.push(sym);
    checksum += sym * (i + 1);
  }

  symbols.push(checksum % 103);
  symbols.push(STOP_CODE);

  const bars: BarRect[] = [];
  let cursor = QUIET_ZONE;

  for (const sym of symbols) {
    const pattern = CODE128_PATTERNS[sym];
    for (let i = 0; i < pattern.length; i += 1) {
      const w = Number(pattern[i]);
      if (i % 2 === 0) {
        bars.push({ x: cursor, width: w });
      }
      cursor += w;
    }
  }

  return { bars, totalWidth: cursor + QUIET_ZONE };
}

interface Barcode128Props {
  value: string;
  height?: number;
  className?: string;
}

export function Barcode128({ value, height = 92, className }: Barcode128Props) {
  const { bars, totalWidth } = useMemo(() => encodeCode128B(value), [value]);

  if (bars.length === 0 || totalWidth === 0) {
    return (
      <div className="py-6 text-center text-[13px] text-[#8A8680]">
        Недостаточно символов для штрихкода
      </div>
    );
  }

  return (
    <svg
      role="img"
      aria-label={`Штрихкод ${value}`}
      viewBox={`0 0 ${totalWidth} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="crispEdges"
      className={className ?? 'w-full h-auto block'}
    >
      <rect x={0} y={0} width={totalWidth} height={height} fill="#FFFFFF" />
      {bars.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y={0}
          width={bar.width}
          height={height}
          fill="#111111"
        />
      ))}
    </svg>
  );
}
