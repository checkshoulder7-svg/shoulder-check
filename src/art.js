/* Original vehicle, character and item art, drawn as SVG. */
let artUid = 0;
const uq = s => { const u = 'a' + (++artUid) + '_'; return s.replace(/ID_/g, u); };
const wheel = (x, y, r, o = {}) => {
  const n = o.spokes || 5, hub = o.hub || '#e3eaf1';
  return `<g transform="translate(${x} ${y})"><g class="spin">` + (o.lug ? Array.from({ length: 12 }, (_, i) => `<rect x="-3.200" y="${-r - 2.6}" width="6.400" height="7" rx="1.600" fill="${INK}" transform="rotate(${i * 30})"/>`).join('') : '') +
    `<circle r="${r}" fill="url(#gTire)" stroke="${INK}" stroke-width="4"/><circle r="${(r * .6).toFixed(1)}" fill="${gfill(hub)}" stroke="${INK}" stroke-width="3"/>` +
    Array.from({ length: n }, (_, i) => `<circle cx="0" cy="${(-r * .34).toFixed(1)}" r="${(r * .1).toFixed(1)}" fill="${INK}" transform="rotate(${i * 360 / n})"/>`).join('') +
    `<circle r="${(r * .15).toFixed(1)}" fill="${INK}"/></g><path d="M${(-r * .7).toFixed(1)} ${(-r * .38).toFixed(1)}A${(r * .8).toFixed(1)} ${(r * .8).toFixed(1)} 0 0 1 ${(-r * .12).toFixed(1)} ${(-r * .79).toFixed(1)}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.400" stroke-linecap="round"/></g>`;
};
/* body: light on top, a clean-edged darker panel below, and a line of low sun along the top edge */
const body = (id, d, col, dark, shadeY, hi = '#ffffff66') =>
  `<clipPath id="ID_${id}"><path d="${d}"/></clipPath><g clip-path="url(#ID_${id})"><path d="${d}" fill="${gfill(col)}"/><rect x="-10" y="${shadeY}" width="260" height="140" fill="${dark}"/>` +
  `<path d="${d}" fill="none" stroke="#ffe6c4" stroke-opacity="${hi === '#ffffff00' ? .9 : .5}" stroke-width="5" transform="translate(0 3)"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
const glass = (id, d) => `<clipPath id="ID_${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#gGlass)"/><g clip-path="url(#ID_${id})"><path d="M-20 160L120 -40H146L6 160ZM60 160L200 -40H208L68 160ZM150 160L290 -40H316L176 160Z" fill="#fff" fill-opacity=".55"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
const lamp = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3.500" fill="${gfill(c)}" stroke="${INK}" stroke-width="3"/><rect x="${x + 2.6}" y="${y + 2.8}" width="${Math.max(2, w * .3).toFixed(1)}" height="${(h * .34).toFixed(1)}" rx="1.200" fill="#fff" fill-opacity=".9"/>`;
const svgWrap = (inner, w = 220, h = 130, cls = 'veh') => uq(`<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`);

