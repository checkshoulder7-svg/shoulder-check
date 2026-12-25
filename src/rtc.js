// Phone to phone with no server at all. Each side's connection details are squeezed into one scannable code.
const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
function pack(sdp, kind) {
  const g = r => (sdp.match(r) || [])[1]
  const c = [...sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gim)].map(m => [m[1], m[2]])
  const v4 = c.filter(x => /^\d+\.\d+\.\d+\.\d+$/.test(x[0]) && !x[0].startsWith('127.')), md = c.filter(x => /\.local$/.test(x[0])), v6 = c.filter(x => x[0].includes(':'))
  const use = [...v4, ...md, ...(v4.length ? [] : v6)].slice(0, 4).map(x => x[0].replace(/\.local$/, '~').replace(/:/g, '_') + '*' + x[1])
  const fp = b64(Uint8Array.from(g(/^a=fingerprint:sha-256 (\S+)/im).split(':').map(h => parseInt(h, 16))))
  return ['CL1' + kind, g(/^a=ice-ufrag:(\S+)/m), g(/^a=ice-pwd:(\S+)/m), fp, use.join(',')].join('.!').replace(/\.!/g, ' ')
}
function unpack(s, kind) {
  const p = String(s).trim().split(' '); if (p.length !== 5 || p[0] !== 'CL1' + kind) return null
  let fp; try { fp = [...un64(p[3])].map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(':') } catch { return null }
  if (!/^[\w+/]{4,64}$/.test(p[1]) || !/^[\w+/]{16,128}$/.test(p[2]) || fp.length !== 95) return null
  const cand = p[4].split(',').filter(x => /^[\w.~-]+\*\d+$/.test(x)).map((x, i) => { const [h, port] = x.split('*'); return `a=candidate:${i + 1} 1 udp ${2130706431 - i * 256} ${h.replace('~', '.local').replace(/_/g, ':')} ${port} typ host\r\n` }).join('')
  return `v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\n${cand}a=ice-ufrag:${p[1]}\r\na=ice-pwd:${p[2]}\r\na=fingerprint:sha-256 ${fp}\r\na=setup:${kind === 'o' ? 'actpass' : 'active'}\r\na=mid:0\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n`
}
const ready = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && r(); setTimeout(r, 2500) })
export const kindOf = s => /^CL1[oa] /.test(String(s).trim()) ? String(s).trim()[3] : null

export async function invite() { // the hosting phone, once per friend
  const pc = new RTCPeerConnection(), ch = pc.createDataChannel('t'); ch.pc = pc
  await pc.setLocalDescription(await pc.createOffer()); await ready(pc)
  return { code: pack(pc.localDescription.sdp, 'o'), ch, pc, async answer(s) { const sdp = unpack(s, 'a'); if (!sdp) return false; await pc.setRemoteDescription({ type: 'answer', sdp }); return true } }
}
export async function reply(s) { // the friend's phone
  const sdp = unpack(s, 'o'); if (!sdp) return null
  const pc = new RTCPeerConnection(), ch = new Promise(r => { pc.ondatachannel = e => { e.channel.pc = pc; r(e.channel) } })
  await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await ready(pc)
  return { code: pack(pc.localDescription.sdp, 'a'), ch, pc }
}
// Joins a finished connection to the table on the hosting phone
export function attach(link, inv) {
  const { ch, pc } = inv; let g, heard = Date.now(), last = heard, beat, over = false, hello
  const end = () => { if (over) return; over = true; clearInterval(beat); g && g.gone(); try { pc.close() } catch {} }
  const sit = () => { g = link.guest(m => { if (ch.readyState === 'open') ch.send(JSON.stringify(m)) }, () => setTimeout(end, 200)) }
  const go = () => {
    heard = last = Date.now(); sit()
    // A phone that goes quiet has usually just been switched to another app. It is marked away, but the line stays open: it comes back to life by itself, even minutes later. (Hanging up here meant scanning the codes again after every text message.)
    beat = setInterval(() => { const n = Date.now(); if (n - last > 9000) heard = n; last = n; if (g && n - heard > 14000) { g.gone(); g = null } if (n - heard > 36e5) return end(); if (ch.readyState === 'open') try { ch.send('{"t":"ping"}') } catch {} }, 4000)
  }
  ch.onmessage = e => { heard = Date.now(); if (over || e.data.length > 4000) return; let m; try { m = JSON.parse(e.data) } catch { return } if (m.t === 'hi') hello = m; if (!g) { if (!hello) return; sit(); if (m.t !== 'hi') g.msg(hello) } if (m.t !== 'ping') g.msg(m) }
  ch.onclose = end; ch.readyState === 'open' ? go() : ch.onopen = go
  return end
}
