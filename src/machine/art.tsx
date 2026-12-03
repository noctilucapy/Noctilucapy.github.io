import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';

/* The machines. One 320 by 200 scene per department, drawn as line art with rivets and rust-grey, after the hand-built look of Machinarium.
   A part has three looks: locked (a faint hairline), now (the one you are coding: bold and breathing) and done (lit, and working).
   Only done parts move. Moving layers are never filtered, so the animation stays cheap on a phone. */

export type PartMark = 'locked' | 'now' | 'done';

/** Rotate or scale around a point in the scene, not around the shape's own box. */
export const o = (x: number, y: number, extra?: CSSProperties): CSSProperties => ({ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box', ...extra });
export const t = (s: number, delay = 0): CSSProperties => ({ animationDuration: `${s}s`, animationDelay: `${delay}s` });

const gearD = (cx: number, cy: number, r: number, n: number, d = 5) => {
  const f = (rad: number, a: number) => `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, w = Math.PI / n; pts.push(f(r, a - w * 0.5), f(r + d, a - w * 0.28), f(r + d, a + w * 0.28), f(r, a + w * 0.5)); }
  return `M${pts.join('L')}Z`;
};
export const Rivets = ({ pts }: { pts: Array<[number, number]> }) => <>{pts.map(([x, y], i) => <circle key={i} className="st rv" cx={x} cy={y} r={1.3} />)}</>;
/** A part's drawing is a rough (hand-wobbled) static layer plus an unfiltered moving layer. */
export const P = ({ s, m }: { s: ReactNode; m?: ReactNode }) => <><g className="rough">{s}</g>{m && <g>{m}</g>}</>;

export type Scene = { frame: ReactNode; parts: ReactNode[]; hits: Array<[number, number, number, number]> };

const boiler = (): Scene => ({
  frame: <><rect className="st" x={58} y={78} width={166} height={72} rx={30} /><path className="st" d="M20 176H300M44 176v-16M236 176v-16" /><Rivets pts={[[84, 84], [196, 84], [84, 144], [196, 144]]} /></>,
  hits: [[14, 100, 62, 76], [112, 32, 56, 50], [226, 90, 82, 86], [84, 4, 38, 78]],
  parts: [
    <P key="1" s={<><rect className="fi" x={20} y={116} width={44} height={52} rx={4} /><path className="st" d="M26 126h32M26 134h32M30 156h24" /></>}
      m={<g className="mv a-flick" style={o(42, 156, t(0.7))}><path className="glow" d="M42 156c-10-4-10-14-2-20 1 5 4 6 6 7 0-5 2-9 6-12 6 8 6 18-10 25z" /></g>} />,
    <P key="2" s={<><circle className="fi" cx={140} cy={58} r={24} /><circle className="st" cx={140} cy={58} r={19} /><path className="st" d="M124 70l4-4M132 44l2 5M148 44l-2 5M156 70l-4-4M140 78v-6" /></>}
      m={<g className="mv a-wobble" style={o(140, 58, t(2.4))}><path className="lit st" d="M140 58L152 46" /><circle className="glow" cx={140} cy={58} r={3} /></g>} />,
    <P key="3" s={<><rect className="fi" x={232} y={104} width={50} height={24} rx={3} /><path className="st" d="M282 116h18M232 116h-8" /><circle className="fi" cx={268} cy={152} r={20} /><path className="st" d="M268 132v40M248 152h40" /></>}
      m={<><g className="mv a-slide" style={t(1.2)}><rect className="lit st" x={286} y={112} width={14} height={8} rx={2} /></g><g className="mv a-spin" style={o(268, 152, t(3))}><circle className="lit st" cx={268} cy={152} r={20} strokeDasharray="6 8" /></g></>} />,
    <P key="4" s={<><path className="fi" d="M92 80V24h22v56" /><path className="st" d="M88 24h30M92 40h22" /></>}
      m={<><g className="mv a-rise" style={t(3)}><circle className="lit st" cx={103} cy={14} r={6} /></g><g className="mv a-rise" style={t(3, 1.4)}><circle className="lit st" cx={108} cy={14} r={4} /></g></>} />,
  ],
});

const sonar = (): Scene => ({
  frame: <><path className="st" d="M20 176H300M70 176v-50M70 126h24" /><Rivets pts={[[70, 168], [70, 134]]} /></>,
  hits: [[16, 40, 80, 100], [96, 20, 80, 96], [176, 28, 120, 90], [214, 112, 90, 66]],
  parts: [
    <P key="1" s={<><path className="fi" d="M34 86q36 54 72 0z" /><path className="st" d="M70 110v16" /></>}
      m={<g className="mv a-swing" style={o(70, 120, t(3.2))}><path className="lit st" d="M34 86q36 54 72 0" /></g>} />,
    <P key="2" s={<path className="st" d="M110 70l8-6M110 78l10 0" />}
      m={<><g className="mv a-ping" style={o(108, 76, t(2.4))}><circle className="lit st" cx={108} cy={76} r={26} /></g><g className="mv a-ping" style={o(108, 76, t(2.4, 0.8))}><circle className="lit st" cx={108} cy={76} r={26} /></g><g className="mv a-ping" style={o(108, 76, t(2.4, 1.6))}><circle className="lit st" cx={108} cy={76} r={26} /></g></>} />,
    <P key="3" s={<><rect className="fi" x={186} y={36} width={104} height={74} rx={6} /><circle className="st" cx={238} cy={73} r={28} /><circle className="st" cx={238} cy={73} r={14} /><path className="st" d="M210 73h56M238 45v56" /></>}
      m={<><g className="mv a-spin" style={o(238, 73, t(4))}><path className="lit st" d="M238 73L238 45" /><path className="glow" d="M238 73L238 45A28 28 0 0 1 258 53z" opacity=".25" /></g><circle className="mv a-blink glow" cx={252} cy={64} r={2.4} style={t(2)} /><circle className="mv a-blink glow" cx={224} cy={86} r={2.4} style={t(2, 1)} /></>} />,
    <P key="4" s={<><path className="st" d="M258 176v-34" /><rect className="fi" x={246} y={122} width={24} height={22} rx={8} /><path className="st" d="M238 176h40" /></>}
      m={<><circle className="mv a-blink glow" cx={258} cy={133} r={6} style={t(1)} /><g className="mv a-blink" style={t(1)}><path className="lit st" d="M232 116l8 6M284 116l-8 6M258 106v10" /></g></>} />,
  ],
});

const conveyor = (): Scene => ({
  frame: <><path className="st" d="M20 176H300M50 152v24M270 152v24M160 152v24" /></>,
  hits: [[24, 116, 272, 44], [44, 92, 214, 40], [20, 28, 88, 66], [150, 24, 72, 100]],
  parts: [
    <P key="1" s={<><rect className="fi" x={34} y={130} width={252} height={20} rx={10} /><circle className="st" cx={44} cy={140} r={5} /><circle className="st" cx={276} cy={140} r={5} /></>}
      m={<path className="mv a-dash lit st" d="M56 140H264" strokeDasharray="8 8" />} />,
    <P key="2" s={<><rect className="fi" x={70} y={108} width={26} height={22} /><rect className="fi" x={150} y={112} width={22} height={18} /><rect className="fi" x={220} y={108} width={26} height={22} /><path className="st" d="M70 119h26M150 121h22M220 119h26" /></>}
      m={<g className="mv a-cross" style={t(5)}><rect className="glow" x={32} y={118} width={14} height={12} opacity=".7" /></g>} />,
    <P key="3" s={<><rect className="fi" x={24} y={34} width={76} height={50} rx={5} /><path className="st" d="M34 48h56M34 64h20" /></>}
      m={<><rect className="mv a-blink glow" x={34} y={44} width={10} height={6} style={t(1.6)} /><rect className="mv a-blink glow" x={50} y={44} width={10} height={6} style={t(1.6, 0.4)} /><rect className="mv a-blink glow" x={66} y={44} width={10} height={6} style={t(1.6, 0.8)} /><rect className="mv a-blink glow" x={82} y={44} width={8} height={6} style={t(1.6, 1.2)} /></>} />,
    <P key="4" s={<><path className="st" d="M172 24v24M148 24h48" /><rect className="fi" x={160} y={48} width={24} height={14} /></>}
      m={<g className="mv a-stamp" style={t(1.6)}><path className="lit st" d="M172 62v20" /><rect className="glow" x={160} y={82} width={24} height={8} rx={2} /></g>} />,
  ],
});

const stores = (): Scene => ({
  frame: <><path className="st" d="M20 176H300" /></>,
  hits: [[20, 30, 130, 146], [20, 30, 130, 146], [162, 80, 74, 94], [240, 70, 64, 106]],
  parts: [
    <P key="1" s={<><path className="st" d="M30 40v136M148 40v136M30 84h118M30 128h118M30 172h118" /><rect className="fi" x={38} y={58} width={26} height={26} /><rect className="fi" x={70} y={64} width={20} height={20} /><rect className="fi" x={44} y={102} width={30} height={26} /><rect className="fi" x={100} y={106} width={24} height={22} /></>}
      m={<><circle className="mv a-blink glow" cx={51} cy={71} r={2.4} style={t(2.4)} /><circle className="mv a-blink glow" cx={112} cy={117} r={2.4} style={t(2.4, 1.2)} /></>} />,
    <P key="2" s={<><path className="st" d="M52 84v10M82 84v10M112 128v10" /></>}
      m={<><g className="mv a-swing" style={o(52, 86, t(2.6))}><rect className="lit st" x={44} y={94} width={16} height={12} /></g><g className="mv a-swing" style={o(82, 86, t(2.6, 0.5))}><rect className="lit st" x={74} y={94} width={16} height={12} /></g><g className="mv a-swing" style={o(112, 130, t(2.6, 1))}><rect className="lit st" x={104} y={138} width={16} height={12} /></g></>} />,
    <P key="3" s={<><path className="fi" d="M170 100h58l-6 70h-46z" /><path className="st" d="M178 100v-8h42v8" /></>}
      m={<><g className="mv a-bob" style={t(2.2)}><circle className="lit st" cx={190} cy={126} r={7} /></g><g className="mv a-bob" style={t(2.2, 0.7)}><circle className="lit st" cx={210} cy={140} r={7} /></g><g className="mv a-bob" style={t(2.2, 1.4)}><circle className="lit st" cx={196} cy={154} r={6} /></g></>} />,
    <P key="4" s={<><rect className="fi" x={248} y={96} width={48} height={50} rx={4} /><path className="st" d="M256 146v30M288 146v30M248 120h48" /></>}
      m={<g className="mv a-flap" style={o(248, 96, t(1.8))}><path className="lit st" d="M248 96l-20-16h30z" /></g>} />,
  ],
});

const forge = (): Scene => ({
  frame: <><path className="st" d="M20 176H300" /></>,
  hits: [[24, 84, 108, 80], [128, 52, 70, 124], [196, 20, 62, 156], [250, 90, 60, 86]],
  parts: [
    <P key="1" s={<><path className="fi" d={gearD(64, 132, 24, 12)} /><circle className="st" cx={64} cy={132} r={6} /><path className="fi" d={gearD(112, 132, 16, 8)} /><circle className="st" cx={112} cy={132} r={4} /></>}
      m={<><g className="mv a-spin" style={o(64, 132, t(6))}><path className="lit st" d="M64 132L64 112M64 132L83 138M64 132L45 138" /></g><g className="mv a-spinr" style={o(112, 132, t(4))}><path className="lit st" d="M112 132L112 120M112 132L123 138M112 132L101 138" /></g></>} />,
    <P key="2" s={<><path className="fi" d="M136 176v-14h36v14zM130 162h48" /><path className="st" d="M154 162v-6" /><circle className="st" cx={154} cy={70} r={5} /></>}
      m={<g className="mv a-strike" style={o(154, 70, t(1.1))}><path className="lit st" d="M154 70L186 120" /><rect className="glow" x={178} y={112} width={20} height={12} rx={2} transform="rotate(32 186 120)" /></g>} />,
    <P key="3" s={<><rect className="fi" x={204} y={158} width={44} height={18} rx={3} /><circle className="st" cx={226} cy={152} r={7} /></>}
      m={<g className="mv a-swing" style={o(226, 152, t(4))}><path className="lit st" d="M226 152L226 108" /><circle className="st" cx={226} cy={108} r={5} /><g className="a-swing" style={o(226, 108, t(2.6))}><path className="lit st" d="M226 108L258 84" /><path className="glow" d="M258 84l10-4-2 10z" /></g></g>} />,
    <P key="4" s={<><rect className="fi" x={256} y={110} width={44} height={36} rx={3} /><path className="st" d="M256 130h-14M300 128h8" /><circle className="st" cx={278} cy={128} r={12} /></>}
      m={<><g className="mv a-spin" style={o(278, 128, t(0.9))}><circle className="lit st" cx={278} cy={128} r={12} strokeDasharray="5 5" /></g><circle className="mv a-blink glow" cx={246} cy={126} r={2} style={t(0.5)} /><circle className="mv a-blink glow" cx={242} cy={132} r={2} style={t(0.5, 0.25)} /></>} />,
  ],
});

const archive = (): Scene => ({
  frame: <><path className="st" d="M20 176H300" /></>,
  hits: [[18, 30, 86, 100], [104, 100, 100, 74], [112, 20, 78, 76], [210, 30, 92, 140]],
  parts: [
    <P key="1" s={<><ellipse className="fi" cx={60} cy={50} rx={36} ry={10} /><path className="st" d="M24 50v60M96 50v60M24 110a36 10 0 0 0 72 0" /><path className="st" d="M24 70a36 10 0 0 0 72 0M24 90a36 10 0 0 0 72 0" /></>}
      m={<ellipse className="mv a-dash lit st" cx={60} cy={50} rx={36} ry={10} strokeDasharray="10 8" />} />,
    <P key="2" s={<><rect className="fi" x={112} y={110} width={92} height={56} rx={6} /><circle className="st" cx={140} cy={136} r={14} /><circle className="st" cx={176} cy={136} r={14} /></>}
      m={<><g className="mv a-spin" style={o(140, 136, t(2))}><path className="lit st" d="M140 136L140 124M140 136L151 142M140 136L129 142" /></g><g className="mv a-spin" style={o(176, 136, t(2))}><path className="lit st" d="M176 136L176 124M176 136L187 142M176 136L165 142" /></g><path className="mv a-dash lit st" d="M140 150H176" strokeDasharray="4 4" /></>} />,
    <P key="3" s={<><rect className="fi" x={116} y={28} width={70} height={62} rx={5} /><rect className="st" x={126} y={40} width={12} height={22} rx={3} /><rect className="st" x={146} y={40} width={12} height={22} rx={3} /><rect className="st" x={166} y={40} width={12} height={22} rx={3} /></>}
      m={<><g className="mv a-flip" style={o(152, 62, t(2.2))}><path className="lit st" d="M152 62V42" /></g><circle className="mv a-blink glow" cx={172} cy={76} r={3} style={t(0.8)} /></>} />,
    <P key="4" s={<><rect className="fi" x={216} y={40} width={80} height={126} rx={4} /><path className="st" d="M216 82h80M216 124h80M248 56h16M248 98h16M248 140h16" /></>}
      m={<><g className="mv a-slide" style={t(2)}><rect className="lit st" x={222} y={46} width={68} height={32} rx={2} /></g><g className="mv a-slide" style={t(2, 0.7)}><rect className="lit st" x={222} y={88} width={68} height={32} rx={2} /></g></>} />,
  ],
});

const robotAt = (x: number, y: number, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><circle className="fi" cx={0} cy={-26} r={10} /><path className="st" d="M0 -36v-8" /><circle className="st" cx={0} cy={-46} r={2} /><rect className="fi" x={-12} y={-14} width={24} height={26} rx={4} /><path className="st" d="M-12 -6h-8v16M12 -6h8v16M-6 12v10M6 12v10" /></g>
);

const foundry = (): Scene => ({
  frame: <><path className="st" d="M20 176H300" /></>,
  hits: [[20, 30, 90, 146], [110, 60, 90, 116], [200, 20, 62, 156], [250, 80, 56, 96]],
  parts: [
    <P key="1" s={<><path className="fi" d="M26 70h78v100H26z" /><circle className="st" cx={65} cy={116} r={13} /><rect className="st" x={53} y={132} width={24} height={26} rx={4} /><path className="st" d="M52 70v-24h26v24" /></>}
      m={<g className="mv a-rise-in" style={t(2)}><circle className="glow" cx={65} cy={50} r={4} /></g>} />,
    <P key="2" s={<><circle className="fi" cx={140} cy={120} r={22} /><circle className="st" cx={140} cy={120} r={4} /><rect className="fi" x={172} y={134} width={26} height={16} rx={3} /><path className="st" d="M106 160h96" /></>}
      m={<><g className="mv a-spin" style={o(140, 120, t(2.4))}><path className="lit st" d="M140 120L158 120" /><circle className="glow" cx={158} cy={120} r={3} /></g><g className="mv a-slide" style={t(1.2)}><path className="lit st" d="M158 120L176 140" /></g></>} />,
    <P key="3" s={<><path className="st" d="M232 18v34" /><path className="st" d="M214 18h36" /></>}
      m={<g className="mv a-bob" style={t(2.2)}><path className="lit st" d="M232 52v22" />{robotAt(232, 118, 0.9)}</g>} />,
    <P key="4" s={<>{robotAt(270, 150, 0.8)}{robotAt(300, 150, 0.8)}</>}
      m={<><circle className="mv a-blink glow" cx={270} cy={129} r={2.2} style={t(1.4)} /><circle className="mv a-blink glow" cx={300} cy={129} r={2.2} style={t(1.4, 0.7)} /></>} />,
  ],
});

const loom = (): Scene => ({
  frame: <><path className="st" d="M20 176H300M20 56h280" /><Rivets pts={[[26, 56], [294, 56]]} /></>,
  hits: [[20, 60, 70, 114], [90, 90, 90, 50], [90, 130, 130, 44], [226, 60, 76, 116]],
  parts: [
    <P key="1" s={<><rect className="fi" x={36} y={70} width={40} height={10} rx={2} /><rect className="fi" x={36} y={160} width={40} height={10} rx={2} /><path className="st" d="M46 80h20v80H46z" /></>}
      m={<path className="mv a-dash lit st" d="M46 90h20M46 106h20M46 122h20M46 138h20M46 152h20" strokeDasharray="5 5" />} />,
    <P key="2" s={<path className="st" d="M90 112H220" />}
      m={<g className="mv a-slide-wide" style={t(2.2)}><path className="lit st fi" d="M96 112q14-10 30 0q-16 10-30 0z" /></g>} />,
    <P key="3" s={<><path className="st" d="M96 140h118M96 152h118M96 164h118M110 134v36M134 134v36M158 134v36M182 134v36M206 134v36" /></>}
      m={<path className="mv a-dash lit st" d="M96 146h118M96 158h118" strokeDasharray="6 6" />} />,
    <P key="4" s={<><path className="st" d="M234 176v-96M292 176v-96" /><path className="st" d="M228 80h12M286 80h12" /></>}
      m={<g className="mv a-gate" style={o(234, 120, t(3))}><path className="lit st" d="M234 120h58" /></g>} />,
  ],
});

const core = (): Scene => ({
  frame: <><circle className="st" cx={160} cy={96} r={74} strokeDasharray="2 6" /></>,
  hits: [[24, 34, 82, 52], [20, 100, 82, 76], [218, 100, 82, 76], [220, 26, 80, 62], [112, 52, 96, 92]],
  parts: [
    <P key="1" s={<><path className="st" d="M30 60h70M30 52v16M100 52v16" /><path className="st" d="M52 52v16M78 52v16" /></>}
      m={<g className="mv a-jump" style={t(3)}><rect className="glow" x={62} y={52} width={6} height={16} opacity=".8" /></g>} />,
    <P key="2" s={<><path className="st" d="M24 108h72M24 130h72M24 152h72M24 174h72M24 108v66M48 108v66M72 108v66M96 108v66" /></>}
      m={<path className="mv a-dash lit st" d="M32 168L32 142L56 142L56 118L88 118" strokeDasharray="5 4" />} />,
    <P key="3" s={<><path className="st" d="M224 108h72M224 130h72M224 152h72M224 174h72M224 108v66M248 108v66M272 108v66M296 108v66" /></>}
      m={<><rect className="mv a-blink glow" x={226} y={110} width={20} height={18} style={t(2.4)} opacity=".5" /><rect className="mv a-blink glow" x={250} y={132} width={20} height={18} style={t(2.4, 0.6)} opacity=".5" /><rect className="mv a-blink glow" x={274} y={154} width={20} height={18} style={t(2.4, 1.2)} opacity=".5" /></>} />,
    <P key="4" s={<><circle className="fi" cx={260} cy={34} r={7} /><circle className="fi" cx={236} cy={66} r={7} /><circle className="fi" cx={284} cy={66} r={7} /><path className="st" d="M256 40l-14 20M264 40l14 20" /></>}
      m={<><circle className="mv a-blink glow" cx={260} cy={34} r={4} style={t(2.4)} /><circle className="mv a-blink glow" cx={236} cy={66} r={4} style={t(2.4, 0.8)} /><circle className="mv a-blink glow" cx={284} cy={66} r={4} style={t(2.4, 1.6)} /></>} />,
    <P key="5" s={<><circle className="fi" cx={160} cy={96} r={36} /><circle className="st" cx={160} cy={96} r={20} /><circle className="st" cx={160} cy={96} r={7} /></>}
      m={<><g className="mv a-spin" style={o(160, 96, t(10))}><path className="lit st" d="M160 52v-12M160 152v-12M116 96h-12M216 96h-12M129 65l-8-8M191 127l8 8M191 65l8-8M129 127l-8 8" /></g><circle className="mv a-pulse glow" cx={160} cy={96} r={7} style={o(160, 96, t(2))} /></>} />,
  ],
});

export const SCENES: Record<string, () => Scene> = { boiler, sonar, conveyor, stores, forge, archive, foundry, loom, core };

export interface ArtProps {
  id: string;
  marks: PartMark[];
  /** Part chosen in the department view, shown with a dashed bracket. */
  selected?: number;
  /** Makes parts tappable. */
  onPart?: (i: number) => void;
  /** Overview thumbnail: no wobble filter, no hit brackets. */
  small?: boolean;
  /** Review is due: the lit parts turn the colour of old brass and run slower. */
  rust?: boolean;
  label?: string;
  names?: string[];
}

export function MachineArt({ id, marks, selected, onPart, small, rust, label, names }: ArtProps) {
  const scene = (SCENES[id] ?? boiler)();
  const done = marks.filter((m) => m === 'done').length;
  const key = (i: number) => (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPart?.(i); } };
  return (
    <svg className={`mc-art${small ? ' small' : ''}${rust ? ' rust' : ''}${done === marks.length ? ' all' : ''}`} viewBox="0 0 320 200" role="img" aria-label={label ?? `${id} machine, ${done} of ${marks.length} parts online`} preserveAspectRatio="xMidYMid meet">
      <g className={`frame${done > 0 ? ' on' : ''}`}>{scene.frame}</g>
      {scene.parts.map((p, i) => (
        <g key={i} className={`part ${marks[i] ?? 'locked'}${selected === i ? ' sel' : ''}`}
          {...(onPart ? { role: 'button', tabIndex: 0, 'aria-label': `${names?.[i] ?? `Part ${i + 1}`}, ${marks[i] === 'done' ? 'online' : marks[i] === 'now' ? 'ready to build' : 'locked'}`, onClick: () => onPart(i), onKeyDown: key(i) } : {})}>
          <rect className="hit" x={scene.hits[i][0]} y={scene.hits[i][1]} width={scene.hits[i][2]} height={scene.hits[i][3]} rx={8} />
          {p}
        </g>
      ))}
    </svg>
  );
}

/** Shared filter: wobbles line art by a pixel or two so it looks drawn by hand. Mounted once per screen. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="mc-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={2.2} />
        </filter>
      </defs>
    </svg>
  );
}
