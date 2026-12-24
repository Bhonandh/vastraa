import Svg, { Path, Rect } from 'react-native-svg';

import { Garment } from '@/components/garment';
import { sampleCloset, type OccasionId, type SampleItemId } from '@/data/sample-closet';

type Placement = [SampleItemId, number, number, number, number?];

const cardArt: Record<OccasionId, Placement[]> = {
  casual: [['wt', 8, 14, 76, -7], ['jn', 52, 42, 70, 6]],
  business: [['bs', 8, 10, 80, -4], ['lf', 58, 58, 56, 8]],
  formal: [['jk', 14, 10, 90], ['ti', 34, 8, 52]],
  night: [['br', 8, 14, 82, -6], ['wa', 66, 54, 54, 12]],
  shopping: [['s1', 4, 4, 56, -6], ['s2', 60, 8, 56, 5], ['s3', 6, 62, 56, 4]],
  random: [['ot', 8, 8, 62, -14], ['ch', 56, 30, 64, 12], ['sn', 18, 66, 52, -8]],
};

function Pieces({ placements }: { placements: Placement[] }) {
  return placements.map(([id, x, y, size, rotation], index) => (
    <Garment key={`${id}-${index}`} {...sampleCloset[id]} x={x} y={y} size={size} rotation={rotation} />
  ));
}

export function OccasionArt({ occasion, ink }: { occasion: OccasionId; ink: string }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 120" aria-hidden>
      <Pieces placements={cardArt[occasion]} />
      {occasion === 'shopping' && <>
        <Rect x={68} y={68} width={42} height={42} rx={4} fill="none" stroke={ink} strokeDasharray="4 4" />
        <Path d="M89 80v18M80 89h18" stroke={ink} />
      </>}
    </Svg>
  );
}

export function ItemArt({ id }: { id: SampleItemId }) {
  return (
    <Svg width="100%" height="100%" viewBox="-10 -10 120 120" aria-hidden>
      <Garment {...sampleCloset[id]} />
    </Svg>
  );
}

export function OutfitArt({ items }: { items: SampleItemId[] }) {
  const hasJacket = items.some((id) => sampleCloset[id].shape === 'jacket');
  const slots: Record<string, [number, number, number, number]> = hasJacket
    ? { jacket: [0, 4, 108, -3], top: [86, 0, 92, 2], pants: [160, 22, 116, 2], shoes: [10, 140, 96, 0] }
    : { top: [4, 6, 126, -3], pants: [128, 22, 128, 2], shoes: [12, 142, 96, 0] };
  const small: [number, number, number, number][] = [[114, 152, 60, 6], [186, 158, 60, -8], [150, 200, 46, 4]];
  let smallIndex = 0;
  const placements: Placement[] = items.map((id) => {
    const shape = sampleCloset[id].shape;
    const slot = shape === 'shirt' || shape === 'tee' ? 'top' : shape === 'shorts' ? 'pants' : shape;
    return [id, ...(slots[slot] ?? small[smallIndex++])];
  });
  return (
    <Svg width="100%" height="100%" viewBox="0 0 260 248" aria-hidden>
      <Pieces placements={placements} />
    </Svg>
  );
}
