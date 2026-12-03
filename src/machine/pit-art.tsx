import { o, P, Rivets, SCENES, t, type Scene } from './art';

/* Episode 2 scenes. They register into the same registry the Sunken Works uses, so MachineArt, the department view, the overview map and the
   level panel draw them with no changes: same line art, same three looks (locked, now, done), same motion classes, same palette.
   The Pit's own signature is the pixel block: squared rects instead of the Works' rounded rivets. */

const px = (x: number, y: number, w: number, h: number, k = 'fi') => <rect className={k} x={x} y={y} width={w} height={h} />;

const rig = (): Scene => ({
  frame: <><path className="st" d="M20 176H300M30 176v-14M290 176v-14" /><Rivets pts={[[36, 176], [284, 176]]} /></>,
  hits: [[20, 60, 90, 116], [118, 56, 84, 62], [112, 112, 96, 66], [222, 50, 84, 126]],
  parts: [
    <P key="1" s={<><path className="fi" d="M26 70h70v100H26z" />{px(36, 82, 20, 14)}{px(62, 82, 24, 14)}{px(36, 104, 14, 28)}{px(58, 104, 28, 10)}</>}
      m={<rect className="mv a-blink glow" x={38} y={146} width={8} height={8} style={t(1.6)} />} />,
    <P key="2" s={<>{px(146, 64, 28, 24)}{px(146, 92, 28, 40)}<path className="st" d="M160 132v8" /></>}
      m={<rect className="mv a-blink glow" x={164} y={72} width={6} height={6} style={t(2)} />} />,
    <P key="3" s={<>{px(146, 134, 10, 36)}{px(164, 134, 10, 36)}{px(134, 96, 10, 32)}{px(176, 96, 10, 32)}</>}
      m={<g className="mv a-swing" style={o(181, 98, t(1.4))}><path className="lit st" d="M181 98v34" /></g>} />,
    <P key="4" s={<><path className="fi" d="M232 60h64v110h-64z" />{px(244, 74, 40, 8, 'st')}{px(244, 96, 40, 8, 'st')}{px(244, 118, 40, 8, 'st')}</>}
      m={<><path className="mv a-dash lit st" d="M244 78h30M244 100h22M244 122h36" strokeDasharray="6 4" /></>} />,
  ],
});

const ring = (): Scene => ({
  frame: <><path className="st" d="M20 176H300M30 176V70M290 176V70M30 100H290M30 130H290" /></>,
  hits: [[24, 60, 70, 116], [100, 80, 60, 96], [150, 30, 100, 110], [236, 24, 70, 70]],
  parts: [
    <P key="1" s={<><path className="st" d="M60 176v-40M80 176v-40" />{px(52, 120, 36, 16)}</>}
      m={<circle className="mv a-ping glow" cx={70} cy={112} r={14} style={o(70, 112, t(2))} />} />,
    <P key="2" s={<path className="fi" d="M112 100h36v30q0 28-18 38q-18-10-18-38z" />}
      m={<g className="mv a-flip" style={o(130, 134, t(1.8))}><path className="lit st" d="M130 108v54" /></g>} />,
    <P key="3" s={<circle className="st" cx={200} cy={86} r={34} strokeDasharray="3 5" />}
      m={<g className="mv a-spin" style={o(200, 86, t(6))}><path className="lit st" d="M200 52v10" /><circle className="glow" cx={200} cy={52} r={3} /></g>} />,
    <P key="4" s={<><path className="fi" d="M244 30h52v38h-52z" />{px(252, 40, 14, 18, 'st')}{px(272, 40, 14, 18, 'st')}</>}
      m={<><rect className="mv a-blink glow" x={255} y={46} width={8} height={6} style={t(1.4)} /><rect className="mv a-blink glow" x={275} y={46} width={8} height={6} style={t(1.4, 0.7)} /></>} />,
  ],
});

const drill = (): Scene => ({
  frame: <><path className="st" d="M20 176H300M20 40H300M80 40v14M160 40v14" /><Rivets pts={[[80, 40], [160, 40]]} /></>,
  hits: [[50, 50, 70, 126], [128, 90, 80, 86], [200, 50, 60, 110], [262, 60, 46, 116]],
  parts: [
    <P key="1" s={<path className="st" d="M80 54v6" />}
      m={<g className="mv a-swing" style={o(80, 54, t(2.2))}><path className="lit st fi" d="M64 60h32v70q-16 8-32 0z" /></g>} />,
    <P key="2" s={<><path className="st" d="M132 176v-60h74v60M144 132h50" />{px(138, 98, 14, 18)}{px(186, 98, 14, 18)}</>}
      m={<g className="mv a-bob" style={t(2)}><path className="lit st" d="M142 92h54" /></g>} />,
    <P key="3" s={<><circle className="fi" cx={214} cy={70} r={9} /><circle className="fi" cx={232} cy={104} r={9} /><circle className="fi" cx={250} cy={138} r={9} /></>}
      m={<><circle className="mv a-blink glow" cx={214} cy={70} r={4} style={t(2.4)} /><circle className="mv a-blink glow" cx={232} cy={104} r={4} style={t(2.4, 0.8)} /><circle className="mv a-blink glow" cx={250} cy={138} r={4} style={t(2.4, 1.6)} /></>} />,
    <P key="4" s={<path className="st" d="M270 176v-40q16-20 10-50q22 20 14 50q8 10 6 40" />}
      m={<g className="mv a-flick" style={o(284, 170, t(0.8))}><path className="lit st" d="M280 170q-8-22 4-44q10 20 4 44z" /></g>} />,
  ],
});

