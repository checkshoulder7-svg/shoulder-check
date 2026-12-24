// All drawn here. Colour on the board means one thing only: whose it is.
export const COLORS = ['#ff7a45', '#54b4ff', '#ffcf3f', '#3fce93', '#b395ff', '#ff94c2']
export const CNAMES = ['Orange', 'Blue', 'Yellow', 'Green', 'Purple', 'Pink']
const s = (vb, x, c = '') => `<svg viewBox="0 0 ${vb} ${vb}" class="${c}" aria-hidden="true">${x}</svg>`
const G = [
  '<circle cx="6" cy="6" r="4.6"/>',
  '<rect x="1.2" y="1.6" width="9.6" height="3.4" rx=".6"/><rect x="1.2" y="7" width="9.6" height="3.4" rx=".6"/>',
  '<path d="M6 .9 11.2 10.6H.8z"/>',
  '<rect x="1.5" y="1.5" width="9" height="9" rx=".8"/>',
  '<path d="M.8 7.4a5.2 5.2 0 0 1 10.4 0z"/><rect x=".8" y="8.8" width="10.4" height="2" rx=".6"/>',
  '<path d="M6 .4 11.6 6 6 11.6.4 6z"/>',
  '<path d="M4.3.9h3.4v3.4h3.4v3.4H7.7v3.4H4.3V7.700H.9V4.300h3.400z"/>'
]
export const glyph = g => s(12, G[g], 'gl')
const I = {
  payday: '<rect x="2.5" y="6" width="19" height="12" rx="2" class="l"/><circle cx="12" cy="12" r="2.8"/><path d="M5.600 9v6M18.400 9v6" class="l"/>',
  mail: '<rect x="3" y="5.500" width="18" height="13" rx="1.800" class="l"/><path d="m3.800 7 8.200 6.400L20.200 7" class="l"/>',
  rink: '<rect x="2.500" y="5" width="19" height="14" rx="6" class="l"/><path d="M12 5v14" class="l"/><circle cx="12" cy="12" r="2.300"/>',
  ticket: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" class="l"/><path d="M9.500 8h5M9.500 12h5" class="l"/>',
  impound: '<path d="M3 20V6.500M21 20V6.500M3 9h18M3 17h18M7.500 9v8M12 9v8M16.500 9v8" class="l"/>',
  tow: '<path d="M12 2.500v7" class="l"/><path d="M12 9.500c5 0 6.500 3 6.500 5.800A6.300 6.300 0 0 1 12 21.500a6 6 0 0 1-6-5" class="l"/><path d="M3.300 17.800 6 14.300l3 3.200z"/>',
  snow: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500" class="l"/>',
  weekend: '<path d="M3 15.500h18M5.500 19.500h13" class="l"/><path d="M6.500 12.500a5.500 5.500 0 0 1 11 0z"/><path d="M12 2.500v2M4.300 6l1.500 1.400M19.700 6l-1.500 1.400" class="l"/>',
  towed: '<path d="M2.500 15.500V12l2.500-4.500h6.500l3 4.500h4.500a2 2 0 0 1 2 2v1.500z" class="l"/><circle cx="7" cy="17" r="2.300"/><circle cx="16.500" cy="17" r="2.300"/>',
  tax: '<path d="M4 20.500V10l8-6 8 6v10.500z" class="l"/><path d="m9 16.500 6-6" class="l"/><circle cx="9.300" cy="11.300" r="1.300"/><circle cx="14.700" cy="15.900" r="1.300"/>',
  more: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18" class="l"/>', check: '<path d="m5 12.500 4.500 4.500L19 7" class="l"/>',
  bot: '<rect x="4.500" y="8" width="15" height="11" rx="3" class="l"/><path d="M12 8V4" class="l"/><circle cx="9.200" cy="13.300" r="1.400"/><circle cx="14.800" cy="13.300" r="1.400"/>',
  off: '<path d="M4 9.500a12 12 0 0 1 16 0M7.300 13a7 7 0 0 1 9.400 0M4 4l16 16" class="l"/><circle cx="12" cy="17.500" r="1.500"/>',
  pass: '<circle cx="8" cy="8" r="4.500" class="l"/><path d="m11.300 11.300 8.200 8.200M16.500 16.500l2.300-2.300" class="l"/>',
  chat: '<path d="M4 5h16v11h-8.500L7 20v-4H4z" class="l"/>', swap: '<path d="M4 8.500h15l-4-4M20 15.500H5l4 4" class="l"/>', back: '<path d="M14.500 5 8 12l6.500 7" class="l"/>'
}
export const icon = (n, c = '') => s(24, I[n], 'ic ' + c)
export const spaceIcon = (b, i) => b.k === 'svc' ? icon(i === 10 ? 'tow' : 'snow') : icon({ payday: 'payday', mail: 'mail', rink: 'rink', ticket: 'ticket', impound: 'impound', weekend: 'weekend', towed: 'towed', tax: 'tax' }[b.k])
export const floors = n => n ? `<span class="fl f${n}">${'<i></i>'.repeat(n)}</span>` : ''
const PIP = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
export const die = (n, c = '') => `<span class="die ${c}" aria-label="${n}">${[...Array(9)].map((_, i) => `<i${PIP[n].includes(i) ? ' class="on"' : ''}></i>`).join('')}</span>`
