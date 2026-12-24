import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type GarmentShape = 'shirt' | 'tee' | 'pants' | 'shorts' | 'jacket' | 'shoes' | 'watch' | 'belt' | 'shades' | 'tie';

type GarmentProps = {
  shape: GarmentShape;
  color: string;
  x?: number;
  y?: number;
  size?: number;
  rotation?: number;
};

export function Garment({ shape, color, x = 0, y = 0, size = 100, rotation = 0 }: GarmentProps) {
  return (
    <G transform={`rotate(${rotation} ${x + size / 2} ${y + size / 2})`}>
    <Svg x={x} y={y} width={size} height={size} viewBox="0 0 100 100">
      <G fill={color} stroke="#0003" strokeWidth={0.8}>
        {shape === 'shirt' && <>
          <Path d="M36 10 50 18 64 10 82 19 95 56 82 61 74 40V92H26V40L18 61 5 56 18 19Z" />
          <Path d="M36 10 50 18 64 10 57 28 50 18 43 28ZM50 18V92" fill="none" stroke="#0004" strokeWidth={1.2} />
          <G fill="#0006" stroke="none">{[38, 52, 66, 80].map((cy) => <Circle key={cy} cx={54} cy={cy} r={1.3} />)}</G>
        </>}
        {shape === 'tee' && <>
          <Path d="M36 12Q50 26 64 12L94 28 85 46 73 41V90H27V41L15 46 6 28Z" />
          <Path d="M36 12Q50 26 64 12" fill="none" stroke="#0005" strokeWidth={3} />
        </>}
        {shape === 'pants' && <>
          <Path d="M28 6H72L79 95H58L50 36 42 95H21Z" />
          <Path d="M28 14H72M50 14V36M35 14Q35 26 29 28M65 14Q65 26 71 28" fill="none" stroke="#0005" strokeWidth={1.2} />
        </>}
        {shape === 'shorts' && <>
          <Path d="M24 18H76L85 76H56L50 50 44 76H15Z" />
          <Path d="M24 27H76M50 27V50" fill="none" stroke="#0005" strokeWidth={1.4} />
        </>}
        {shape === 'jacket' && <>
          <Path d="M37 8H63L83 18 96 80 82 83 74 45V93H26V45L18 83 4 80 17 18Z" />
          <Path d="M37 8 50 56 63 8M50 56V93M31 70H42M58 70H69" fill="none" stroke="#0006" strokeWidth={1.6} />
          <Circle cx={50} cy={66} r={2} fill="#0008" />
        </>}
        {shape === 'shoes' && <>
          <Path d="M17 14Q30 4 41 16Q47 40 42 58L44 84Q34 96 20 90Q14 78 17 62Q8 38 17 14ZM83 14Q70 4 59 16Q53 40 58 58L56 84Q66 96 80 90Q86 78 83 62Q92 38 83 14Z" />
          <G fill="#0005" stroke="none"><Ellipse cx={30} cy={68} rx={8} ry={15} /><Ellipse cx={70} cy={68} rx={8} ry={15} /></G>
          <Path d="M23 28 37 32M23 36 37 40M77 28 63 32M77 36 63 40" stroke="#fff9" strokeWidth={2} />
        </>}
        {shape === 'watch' && <>
          <Path d="M40 6H60L62 94H38Z" />
          <Circle cx={50} cy={50} r={23} stroke="#C9A468" strokeWidth={5} />
          <Path d="M50 37V50L60 56" fill="none" stroke="#E9D3A5" strokeWidth={3} />
        </>}
        {shape === 'belt' && <>
          <Path d="M50 12A38 38 0 1 0 88 50H75A25 25 0 1 1 50 25Z" />
          <Rect x={71} y={40} width={21} height={17} rx={2} fill="none" stroke="#C9A468" strokeWidth={4} />
        </>}
        {shape === 'shades' && <>
          <Path d="M7 40H45Q45 68 27 68Q9 68 7 40ZM55 40H93Q91 68 73 68Q55 68 55 40Z" />
          <Path d="M45 44Q50 38 55 44M7 40 3 34M93 40 97 34" fill="none" stroke="#C9A468" strokeWidth={3} />
        </>}
        {shape === 'tie' && <Path d="M42 6H58L54 18 64 78 50 95 36 78 46 18Z" />}
      </G>
    </Svg>
    </G>
  );
}
