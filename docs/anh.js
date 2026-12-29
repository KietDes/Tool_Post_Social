'use strict';
/* Chỉnh ảnh ngay trên máy: không gửi ảnh đi đâu. Đường cong luôn giữ điểm đen và điểm trắng nên không cháy sáng. */
window.TKUP_ANH = (() => {
const kep = (v, a, b) => Math.min(b, Math.max(a, v));
const MOI = { tudong: false, sang: 0, tp: 0, am: 0, ruc: 0, da: 0, xoay: 0, tile: '', vt: 50 };
const TILE = { '1:1': 1, '4:5': .8, '16:9': 16 / 9 };
/** Đo ảnh thu nhỏ rồi tính mức chỉnh riêng cho ảnh đó; các ảnh cùng kéo về một độ sáng nên cả bộ đều nhau. */
function do_(c) {
  const k = Math.min(1, 320 / Math.max(c.width, c.height)), n = document.createElement('canvas');
  n.width = Math.max(1, Math.round(c.width * k)); n.height = Math.max(1, Math.round(c.height * k));
  const x = n.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, n.width, n.height);
  const d = x.getImageData(0, 0, n.width, n.height).data, his = new Uint32Array(256); let R = 0, G = 0, B = 0, m = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], y = (r * 54 + g * 183 + b * 19) >> 8; his[y]++;
    if (y > 50 && y < 225 && Math.max(r, g, b) - Math.min(r, g, b) < 60) { R += r; G += g; B += b; m++; }      // vùng gần xám: dùng để cân trắng
  }
  const tong = d.length / 4, muc = p => { let s = 0; for (let i = 0; i < 256; i++) { s += his[i]; if (s >= tong * p) return i; } return 255; };
  const o = { den: muc(.005), giua: muc(.5), trang: muc(.995), r: 1, g: 1, b: 1 };
  if (m > tong * .08) { const tb = (R + G + B) / 3 / m; o.r = 1 + kep(tb / (R / m) - 1, -.08, .08) * .55; o.g = 1 + kep(tb / (G / m) - 1, -.08, .08) * .55; o.b = 1 + kep(tb / (B / m) - 1, -.08, .08) * .55; }
  return o;
}
function bang(s, o) {
  const den = s.tudong ? Math.min(o.den, 28) * .4 : 0, trang = s.tudong ? 255 - Math.min(255 - o.trang, 45) * .7 : 255;
  const giua = kep((o.giua - den) / (trang - den), .08, .92), tran = giua > .85 ? 1.15 : .9,      // phông trắng hay kéo số đo lên cao: ảnh đủ sáng vẫn nâng nhẹ, chỉ giảm khi quá sáng
    gm = s.tudong ? 1 + (kep(Math.log(.55) / Math.log(giua), .6, tran) - 1) * .75 : 1;
  const am = s.am / 100, k = [(s.tudong ? o.r : 1) * (1 + .1 * am), s.tudong ? o.g : 1, (s.tudong ? o.b : 1) * (1 - .1 * am)];
  return k.map(kk => { const t = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) {
    let v = kep((i - den) / (trang - den), 0, 1); v = Math.pow(v, gm); const ch = 4 * v * (1 - v);
    v += s.sang / 100 * .16 * ch + s.tp / 100 * .5 * (v - .5) * ch; v += (kk - 1) * v * (1 - v * v * .7);
    t[i] = Math.round(kep(v, 0, 1) * 255); } return t; });
}
const laDa = (r, g, b) => { const y = .299 * r + .587 * g + .114 * b, cr = (r - y) * .713 + 128, cb = (b - y) * .564 + 128; return y > 55 && cr > 135 && cr < 172 && cb > 80 && cb < 128; };
function mau(c, s, o) {
  const x = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data;
  const [tr, tg, tb] = bang(s, o), ruc = s.ruc / 100 * .6 + (s.tudong ? .06 : 0);
  let mo = null;
  if (s.da > 0) {      // bản mờ nhẹ để làm mịn da, chỉ dùng ở vùng màu da và bỏ qua đường nét
    const f = Math.max(3, Math.max(W, H) / 420), n = document.createElement('canvas'); n.width = Math.max(1, Math.round(W / f)); n.height = Math.max(1, Math.round(H / f));
    const nx = n.getContext('2d'); nx.imageSmoothingQuality = 'high'; nx.drawImage(c, 0, 0, n.width, n.height);
    const m = document.createElement('canvas'); m.width = W; m.height = H; const mx = m.getContext('2d', { willReadFrequently: true }); mx.imageSmoothingQuality = 'high'; mx.drawImage(n, 0, 0, W, H);
    mo = mx.getImageData(0, 0, W, H).data; m.width = n.width = 0;
  }
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    if (mo && laDa(r, g, b)) { const e = Math.abs(mo[i] - r) + Math.abs(mo[i + 1] - g) + Math.abs(mo[i + 2] - b); if (e < 54) { const k = s.da / 100 * .75 * (1 - e / 54); r += (mo[i] - r) * k; g += (mo[i + 1] - g) * k; b += (mo[i + 2] - b) * k; } }
    r = tr[r | 0]; g = tg[g | 0]; b = tb[b | 0];
    if (ruc) { const y = .299 * r + .587 * g + .114 * b, sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255, k = 1 + (ruc > 0 ? ruc * (1 - .7 * sat) : ruc); r = y + (r - y) * k; g = y + (g - y) * k; b = y + (b - y) * k; }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  x.putImageData(im, 0, 0);
}
/** im: Image đã giải mã. Trả về canvas đã xoay, cắt, chỉnh màu. Không bao giờ kéo dãn ảnh. */
function chinh(im, s, canh) {
  const doc = s.xoay % 180 !== 0, W = im.naturalWidth, H = im.naturalHeight, w = doc ? H : W, h = doc ? W : H;
  let cw = w, ch = h; const t = TILE[s.tile]; if (t) { if (w / h > t) cw = Math.round(h * t); else ch = Math.round(w / t); }
  const x0 = (w - cw) * s.vt / 100, y0 = (h - ch) * s.vt / 100, k = Math.min(1, canh / Math.max(cw, ch));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(cw * k)); c.height = Math.max(1, Math.round(ch * k));
  const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
  x.scale(k, k); x.translate(-x0 + w / 2, -y0 + h / 2); x.rotate(s.xoay * Math.PI / 180); x.drawImage(im, -W / 2, -H / 2); x.setTransform(1, 0, 0, 1, 0, 0);
  if (s.tudong || s.sang || s.tp || s.am || s.ruc || s.da) mau(c, s, do_(c));
  return c;
}
return { MOI, TILE, chinh, do_ };
})();