/* roof = where a roof topper sits. All vehicles face right, ground at y=122 */
const VEHICLES = {
  rust: { n: 'Rust Bucket', r: 0, note: 'Runs. Mostly.', horn: 'sick', roof: [112, 28], s:
    `<path d="M50 32L38 6" stroke="#8e99b5" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="5" r="4" fill="#ff7a1f" stroke="${INK}" stroke-width="2.500"/>` +
    body('b', 'M14 98V76Q14 66 24 64L46 60 64 34Q69 26 80 26H138Q149 26 155 34L176 60 198 65Q208 68 208 80V98Q208 104 202 104H20Q14 104 14 98Z', '#35b8a6', '#1f8f85', 84) +
    `<path d="M106 60H146V100H106Z" fill="#ff8a3c" stroke="${INK}" stroke-width="4"/><path d="M106 84H146V100H106Z" fill="#d9641c"/><path d="M106 60H146V100H106Z" fill="none" stroke="${INK}" stroke-width="4"/>` +
    glass('g', 'M62 58L76 38Q78 35 82 35H98V58Z') + glass('h', 'M106 58V35H136Q142 35 145 39L160 58Z') +
    `<rect x="112" y="68" width="13" height="5" rx="2.500" fill="${INK}"/><path d="M24 92Q34 80 46 88Q50 96 40 101H24Z" fill="#a4552b"/><path d="M176 74Q186 72 190 80Q184 86 176 82Z" fill="#a4552b"/>` +
    lamp(196, 74, 12, 14, '#fff2a8') + lamp(12, 72, 9, 14, '#ea3a3f') + `<path d="M150 92L172 88M150 98L172 94" stroke="#cfd8e0" stroke-width="5" stroke-linecap="round"/>` +
    `<rect x="190" y="94" width="24" height="10" rx="4" fill="#c4ced8" stroke="${INK}" stroke-width="3.500"/><rect x="6" y="94" width="24" height="10" rx="4" fill="#c4ced8" stroke="${INK}" stroke-width="3.500"/>` +
    wheel(56, 102, 20) + wheel(166, 102, 20, { hub: '#f0a35c' }) },
  sedan: { n: 'Snowbird', r: 0, note: 'Spends its winters in Arizona.', horn: 'polite', roof: [106, 34], s:
    body('b', 'M10 98V78Q10 70 20 68L50 64 72 40Q78 34 88 34H128Q138 34 145 40L170 64 200 70Q212 73 212 84V98Q212 104 206 104H16Q10 104 10 98Z', '#f2e3c3', '#d6bf92', 86) +
    glass('g', 'M66 62L80 46Q83 43 88 43H102V62Z') + glass('h', 'M110 62V43H127Q133 43 137 47L153 62Z') +
    `<path d="M106 64V100M60 74H176" stroke="${INK}" stroke-width="3"/><rect x="88" y="69" width="12" height="4.500" rx="2" fill="${INK}"/><rect x="114" y="69" width="12" height="4.500" rx="2" fill="${INK}"/>` +
    lamp(200, 76, 12, 13, '#fff2a8') + lamp(8, 76, 9, 13, '#ea3a3f') + `<rect x="194" y="95" width="22" height="9" rx="4" fill="#eef3f7" stroke="${INK}" stroke-width="3.500"/><rect x="4" y="95" width="22" height="9" rx="4" fill="#eef3f7" stroke="${INK}" stroke-width="3.500"/>` +
    wheel(54, 103, 19) + wheel(168, 103, 19) },
  van: { n: 'Hockey Hauler', r: 0, note: 'Smells like equipment. Always.', horn: 'dad', roof: [92, 22], s:
    `<path d="M20 28L70 10M28 32L78 12" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M20 28L70 10M28 32L78 12" stroke="#e6b878" stroke-width="5" stroke-linecap="round"/><path d="M70 10L84 14M78 12L92 17" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
    body('b', 'M12 98V44Q12 22 34 22H126Q138 22 146 32L170 60 198 66Q208 69 208 80V98Q208 104 202 104H18Q12 104 12 98Z', '#c8324a', '#97213a', 82) +
    glass('g', 'M24 56V42Q24 32 34 32H60V56Z') + glass('k', 'M68 56V32H100V56Z') + glass('h', 'M108 56V32H123Q130 32 135 38L151 56Z') +
    `<path d="M104 32V100M64 60V100M24 66H168" stroke="${INK}" stroke-width="3"/><rect x="86" y="70" width="13" height="5" rx="2.500" fill="${INK}"/><rect x="110" y="70" width="13" height="5" rx="2.500" fill="${INK}"/>` +
    `<circle cx="42" cy="84" r="8" fill="${INK}"/><ellipse cx="42" cy="82" rx="8" ry="3" fill="#4b566b"/>` +
    lamp(196, 74, 12, 14, '#fff2a8') + lamp(10, 62, 9, 20, '#ea3a3f') + `<rect x="190" y="95" width="22" height="9" rx="4" fill="#c4ced8" stroke="${INK}" stroke-width="3.500"/>` +
    wheel(52, 103, 19) + wheel(166, 103, 19) },
  pick: { n: 'Grid Roader', r: 0, note: 'Has never seen a car wash.', horn: 'truck', roof: [130, 22], s:
    `<rect x="24" y="34" width="60" height="36" rx="5" fill="#f1c04b" stroke="${INK}" stroke-width="4"/><path d="M42 34V70M66 34V70" stroke="#c4871d" stroke-width="4"/><path d="M30 44L38 40M50 48L60 42M72 58L80 52M30 60L38 56" stroke="#fff0b8" stroke-width="3" stroke-linecap="round"/>` +
    body('b', 'M8 96V62H96V34Q96 22 108 22H140Q150 22 156 30L172 58 202 62Q212 65 212 76V96Q212 102 206 102H14Q8 102 8 96Z', '#e8453c', '#b32a2b', 78) +
    glass('h', 'M106 56V38Q106 32 112 32H138Q143 32 146 37L157 56Z') + `<path d="M98 60V100M98 66H204M8 70H96" stroke="${INK}" stroke-width="3"/><rect x="108" y="70" width="14" height="5" rx="2.500" fill="${INK}"/>` +
    `<path d="M12 100Q20 82 34 90Q56 80 74 92L74 100ZM150 100Q160 86 178 90Q196 84 206 100Z" fill="#8a6038"/>` +
    lamp(200, 70, 12, 14, '#fff2a8') + lamp(6, 66, 9, 16, '#ff6a5e') + `<rect x="192" y="92" width="24" height="11" rx="3" fill="#8f9bab" stroke="${INK}" stroke-width="3.500"/>` +
    wheel(50, 100, 23, { lug: 1, hub: '#c4ced8' }) + wheel(170, 100, 23, { lug: 1, hub: '#c4ced8' }) },
  moped: { n: 'Fifty CC', r: 0, note: 'Top speed: 50. Downhill.', horn: 'moped', roof: [58, 40], s:
    `<rect x="36" y="42" width="44" height="28" rx="4" fill="#d28a45" stroke="${INK}" stroke-width="4"/><path d="M36 52H80M36 61H80" stroke="${INK}" stroke-width="2.500"/>` +
    `<path d="M146 34L166 98" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M146 34L166 98" stroke="#7fe0c4" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M40 96Q38 72 66 70H104Q112 70 112 80V88H134L140 52Q142 46 150 50L158 90Q158 100 148 100H52Q42 102 40 96Z" fill="#7fe0c4" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M44 92H154V98H46Z" fill="#48b896"/>` +
    `<path d="M50 70Q50 60 62 60H100Q108 62 108 70Z" fill="#6a4632" stroke="${INK}" stroke-width="4"/><path d="M130 36L152 30" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="152" cy="46" r="9" fill="#fff2a8" stroke="${INK}" stroke-width="3.500"/><circle cx="126" cy="26" r="7" fill="#c4ced8" stroke="${INK}" stroke-width="3"/>` +
    lamp(32, 78, 9, 10, '#ea3a3f') + wheel(66, 104, 17, { spokes: 6 }) + wheel(168, 104, 17, { spokes: 6 }) },
  bus: { n: 'Yellow Bus', r: 1, note: 'Everyone stops for this one.', horn: 'bus', roof: [84, 14], s:
    body('b', 'M8 98V28Q8 14 24 14H146Q158 14 160 26L164 52 196 58Q210 62 210 76V98Q210 104 204 104H14Q8 104 8 98Z', '#ffc21a', '#e39a00', 82) +
    [18, 48, 78, 108].map((x, i) => glass('g' + i, `M${x} 50V30Q${x} 26 ${x + 4} 26H${x + 20}Q${x + 24} 26 ${x + 24} 30V50Z`)).join('') + glass('h', 'M138 60V30Q138 26 142 26H146Q150 26 151 31L156 60Z') +
    `<path d="M8 62H206M8 74H206" stroke="${INK}" stroke-width="4"/><rect x="34" y="16" width="60" height="6" rx="3" fill="${INK}"/>` + lamp(146, 12, 10, 8, '#ea3a3f') + lamp(14, 12, 10, 8, '#ea3a3f') +
    `<g transform="translate(120 72)"><path d="M-5 -12H5L12 -5V5L5 12H-5L-12 5V-5Z" fill="#ea3a3f" stroke="#fff" stroke-width="2.500"/><rect x="-7" y="-2" width="14" height="4" rx="1" fill="#fff"/></g>` +
    lamp(199, 72, 11, 14, '#fff2a8') + `<rect x="190" y="95" width="24" height="10" rx="3" fill="${INK}"/><rect x="4" y="95" width="20" height="10" rx="3" fill="${INK}"/>` + wheel(48, 104, 19) + wheel(172, 104, 19) },
  amb: { n: 'Lights and Siren', r: 1, note: 'Pull right and stop.', horn: 'siren', roof: [74, 22], s:
    `<g class="blink"><rect x="122" y="14" width="18" height="12" rx="4" fill="#ea3a3f" stroke="${INK}" stroke-width="3.500"/><rect x="24" y="12" width="18" height="12" rx="4" fill="#2f7de0" stroke="${INK}" stroke-width="3.500"/></g>` +
    body('b', 'M8 98V32Q8 22 18 22H112V34Q116 26 126 26H142Q152 26 158 34L174 60 198 65Q208 68 208 80V98Q208 104 202 104H14Q8 104 8 98Z', '#ffffff', '#d5e0ea', 84, '#ffffff00') +
    `<path d="M8 72H208V82H8Z" fill="#ff7a1f"/><path d="M112 34V104" stroke="${INK}" stroke-width="4"/>` + glass('g', 'M22 46V34H48V46Z') + glass('h', 'M122 58V42Q122 36 128 36H140Q145 36 148 41L158 58Z') +
    `<path d="M56 50H68L74 34 84 64 90 50H104" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M56 50H68L74 34 84 64 90 50H104" fill="none" stroke="#ea3a3f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><rect x="124" y="64" width="13" height="5" rx="2" fill="${INK}"/>` +
    lamp(196, 70, 12, 12, '#fff2a8') + lamp(6, 60, 8, 12, '#ea3a3f') + `<rect x="190" y="95" width="22" height="9" rx="4" fill="#8f9bab" stroke="${INK}" stroke-width="3.500"/><path d="M8 72H208V82H8" fill="none" stroke="${INK}" stroke-width="2.500"/>` + wheel(48, 103, 19) + wheel(168, 103, 19) },
  moto: { n: 'Counter-Steer', r: 1, note: 'Push right to go right.', horn: 'moto', roof: [84, 44], s:
    `<path d="M136 36L176 96" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M136 36L176 96" stroke="#dfe7ef" stroke-width="6" stroke-linecap="round"/>` + wheel(48, 96, 25, { spokes: 7 }) + wheel(176, 96, 25, { spokes: 7 }) +
    `<path d="M40 92L78 66H128L112 100H72Z" fill="#8f9bab" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M80 78H112M78 86H110M78 94H106" stroke="${INK}" stroke-width="3"/><path d="M30 104H86" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M32 104H84" stroke="#eef3f7" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M88 50Q94 38 112 38H132Q142 40 138 54L128 68H92Z" fill="#7a2fb5" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M98 50Q104 44 116 45" stroke="#c98bf0" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    `<path d="M22 66Q34 56 50 60L90 58V70H52Q36 72 24 78Z" fill="#3b2a24" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M118 28L142 34" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="156" cy="50" r="11" fill="#fff2a8" stroke="${INK}" stroke-width="4"/>` + lamp(14, 72, 10, 10, '#ea3a3f') },
  dump: { n: 'Tri-Axle', r: 1, note: 'Carries half of Highway 75.', horn: 'air', roof: [164, 26], s:
    `<path d="M20 34Q40 18 62 26Q84 12 110 34Z" fill="#a27a4b" stroke="${INK}" stroke-width="4"/>` +
    `<path d="M4 30H128L118 78H16Z" fill="#ffb21e" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M14 62H122L118 78H16Z" fill="#d98500"/><path d="M36 32L42 76M66 32V76M96 32L90 76" stroke="${INK}" stroke-width="4"/>` +
    body('b', 'M126 100V34Q126 26 134 26H172Q180 26 184 34L194 58 206 62Q214 66 214 76V96Q214 102 208 102H132Q126 102 126 100Z', '#2f7de0', '#1c57ab', 80) + glass('h', 'M136 56V40Q136 36 140 36H168Q172 36 174 40L181 56Z') +
    `<path d="M126 66H210" stroke="${INK}" stroke-width="3"/><rect x="138" y="70" width="14" height="5" rx="2.500" fill="${INK}"/><rect x="112" y="6" width="9" height="66" rx="4" fill="#dfe7ef" stroke="${INK}" stroke-width="3.500"/><rect x="8" y="82" width="124" height="12" fill="#4b566b" stroke="${INK}" stroke-width="4"/>` + lamp(203, 72, 11, 13, '#fff2a8') +
    wheel(32, 104, 17) + wheel(68, 104, 17) + wheel(104, 104, 17) + wheel(186, 104, 17) },
  camp: { n: 'Lake Weekend', r: 1, note: 'Friday, 5:01 p.m.', horn: 'polite', roof: [60, 20], s:
    `<path d="M20 22Q30 8 60 8H128Q158 8 168 22Q150 28 94 28T20 22Z" fill="#e8453c" stroke="${INK}" stroke-width="4.500"/><path d="M30 19Q92 26 160 19" stroke="#ffd1c4" stroke-width="3" fill="none"/>` +
    body('b', 'M10 98V46Q10 30 28 30H146Q162 30 172 44L190 68Q206 72 206 84V98Q206 104 200 104H16Q10 104 10 98Z', '#6fcf57', '#fff6dc', 66, '#ffffff55') +
    glass('g', 'M24 60V46Q24 40 30 40H60V60Z') + glass('k', 'M70 60V40H104V60Z') + glass('h', 'M114 60V40H142Q150 40 156 48L166 60Z') + `<path d="M10 66H190M109 40V102" stroke="${INK}" stroke-width="3.500"/><rect x="116" y="72" width="13" height="5" rx="2" fill="${INK}"/><circle cx="188" cy="84" r="8" fill="#fff2a8" stroke="${INK}" stroke-width="3.500"/>` + lamp(8, 74, 9, 14, '#ea3a3f') +
    `<rect x="186" y="96" width="24" height="9" rx="4" fill="#eef3f7" stroke="${INK}" stroke-width="3.500"/>` + wheel(50, 103, 19) + wheel(160, 103, 19) },
  plow: { n: 'Plow Boss', r: 2, note: 'Give it room. Lots of room.', horn: 'air', roof: [128, 14], s:
    `<path d="M8 40H94V80H8Z" fill="#5b6b82" stroke="${INK}" stroke-width="5"/><path d="M8 40Q30 26 50 34Q74 22 94 40Z" fill="#f3f8fc" stroke="${INK}" stroke-width="4"/><path d="M8 66H94V80H8Z" fill="#435168"/>` +
    body('b', 'M94 98V28Q94 18 104 18H146Q156 18 160 28L170 56 184 60Q190 63 190 72V96Q190 102 184 102H100Q94 102 94 98Z', '#ff7a1f', '#cf5310', 78) + glass('h', 'M104 54V34Q104 28 110 28H142Q147 28 149 33L157 54Z') +
    `<g class="blink"><rect x="112" y="6" width="22" height="12" rx="5" fill="#ffcb14" stroke="${INK}" stroke-width="4"/></g><path d="M94 62H188" stroke="${INK}" stroke-width="3"/><rect x="106" y="68" width="14" height="5" rx="2.500" fill="${INK}"/><rect x="6" y="84" width="180" height="11" fill="#4b566b" stroke="${INK}" stroke-width="4"/>` +
    lamp(180, 66, 10, 12, '#fff2a8') + `<path d="M190 84H204" stroke="${INK}" stroke-width="8"/><path d="M200 52Q218 62 214 92L218 116H198Q206 84 200 52Z" fill="#ffcb14" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M196 118H219" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    wheel(34, 102, 20, { lug: 1 }) + wheel(80, 102, 20, { lug: 1 }) + wheel(158, 102, 20, { lug: 1 }) },
  semi: { n: 'Long Haul', r: 2, note: 'Swings wide. You\'ve been warned.', horn: 'train', roof: [146, 12], s:
    `<rect x="-6" y="18" width="98" height="66" rx="4" fill="#eef3f7" stroke="${INK}" stroke-width="5"/><path d="M-6 66H92V84H-6Z" fill="#c9d5e0"/><path d="M12 20V82M34 20V82M56 20V82M78 20V82" stroke="#b7c5d3" stroke-width="3"/><path d="M-6 44H92" stroke="#ea3a3f" stroke-width="9"/>` +
    `<rect x="104" y="0" width="9" height="80" rx="4" fill="#dfe7ef" stroke="${INK}" stroke-width="3.500"/>` +
    body('b', 'M112 98V26Q112 12 128 12H158Q168 12 172 24L178 52 204 58Q214 62 214 74V96Q214 102 208 102H118Q112 102 112 98Z', '#2657c9', '#173a92', 80) + glass('h', 'M140 50V28Q140 24 144 24H156Q160 24 162 29L168 50Z') +
    `<path d="M112 60H212" stroke="#ffcb14" stroke-width="6"/><path d="M134 24V100" stroke="${INK}" stroke-width="3"/><rect x="142" y="66" width="13" height="5" rx="2" fill="${INK}"/><rect x="-6" y="86" width="124" height="9" fill="#4b566b" stroke="${INK}" stroke-width="4"/>` +
    lamp(203, 68, 11, 14, '#fff2a8') + `<rect x="196" y="92" width="22" height="12" rx="3" fill="#dfe7ef" stroke="${INK}" stroke-width="3.500"/>` + wheel(16, 104, 17) + wheel(52, 104, 17) + wheel(120, 104, 17) + wheel(190, 104, 17) },
  ice: { n: 'Rink Cruiser', r: 2, note: 'Two laps, then it\'s your puck.', horn: 'organ', roof: [70, 26], s:
    `<path d="M150 30V2" stroke="${INK}" stroke-width="4"/><path d="M150 2H176L168 9 176 16H150Z" fill="#ea3a3f" stroke="${INK}" stroke-width="3"/>` +
    body('b', 'M12 96V62H78V40Q78 30 88 30H196Q208 30 208 42V96Q208 102 202 102H18Q12 102 12 96Z', '#eaf6ff', '#a9d4f0', 80) +
    `<path d="M12 74H208" stroke="#2f7de0" stroke-width="9"/><circle cx="146" cy="56" r="15" fill="#2f7de0" stroke="${INK}" stroke-width="4"/><path d="M146 45V67M136.500 50.500L155.500 61.500M136.500 61.500L155.500 50.500" stroke="#fff" stroke-width="3.500"/>` +
    `<path d="M24 62V48H52V62Z" fill="#6a4632" stroke="${INK}" stroke-width="4"/><path d="M24 50V34H34V50Z" fill="#6a4632" stroke="${INK}" stroke-width="4"/><path d="M62 62L70 42" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><ellipse cx="71" cy="41" rx="4" ry="10" transform="rotate(-62 71 41)" fill="none" stroke="${INK}" stroke-width="4"/>` +
    lamp(198, 60, 10, 14, '#fff2a8') + lamp(10, 66, 8, 12, '#ea3a3f') + wheel(52, 102, 20, { lug: 1, hub: '#c4ced8' }) + wheel(168, 102, 20, { lug: 1, hub: '#c4ced8' }) + `<path d="M4 116H30" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` },
  comb: { n: 'Harvest Monster', r: 2, note: 'Takes both lanes. Every lane.', horn: 'bus', roof: [96, 12], s:
    `<path d="M10 34H70L62 14H22Z" fill="#8f9bab" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M18 30Q40 12 62 30Z" fill="#ffcb14"/>` +
    body('b', 'M8 88V42Q8 34 18 34H96V22Q96 12 106 12H132Q140 12 142 20L150 60 160 88Z', '#d8362f', '#a11f25', 66) + glass('h', 'M104 54V24Q104 20 108 20H130Q134 20 135 24L142 54Z') +
    `<path d="M8 60H98" stroke="#ffcb14" stroke-width="7"/><circle cx="34" cy="48" r="6" fill="${INK}"/><circle cx="56" cy="48" r="6" fill="${INK}"/><path d="M150 76L176 98" stroke="${INK}" stroke-width="16"/><path d="M150 76L176 98" stroke="#d8362f" stroke-width="8"/>` +
    `<path d="M172 82H214V112L186 118H168Z" fill="#8f9bab" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(198 88)"><g class="spin"><circle r="19" fill="none" stroke="${INK}" stroke-width="4"/>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M0 0V-19" stroke="#ffcb14" stroke-width="5" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="${INK}"/></g></g>` +
    wheel(122, 90, 31, { lug: 1, hub: '#ffcb14' }) + wheel(34, 102, 19, { lug: 1, hub: '#ffcb14' }) },
  mus: { n: 'Sunday Nighter', r: 2, note: 'Portage Avenue remembers.', horn: 'dixie', roof: [92, 42], s:
    `<rect x="132" y="50" width="34" height="12" rx="3" fill="#8f9bab" stroke="${INK}" stroke-width="4"/>` +
    body('b', 'M6 98V74Q6 64 18 62L52 60 74 46Q80 42 90 42H118Q126 42 132 48L148 62 200 68Q214 71 214 82V98Q214 104 208 104H12Q6 104 6 98Z', '#1f2a44', '#141c30', 88, '#6d86c955') +
    glass('h', 'M74 60L86 52Q89 50 93 50H116Q121 50 125 53L133 60Z') +
    `<path d="M208 98Q176 92 162 100Q170 88 150 90Q132 92 118 102Q124 84 100 88Q84 92 70 102L206 102Z" fill="#ff7a1f"/><path d="M208 100Q184 96 172 102Q172 94 156 96Q142 98 132 103H206Z" fill="#ffcb14"/>` +
    lamp(202, 76, 12, 11, '#fff2a8') + lamp(4, 70, 10, 13, '#ea3a3f') + `<rect x="196" y="96" width="22" height="8" rx="3" fill="#eef3f7" stroke="${INK}" stroke-width="3.500"/>` + wheel(48, 100, 23, { hub: '#ffcb14' }) + wheel(174, 103, 19, { hub: '#ffcb14' }) },
  tund: { n: 'Tundra Crawler', r: 3, note: 'Polar bears wave at it.', horn: 'train', roof: [96, 4], s:
    body('b', 'M14 66V18Q14 6 28 6H168Q182 6 188 18L204 46V60Q204 68 196 68H20Q14 68 14 66Z', '#f7fbff', '#c5d9e8', 50) +
    [24, 56, 88, 120].map((x, i) => glass('g' + i, `M${x} 36V20Q${x} 16 ${x + 4} 16H${x + 20}Q${x + 24} 16 ${x + 24} 20V36Z`)).join('') + glass('h', 'M152 36V16H166Q172 16 176 23L184 36Z') +
    `<path d="M14 46H202" stroke="#12a5a5" stroke-width="8"/><path d="M24 68H196V80H24Z" fill="#4b566b" stroke="${INK}" stroke-width="4"/>` + lamp(194, 48, 11, 11, '#fff2a8') + lamp(12, 40, 8, 12, '#ea3a3f') +
    wheel(46, 90, 31, { lug: 1, hub: '#12a5a5' }) + wheel(170, 90, 31, { lug: 1, hub: '#12a5a5' }) },
  gold: { n: 'Golden Bison', r: 3, note: 'Stands on top of the Legislature on weekends.', horn: 'bison', roof: [70, 34], s:
    `<path d="M10 60Q0 70 6 88" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M10 60Q0 70 6 88" stroke="#ffcb14" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    body('b', 'M12 96V70Q12 54 30 52L70 44Q92 14 126 16Q152 18 162 34Q188 34 198 52L206 78Q206 90 196 92L188 104H18Q12 104 12 96Z', '#ffcb14', '#e09600', 80, '#fff3b0aa') +
    `<path d="M108 20Q92 42 104 58Q94 70 107 80Q102 92 118 101H184Q194 92 187 78Q184 60 172 48Q164 28 140 18Q120 12 108 20Z" fill="#b86a08" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M126 34Q118 46 126 56M142 44Q134 56 142 68M124 70Q120 80 128 88" stroke="${INK}" stroke-width="3" stroke-opacity=".55" stroke-linecap="round" fill="none"/><path d="M160 36Q152 14 168 6Q166 22 180 32" fill="#fff6dc" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<circle cx="180" cy="58" r="5.500" fill="${INK}"/><circle cx="182" cy="56" r="1.800" fill="#fff"/><path d="M196 80Q200 78 202 74" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="198" cy="68" r="3" fill="${INK}"/>` + glass('h', 'M46 70L56 58H92L88 74H46Z') +
    wheel(50, 102, 20, { hub: '#fff3b0' }) + wheel(160, 102, 20, { hub: '#fff3b0' }) },
  ufo: { n: 'Falcon Lake Special', r: 3, note: 'Nobody can explain 1967.', horn: 'ufo', roof: [110, 14], s:
    `<path d="M110 14V2" stroke="${INK}" stroke-width="4"/><circle cx="110" cy="3" r="5" fill="#ea3a3f" stroke="${INK}" stroke-width="3"/>` +
    glass('h', 'M66 56Q66 14 110 14T154 56Z') + `<g transform="translate(110 44)"><ellipse cx="0" cy="0" rx="13" ry="16" fill="#8bd450" stroke="${INK}" stroke-width="4"/><ellipse cx="-5" cy="-2" rx="4" ry="6" fill="${INK}"/><ellipse cx="6" cy="-2" rx="4" ry="6" fill="${INK}"/><path d="M-4 8Q1 11 6 8" stroke="${INK}" stroke-width="2.500" fill="none"/></g>` +
    body('b', 'M4 74Q4 52 110 52T216 74Q216 98 110 98T4 74Z', '#b9c6d6', '#8595ab', 76, '#ffffffaa') +
    `<g class="blink">${[26, 58, 92, 128, 162, 194].map((x, i) => `<circle cx="${x}" cy="${[72, 78, 81, 81, 78, 72][i]}" r="7" fill="${['#ffcb14', '#ea3a3f', '#5fe08a'][i % 3]}" stroke="${INK}" stroke-width="3.500"/>`).join('')}</g>` + wheel(66, 108, 13) + wheel(154, 108, 13) },
};
for (const k in VEHICLES) VEHICLES[k].s = soft(VEHICLES[k].s);
const vehSvg = (id, topper, cls = '') => {
  const v = VEHICLES[id];
  const t = topper && TOPPERS[topper] ? `<g transform="translate(${v.roof[0]} ${v.roof[1] + 2})">${TOPPERS[topper].s}</g>` : '';
  return uq(`<svg class="veh ${cls}" viewBox="-10 -34 240 158" aria-hidden="true"><ellipse class="vshade" cx="110" cy="121" rx="118" ry="9" fill="url(#gGround)"/>${t}<g class="bodyroll">${v.s}</g></svg>`);
};

/* roof toppers: drawn around x=0, sitting on y=0 */
const TOPPERS = {
  cone: { n: 'Construction season', r: 0, s: `<path d="M-16 0H16V-6H-16Z" fill="#d9641c" stroke="${INK}" stroke-width="3"/><path d="M-11 -6L-3 -32H3L11 -6Z" fill="#ff7a1f" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-8 -15L-6 -22H6L8 -15Z" fill="#fff"/>` },
  sticks: { n: 'Road hockey kit', r: 0, s: `<path d="M-34 -3L24 -14" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-34 -3L24 -14" stroke="#e6b878" stroke-width="5" stroke-linecap="round"/><path d="M-34 -12L24 -4" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-34 -12L24 -4" stroke="#e6b878" stroke-width="5" stroke-linecap="round"/><path d="M22 -14L36 -8M22 -5L36 -13" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` },
  rock: { n: 'Curling rock', r: 0, s: `<path d="M-6 -20H12Q16 -20 16 -16" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-6 -20H12Q16 -20 16 -17" stroke="#ffcb14" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-20" y="-16" width="40" height="17" rx="8" fill="#9aa7b8" stroke="${INK}" stroke-width="3.500"/><path d="M-18 -8H18" stroke="#6d7a8c" stroke-width="3"/>` },
  jam: { n: 'Jam buster', r: 0, s: `<ellipse cx="0" cy="-13" rx="23" ry="14" fill="#e0a052" stroke="${INK}" stroke-width="3.500"/><path d="M-22 -16Q-15 -28 0 -28T22 -16Q17 -8 11 -12Q6 -6 0 -11Q-6 -5 -11 -11Q-17 -8 -22 -16Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-8 -20L-5 -23M3 -21L7 -20M11 -19L12 -22" stroke="#ff7a9c" stroke-width="2.600" stroke-linecap="round"/><path d="M17 -8Q23 -6 21 0" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M17 -8Q23 -6 21 0" stroke="#e0263f" stroke-width="5" stroke-linecap="round" fill="none"/>` },
  skeet: { n: 'Provincial bird', r: 1, s: `<path d="M-6 -16L-20 0M0 -15L-4 0M6 -16L16 0" stroke="${INK}" stroke-width="3"/><ellipse cx="-4" cy="-20" rx="15" ry="7" fill="#8f9bab" stroke="${INK}" stroke-width="3.500"/><circle cx="15" cy="-24" r="7" fill="#5b6b82" stroke="${INK}" stroke-width="3.500"/><path d="M21 -22L34 -10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-10" cy="-31" rx="16" ry="6" transform="rotate(24 -10 -31)" fill="#dff4ff" stroke="${INK}" stroke-width="3"/><circle cx="17" cy="-26" r="2" fill="#ea3a3f"/>` },
  fish: { n: 'Trophy pickerel', r: 1, s: `<path d="M-26 -14L-40 -24V-3Z" fill="#c9a227" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-28 -13Q-6 -32 22 -22Q36 -16 38 -11Q28 -1 6 0Q-14 1 -28 -13Z" fill="#dcb93a" stroke="${INK}" stroke-width="3.500"/><path d="M-10 -22L4 -34 12 -24Z" fill="#a37f16" stroke="${INK}" stroke-width="3"/><path d="M-20 -10Q4 0 30 -7Q10 2 -10 -3Z" fill="#fff4c9"/><circle cx="27" cy="-15" r="3.500" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-8 -18V-8M4 -20V-6M14 -19V-6" stroke="#8a6c12" stroke-width="3"/>` },
  canoe: { n: 'Rental canoe', r: 1, s: `<path d="M-52 -14Q-40 0 0 0T52 -14Q30 -8 0 -8T-52 -14Z" fill="#2e9e5b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-30 -5Q0 -1 30 -5" stroke="#8fe0a8" stroke-width="3" fill="none"/>` },
  dill: { n: 'Tub of honey dill', r: 1, s: `<path d="M-15 -26H15L12 0H-12Z" fill="#fff" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-13 -18H13L12 -7H-12Z" fill="#6fcf57"/><rect x="-18" y="-32" width="36" height="8" rx="4" fill="#ffe08a" stroke="${INK}" stroke-width="3.500"/><path d="M0 -8V-16M0 -11L-5 -15M0 -11L5 -15M0 -14L-3 -17M0 -14L3 -17" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` },
  antl: { n: 'Moose antlers', r: 2, s: `<path d="M-6 0Q-10 -14 -26 -14Q-38 -14 -42 -30L-35 -22 -34 -38 -27 -25 -24 -40 -19 -25 -12 -34 -12 -22Q-4 -14 0 -2Q4 -14 12 -22L12 -34 19 -25 24 -40 27 -25 34 -38 35 -22 42 -30Q38 -14 26 -14Q10 -14 6 0Z" fill="#b9803f" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>` },
  snow: { n: 'Leftover snowman', r: 2, s: `<circle cy="-11" r="12" fill="#fff" stroke="${INK}" stroke-width="3.500"/><circle cy="-29" r="9" fill="#fff" stroke="${INK}" stroke-width="3.500"/><path d="M2 -29L14 -27 2 -25Z" fill="#ff7a1f" stroke="${INK}" stroke-width="2"/><circle cx="-3" cy="-32" r="1.700" fill="${INK}"/><circle cx="4" cy="-32" r="1.700" fill="${INK}"/><path d="M-12 -37H12M-7 -37V-48H7V-37Z" fill="${INK}" stroke="${INK}" stroke-width="3"/><path d="M-9 -21H9" stroke="#ea3a3f" stroke-width="5"/>` },
  goose: { n: 'A goose. It lives there now.', r: 3, s: `<path d="M-24 -2Q-32 -14 -20 -18Q-2 -22 10 -12L14 -34Q16 -42 24 -40Q31 -38 30 -31L36 -28 29 -26Q26 -26 24 -28L22 -8Q14 2 -8 1Z" fill="#8a6f55" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M9 -12L14 -34Q16 -42 24 -40Q31 -38 30 -31L36 -28 29 -26Q26 -26 24 -28L22 -12Z" fill="${INK}"/><path d="M18 -29Q20 -36 25 -31L22 -25Z" fill="#fff"/><circle cx="25" cy="-35" r="1.800" fill="#fff"/><path d="M-18 -12Q-6 -14 4 -6" stroke="#5f4a37" stroke-width="3" fill="none"/>` },
};
for (const k in TOPPERS) TOPPERS[k].s = soft(TOPPERS[k].s);

/* Gander, the examiner. HEAD is the drawing on the app icon: a neck and head looking left, in a 1024 box. Parts are grouped so CSS can move the head, the eyelid and the beak. */
const HEAD = `<g class="g-beakb"><path d="M500 372C420 384 340 384 286 392C300 418 392 430 480 446Z" fill="#ff8a5c"/><path d="M500 392C430 408 350 408 282 404C308 430 400 440 480 452Z" fill="#0d1126"/></g><path d="M905 1040C944 868 914 668 830 520C790 448 764 372 706 300C640 220 520 204 446 262C414 288 372 322 284 356C256 367 250 398 280 408C352 424 420 424 462 440C540 462 584 506 604 574C628 658 596 742 560 820C536 880 528 960 536 1040Z" fill="url(#gNeck)"/>
<path d="M640 300C690 356 690 450 622 488C566 474 520 446 462 440C516 420 560 366 640 300Z" fill="${CREAM}"/><path d="M446 262C414 288 372 322 284 356C262 365 254 384 266 398C330 380 400 372 470 356C480 320 470 286 446 262Z" fill="#0d1126"/><path d="M430 290C400 316 360 338 318 354" stroke="#5a6296" stroke-width="12" stroke-linecap="round" fill="none"/>
<g class="g-eye"><circle cx="526" cy="312" r="33" fill="${CREAM}"/><circle class="g-pupil" cx="512" cy="318" r="17" fill="#0d1126"/><path class="g-lid" d="M486 306C498 272 550 266 570 300L564 314C540 298 512 300 488 318Z" fill="#262d54"/></g>
<g class="g-cap"><path d="M438 270C426 168 500 92 608 98C706 104 760 200 732 336C694 278 612 232 540 236C500 238 466 252 438 270Z" fill="url(#gCap)"/><path d="M618 99C668 134 690 188 690 280" stroke="#d9531f" stroke-width="9" fill="none" opacity=".55"/><path d="M520 128C492 150 474 184 472 218" stroke="#ffc08a" stroke-width="13" stroke-linecap="round" fill="none" opacity=".75"/><path d="M476 224C418 212 322 230 276 280C270 298 290 306 312 302C372 292 424 284 470 262C486 252 490 232 476 224Z" fill="#d9531f"/><path d="M462 236C410 232 344 246 306 276" stroke="#f58a4e" stroke-width="10" stroke-linecap="round" fill="none"/><ellipse cx="610" cy="98" rx="22" ry="12" fill="#d9531f"/></g>`;
/* just the head and neck, for looking over your answers. sun puts a low sun behind him */
const bust = (cls = '', sun = 1) => `<svg class="gander bust ${cls}" viewBox="190 70 760 905" aria-hidden="true">${sun ? '<circle cx="566" cy="560" r="352" fill="url(#gSun)"/>' : ''}<g class="g-neck">${HEAD}</g></svg>`;
const GOOSE = `<svg class="gander CLS_" viewBox="0 0 200 230" aria-hidden="true">
<ellipse cx="96" cy="221" rx="74" ry="9" fill="url(#gGround)"/>
<g class="g-legs"><path d="M82 186V214M112 186V214" stroke="#d9732f" stroke-width="8" stroke-linecap="round"/><path d="M64 219Q80 203 97 219ZM98 219Q112 203 131 219Z" fill="#ff9a4a"/></g>
<g class="g-body"><path d="M36 142Q14 130 5 106Q30 108 52 118Z" fill="#5a4058"/><path d="M34 150Q28 104 78 98Q138 92 150 132Q158 176 126 194Q92 206 62 192Q38 180 34 150Z" fill="#8d6272"/><path d="M118 112Q152 126 146 166Q138 190 108 195Q128 160 118 112Z" fill="#f0dccb"/>
<path d="M52 104Q46 150 61 192Q92 207 127 194Q138 188 144 175Q150 140 133 107Q112 95 78 98Q62 99 52 104Z" fill="#ff8a3c"/><path d="M52 104Q46 150 61 192Q80 201 98 200Q92 150 96 97Q86 97 78 98Q62 99 52 104Z" fill="#fff" opacity=".12"/><path d="M52 146Q98 158 147 143V158Q98 173 55 161Z" fill="${CREAM}"/><path d="M100 98Q104 150 100 200" stroke="#c9571f" stroke-width="3" fill="none"/></g>
<g class="g-neck"><g transform="translate(222 -8) scale(-.15 .15)"><g clip-path="url(#gCut)">${HEAD}</g></g></g>
<g class="g-wing"><path d="M58 126Q86 112 108 132Q124 150 134 152Q118 170 92 162Q62 154 58 126Z" fill="#6f4c64"/><path d="M62 130Q84 146 116 154" stroke="#d99a86" stroke-opacity=".6" stroke-width="2.500" fill="none"/>
<g transform="rotate(-10 146 146)"><rect x="124" y="116" width="46" height="60" rx="5" fill="#b9803f"/><rect x="129" y="125" width="36" height="46" rx="2" fill="#fff8ea"/><path d="M135 136H142M135 146H142M135 156H142" stroke="#2f9f85" stroke-width="4" stroke-linecap="round"/><path d="M148 136H159M148 146H159M148 156H157" stroke="#a9b0c6" stroke-width="3.500" stroke-linecap="round"/><rect x="138" y="110" width="18" height="11" rx="3" fill="#dfe4f6"/></g>
<path d="M112 150Q126 142 136 152Q128 164 116 162Z" fill="#6f4c64"/></g></svg>`, goose = (cls = '') => GOOSE.replace('CLS_', cls);

/* small items and icons */
const nutPath = 'M-7 -12H7L14 0 7 12H-7L-14 0Z';
const ICON = {
  nut: `<svg class="ic" viewBox="-17 -16 34 32" aria-hidden="true"><path d="${nutPath}" fill="#ffc23d"/><path d="M-14 0L-7 12H7L14 0H9L5 7.500H-5L-9 0Z" fill="#e08a2c"/><path d="M-5.600 -8.800H5.400L8.500 -3.900" stroke="#fff0c4" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle r="5.400" fill="#141a30"/></svg>`,
  flame: `<svg class="ic" viewBox="0 0 32 36" aria-hidden="true"><path d="M17 2Q19 9 25 14Q31 21 27 28Q23 34 16 34T4 27Q1 19 8 13Q9 17 12 18Q11 8 17 2Z" fill="#ff8a3c"/><path d="M16 17Q22 22 21 27Q20 31 16 31T10 26Q10 22 16 17Z" fill="#ffd98a"/></svg>`,
  star: `<svg class="ic star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3L25.500 14 37 15.500 28.500 24 30.500 36 20 30.500 9.500 36 11.500 24 3 15.500 14.500 14Z" fill="#ffbf69" stroke="#ffbf69" stroke-width="2.500" stroke-linejoin="round"/><path d="M20 3L25.500 14 37 15.500 28.500 24 30.500 36 20 30.500Z" fill="#fff" opacity=".22"/></svg>`,
  gear: `<svg class="ic ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7H13M19 7H20M4 17H5M11 17H20"/><circle cx="16" cy="7" r="2.700"/><circle cx="8" cy="17" r="2.700"/></svg>`,
  book: `<svg class="ic ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zm0 0v14"/></svg>`,
  map: `<svg class="ic ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20.500C3.500 17 3 14.500 7 13s13-1 11-4.500S9 7 9 3.500"/><circle cx="17.500" cy="19" r="2"/></svg>`,
  board: `<svg class="ic ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 20.500V4.500h6v16M3 20.500v-9.500h6M15 20.500v-6h6v6M2 20.500h20"/></svg>`,
  cup: r => { const [a, b, c] = r === 1 ? ['#ffc23d', '#e08a2c', '#5a3216'] : r === 2 ? ['#d5dced', '#93a0c4', '#2a3154'] : r === 3 ? ['#eda36b', '#b8683a', '#4a2415'] : ['#59638f', '#3a4577', '#fff3e2']; return `<svg class="ic cup" viewBox="0 0 32 32" aria-hidden="true"><path d="M8 3H15L18 13H13Z" fill="#ff7f73"/><path d="M24 3H17L14 13H19Z" fill="#7fd0c0"/><circle cx="16" cy="20" r="10" fill="${b}"/><circle cx="16" cy="19.200" r="8.600" fill="${a}"/><text x="16" y="23.200" text-anchor="middle" font-family="Display,sans-serif" font-size="${r > 99 ? 8 : 11.500}" fill="${c}">${r}</text></svg>`; },
  garage: `<svg class="ic ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20.500V9.500l9-5.500 9 5.500v11M7 20.500v-7.500h10v7.500M7 16.700h10"/></svg>`,
  check: `<svg class="ic" viewBox="0 0 30 30" aria-hidden="true"><path d="M5 16L12 23 25 7" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  cross: `<svg class="ic" viewBox="0 0 30 30" aria-hidden="true"><path d="M7 7L23 23M23 7L7 23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`,
  back: `<svg class="ic ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4.500L7.500 12 15 19.500"/></svg>`,
  close: `<svg class="ic ln" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/></svg>`,
  lock: `<svg class="ic" viewBox="0 0 30 34" aria-hidden="true"><path d="M8 15V10Q8 3 15 3T22 10V15" fill="none" stroke="#9aa3bf" stroke-width="4"/><rect x="4" y="14" width="22" height="17" rx="4" fill="#8f9bab" stroke="${INK}" stroke-width="3.500"/><circle cx="15" cy="22" r="3" fill="#141a30"/></svg>`,
  tire: `<svg class="ic" viewBox="-18 -18 36 36" aria-hidden="true"><circle r="16" fill="#535c80"/><circle r="16" fill="none" stroke="#2a3154" stroke-width="3" stroke-dasharray="3 3.280"/><circle r="8.500" fill="#dfe4f6"/><circle r="3" fill="#141a30"/></svg>`,
  clock: `<svg class="ic" viewBox="-18 -18 36 36" aria-hidden="true"><circle r="15.500" fill="#fff3e2"/><path d="M0 -8.500V0L6 4" stroke="#141a30" stroke-width="3.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  plug: `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 32Q8 22 16 22" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M8 32Q8 22 16 22" stroke="#ff7a1f" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M14 14H25V28H14Z" fill="#ff7a1f" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M26 17H34M26 25H34" stroke="#dfe4f6" stroke-width="3.500" stroke-linecap="round"/></svg>`,
  sound: `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 15H12L21 7V33L12 25H5Z" fill="#ffcb14" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M27 14Q31 20 27 26M32 9Q39 20 32 31" stroke="#dfe4f6" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
};
for (const k in ICON) if (['lock', 'plug', 'sound'].includes(k)) ICON[k] = soft(ICON[k]);
/* toolbox: closed base and a lid that swings */
const boxCols = { tin: ['#e8453c', '#b32a2b', '#ff8b7a'], chrome: ['#8fb6e8', '#5b82bd', '#e6f1ff'], gold: ['#ffcb14', '#d98f00', '#fff3b0'] };
const toolbox = (tier, cls = '') => {
  const [c, d, h] = boxCols[tier];
  return uq(soft(`<svg class="tbox ${cls}" viewBox="0 0 200 170" aria-hidden="true"><ellipse cx="100" cy="158" rx="98" ry="11" fill="url(#gGround)"/>
<g class="tb-glow"><path d="M20 90L-8 -34H208L180 90Z" fill="url(#gBeam)"/></g>
<g class="tb-lid"><path d="M66 40V26Q66 14 78 14H122Q134 14 134 26V40" fill="none" stroke="${INK}" stroke-width="17"/><path d="M66 40V26Q66 14 78 14H122Q134 14 134 26V40" fill="none" stroke="#c4ced8" stroke-width="8"/>
<path d="M18 84L34 48Q37 40 46 40H154Q163 40 166 48L182 84Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M42 50H150" stroke="${h}" stroke-width="7" stroke-linecap="round"/><path d="M24 76H176L182 84H18Z" fill="${d}"/><path d="M18 84L34 48Q37 40 46 40H154Q163 40 166 48L182 84Z" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>
<path d="M14 84H186V146Q186 156 176 156H24Q14 156 14 146Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M18 134H182V146Q182 152 176 152H24Q18 152 18 146Z" fill="${d}"/><path d="M26 96H174" stroke="${h}" stroke-width="7" stroke-linecap="round"/>
<g class="tb-latch"><rect x="42" y="74" width="24" height="34" rx="5" fill="#dfe7ef" stroke="${INK}" stroke-width="5"/><rect x="134" y="74" width="24" height="34" rx="5" fill="#dfe7ef" stroke="${INK}" stroke-width="5"/></g>
<path d="${nutPath}" transform="translate(100 118) scale(1.500)" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="118" r="8" fill="${d}" stroke="${INK}" stroke-width="5"/></svg>`));
};