const vault = (): Scene => ({
  frame: <><circle className="st" cx={160} cy={100} r={80} strokeDasharray="2 7" /><path className="st" d="M20 176H300" /></>,
  hits: [[26, 100, 80, 76], [114, 118, 96, 58], [118, 30, 84, 80], [222, 100, 80, 76]],
  parts: [
    <P key="1" s={<><path className="fi" d="M34 120h64v52H34z" /><path className="st" d="M66 120v52M44 134h14M74 134h14" /></>}
      m={<g className="mv a-flap" style={o(66, 120, t(2))}><path className="lit st" d="M66 120L90 108" /></g>} />,
    <P key="2" s={<><circle className="fi" cx={130} cy={150} r={11} /><circle className="fi" cx={160} cy={150} r={11} /><circle className="fi" cx={190} cy={150} r={11} /></>}
      m={<><circle className="mv a-blink glow" cx={130} cy={150} r={5} style={t(2)} /><circle className="mv a-blink glow" cx={160} cy={150} r={5} style={t(2, 0.6)} /><circle className="mv a-blink glow" cx={190} cy={150} r={5} style={t(2, 1.2)} /></>} />,
    <P key="3" s={<circle className="fi" cx={160} cy={70} r={30} />}
      m={<><g className="mv a-spin" style={o(160, 70, t(7))}><path className="lit st" d="M160 40v10M160 90v10M130 70h10M180 70h10" /></g><circle className="mv a-pulse glow" cx={160} cy={70} r={6} style={o(160, 70, t(2))} /></>} />,
    <P key="4" s={<path className="fi" d="M244 120h26v14l12 36h-50l12-36z" />}
      m={<circle className="mv a-rise glow" cx={257} cy={116} r={4} style={t(2.6)} />} />,
  ],
});

const lords = (): Scene => ({
  frame: <><path className="st" d="M20 176H300M60 176V60M260 176V60M60 60H260" /><Rivets pts={[[60, 60], [260, 60]]} /></>,
  hits: [[110, 70, 100, 100], [24, 110, 76, 66], [224, 110, 78, 66], [24, 64, 72, 40]],
  parts: [
    <P key="1" s={<><path className="fi" d="M118 80h84v76h-84z" />{px(134, 100, 20, 10, 'st')}{px(166, 100, 20, 10, 'st')}<path className="st" d="M138 134h44" /></>}
      m={<><circle className="mv a-pulse glow" cx={144} cy={105} r={4} style={o(144, 105, t(2))} /><circle className="mv a-pulse glow" cx={176} cy={105} r={4} style={o(176, 105, t(2, 0.3))} /></>} />,
    <P key="2" s={<><path className="st" d="M62 120h34M79 120v52M66 172h26" /></>}
      m={<g className="mv a-flip" style={o(79, 120, t(2.2))}><path className="lit st" d="M56 120h46" /><circle className="glow" cx={56} cy={120} r={3} /></g>} />,
    <P key="3" s={<>{px(236, 134, 24, 24)}{px(266, 134, 24, 24)}</>}
      m={<><circle className="mv a-blink glow" cx={248} cy={146} r={3} style={t(1.8)} /><circle className="mv a-blink glow" cx={278} cy={146} r={3} style={t(1.8, 0.9)} /></>} />,
    <P key="4" s={<path className="st" d="M30 70h60M30 90h60" />}
      m={<path className="mv a-dash lit st" d="M30 80h60" strokeDasharray="5 5" />} />,
  ],
});

const cart = (): Scene => ({
  frame: <><path className="st" d="M20 176H300" /><rect className="st" x={60} y={36} width={200} height={110} rx={10} /><Rivets pts={[[70, 46], [250, 46], [70, 136], [250, 136]]} /></>,
  hits: [[26, 50, 30, 120], [74, 52, 92, 86], [170, 52, 86, 86], [96, 150, 130, 30]],
  parts: [
    <P key="1" s={<path className="fi" d="M28 60h22v100H28z" />}
      m={<path className="mv a-dash lit st" d="M34 72h10M34 88h10M34 104h10" strokeDasharray="4 4" />} />,
    <P key="2" s={<><circle className="fi" cx={96} cy={74} r={7} /><circle className="fi" cx={80} cy={110} r={7} /><circle className="fi" cx={112} cy={110} r={7} /><path className="st" d="M92 80l-8 24M100 80l8 24" /></>}
      m={<circle className="mv a-blink glow" cx={96} cy={74} r={3} style={t(2)} />} />,
    <P key="3" s={<><path className="st" d="M186 72h54v56h-54z" />{px(198, 84, 8, 8, 'st')}{px(220, 84, 8, 8, 'st')}</>}
      m={<g className="mv a-bob" style={t(1.6)}><path className="lit st" d="M198 112h30" /></g>} />,
    <P key="4" s={<path className="fi" d="M104 156h114v14H104z" />}
      m={<path className="mv a-slide-wide lit st" d="M110 163h20" style={t(2.4)} />} />,
  ],
});

Object.assign(SCENES, { rig, ring, drill, vault, lords, cart });
