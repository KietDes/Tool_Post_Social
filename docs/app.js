'use strict';
(() => {
const CF = window.TKUP, DEMO = !!CF.demo, TRUOC = CF.kho || 'tkup.';      // bản dùng thử có ngăn lưu riêng
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app'), lop = $('#lop');
const kho = { get: k => { try { return JSON.parse(localStorage.getItem(TRUOC + k)); } catch { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(TRUOC + k) : localStorage.setItem(TRUOC + k, JSON.stringify(v)); } catch { /* máy hết chỗ hoặc chế độ riêng tư */ } } };
const VN = { timeZone: 'Asia/Ho_Chi_Minh' };
const gio = ms => new Date(ms).toLocaleString('vi-VN', { ...VN, weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/* ---------- Tạo phần tử (chữ luôn là chữ, không chèn HTML) ---------- */
function h(tag, at = {}, ...con) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...con.flat().filter(c => c != null && c !== false));
  return e;
}
const nut = (chu, fn, lop = '', them = {}) => h('button', { type: 'button', class: 'nut ' + lop, onclick: fn, 'data-ten': chu, ...them }, chu);
/** Hình vẽ cố định của app (không bao giờ chứa dữ liệu người dùng). */
const hinh = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstElementChild; };
const net = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const HINH = {
  'Trang chủ': net('<path d="M4 11.500 12 4.500l8 7V18a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 18z"/><path d="M9.500 20.500V15a2.500 2.500 0 0 1 5 0v5.500"/>'),
  but: net('<path d="M5 19l1-4L15.500 5.500a2.100 2.100 0 0 1 3 3L9 18z"/><path d="M18.500 14.500v5M16 17h5M5.500 4v3.500M3.750 5.750h3.500"/>'),
  dua: net('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'),
  xoay: net('<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20.500 3v4.500H16"/>'),
  anh: net('<rect x="3.500" y="4.500" width="17" height="15" rx="4.500"/><circle cx="9" cy="10" r="1.600"/><path d="M4 17c3-4 5-4 7-2s4 1 9-3"/>'),
  'Soạn bài': net('<path d="M4 20c1-4 2-5 4-7l8.5-8.5a2.1 2.1 0 0 1 3 3L11 16c-2 2-3 3-7 4z"/><path d="M14.5 6.5l3 3"/>'),
  'Lịch': net('<rect x="3.5" y="5" width="17" height="15.5" rx="5"/><path d="M8 3v4M16 3v4M4 10.5h16M9 15l2 2 4-4"/>'),
  'Tài khoản': net('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-4 3.500-6 7.500-6s6.900 2 7.500 6"/>'),
  dong: net('<path d="M6 6l12 12M18 6L6 18"/>'),
  tai: net('<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20.500 3v4.500H16"/>'),
  song: '<svg class="song" viewBox="0 0 375 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gx" x1="0" x2="1" y2=".4"><stop stop-color="#00245C"/><stop offset=".4" stop-color="#003B8E"/><stop offset="1" stop-color="#1465DC"/></linearGradient><linearGradient id="gv" x1="0" x2="1"><stop stop-color="#FFC928" stop-opacity="0"/><stop offset=".45" stop-color="#FFC928"/><stop offset="1" stop-color="#FFA800"/></linearGradient></defs><path fill="url(#gv)" d="M0 0H375V80C300 104 235 100 165 88C100 77 50 78 0 92Z"/><path fill="url(#gx)" d="M0 0H375V73C300 99 235 95 165 84C100 74 50 76 0 90Z"/></svg>',
  dai: '<svg class="dai" viewBox="0 0 440 210" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="d1" x1="0" x2="1"><stop stop-color="#1C7BF0" stop-opacity=".75"/><stop offset="1" stop-color="#0A84FF" stop-opacity=".25"/></linearGradient><linearGradient id="d2" x1="0" x2="1"><stop offset=".2" stop-color="#FFC928" stop-opacity="0"/><stop offset=".65" stop-color="#FFC928"/><stop offset="1" stop-color="#FFA800"/></linearGradient><linearGradient id="d3" x1="0" x2="1"><stop stop-color="#0A4FB5"/><stop offset="1" stop-color="#00245C"/></linearGradient></defs><path fill="url(#d1)" d="M-40 92C60 40 130 60 215 96S380 120 480 40V230H-40Z"/><path fill="url(#d2)" d="M-40 150C80 110 150 130 240 138S390 110 480 50V150C390 170 300 160 220 160S60 150-40 190Z"/><path fill="url(#d3)" d="M-40 140C70 100 150 128 235 146S390 140 480 92V230H-40Z"/></svg>',
};
/** Ô chữ tự cao theo nội dung. */
const cao = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 3 + 'px'; };
document.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') cao(e.target); });
/** Câu báo tự né bong bóng góp ý, dù người dùng kéo bong bóng sang bên nào. */
function neBong(o) {
  o.style.left = o.style.right = ''; const b = $('#bong')?.getBoundingClientRect(), r = o.getBoundingClientRect();
  if (!b || !r.width || b.right <= r.left || b.left >= r.right || b.bottom <= r.top - 60 || b.top >= r.bottom) return;
  if (b.left > innerWidth / 2) o.style.right = innerWidth - b.left + 10 + 'px'; else o.style.left = b.right + 10 + 'px';
}
let hen; function bao(t) { $('#bao').textContent = t; neBong($('#bao')); clearTimeout(hen); hen = setTimeout(() => { $('#bao').textContent = ''; }, 5000); }

/* ---------- Trạng thái ---------- */
let tay = false, phien = null, toi = null, man = 'Khởi động', viec = '', lich = null, loiLich = '';
const vet = []; const ghi = s => { vet.push(new Date().toLocaleTimeString('vi-VN', VN) + ' ' + s); if (vet.length > 15) vet.shift(); };
const moi = () => ({ id: crypto.randomUUID(), msg: '', cm: '', trang: [], hen: false, luc: '', rieng: {} });
let bai = Object.assign(moi(), kho.get('nhap') || {}), anh = [], kq = {}, dangGui = false;
const luuNhap = () => kho.set('nhap', bai);
/** Sửa nội dung sau khi đã gửi = bài mới, để máy chủ không coi là gửi lại bài cũ. */
function sua(k, v) {
  bai[k] = v;
  if (bai.daGui) {      // trang đã xong hoặc chưa rõ thì bỏ chọn, tránh đăng lại lần nữa
    const bo = bai.trang.filter(id => kq[id] && kq[id].st !== 'error');
    bai.trang = bai.trang.filter(id => !bo.includes(id));
    bai.id = crypto.randomUUID(); bai.daGui = false; kq = {}; anh.forEach(a => { a.id = {}; });
    document.querySelectorAll('.trang[data-id]').forEach(b => b.setAttribute('aria-pressed', String(bai.trang.includes(b.dataset.id))));
    if (bo.length) bao('Đã bỏ chọn ' + bo.length + ' trang gửi rồi để tránh đăng trùng. Muốn đăng nội dung mới lên đó, hãy chọn lại.');
  }
  luuNhap();
}

/* ---------- Gọi máy chủ ---------- */
class Loi extends Error { constructor(o) { super(o.msg); this.code = o.code; this.detail = o.detail || ''; } }
const CHI_DOC = ['me', 'jobs', 'lichTrang', 'khoe', 'ptkXem'];
/** Lệnh chỉ đọc gặp mạng chập chờn thì tự thử thêm một lần. Lệnh đăng không tự lặp. */
async function goi(action, q = {}) {
  try { return await goi1(action, q); }
  catch (e) { if (e.code !== 'MANG' || !CHI_DOC.includes(action)) throw e; await new Promise(r => setTimeout(r, 900)); return goi1(action, q); }
}
async function goi1(action, q) {
  if (tay && action !== 'feedback' && action !== 'khoe') return mayTay(action, q);
  let d;
  try {
    if (DEMO) d = await window.TKUP_DEMO.goi({ ...q, action, token: phien?.token });
    else {
      const r = await fetch(CF.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...q, action, token: phien?.token }), signal: AbortSignal.timeout?.(action === 'publish' ? 390000 : 120000) });
      d = await r.json();
    }
  } catch (e) { throw new Loi({ code: 'MANG', msg: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.', detail: String(e) }); }
  if (d.ok) return d.data;
  const e = new Loi(d);
  if (d.code === 'AUTH' || d.code === 'FB_TOKEN') { quenPhien(); veDangNhap(d.msg); }
  throw e;
}

/* ---------- Tự bấm đăng: dùng ngay khi chưa nối được Facebook ----------
 * App soạn bài, chỉnh ảnh, giữ sổ lịch trên máy. Người dùng tự đăng trong Facebook hoặc Business Suite.
 * Không đăng nhập, không gọi API Facebook, không điều khiển trang Facebook. */
const BS = 'https://business.facebook.com/latest/';
const soTay = () => kho.get('tayLich') || [];
const quaGio = j => j.tay && j.st === 'scheduled' && j.when * 1000 < Date.now();
function mayTay(action, q) {
  const ds = soTay(), j = ds.find(x => x.id === q.id);
  if (action === 'me') return { name: 'Tự bấm đăng', pages: (kho.get('tayTrang') || []).map(p => ({ ...p, canPost: true, canComment: true })) };
  if (action === 'jobs') return ds;
  if (action === 'tayGhi') { kho.set('tayLich', [q.bai, ...ds.filter(x => x.id !== q.bai.id)].slice(0, 300)); return q.bai; }
  if (action === 'cancel' && j) { j.st = 'canceled'; kho.set('tayLich', ds); return j; }
  throw new Loi({ code: 'BAD', msg: 'Việc này cần đăng nhập Facebook.' });
}
function vaoTay() { tay = true; phien = { token: '' }; kho.set('cheTay', 1); (kho.get('tayTrang') || []).length ? vao() : veTenTrang(); }
/** Danh sách tên trang, mỗi dòng một trang. Giữ mã cũ khi tên không đổi để lịch không bị lạc. */
function veTenTrang(loi) {
  const cu = kho.get('tayTrang') || [];
  const o = h('textarea', { id: 'tenTrang', 'data-ten': 'Tên các trang', 'aria-label': 'Tên các trang, mỗi dòng một trang', placeholder: 'Mỗi dòng một trang' }, cu.map(p => p.name).join('\n'));
  cua('Tên các trang', h('h1', {}, 'Bạn đăng lên trang nào?'), h('p', { class: 'goiy' }, 'Gõ tên từng trang, mỗi dòng một trang. Danh sách chỉ lưu trên máy này.'), o,
    loi && h('p', { class: 'loi', role: 'alert' }, loi),
    h('div', { style: 'margin-top:16px' }, nut('Lưu và tiếp tục', () => {
      const ten = [...new Set(o.value.split('\n').map(t => t.trim().slice(0, 100)).filter(Boolean))].slice(0, 60);
      if (!ten.length) return veTenTrang('Hãy gõ ít nhất một tên trang.');
      kho.set('tayTrang', ten.map(name => cu.find(p => p.name === name) || { id: 't' + crypto.randomUUID(), name })); vao();
    }, 'vang rong')),
    h('button', { class: 'lk', type: 'button', onclick: () => { if (cu.length) return vao(); quenPhien(); veDangNhap(); } }, 'Quay lại'));
}
/** Chép chữ. Phải gọi ngay trong lúc bấm nút thì trình duyệt mới cho phép. */
async function chep(t, xongChu) {
  try { await navigator.clipboard.writeText(t); }
  catch { const o = h('textarea', { style: 'position:fixed;top:0;opacity:0', readonly: true }, t); document.body.append(o); o.select(); const duoc = document.execCommand('copy'); o.remove(); if (!duoc) return bao('Máy không cho chép tự động. Hãy giữ vào ô nội dung để chép.'); }
  bao(xongChu);
}
const tepAnh = () => anh.map((a, i) => new File([a.b], 'tkup-' + String(i + 1).padStart(2, '0') + (a.b.type === 'image/png' ? '.png' : '.jpg'), { type: a.b.type || 'image/jpeg' }));
const chiaDuoc = () => { try { return !!navigator.canShare?.({ files: tepAnh().slice(0, 10) }); } catch { return false; } };
async function taiAnhVe() {
  for (const f of tepAnh()) { const u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); await new Promise(r => setTimeout(r, 250)); }
  bao('Đã tải ' + anh.length + ' ảnh về máy.');
}
function kiemGui() {
  if (bai.soAnh && !anh.length) return 'Bài này có ' + bai.soAnh + ' ảnh nhưng app đã mở lại. Bấm Sửa bài để chọn lại ảnh.';
  if (lucMs() && lucMs() < Date.now() + 21 * 60000) return 'Giờ hẹn đã quá sát. Hãy bấm Sửa bài để chọn giờ khác.';
  return '';
}
/** Đưa từng trang sang Facebook. Chỉ ghi vào lịch khi người dùng xác nhận đã làm xong. */
function veDang() {
  viec = 'Tự bấm đăng';
  const ds = toi.pages.filter(p => bai.trang.includes(p.id)), con = ds.filter(p => !xong(p.id)), chia = anh.length > 0 && chiaDuoc();
  const lamXong = async p => {
    const n = noiDung(p.id), st = bai.hen ? 'scheduled' : 'posted';
    if (!confirm((bai.hen ? 'Bạn đã hẹn bài này ' + gio(lucMs()) : 'Bài đã lên') + ' trên trang ' + p.name + '?')) return;
    bai.daGui = true;
    await goi('tayGhi', { bai: { id: bai.id + '_' + p.id, tay: true, pageId: p.id, page: p.name, st, msg: n.msg.trim(), cm: n.cm.trim(), photos: anh.length, when: Math.floor(lucMs() / 1000), created: Date.now(), by: 'Tự bấm đăng' } });
    kq[p.id] = dat(st); lich = null; luuNhap(); veDang();
    if (ds.every(x => xong(x.id))) bao('Đã xong mọi trang.');
  };
  khung('Đăng bài', 'Soạn bài',
    the(h('h2', {}, bai.hen ? 'Hẹn lịch ' + gio(lucMs()) : 'Đăng ngay'), h('p', { style: 'margin:0' }, con.length ? 'Làm lần lượt từng trang. App không tự đăng: bài chỉ lên khi bạn bấm đăng trên Facebook.' : 'Đã đánh dấu xong mọi trang.')),
    ...ds.map(p => {
      const n = noiDung(p.id), r = kq[p.id];
      if (xong(p.id)) return h('section', { class: 'the fb' }, dauFb(p, r), n.cm.trim() && nut('Chép bình luận', () => chep(n.cm.trim(), 'Đã chép bình luận.'), 'phu rong'));
      return h('section', { class: 'the fb', 'data-dang': p.id }, dauFb(p),
        h('div', { class: 'buoc' },
          n.msg.trim() && nut('Chép nội dung', () => chep(n.msg.trim(), 'Đã chép nội dung của ' + p.name + '.'), 'phu rong'),
          ...(chia ? Array.from({ length: Math.ceil(anh.length / 10) }, (_, k) => nut(anh.length > 10 ? 'Chia sẻ ảnh ' + (k * 10 + 1) + ' đến ' + Math.min(anh.length, k * 10 + 10) : 'Chia sẻ ' + anh.length + ' ảnh', () => navigator.share({ files: tepAnh().slice(k * 10, k * 10 + 10) }).catch(x => { if (x.name !== 'AbortError') bao('Máy không chia sẻ được bộ ảnh này. Hãy bấm Tải ảnh.'); }), 'phu rong', { 'data-ten': 'Chia sẻ ảnh' })) : []),      // Android chỉ nhận 10 file mỗi lần
          anh.length > 0 && nut('Tải ' + anh.length + ' ảnh', taiAnhVe, 'phu rong', { 'data-ten': 'Tải ảnh' }),
          h('a', { class: 'nut phu rong', 'data-ten': 'Mở Business Suite', href: BS + 'composer', target: '_blank', rel: 'noopener' }, 'Mở Business Suite'),
          h('p', { class: 'goiy' }, 'Trong Business Suite: chọn đúng trang ' + p.name + ', dán nội dung, thêm ảnh' + (bai.hen ? ', đặt lịch ' + gio(lucMs()) + '.' : ', rồi bấm đăng.') + (n.cm.trim() ? ' Bài lên rồi mới dán bình luận.' : '')),
          n.cm.trim() && nut('Chép bình luận', () => chep(n.cm.trim(), 'Đã chép bình luận.'), 'phu rong'),
          nut(bai.hen ? 'Đã hẹn xong' : 'Đã đăng xong', () => lamXong(p), 'rong')));
    }),
    h('div', { class: 'hang' }, con.length ? nut('Quay lại kiểm tra', veKiem, 'phu') : [nut('Soạn bài mới', baiMoi, ''), nut('Xem lịch', () => { baiMoi(); veLich(true); }, 'phu')]));
}
/** AI khi tự bấm đăng: app viết sẵn yêu cầu, người dùng dán sang Gemini rồi dán kết quả về. */
function aiTay() {
  const o = bai.aiO, T = window.TKUP_TAY, ds = bai.trang.map(id => toi.pages.find(p => p.id === id)), coAnh = o.anh && anh.length > 0;
  const nhac = T.loiNhac(o, ds.map(p => p.name), coAnh), ra = h('textarea', { id: 'aiRa', 'data-ten': 'Kết quả AI', placeholder: 'Dán toàn bộ câu trả lời của Gemini vào đây' }), loi = h('p', { class: 'loi', role: 'alert' });
  moLop('Viết bằng Gemini',
    h('p', {}, 'Chép yêu cầu, mở Gemini rồi dán vào' + (coAnh ? ', đính kèm ảnh của bài' : '') + '. Gemini viết xong thì chép câu trả lời và dán về đây.'),
    h('div', { class: 'hang' }, nut('Chép yêu cầu', () => chep(nhac, 'Đã chép yêu cầu.'), ''), h('a', { class: 'nut phu', 'data-ten': 'Mở Gemini', href: 'https://gemini.google.com/app', target: '_blank', rel: 'noopener' }, 'Mở Gemini')),
    h('div', { 'data-ai': '1' }, h('label', { class: 'nhan', for: 'aiRa' }, 'Câu trả lời của Gemini'), ra), loi,
    nut('Đưa vào bài', () => {
      const kqA = T.tach(ra.value, ds.length); if (!kqA) { loi.textContent = ra.value.trim() ? 'Câu trả lời thiếu bài của một số trang. Hãy chép lại toàn bộ câu trả lời.' : 'Hãy dán câu trả lời của Gemini.'; return; }
      if (ds.some(p => kq[p.id])) { loi.textContent = 'Bài này đã đăng ở một số trang. Hãy tạo bài mới.'; return; }
      const nguon = o.tin + '\n' + o.them, bs = kqA.map(b => ({ msg: T.lienKet(b.msg, nguon), cm: T.lienKet(b.cm, nguon) }));
      bai.truoc = { msg: bai.msg, cm: bai.cm, rieng: bai.rieng }; sua('msg', bs[0].msg); bai.cm = bs[0].cm; bai.rieng = {};
      if (ds.length > 1) ds.forEach((p, i) => { bai.rieng[p.id] = bs[i]; });
      bai.ai = { rieng: ds.length > 1, ok: false, so: [...new Set(bs.flatMap((b, i) => T.soLa((b.msg + '\n' + b.cm).split(ds[i]?.name || '\n\n\n').join(' '), nguon)))], doc: [], thay: [] };
      luuNhap(); dongLop(); veSoan(); bao(bs.some(b => thieu(b.msg + b.cm)) ? 'Còn chỗ [CẦN BỔ SUNG], hãy điền trước khi đăng.' : 'Đã đưa vào bài. Hãy đọc và đối chiếu trước khi đăng.');
    }, 'vang rong'));
}

/* ---------- PIN: phiên đăng nhập được mã hóa bằng PIN trên máy ---------- */
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function khoa(pin, muoi) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: muoi, iterations: 310000 }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function catPhien(pin) {
  const s = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await khoa(pin, s), new TextEncoder().encode(JSON.stringify(phien)));
  kho.set('phien', { s: b64(s), iv: b64(iv), c: b64(c), sai: 0, e: phien.expires });
}
async function moPhien(pin) {
  const p = kho.get('phien');
  if (!p) return 0;
  try {
    const c = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(p.iv) }, await khoa(pin, un64(p.s)), un64(p.c));
    kho.set('phien', { ...p, sai: 0 });
    return JSON.parse(new TextDecoder().decode(c));
  } catch { p.sai++; kho.set('phien', p.sai >= 5 ? null : p); return 5 - p.sai; }
}
function quenPhien() { tay = false; kho.set('cheTay', null); phien = null; toi = null; lich = null; ngoai = {}; lanLich++; dangLich = false; kho.set('phien', null); }

/* ---------- Màn hình cửa: đăng nhập, mã 6 số, PIN ---------- */
function cua(ten, ...con) {
  man = ten; ghi('Mở ' + ten); tabCu = -1;
  app.replaceChildren(h('main', { class: 'cua' }, hinh(HINH.dai), h('img', { src: 'logo.svg', alt: 'TKUP' }), ...con));
}
function oSo(ten, dai, fn, kin) {
  const i = h('input', { type: kin ? 'password' : 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: dai, 'aria-label': ten, 'data-ten': ten });
  i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, ''); if (i.value.length === dai && !i.disabled) { i.disabled = true; fn(i.value, i); } });
  setTimeout(() => i.focus(), 50);
  return i;
}
function veDangNhap(loi) {
  const cho = kho.get('cho');
  const dungCho = cho && Date.now() - cho.t < 600000;
  cua('Đăng nhập', h('h1', {}, 'TKUP Post'),
    h('p', { class: 'goiy' }, 'Tài khoản Facebook quản lý trang nào, bạn sẽ thấy trang đó.'),
    loi && h('p', { class: 'loi', role: 'alert' }, loi),
    h('div', { style: 'margin-top:22px' }, nut('Đăng nhập bằng Facebook', batDau, 'vang rong')),
    h('div', { style: 'margin-top:12px' }, nut('Dùng ngay, tự bấm đăng', vaoTay, 'phu rong')),
    h('p', { class: 'goiy' }, 'Chưa nối được Facebook vẫn dùng được: app soạn bài, chỉnh ảnh và giữ lịch, bạn tự bấm đăng.'),
    dungCho && h('button', { class: 'lk', type: 'button', 'data-ten': 'Nhập mã 6 số', onclick: () => veMa() }, 'Tôi có mã 6 số'),
    h('p', { class: 'goiy' }, 'Mật khẩu nhập trên trang của Facebook. TKUP Post không thấy và không lưu mật khẩu.'));
}
async function batDau(e) {
  const b = e.currentTarget; b.disabled = true; viec = 'Đăng nhập';
  if (!CF.api && !DEMO) { bao('App chưa được nối với máy chủ. Xem HUONG_DAN.md, bước 5.'); b.disabled = false; return; }
  try {
    const d = await goi('loginStart');
    kho.set('cho', { state: d.state, secret: d.secret, t: Date.now() });
    if (DEMO) return window.TKUP_DEMO.dangNhap(d);
    if (new URL(d.url).hostname !== 'www.facebook.com') throw new Loi({ code: 'URL', msg: 'Địa chỉ đăng nhập không hợp lệ.' });
    veMa(); location.assign(d.url);
  } catch (x) { b.disabled = false; loiViec(x, 'Đăng nhập bằng Facebook'); }
}
function veMa(loi) {
  cua('Nhập mã đăng nhập', h('h1', {}, 'Nhập mã 6 số'),
    h('p', { class: 'goiy' }, 'Sau khi đồng ý trên Facebook, nếu trang đó hiện mã 6 số thì gõ mã vào đây.'),
    oSo('Mã 6 số', 6, async (v, i) => {
      i.disabled = true; const c = kho.get('cho') || {};
      try { const d = await goi('loginClaim', { state: c.state, secret: c.secret, code6: v }); phien = d.session; kho.set('cho', null); veTaoPin(); }
      catch (x) { veMa(x.message); if (x.code !== 'CODE') loiViec(x, 'Mã 6 số'); }
    }),
    loi && h('p', { class: 'loi', role: 'alert' }, loi),
    h('button', { class: 'lk', type: 'button', onclick: () => veDangNhap() }, 'Quay lại'));
}
async function veTuFacebook(q) {
  history.replaceState(null, '', location.pathname + (DEMO ? '?demo=1' : ''));
  if (q.get('error')) return veDangNhap('Bạn đã hủy đăng nhập trên Facebook.');
  cua('Hoàn tất đăng nhập', h('h1', {}, 'Đang lấy danh sách trang'), h('p', { class: 'goiy' }, 'Việc này mất vài giây.'));
  const c = kho.get('cho'), cung = c && c.state === q.get('state');
  try {
    const d = await goi('loginFinish', { code: q.get('code'), state: q.get('state'), secret: cung ? c.secret : '' });
    if (d.session) { phien = d.session; kho.set('cho', null); return veTaoPin(); }
    cua('Mã 6 số', h('h1', {}, 'Mã của bạn'), h('p', { class: 'ma' }, d.code6),
      h('p', {}, 'Mở lại app TKUP Post trên màn hình chính và gõ mã này. Mã dùng được trong 10 phút.'),
      h('p', { class: 'goiy' }, 'Chỉ gõ mã vào app của chính bạn. Không gửi mã cho ai, kể cả người vừa gửi bạn đường link.'));
  } catch (x) { veDangNhap(x.message); loiViec(x, 'Hoàn tất đăng nhập'); }
}
function veTaoPin(truoc, loi) {
  cua(truoc ? 'Nhập lại PIN' : 'Tạo PIN', h('h1', {}, truoc ? 'Nhập lại mã PIN' : 'Tạo mã PIN 6 số'),
    h('p', { class: 'goiy' }, 'PIN dùng để mở app trên máy này trong 30 ngày.'),
    oSo('Mã PIN', 6, async v => {
      if (!truoc) return veTaoPin(v);
      if (v !== truoc) return veTaoPin(null, 'Hai lần nhập chưa giống nhau. Hãy tạo lại.');
      if (!phien) return veDangNhap('Phiên đăng nhập chưa xong. Hãy đăng nhập lại.');
      await catPhien(v); vao();
    }, true),
    loi && h('p', { class: 'loi', role: 'alert' }, loi));
}
function vePin(loi) {
  cua('Mở khóa PIN', h('h1', {}, 'Nhập mã PIN'),
    oSo('Mã PIN', 6, async (v, i) => {
      i.disabled = true; const r = await moPhien(v);
      if (typeof r === 'object') { phien = r; return vao(); }
      if (r <= 0) return veDangNhap('Sai PIN 5 lần nên app đã đăng xuất. Đăng nhập lại Facebook để tạo PIN mới.');
      vePin('PIN chưa đúng. Còn ' + r + ' lần thử.');
    }, true),
    loi && h('p', { class: 'loi', role: 'alert' }, loi),
    h('button', { class: 'lk', type: 'button', onclick: () => { if (confirm('Đăng nhập lại Facebook để tạo PIN mới?')) { quenPhien(); veDangNhap(); } } }, 'Quên PIN'));
}
async function vao() {
  cua('Tải trang', h('h1', {}, 'Đang mở'));
  try {
    toi = await goi('me');
    // App bị tắt giữa lúc gửi: lấy lại kết quả từng trang của đúng bài nháp này.
    if (bai.daGui) for (const j of await goi('jobs')) if (j.id === bai.id + '_' + j.pageId) kq[j.pageId] = dat(TT[j.st] ? (j.st === 'sending' ? 'unknown' : j.st) : 'error', { link: j.link, loi: j.err });
    bai.trang = bai.trang.filter(id => toi.pages.some(p => p.id === id && p.canPost)); const roi = xongHet(); roi || nhapBan() || Object.keys(kq).length ? veSoan() : veNha(true); guiCho();
    if (roi) bao('Bài trước đã gửi xong. Xem ở mục Lịch.');
    else if (Object.keys(kq).length) { bao('Bài này đang gửi dở. Bấm Kiểm tra từng trang để xem.'); } else if (bai.soAnh && !anh.length) bao('Nháp trước có ' + bai.soAnh + ' ảnh. Hãy chọn lại ảnh.');
  }
  catch (x) { if (phien) { cua('Lỗi kết nối', h('h1', {}, 'Chưa mở được'), h('p', { class: 'loi' }, x.message), nut('Thử lại', vao, 'vang rong')); } }
}

/* ---------- Khung chính ---------- */
let tabCu = -1;
function khung(ten, muc, ...con) {
  const moi = man !== ten; man = ten; if (moi) ghi('Mở ' + ten);
  const so = ['Trang chủ', 'Soạn bài', 'Lịch', 'Tài khoản'].indexOf(muc), vet = h('span', { class: 'vet', style: '--i:' + (tabCu < 0 ? so : tabCu) });
  const tab = (t, fn) => h('button', { type: 'button', class: 'tab', 'data-ten': 'Tab ' + t, 'aria-current': t === muc && 'page', disabled: dangGui, onclick: fn }, hinh(HINH[t]), t);
  app.replaceChildren(
    h('header', { class: 'dau' }, hinh(HINH.song), h('img', { src: 'logo.svg', alt: '' }), h('div', {}, h('h1', {}, ten), h('small', {}, (DEMO ? 'BẢN MẪU, KHÔNG ĐĂNG THẬT · ' : '') + toi.name))),
    h('main', { class: 'than' + (moi ? ' vao' : '') }, ...con),
    h('div', { class: 'day' }, h('nav', { 'aria-label': 'Mục chính' }, vet, tab('Trang chủ', () => veNha(true)), tab('Soạn bài', veSoan), tab('Lịch', () => { locLich = { ...LOC0, trang: locLich.trang }; veLich(true); }), tab('Tài khoản', veTk))));
  app.querySelectorAll('textarea').forEach(cao);
  if (moi) scrollTo(0, 0);
  if (tabCu !== so) requestAnimationFrame(() => vet.style.setProperty('--i', so));
  tabCu = so;
}
const the = (...c) => h('section', { class: 'the' }, ...c);

/* ---------- Soạn bài ---------- */
function veSoan() {
  if (xongHet()) return baiMoi();
  viec = 'Soạn bài';
  const luoi = h('div', { class: 'anh' });
  const veAnh = () => { if ($('#hangAnh')) $('#hangAnh').hidden = !anh.length; luoi.replaceChildren(...anh.map((a, i) => h('div', {}, h('button', { type: 'button', class: 'mo', 'aria-label': 'Chỉnh ảnh ' + (i + 1), 'data-ten': 'Chỉnh ảnh', onclick: () => moChinh(i) }, h('img', { src: a.url, alt: 'Ảnh ' + (i + 1) })), a.sua && h('i', { class: 'daSua' }, a.sua === 'ptk' ? 'PhotoTK' : 'Đã chỉnh'),
    h('button', { type: 'button', 'aria-label': 'Bỏ ảnh ' + (i + 1), 'data-ten': 'Bỏ ảnh', class: 'bo1', onclick: () => { URL.revokeObjectURL(a.url); anh.splice(i, 1); sua('soAnh', anh.length); veAnh(); xemTruoc(); } }, h('span', {}, '×'))))); };
  capNhatAnh = () => { veAnh(); xemTruoc(); };
  veAnh();
  const nhacAnh = bai.soAnh && !anh.length ? h('p', { class: 'goiy' }, 'Nháp trước có ' + bai.soAnh + ' ảnh, cần chọn lại. ', nut('Đăng không ảnh', e => { sua('soAnh', 0); e.currentTarget.parentNode.remove(); }, 'phu nho')) : null;
  const chonAnh = h('input', { id: 'chonAnh', type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: async e => {
    const chonLai = bai.daGui && bai.soAnh && !anh.length;      // mở lại app rồi chọn lại ảnh cũ: vẫn là bài đang gửi dở
    for (const f of [...e.target.files]) {
      if (anh.length >= 30) { bao('Mỗi bài tối đa 30 ảnh.'); break; }
      try { const b = await nhoAnh(f, 2048, 3.6e6); anh.push({ b, goc: b, url: URL.createObjectURL(b), id: {} }); veAnh(); xemTruoc(); }
      catch { bao('Không đọc được ảnh ' + f.name + '. Hãy đổi sang JPG.'); }
    }
    if (chonLai) { bai.soAnh = anh.length; luuNhap(); } else sua('soAnh', anh.length);
    e.target.value = '';
    if (lop.querySelector('[data-ai]')) moAi();
  } });
  const docLuc = () => bai.luc ? 'Bài sẽ lên lúc ' + gio(Date.parse(bai.luc + ':00+07:00')) : '';
  const lucDoc = h('p', { style: 'margin:10px 0 0;font-weight:700', 'aria-live': 'polite' }, docLuc());
  const lucO = h('input', { type: 'datetime-local', id: 'luc', 'data-ten': 'Giờ hẹn', value: bai.luc, onchange: e => { sua('luc', e.target.value); lucDoc.textContent = docLuc(); xemTruoc(); } });
  const lucKhoi = h('div', { hidden: !bai.hen }, h('label', { class: 'nhan', for: 'luc' }, 'Giờ đăng (giờ Việt Nam)'), lucO, lucDoc, h('p', { class: 'goiy' }, 'Từ ' + (tay ? 30 : 12) + ' phút đến 29 ngày kể từ bây giờ.'));
  const che = (t, v) => h('button', { type: 'button', 'data-ten': t, 'aria-pressed': String(bai.hen === v), onclick: e => { sua('hen', v); lucKhoi.hidden = !v; [...e.currentTarget.parentNode.children].forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget))); } }, t);
  const gon = toi.pages.length > 6 && !moTrang, hienT = gon ? toi.pages.filter((p, i) => i < 4 || bai.trang.includes(p.id)) : toi.pages;
  const duoc = toi.pages.filter(p => p.canPost);
  khung('Soạn bài', 'Soạn bài', h('div', { class: 'hai' }, h('div', {},
    the(h('div', { class: 'tren' }, h('h2', {}, 'Đăng lên trang'), duoc.length > 1 && h('button', { type: 'button', class: 'lkx', 'data-ten': 'Chọn tất cả trang', onclick: () => { bai.trang = duoc.every(p => bai.trang.includes(p.id)) ? [] : duoc.map(p => p.id); moTrang = true; luuNhap(); veSoan(); } }, duoc.every(p => bai.trang.includes(p.id)) ? 'Bỏ chọn hết' : 'Chọn tất cả')),
      h('div', { class: 'luoiTrang' }, ...(toi.pages.length ? hienT.map(nutTrang) : [h('p', {}, 'Tài khoản này chưa có trang nào. Vào Tài khoản, bấm Tải lại danh sách trang, hoặc đăng nhập lại và chọn đủ trang.')])),
      gon && hienT.length < toi.pages.length && h('button', { type: 'button', class: 'lkx rong', onclick: () => { moTrang = true; veSoan(); } }, 'Xem đủ ' + toi.pages.length + ' trang')),
    the(h('h2', {}, 'Hình ảnh'), luoi, nhacAnh, chonAnh, h('button', { type: 'button', class: 'tha', 'data-ten': 'Thêm ảnh', onclick: () => chonAnh.click() }, hinh(HINH.anh), h('span', {}, 'Thêm ảnh')),
      h('div', { id: 'hangAnh', hidden: !anh.length, style: 'margin-top:12px' }, h('button', { type: 'button', class: 'nut phu rong', 'data-ten': 'Chỉnh hình', onclick: moChonCach }, hinh(HINH.dua), 'Chỉnh hình')), h('div', { id: 'ptk' })),
    bai.ai?.rieng ? the(h('h2', {}, 'Nội dung'), h('p', {}, 'AI đã viết mỗi trang một bài riêng. Bấm Kiểm tra từng trang để xem và sửa từng bài.'), h('div', { class: 'hang' }, nut('AI viết lại', moAi, 'phu', { 'data-ten': 'AI viết bài' }), nut('Dùng một bài chung', () => { if (!confirm('Dùng bài của trang đầu tiên cho mọi trang?')) return; Object.assign(bai, noiDung(bai.trang[0])); bai.rieng = {}; bai.ai.rieng = false; luuNhap(); veSoan(); }, 'phu')), veLai()) :
    the(h('div', { class: 'tren' }, h('label', { class: 'nhan dam', for: 'msg', style: 'margin:0' }, 'Nội dung'), h('button', { type: 'button', class: 'nut phu nho ai', 'data-ten': 'AI viết bài', onclick: moAi }, hinh(HINH.but), 'AI viết bài')),
      h('textarea', { id: 'msg', 'data-ten': 'Ô nội dung', placeholder: 'Dán hoặc viết nội dung bài', oninput: e => { bai.rieng = {}; if (!e.target.value.trim()) delete bai.ai; sua('msg', e.target.value); xemTruoc(); } }, bai.msg), veLai(),
      h('label', { class: 'nhan dam', style: 'margin-top:18px', for: 'cm' }, 'Bình luận đầu tiên'),
      h('textarea', { id: 'cm', class: 'ngan', 'data-ten': 'Ô bình luận', placeholder: 'Link đăng ký, thông tin liên hệ. Để trống nếu không cần.', oninput: e => { bai.rieng = {}; sua('cm', e.target.value); xemTruoc(); } }, bai.cm)),
    the(h('h2', {}, 'Thời gian'), h('div', { class: 'chon' }, che('Đăng ngay', false), che('Hẹn lịch', true)), lucKhoi),
    nut('Kiểm tra từng trang', () => { const l = loiSoan(); l ? bao(l) : veKiem(); }, 'rong')),
    h('aside', { class: 'truoc', 'aria-label': 'Xem trước' }, h('h2', {}, 'Xem trước'), h('div', { id: 'truoc' }))));
  xemTruoc(); vePtk();
}
let moTrang = false, capNhatAnh = () => {};
const chuCai = t => { const w = t.trim().split(/\s+/); return ((w[0]?.[0] || '') + (w.length > 1 ? w.at(-1)[0] : '')).toUpperCase(); };
/** Ảnh xếp như bài trên Facebook: tối đa 5 ô, ô cuối ghi số ảnh còn lại. */
const boAnh = () => anh.length > 0 && h('div', { class: 'bo n' + Math.min(5, anh.length) }, anh.slice(0, 5).map((a, i) => h('div', {}, h('img', { src: a.url, alt: 'Ảnh ' + (i + 1) }), i === 4 && anh.length > 5 && h('b', {}, '+' + (anh.length - 5)))));
const dauFb = (p, r) => h('div', { class: 'fbd' }, h('span', { class: 'av', 'aria-hidden': 'true' }, chuCai(p.name)), h('div', {}, h('h3', {}, p.name), h('small', {}, bai.hen && lucMs() ? gio(lucMs()) : 'Vừa xong')), r && h('span', { class: 'tt ' + r.lop }, r.chu));
/** Khung xem trước bên phải, chỉ hiện trên màn hình rộng. */
function xemTruoc() {
  const o = $('#truoc'); if (!o) return;
  const p = toi.pages.find(x => bai.trang.includes(x.id)) || { name: 'Trang của bạn' }, nd = noiDung(p.id);
  o.replaceChildren(h('section', { class: 'the fb' }, dauFb(p), h('p', { class: 'bai' }, nd.msg || 'Nội dung bài sẽ hiện ở đây.'), boAnh(), nd.cm.trim() && h('div', { class: 'fbc' }, h('span', { class: 'av nho', 'aria-hidden': 'true' }, chuCai(p.name)), h('p', {}, h('b', {}, p.name), h('br'), nd.cm))));
}
function nutTrang(p) {
  const co = () => bai.trang.includes(p.id);
  const note = !p.canPost ? 'Bạn chưa có quyền đăng bài' : !p.canComment ? 'Đăng được, chưa có quyền bình luận' : '';
  return h('button', { type: 'button', class: 'trang', 'data-id': p.id, 'data-ten': 'Chọn trang', disabled: !p.canPost, 'aria-pressed': String(co()), onclick: e => {
    bai.trang = co() ? bai.trang.filter(x => x !== p.id) : [...bai.trang, p.id]; luuNhap(); e.currentTarget.setAttribute('aria-pressed', String(co())); xemTruoc();
  } }, h('span', { class: 'o', 'data-c': chuCai(p.name), 'aria-hidden': 'true' }, '✓'), h('span', {}, h('b', {}, p.name), note && h('small', {}, note)));
}
const lucMs = () => bai.hen && bai.luc ? Date.parse(bai.luc + ':00+07:00') : 0;
function loiSoan() {
  if (!bai.msg.trim() && !anh.length) return 'Hãy nhập nội dung hoặc thêm ảnh.';
  if (!bai.trang.length) return 'Hãy chọn ít nhất một trang.';
  if (dangChinh) return 'Đang chỉnh ảnh, đợi vài giây.';
  if (bai.ptk) return 'PhotoTK chưa chỉnh xong ảnh. Đợi thêm, hoặc bấm Thôi chờ để dùng ảnh hiện tại.';
  if (bai.hen) { const t = lucMs(); if (!t) return 'Hãy chọn giờ đăng.'; if (t < Date.now() + (tay ? 30 : 12) * 60000) return 'Giờ hẹn phải cách bây giờ hơn ' + (tay ? 30 : 12) + ' phút.'; if (t > Date.now() + 29 * 864e5) return 'Chỉ hẹn được trong 29 ngày tới.'; }
  return '';
}
async function nhoAnh(f, canh, toiDa) {
  const url = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, canh / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    try { for (const q of [.92, .85, .75, .6]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size <= toiDa) return b; } }
    finally { c.width = c.height = 0; }      // trả bộ nhớ ngay, iPhone có ít
    throw new Error('Ảnh quá lớn');
  } finally { URL.revokeObjectURL(url); }
}
const doc64 = b => new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.onerror = j; f.readAsDataURL(b); });

/* ---------- Chỉnh hình: trên máy này hoặc qua PhotoTK ---------- */
const MOI = window.TKUP_ANH.MOI; let dangChinh = false;
const docAnh = async b => { const u = URL.createObjectURL(b), im = new Image(); im.src = u; try { await im.decode(); return im; } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); } };
/** Đổi ảnh của bài: ảnh tạm đã tải lên Facebook (nếu có) không còn đúng nữa. */
function thayAnh(a, b, sua1) { URL.revokeObjectURL(a.url); a.b = b; a.url = URL.createObjectURL(b); a.id = {}; a.sua = sua1; sua('soAnh', anh.length); }
async function xuatAnh(a, s) {
  const c = window.TKUP_ANH.chinh(await docAnh(a.goc), s, 2048);
  try { for (const q of [.92, .85, .75, .6]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size <= 3.6e6) return b; } } finally { c.width = c.height = 0; }
  throw new Error('Ảnh quá lớn');
}
const coChinh = s => s.tudong || s.sang || s.tp || s.am || s.ruc || s.da || s.xoay || s.tile;
async function chinhAnh(ds) {      // ds: [[ảnh, thông số]]
  if (dangChinh) return; dangChinh = true; let n = 0;
  try { for (const [a, s] of ds) { $('#bao').textContent = 'Đang chỉnh ảnh ' + (++n) + '/' + ds.length; clearTimeout(hen); const b = coChinh(s) ? await xuatAnh(a, s) : a.goc; if (anh.includes(a)) { a.ts = { ...s }; thayAnh(a, b, coChinh(s) ? 'may' : ''); } await new Promise(r => setTimeout(r)); } bao(ds.length > 1 ? 'Đã chỉnh xong ' + ds.length + ' ảnh.' : 'Đã chỉnh xong ảnh.'); }
  catch { bao('Không chỉnh được một ảnh. Ảnh gốc vẫn được giữ.'); }
  dangChinh = false; if (man === 'Soạn bài') capNhatAnh();
}
function moLop(ten, ...con) {
  const daCo = !!lop.querySelector('.man'); $('#bong').hidden = true; $('#bao').textContent = '';
  lop.replaceChildren(h('div', { class: 'man' + (daCo ? '' : ' moi'), onclick: e => { if (e.target === e.currentTarget) dongLop(); } }, h('div', { class: 'tam' + (daCo ? '' : ' moi'), role: 'dialog', 'aria-modal': 'true', 'aria-label': ten, onkeydown: e => { if (e.key === 'Escape') dongLop(); } },
    h('div', { class: 'tren' }, h('h2', {}, ten), h('button', { type: 'button', class: 'tron', 'aria-label': 'Đóng', onclick: dongLop }, hinh(HINH.dong))), ...con)));
}
const theChon = (ten, phu, fn, chinh) => h('button', { type: 'button', class: 'cach' + (chinh ? ' chinh' : ''), 'data-ten': ten, onclick: fn }, h('b', {}, ten), h('span', {}, phu));
function moChonCach() {
  ghi('Mở Chỉnh hình'); const rong = matchMedia('(min-width:1000px)').matches;
  const ptk = !tay && theChon('Gửi PhotoTK trên máy tính', 'Đều sáng, đều màu, làm đẹp da nhẹ bằng Photoshop. Máy tính có PhotoTK phải đang mở. App không cắt và không bỏ ảnh nào.', () => { dongLop(); guiPtk(); }, rong);
  const nhanh = theChon('Chỉnh nhanh cả bộ', 'Cân sáng, cân màu và mịn da nhẹ cho ' + anh.length + ' ảnh, làm ngay trên máy này.', () => { dongLop(); chinhAnh(anh.map(a => [a, { ...MOI, ...a.ts, tudong: true, da: a.ts?.da || 25 }])); }, !rong);
  moLop('Chỉnh hình', ...(rong ? [ptk, nhanh] : [nhanh, ptk]), theChon('Chỉnh từng ảnh', 'Tự kéo sáng, màu, cắt khung, xoay ảnh.', () => moChinh(0)),
    anh.some(a => a.sua) && theChon('Trả về ảnh gốc', 'Bỏ mọi phần đã chỉnh của cả bộ.', () => { if (!confirm('Bỏ mọi phần đã chỉnh?')) return; dongLop(); chinhAnh(anh.map(a => [a, { ...MOI }])); }));
}
async function moChinh(i) {
  const a = anh[i]; if (!a) return; ghi('Mở Chỉnh ảnh');
  let s = { ...MOI, ...a.ts }, im, hen1 = 0; try { im = await docAnh(a.goc); } catch { return bao('Không mở được ảnh này.'); }
  const xem = h('div', { class: 'xem' }), ve = () => { cancelAnimationFrame(hen1); hen1 = requestAnimationFrame(() => { const c = window.TKUP_ANH.chinh(im, s, 720); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Ảnh ' + (i + 1) + ' sau khi chỉnh'); xem.replaceChildren(c); }); };
  const goc = v => { cancelAnimationFrame(hen1); if (!v) return ve(); xem.replaceChildren(window.TKUP_ANH.chinh(im, { ...MOI, xoay: s.xoay, tile: s.tile, vt: s.vt }, 720)); };
  const thanh = (k, ten, min = -100) => h('label', { class: 'keo' }, h('span', {}, ten), h('input', { type: 'range', min, max: 100, step: 5, value: s[k], 'data-ten': ten, oninput: e => { s[k] = +e.target.value; e.target.nextSibling.textContent = s[k]; ve(); } }), h('output', {}, String(s[k])));
  const veLop = () => {
    const vt = h('label', { class: 'keo', hidden: !s.tile }, h('span', {}, 'Vị trí cắt'), h('input', { type: 'range', min: 0, max: 100, step: 2, value: s.vt, 'data-ten': 'Vị trí cắt', oninput: e => { s.vt = +e.target.value; ve(); } }), h('output', {}));
    moLop('Ảnh ' + (i + 1) + '/' + anh.length, xem,
      h('div', { class: 'hang' }, h('button', { type: 'button', class: 'nut phu nho', 'aria-pressed': String(s.tudong), 'data-ten': 'Tự động', onclick: () => { s.tudong = !s.tudong; if (s.tudong && !s.da) s.da = 25; veLop(); } }, s.tudong ? '✓ Tự động' : 'Tự động'),
        h('button', { type: 'button', class: 'nut phu nho', 'data-ten': 'Xem ảnh gốc', onpointerdown: () => goc(true), onpointerup: () => goc(false), onpointerleave: () => goc(false), onkeydown: e => { if (e.key === ' ') goc(true); }, onkeyup: () => goc(false) }, 'Giữ xem gốc'),
        h('button', { type: 'button', class: 'tron', 'aria-label': 'Xoay ảnh', 'data-ten': 'Xoay ảnh', onclick: () => { s.xoay = (s.xoay + 90) % 360; ve(); } }, hinh(HINH.xoay))),
      h('div', {}, thanh('sang', 'Sáng'), thanh('tp', 'Tương phản'), thanh('am', 'Ấm'), thanh('ruc', 'Màu đậm'), thanh('da', 'Mịn da', 0)),
      h('div', { class: 'chon', style: 'margin-bottom:0', role: 'group', 'aria-label': 'Cắt khung' }, ['', '1:1', '4:5', '16:9'].map(t => h('button', { type: 'button', 'data-ten': 'Khung ' + (t || 'gốc'), 'aria-pressed': String(s.tile === t), onclick: () => { s.tile = t; veLop(); } }, t || 'Không cắt'))), vt,
      i > 0 && h('button', { type: 'button', class: 'lkx', 'data-ten': 'Đưa ảnh lên đầu', onclick: () => { anh.splice(i, 1); anh.unshift(a); sua('soAnh', anh.length); dongLop(); capNhatAnh(); bao('Ảnh này đã là ảnh đầu tiên.'); } }, 'Đưa ảnh lên đầu'),
      h('div', { class: 'hang' }, anh.length > 1 && nut('Áp dụng cả bộ', () => { const { xoay, tile, vt: v, ...chung } = s; dongLop(); chinhAnh(anh.map(b => [b, b === a ? s : { ...MOI, ...b.ts, ...chung }])); }, 'phu'), nut('Xong', () => { dongLop(); chinhAnh([[a, s]]); }, '')));
    ve();
  };
  veLop();
}
/* PhotoTK: ảnh nằm chờ ở máy chủ, máy tính có PhotoTK lấy về chỉnh rồi trả lại. */
let henPtk = 0, ttPtk = null, ganPtk = false;
function vePtk() {
  const o = $('#ptk'); if (!o) return; if (!bai.ptk) return o.replaceChildren();
  const t = ttPtk, chu = !t ? 'Đang hỏi máy PhotoTK' : t.st === 'gui' ? 'Đang gửi ảnh ' + t.xong + '/' + bai.ptk.n + '. Giữ app mở.' : t.st === 'lam' ? 'PhotoTK đang chỉnh, xong ' + t.xong + '/' + bai.ptk.n + ' ảnh' : !t.may ? 'Máy tính PhotoTK chưa mở. Ảnh đang nằm chờ, mở máy là chạy.' : 'Đang xếp hàng ở máy PhotoTK';
  o.replaceChildren(h('div', { class: 'cho' }, h('p', { role: 'status' }, chu), nut('Thôi chờ', async () => { const lo = bai.ptk?.lo; delete bai.ptk; ttPtk = null; clearTimeout(henPtk); luuNhap(); vePtk(); if (lo) goi('ptkHuy', { lo }).catch(() => {}); }, 'phu nho')));
  if (!ganPtk && (!t || t.st !== 'gui')) { clearTimeout(henPtk); henPtk = setTimeout(hoiPtk, t ? 8000 : 300); }
}
async function guiPtk() {
  if (bai.ptk || dangChinh) return bao('Đang có một bộ ảnh chờ chỉnh.');
  const ds = [...anh], lo = crypto.randomUUID(); viec = 'Gửi ảnh cho PhotoTK'; ds.forEach((a, i) => { a.lo = lo + '/' + i; });
  bai.ptk = { lo, n: ds.length }; ttPtk = { st: 'gui', xong: 0 }; luuNhap(); vePtk();
  const con = () => bai.ptk?.lo === lo && phien;
  try {
    for (const [i, a] of ds.entries()) { if (!con()) return; const q = { lo, i, n: ds.length, data: await doc64(a.goc) }; await goi('ptkGui', q).catch(x => { if (['MANG', 'SERVER', 'BUSY'].includes(x.code)) return goi('ptkGui', q); throw x; }); if (!con()) return; ttPtk.xong = i + 1; vePtk(); }
    ttPtk = null; vePtk();
  } catch (x) { if (bai.ptk?.lo === lo) { delete bai.ptk; ttPtk = null; luuNhap(); vePtk(); } if (phien) loiViec(x, 'Gửi PhotoTK'); }
}
async function hoiPtk() {
  const p = bai.ptk; if (!p || !phien || ganPtk) return; ganPtk = true;
  try {
    const t = await goi('ptkXem', { lo: p.lo }); if (bai.ptk !== p) return;
    ttPtk = t;
    if (t.st === 'xong') {
      const moLai = !anh.length, ra = [];
      for (let i = 0; i < p.n; i++) { const a = anh.find(x => x.lo === p.lo + '/' + i); if (!a && !moLai) continue; const d = await goi('ptkLay', { lo: p.lo, i }); if (bai.ptk !== p) return; ra.push([a, await nhoAnh(new Blob([un64(d.data)], { type: 'image/jpeg' }), 2048, 3.6e6)]); }
      delete bai.ptk; ttPtk = null;
      for (const [a, b] of ra) if (a) { if (anh.includes(a)) { a.ts = null; thayAnh(a, b, 'ptk'); } } else anh.push({ b, goc: b, url: URL.createObjectURL(b), id: {}, sua: 'ptk' });
      if (moLai) sua('soAnh', anh.length); luuNhap(); bao('PhotoTK đã chỉnh xong ' + ra.length + ' ảnh.'); goi('ptkHuy', { lo: p.lo }).catch(() => {});
      if (man === 'Soạn bài' && !lop.firstChild) veSoan();
    } else if (t.st === 'loi') { delete bai.ptk; ttPtk = null; luuNhap(); loiViec(new Loi({ code: 'PTK', msg: 'PhotoTK chưa chỉnh được bộ này. Bạn có thể gửi lại hoặc chỉnh trên máy.', detail: t.err }), 'PhotoTK'); }
  } catch (x) { if (x.code === 'BAD' && bai.ptk === p) { delete bai.ptk; luuNhap(); bao('Bộ ảnh chờ PhotoTK không còn. Hãy gửi lại.'); } }
  finally { ganPtk = false; if (man === 'Soạn bài') vePtk(); }
}

/* ---------- AI viết bài từ thông tin và ảnh ---------- */
let aiLan = 0;
const veLai = () => bai.truoc && h('button', { type: 'button', class: 'lkx', 'data-ten': 'Lấy lại bài trước', onclick: () => { const t = bai.truoc; if (!t) return; delete bai.truoc; delete bai.ai; Object.assign(bai, t); sua('msg', t.msg); veSoan(); bao('Đã lấy lại bài trước khi AI viết.'); } }, 'Lấy lại bài trước khi AI viết');
function moAi() {
  ghi('Mở AI viết bài');
  if (!kho.get('aiOk')) return moLop('AI viết bài', h('div', { 'data-ai': '1' }, h('p', {}, 'AI dùng Gemini bản miễn phí của Google. Thông tin và ảnh bạn gửi có thể được Google dùng để cải thiện sản phẩm, và có thể có người xem.'), h('p', {}, 'Không gửi thông tin nội bộ, giấy tờ, số điện thoại cá nhân hay ảnh riêng tư. Bạn cần đủ 18 tuổi.')), nut('Tôi đồng ý, tiếp tục', () => { kho.set('aiOk', 1); moAi(); }, 'rong'));
  const o = bai.aiO || (bai.aiO = { tin: bai.ai ? '' : bai.msg, them: '', kieu: '', dai: 'vua', giong: '', anh: true }), giu = () => luuNhap();
  const nhom = (k, ten, ds) => h('div', {}, h('p', { class: 'nhan' }, ten), h('div', { class: 'chon', style: 'margin:0', role: 'group', 'aria-label': ten }, ds.map(([v, t]) => h('button', { type: 'button', 'data-ten': ten + ' ' + t, 'aria-pressed': String(o[k] === v), onclick: e => { o[k] = v; giu(); [...e.currentTarget.parentNode.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, t))));
  const viet = nut(bai.ai ? 'Viết lại' : 'Viết bài', chayAi, 'vang rong', { 'data-ten': 'Viết bài' }), n = Math.min(6, anh.length);
  moLop('AI viết bài',
    h('div', { 'data-ai': '1' }, h('label', { class: 'nhan', for: 'aiTin' }, 'Thông tin cho bài'), h('textarea', { id: 'aiTin', 'data-ten': 'Thông tin cho AI', placeholder: 'Sự kiện gì, ở đâu, lúc nào, ai tham gia, link đăng ký. Gạch đầu dòng cũng được.', oninput: e => { o.tin = e.target.value; giu(); } }, o.tin)),
    anh.length ? h('button', { type: 'button', class: 'trang', style: 'margin:0', 'data-ten': 'AI đọc ảnh', 'aria-pressed': String(o.anh), onclick: e => { o.anh = !o.anh; giu(); e.currentTarget.setAttribute('aria-pressed', String(o.anh)); } }, h('span', { class: 'o', 'data-c': '', 'aria-hidden': 'true' }, '✓'), h('span', {}, h('b', {}, 'Cho AI đọc ' + n + ' ảnh' + (anh.length > 6 ? ' đầu' : '')), h('small', {}, 'AI đọc chữ trong ảnh và mô tả hoạt động, không đoán tên người'))) : nut('Thêm ảnh cho AI đọc', () => $('#chonAnh')?.click(), 'phu rong'),
    nhom('kieu', 'Loại bài', [['', 'Tự chọn'], ['tin sự kiện', 'Sự kiện'], ['thông báo', 'Thông báo'], ['tuyển sinh', 'Tuyển sinh']]),
    nhom('giong', 'Giọng', [['', 'Theo trang'], ['trang trọng', 'Trang trọng'], ['gần gũi', 'Gần gũi']]),
    nhom('dai', 'Độ dài', [['ngan', 'Ngắn'], ['vua', 'Vừa'], ['dai', 'Dài']]),
    h('div', {}, h('label', { class: 'nhan', for: 'aiThem' }, 'Yêu cầu thêm'), h('textarea', { id: 'aiThem', class: 'ngan', 'data-ten': 'Yêu cầu thêm', placeholder: 'Ví dụ: nhấn vào học bổng, không dùng biểu tượng', oninput: e => { o.them = e.target.value; giu(); } }, o.them)),
    h('p', { id: 'aiLoi', class: 'loi', role: 'alert' }), viet);
}
async function chayAi() {
  if (tay) { const o = bai.aiO; if (!o.tin.trim() && !(o.anh && anh.length)) { $('#aiLoi').textContent = 'Hãy nhập thông tin hoặc thêm ảnh.'; return; } return aiTay(); }
  const o = bai.aiO, cu = bai, lan = ++aiLan, dung = o.anh ? anh.slice(0, 6) : [], loi = t => { if ($('#aiLoi')) $('#aiLoi').textContent = t; };
  if (!o.tin.trim() && !dung.length) return loi('Hãy nhập thông tin hoặc thêm ảnh.');
  if (bai.trang.some(id => kq[id] && kq[id].st !== 'error')) return loi('Bài này đã gửi rồi. Hãy tạo bài mới.');
  const nutV = lop.querySelector('[data-ten="Viết bài"]'), chu = nutV.textContent, con = () => lan === aiLan && bai === cu && phien && lop.querySelector('#aiTin'); nutV.disabled = true; loi(''); viec = 'AI viết bài';
  try {
    const gui = []; for (const [i, a] of dung.entries()) { nutV.textContent = 'Đang chuẩn bị ảnh ' + (i + 1) + '/' + dung.length; gui.push(await doc64(await nhoAnh(a.b, 1280, 9e5))); }
    const ds = [...bai.trang], ra = []; let doc = [];
    for (let i = 0; i < Math.max(1, ds.length); i += 5) { if (!con()) return; nutV.textContent = 'AI đang viết' + (ds.length > 5 ? ' ' + Math.min(i + 5, ds.length) + '/' + ds.length + ' trang' : '') + '. Giữ app mở'; const r = await goi('aiViet', { tin: o.tin, them: o.them, kieu: o.kieu, giong: o.giong, dai: o.dai, anh: gui, pages: ds.slice(i, i + 5) }); ra.push(...r.trang); if (!i) doc = r.anh; }
    if (!con()) return;
    bai.truoc = { msg: bai.msg, cm: bai.cm, rieng: bai.rieng }; const { msg, cm } = ra[0];
    sua('msg', msg); bai.cm = cm; bai.rieng = {}; if (ra.length > 1) ra.forEach(t => { bai.rieng[t.id] = { msg: t.msg, cm: t.cm }; });
    bai.ai = { rieng: ra.length > 1, ok: false, so: [...new Set(ra.flatMap(t => t.so))], doc: doc.map(a => a.chu).filter(Boolean), thay: doc.map(a => a.thay) };
    luuNhap(); dongLop(); veSoan(); bao(ra.some(t => thieu(t.msg + t.cm)) ? 'AI viết xong. Còn chỗ [CẦN BỔ SUNG], hãy điền trước khi đăng.' : 'AI viết xong. Hãy đọc và đối chiếu trước khi đăng.');
  } catch (x) { if (con()) { nutV.disabled = false; nutV.textContent = chu; loi(x.message); } if (phien) loiViec(x, 'AI viết bài', '', true); }
}
/** Bài do AI viết: phải có người đối chiếu rồi mới đăng được. */
const theDoiChieu = xem => bai.ai && h('section', { class: 'the doi' }, h('h2', {}, 'Đối chiếu bài AI viết'),
  bai.ai.so.length > 0 && h('p', {}, 'Số không có trong thông tin bạn nhập: ', h('b', {}, bai.ai.so.join(' · '))),
  bai.ai.doc.length > 0 && h('details', {}, h('summary', {}, 'Chữ AI đọc từ ảnh'), ...bai.ai.doc.map(t => h('p', {}, t))),
  h('button', { type: 'button', class: 'trang', style: 'margin:0', 'data-ten': 'Đã đối chiếu', disabled: dangGui, 'aria-pressed': String(bai.ai.ok), onclick: e => { bai.ai.ok = !bai.ai.ok; luuNhap(); e.currentTarget.setAttribute('aria-pressed', String(bai.ai.ok)); xem(); } }, h('span', { class: 'o', 'data-c': '', 'aria-hidden': 'true' }, '✓'), h('span', {}, h('b', {}, 'Tôi đã đối chiếu tên, ngày giờ, địa điểm và số liệu'))));

/* ---------- Kiểm tra từng trang và gửi ---------- */
const noiDung = id => ({ msg: bai.msg, cm: bai.cm, ...bai.rieng[id] });
const thieu = t => /\[\s*CẦN BỔ SUNG/i.test(t.normalize('NFC'));
const xong = id => ['posted', 'scheduled', 'canceled'].includes(kq[id]?.st);
function veKiem() {
  viec = (bai.hen ? 'Hẹn lịch' : 'Đăng ngay') + ' bài ' + (anh.length ? anh.length + ' ảnh' : 'chữ') + ' lên ' + bai.trang.length + ' trang';
  const ds = toi.pages.filter(p => bai.trang.includes(p.id)), con = ds.filter(p => !xong(p.id));
  const loiO = {};
  const kiemLai = () => { let hong = false; for (const p of con) { const n = noiDung(p.id), l = thieu(n.msg + n.cm) ? 'Còn chỗ [CẦN BỔ SUNG]. Điền đủ rồi mới đăng được.' : n.cm.trim() && !p.canComment ? 'Trang này chưa cho bạn quyền bình luận. Hãy xóa bình luận ở đây.' : !n.msg.trim() && !anh.length ? 'Trang này chưa có nội dung.' : ''; loiO[p.id].textContent = l; if (l) hong = true; } gui.disabled = hong || dangGui || !!(bai.ai && !bai.ai.ok); };
  const daThu = Object.keys(kq).length > 0;
  const gui = nut(daThu ? (tay ? 'Đăng tiếp ' + con.length + ' trang' : 'Gửi lại trang lỗi') : (bai.hen ? 'Hẹn lịch ' : 'Đăng ngay ') + ds.length + ' trang', () => { if (!tay) return guiHet(con); const l = kiemGui(); l ? bao(l) : veDang(); }, 'vang rong', { 'data-ten': daThu ? 'Gửi lại' : bai.hen ? 'Hẹn lịch' : 'Đăng ngay' });
  khung('Kiểm tra', 'Soạn bài',
    the(h('h2', {}, bai.hen ? 'Hẹn lịch' : 'Đăng ngay'), h('p', {}, bai.hen ? gio(lucMs()) : tay ? 'Bước sau bạn tự bấm đăng trên Facebook.' : 'Bài lên trang ngay sau khi bạn xác nhận.'), h('p', { style: 'margin:0' }, 'Trang: ' + ds.map(p => p.name).join(', '))),
    con.length > 0 && theDoiChieu(kiemLai),
    ...ds.map(p => {
      const n = noiDung(p.id), r = kq[p.id], khoaO = xong(p.id) || dangGui || (r && r.st === 'unknown');
      const o = (k, ten, l) => [h('label', { class: 'nhan', style: 'margin-top:12px', for: k + p.id }, ten), h('textarea', { id: k + p.id, class: l, 'data-ten': ten, readonly: khoaO, oninput: e => { bai.rieng[p.id] = { ...bai.rieng[p.id], [k]: e.target.value }; luuNhap(); kiemLai(); } }, n[k])];
      loiO[p.id] = h('p', { class: 'loi', role: 'alert' });
      return h('section', { class: 'the fb' }, dauFb(p, r),
        r?.loi && h('p', { class: 'loi' }, r.loi), ...o('msg', 'Nội dung', ''),
        boAnh(),
        ...o('cm', 'Bình luận đầu tiên', 'ngan'), loiO[p.id],
        r?.link && r.st === 'posted' && h('a', { class: 'nut phu nho', style: 'margin-top:10px', href: r.link, target: '_blank', rel: 'noopener' }, 'Mở bài trên Facebook'));
    }),
    h('div', { class: 'hang' }, con.length ? [nut('Sửa bài', veSoan, 'phu', { disabled: dangGui }), gui] : [nut('Soạn bài mới', baiMoi, ''), nut('Xem lịch', () => { baiMoi(); veLich(true); }, 'phu')]));
  kiemLai();
}
/** Bài trong ô soạn đã lên hết các trang: không còn là nháp nữa. */
const xongHet = () => bai.daGui && bai.trang.length > 0 && bai.trang.every(id => ['posted', 'scheduled', 'canceled'].includes(kq[id]?.st));
const nhapBan = () => (bai.msg.trim() || bai.aiO?.tin.trim() || bai.cm.trim() || anh.length || bai.soAnh) && !xongHet();
/** Đưa chữ của một bài trong Lịch về ô soạn. */
function soanLai(j) { anh.forEach(a => URL.revokeObjectURL(a.url)); anh = []; bai = { ...moi(), msg: j.msg, cm: j.cm, trang: [j.pageId], hen: j.st === 'scheduled' }; kq = {}; luuNhap(); }
function baiMoi() { anh.forEach(a => URL.revokeObjectURL(a.url)); anh = []; kq = {}; bai = moi(); luuNhap(); veSoan(); }

const TT = { posted: ['Đã đăng', 'ok'], scheduled: ['Đã hẹn lịch', ''], canceled: ['Đã xóa lịch', 'tat'], sending: ['Đang gửi', 'cho'], unknown: ['Cần kiểm tra lại', 'cho'], error: ['Bị lỗi', 'hong'] };
const dat = (st, them) => ({ st, chu: TT[st][0], lop: TT[st][1], ...them });
/** Tải 3 ảnh một lúc cho nhanh, giữ đúng thứ tự; ảnh lỗi mạng thì tự thử lại 1 lần. */
async function taiAnh(p, tien) {
  let i = 0, xongA = 0;
  const tho = async () => {
    while (i < anh.length) {
      const a = anh[i++];
      if (!a.id[p.id]) {
        const q = { pageId: p.id, scheduled: bai.hen, data: await doc64(a.b) };
        a.id[p.id] = (await goi('uploadPhoto', q).catch(x => { if (['MANG', 'NET'].includes(x.code)) return goi('uploadPhoto', q); throw x; })).id;
      }
      tien('đã tải ' + (++xongA) + '/' + anh.length + ' ảnh');
    }
  };
  try { await Promise.all([tho(), tho(), tho()]); }
  catch (x) { i = anh.length; if (['MANG', 'NET', 'SERVER'].includes(x.code)) throw new Loi({ code: 'ANH', msg: 'Chưa tải được ảnh do mạng yếu, bài chưa đăng. Hãy gửi lại.', detail: x.detail }); throw x; }
  return anh.map(a => a.id[p.id]);
}
/** Giữ màn hình sáng khi đang gửi, để điện thoại không tự khóa và ngắt mạng. */
let den = null;
async function giuSang() { try { den = await navigator.wakeLock?.request('screen'); } catch { den = null; } }
function thaSang() { den?.release?.().catch(() => {}); den = null; }
async function guiHet(ds) {
  if (dangGui) return;
  if (bai.soAnh && !anh.length) return bao('Bài này có ' + bai.soAnh + ' ảnh nhưng app đã mở lại. Bấm Sửa bài để chọn lại ảnh.');
  if (lucMs() && lucMs() < Date.now() + 660000) return bao('Giờ hẹn đã quá sát. Hãy bấm Sửa bài để chọn giờ khác.');
  if (!Object.keys(kq).length && !confirm((bai.hen ? 'Hẹn lịch ' + gio(lucMs()) : 'Đăng ngay') + ' lên:\n' + ds.map(p => '• ' + p.name).join('\n'))) return;
  dangGui = true; bai.daGui = true; luuNhap();
  await giuSang();
  for (const [i, p] of ds.entries()) {
    const n = noiDung(p.id); kq[p.id] = dat('sending'); veKiem(); ghi('Gửi 1 trang');
    const tien = t => { $('#bao').textContent = 'Trang ' + (i + 1) + '/' + ds.length + ': ' + t + '. Giữ app mở.'; clearTimeout(hen); };
    try {
      const ids = await taiAnh(p, tien);
      tien(bai.hen ? 'đang hẹn lịch' : 'đang đăng');
      const r = await goi('publish', { requestId: bai.id, pageId: p.id, message: n.msg, comment: n.cm, photos: ids, when: Math.floor(lucMs() / 1000) });
      if (r.msg !== n.msg.trim() || r.cm !== n.cm.trim()) bai.rieng[p.id] = { msg: r.msg, cm: r.cm };      // bài lên từ lần gửi trước: hiện đúng nội dung đã lên
      kq[p.id] = dat(r.st, { link: r.link, loi: r.st === 'posted' && n.cm.trim() && r.cst !== 'done' ? 'Bài đã lên. Bình luận chưa gửi được, máy chủ sẽ tự gửi lại.' : '' });
    } catch (x) {
      if (!phien) { dangGui = false; thaSang(); return; }
      // Mất mạng giữa chừng: bài có thể đã lên -> gửi lại cùng mã bài, máy chủ tự nhận ra.
      kq[p.id] = dat(['UNKNOWN', 'BUSY', 'MANG', 'SERVER', 'NET'].includes(x.code) ? 'unknown' : 'error', { loi: x.message });
      if (x.code === 'FB') anh.forEach(a => { delete a.id[p.id]; });      // lần sau tải ảnh lại từ đầu
      loiViec(x, bai.hen ? 'Hẹn lịch' : 'Đăng ngay', p.name, true);
    }
  }
  dangGui = false; thaSang(); lich = null; luuNhap(); veKiem();
  const hong = ds.filter(p => !xong(p.id)).length;
  bao(hong ? hong + ' trang chưa xong. Xem lý do rồi bấm gửi lại.' : bai.hen ? 'Đã hẹn lịch xong.' : 'Đã đăng xong.');
}

/* ---------- Trang chủ ---------- */
async function veNha(tai) {
  viec = 'Xem trang chủ';
  const ds = caLich(), can = ds.filter(j => canXem(j) || matLich(j)), sap = ds.filter(j => j.st === 'scheduled' && !quaGio(j)).sort((a, b) => a.when - b.when);
  const dong = (j, phu) => h('button', { type: 'button', class: 'dong', 'data-ten': 'Mở lịch', onclick: () => { locLich = { ...LOC0, trang: j.pageId, loai: j.st !== 'scheduled' || matLich(j) || quaGio(j) ? 'can' : 'hen' }; veLich(); } }, h('span', { class: 'av nho', 'aria-hidden': 'true' }, chuCai(j.page)), h('span', {}, h('b', {}, j.page), h('small', {}, phu), h('em', {}, j.msg.replace(/\s+/g, ' ').slice(0, 70) || 'Bài ảnh')));
  khung('Trang chủ', 'Trang chủ',
    h('section', { class: 'the chinh' }, h('h2', {}, nhapBan() ? 'Bạn đang soạn dở một bài' : 'Hôm nay đăng gì?'), nhapBan() && h('p', {}, (bai.msg.trim() || bai.aiO?.tin.trim() || 'Bài ảnh').replace(/\s+/g, ' ').slice(0, 90)), nut(nhapBan() ? 'Soạn tiếp' : 'Tạo bài', veSoan, 'vang rong'), nut('AI viết từ ảnh hoặc thông tin', () => { veSoan(); moAi(); }, 'mo2 rong')),
    loiLich && h('p', { class: 'loi' }, loiLich),
    can.length > 0 && the(h('h2', {}, 'Cần bạn xem lại'), ...can.slice(0, 3).map(j => dong(j, matLich(j) ? 'Không còn trong lịch của Facebook' : quaGio(j) ? 'Đã tới giờ, xem bài đã lên chưa' : j.cst === 'fail' && j.st === 'posted' ? 'Bình luận chưa gửi được' : TT[j.st]?.[0] || ''))),
    the(h('h2', {}, 'Sắp đăng'), ...(sap.length ? sap.slice(0, 3).map(j => dong(j, gio(j.when * 1000))) : [h('p', { class: 'goiy' }, lich ? 'Chưa có bài nào được hẹn.' : 'Đang tải')]), sap.length > 3 && nut('Xem cả ' + sap.length + ' bài', () => { locLich = { ...LOC0, loai: 'hen' }; veLich(); }, 'phu nho')),
    the(h('h2', {}, 'Trang của bạn'), ...toi.pages.map(p => { const cua = ds.filter(j => j.pageId === p.id), n = cua.filter(j => j.st === 'scheduled').length, cuoi = cua.filter(j => j.st === 'posted').sort((a, b) => (b.when || b.created / 1000) - (a.when || a.created / 1000))[0];
      return h('button', { type: 'button', class: 'dong', 'data-ten': 'Xem lịch trang', onclick: () => { locLich = { ...LOC0, trang: p.id }; veLich(); } }, h('span', { class: 'av nho', 'aria-hidden': 'true' }, chuCai(p.name)), h('span', {}, h('b', {}, p.name), h('small', {}, !p.canPost ? 'Bạn chưa có quyền đăng bài' : lich ? (n ? n + ' bài đang hẹn' : 'Chưa hẹn bài') + (cuoi ? ' · đăng gần nhất ' + gio(cuoi.when ? cuoi.when * 1000 : cuoi.created) : '') : ''))); })));
  if (tai) return taiLich();
}

/* ---------- Lịch ---------- */
const canXem = j => quaGio(j) || ['error', 'unknown'].includes(j.st) || (j.st === 'posted' && j.cst === 'fail');
const ngayVn = ms => new Date(ms).toLocaleDateString('en-CA', VN), lucCua = j => j.when ? j.when * 1000 : j.created;
const LOC0 = { loai: '', ngay: '', trang: '' }; let locLich = { ...LOC0 }, ngoai = {}, lanLich = 0, dangLich = false;
/** Bài đặt bằng app cộng với bài Facebook báo về từ mọi nguồn khác. */
const caLich = () => [...(lich || []), ...Object.values(ngoai).flatMap(x => x.ds)];
const matLich = j => !j.ngoai && ngoai[j.pageId]?.mat.includes(j.id);
/** Lấy bài của app trước cho nhanh, rồi hỏi Facebook từng nhóm trang. */
async function taiLich(moi) {
  const lan = ++lanLich, veLaiMan = () => { if (lan !== lanLich || !phien) return; if (man === 'Lịch') veLich(false); if (man === 'Trang chủ') veNha(false); };
  try { lich = await goi('jobs'); loiLich = ''; } catch (x) { if (!phien) return; loiLich = x.message; lich = lich || []; }
  if (lan !== lanLich || !phien) return; if (tay) return veLaiMan(); dangLich = true; veLaiMan();
  const ds = toi.pages.map(p => p.id); let doi = false;
  for (let i = 0; i < ds.length; i += 10) {
    const nhom = ds.slice(i, i + 10);
    try { const r = await goi('lichTrang', { pages: nhom, fresh: !!moi }); if (lan !== lanLich) return; r.forEach(x => { ngoai[x.pageId] = x.loi ? { ...x, ds: ngoai[x.pageId]?.ds || [], mat: [] } : x; }); doi = true; }
    catch (x) { if (!phien || lan !== lanLich) return; nhom.forEach(id => { ngoai[id] = { ds: ngoai[id]?.ds || [], mat: [], loi: x.message }; }); }
  }
  if (doi) try { const l = await goi('jobs'); if (lan === lanLich) lich = l; } catch { /* giữ bản vừa tải */ }      // giờ hẹn có thể vừa được cập nhật theo Facebook
  if (lan === lanLich) { dangLich = false; veLaiMan(); }
}
const LOC = [['', 'Tất cả', () => true], ['hen', 'Đã hẹn', j => j.st === 'scheduled' && !quaGio(j)], ['dang', 'Đã đăng', j => j.st === 'posted'], ['can', 'Cần xem', j => canXem(j) || matLich(j)]];
/** Từ 7 ngày trước đến 29 ngày tới. Chấm vàng: có bài hẹn. Chấm xanh: có bài đã đăng. */
function daiNgay(ds) {
  const co = {}; ds.forEach(j => { if (!['scheduled', 'posted'].includes(j.st)) return; const c = co[ngayVn(lucCua(j))] ||= { scheduled: 0, posted: 0 }; c[j.st]++; });
  return h('div', { class: 'ngay', role: 'group', 'aria-label': 'Chọn ngày', onscroll: e => { cuonNgay = e.target.scrollLeft; } }, Array.from({ length: 37 }, (_, k) => { const i = k - 7, t = Date.now() + i * 864e5, n = ngayVn(t), [, m, d] = n.split('-'), c = co[n];
    return h('button', { type: 'button', 'data-ten': 'Chọn ngày', 'aria-pressed': String(locLich.ngay === n), 'aria-label': gio(t).split(' ').slice(1).join(' ') + (c?.scheduled ? ', ' + c.scheduled + ' bài hẹn' : '') + (c?.posted ? ', ' + c.posted + ' bài đã đăng' : ''), onclick: () => { locLich = { ...locLich, loai: '', ngay: locLich.ngay === n ? '' : n }; veLich(false); } },
      h('small', {}, i ? new Date(t).toLocaleDateString('vi-VN', { ...VN, weekday: 'narrow' }) : 'Nay'), h('b', {}, String(+d)), h('span', { class: 'chamN' }, c?.scheduled > 0 && h('i', { class: 'co' }), c?.posted > 0 && h('i', { class: 'da' })), h('small', {}, +d === 1 || !k || !i ? 'Th' + +m : '\u00a0')); }));
}
let cuonNgay = 392, cuonTrang = 0;
/** Chọn xem một trang hoặc tất cả. */
const daiTrang = ds => toi.pages.length > 1 && h('div', { class: 'locTrang', role: 'group', 'aria-label': 'Chọn trang để xem lịch', onscroll: e => { cuonTrang = e.target.scrollLeft; } }, [{ id: '', name: 'Tất cả trang' }, ...toi.pages].map(p => { const n = ds.filter(j => j.st === 'scheduled' && (!p.id || j.pageId === p.id)).length;
  return h('button', { type: 'button', 'data-ten': 'Xem trang', 'data-id': p.id, 'aria-pressed': String(locLich.trang === p.id), onclick: () => { locLich = { ...locLich, trang: p.id }; veLich(false); } }, p.id && h('span', { class: 'av nho', 'aria-hidden': 'true' }, chuCai(p.name)), h('span', {}, h('b', {}, p.name), h('small', {}, n ? n + ' bài hẹn' : 'Chưa hẹn bài'))); }));
async function veLich(tai, moi) {
  viec = 'Xem lịch';
  if (locLich.trang && !toi.pages.some(p => p.id === locLich.trang)) locLich.trang = '';
  const tat = caLich(), cua = tat.filter(j => !locLich.trang || j.pageId === locLich.trang), hien = cua.filter(LOC.find(x => x[0] === locLich.loai)[2]).filter(j => !locLich.ngay || ngayVn(lucCua(j)) === locLich.ngay);
  const bac = j => canXem(j) || matLich(j) ? 0 : j.st === 'scheduled' ? 1 : 2;      // cần xem, rồi sắp đăng (gần nhất trước), rồi đã xong (mới nhất trước)
  hien.sort((a, b) => bac(a) - bac(b) || (bac(a) === 1 ? lucCua(a) - lucCua(b) : lucCua(b) - lucCua(a)));
  const loiT = toi.pages.filter(p => (!locLich.trang || p.id === locLich.trang) && ngoai[p.id]?.loi), con = toi.pages.filter(p => (!locLich.trang || p.id === locLich.trang) && ngoai[p.id]?.con);
  let ngayTruoc = '';
  khung('Lịch', 'Lịch', h('div', { class: 'tren', style: 'margin-bottom:12px' }, h('h2', { style: 'margin:0' }, 'Lịch của trang'), h('button', { type: 'button', class: 'tron', 'aria-label': 'Tải lại', 'data-ten': 'Tải lại lịch', onclick: () => veLich(true, true) }, hinh(HINH.tai))),
    loiLich && h('p', { class: 'loi' }, loiLich),
    tay && h('div', { class: 'the' }, h('p', {}, 'Đây là các bài bạn đã đánh dấu trên máy này. Bài người khác đăng hoặc hẹn thì xem trong Business Suite.'), h('a', { class: 'nut phu rong', 'data-ten': 'Mở lịch Business Suite', href: BS + 'content_calendar', target: '_blank', rel: 'noopener' }, 'Mở lịch Business Suite')), daiTrang(tat),
    daiNgay(cua), h('div', { class: 'loc' }, LOC.map(([k, t, f]) => { const n = cua.filter(f).length; return h('button', { type: 'button', 'data-ten': 'Lọc ' + t, 'aria-pressed': String(locLich.loai === k), onclick: () => { locLich = { ...locLich, loai: k, ngay: '' }; veLich(false); } }, t + (k && n ? ' ' + n : '')); })),
    dangLich && lich && h('p', { class: 'goiy', role: 'status' }, 'Đang lấy bài từ Facebook'),
    ...loiT.map(p => h('p', { class: 'loi' }, p.name + ': chưa lấy được bài từ Facebook. ' + ngoai[p.id].loi)),
    con.length > 0 && h('p', { class: 'goiy' }, con.map(p => p.name).join(', ') + ' có hơn 100 bài hẹn, app hiện 100 bài.'),
    ...(!lich ? [h('p', {}, 'Đang tải')] : hien.length ? hien.slice(0, 150).flatMap(j => { const n = bac(j) === 1 ? gio(lucCua(j)).split(' ').slice(1).join(' ') : ''; const dau = n && n !== ngayTruoc && h('h3', { class: 'dauNgay' }, n); ngayTruoc = n; return [dau, theBai(j)]; }) : [the(h('p', { style: 'margin:0' }, cua.length ? 'Không có bài nào ở mục này.' : 'Chưa có bài nào trên ' + (locLich.trang ? 'trang này' : 'các trang') + '.'))]));
  $('.ngay').scrollLeft = cuonNgay; if ($('.locTrang')) $('.locTrang').scrollLeft = cuonTrang;
  if (tai) return taiLich(moi);
}
function theBai(j) {
  const [chu, l] = quaGio(j) ? TT.unknown : TT[j.st] || [j.st, ''];
  const cm = { wait: j.st === 'scheduled' ? 'Bình luận sẽ gửi sau khi bài lên vài phút' : 'Bình luận đang chờ gửi', done: 'Đã gửi bình luận', fail: 'Bình luận chưa gửi được' }[['posted', 'scheduled'].includes(j.st) && j.cst];
  return the(h('div', { class: 'fbd' }, h('span', { class: 'av', 'aria-hidden': 'true' }, chuCai(j.page)), h('div', {}, h('h3', {}, j.page), h('small', {}, (j.when ? (j.st === 'posted' ? '' : 'Hẹn ') + gio(j.when * 1000) : gio(j.created)))), h('span', { class: 'tt ' + l }, chu)),
    h('p', { class: 'goiy' }, j.ngoai ? 'Đặt ngoài TKUP Post' : (j.photos ? j.photos + ' ảnh · ' : '') + j.by),
    quaGio(j) && h('p', { class: 'loi' }, 'Đã tới giờ hẹn. Mở trang xem bài đã lên chưa' + (j.cm ? ', rồi dán bình luận.' : '.')),
    matLich(j) && h('p', { class: 'loi' }, 'Lịch của Facebook không còn bài này, có thể ai đó đã xóa. Mở Business Suite để xem lại.'),
    h('p', { class: 'bai' }, j.msg.length > 220 ? j.msg.slice(0, 220) + '…' : j.msg || (j.ngoai ? 'Bài ảnh hoặc video, không có chữ' : '')),
    cm && h('p', { class: 'goiy' }, cm), (j.err || j.cerr) && h('p', { class: 'loi' }, j.err || j.cerr), j.cancelBy && h('p', { class: 'goiy' }, 'Người xóa: ' + j.cancelBy),
    h('div', { class: 'hang', style: 'margin-top:12px' },
      j.ngoai && j.st === 'scheduled' && h('a', { class: 'nut phu nho', href: 'https://business.facebook.com/latest/content_calendar?asset_id=' + encodeURIComponent(j.pageId), target: '_blank', rel: 'noopener' }, 'Mở Business Suite'),
      quaGio(j) && nut('Bài đã lên', async () => { await goi('tayGhi', { bai: { ...j, st: 'posted' } }); veLich(true); }, 'nho'),
      j.tay && j.cm && ['scheduled', 'posted'].includes(j.st) && nut('Chép bình luận', () => chep(j.cm, 'Đã chép bình luận.'), 'phu nho'),
      !j.ngoai && j.st === 'scheduled' && nut('Xóa lịch', e => xoaLich(j, e.currentTarget), 'xoa nho'),
      ['canceled', 'error'].includes(j.st) && nut('Soạn lại', () => { if (nhapBan() && !confirm('Ô soạn bài đang có bài khác. Thay bằng nội dung này?')) return; soanLai(j); veSoan(); }, 'phu nho'),
      j.st === 'posted' && j.link && h('a', { class: 'nut phu nho', href: j.link, target: '_blank', rel: 'noopener' }, 'Mở bài'),
      j.st === 'posted' && j.cst === 'fail' && nut('Gửi lại bình luận', async e => { e.currentTarget.disabled = true; try { await goi('retryComment', { id: j.id }); } catch (x) { loiViec(x, 'Gửi lại bình luận', j.page); } if (phien) veLich(true); }, 'nho')));
}
async function xoaLich(j, b) {
  const baiLuc = bai, cungBai = !bai.daGui && bai.msg.trim() === j.msg && bai.cm.trim() === j.cm, ban = nhapBan() && !cungBai;
  if (!confirm((tay ? 'Xóa bài này khỏi lịch trong app?\nLịch đã đặt trên Business Suite KHÔNG bị xóa theo, bạn cần xóa cả ở đó.\n' : 'Xóa lịch đăng này trên trang ' + j.page + '?\n') + (ban ? 'Ô soạn bài đang có bài khác nên được giữ nguyên. Muốn lấy lại chữ của bài này, bấm Soạn lại ở mục Lịch.' : 'Nội dung chữ được đưa lại vào ô soạn bài, ảnh cần chọn lại.'))) return;
  b.disabled = true; viec = 'Xóa lịch';
  try {
    await goi('cancel', { id: j.id });
    // Trong lúc chờ, người dùng có thể đã sang màn soạn và gõ bài khác: không ghi đè, không kéo về mục Lịch.
    const cu = cungBai && bai === baiLuc && bai.msg.trim() === j.msg, dua = cu || (!nhapBan() && !lop.firstChild);
    if (cu) { if (!bai.trang.includes(j.pageId)) { bai.trang.push(j.pageId); luuNhap(); } }      // xóa cùng một bài trên nhiều trang: gom các trang lại
    else if (dua) soanLai(j);
    if (dua && man === 'Soạn bài' && !lop.firstChild) veSoan();
    bao((tay ? 'Đã xóa lịch trong app. Nhớ xóa cả trên Business Suite.' : 'Đã xóa lịch.') + (dua ? ' Nội dung đang ở mục Soạn bài.' : ''));
  } catch (x) { loiViec(x, 'Xóa lịch', j.page); }
  if (!phien) return;
  if (man === 'Lịch') veLich(true); else { lich = null; if (man === 'Trang chủ') veNha(true); }
}

/* ---------- Tài khoản ---------- */
function veTk() {
  viec = 'Quản lý tài khoản';
  if (tay) return khung('Tài khoản', 'Tài khoản',
    the(h('h2', {}, 'Đang tự bấm đăng'), h('p', { style: 'margin:0' }, 'App soạn bài, chỉnh ảnh và giữ lịch. Bạn tự bấm đăng trên Facebook hoặc Business Suite. Nháp và lịch chỉ nằm trên máy này, xóa dữ liệu trình duyệt là mất.')),
    the(h('h2', {}, toi.pages.length + ' trang'), ...toi.pages.map(p => h('p', {}, p.name)), nut('Sửa danh sách trang', () => veTenTrang(), 'phu rong')),
    the(h('p', {}, 'Khi Facebook đã nối được, đăng nhập để app tự đăng. Danh sách trang và lịch trên máy này vẫn được giữ.'), nut('Về màn đăng nhập', () => { quenPhien(); veDangNhap(); }, 'phu rong')),
    h('p', { class: 'goiy' }, 'Phiên bản ' + CF.ver));
  khung('Tài khoản', 'Tài khoản',
    the(h('h2', {}, toi.name), h('p', { style: 'margin:0' }, 'Tự đăng xuất: ' + gio(toi.expires))),
    the(h('h2', {}, toi.pages.length + ' trang quản lý'), ...toi.pages.map(p => h('p', {}, p.name)),
      nut('Tải lại danh sách trang', async e => { e.currentTarget.disabled = true; try { toi = await goi('me', { fresh: true }); bao('Đã cập nhật danh sách trang.'); } catch (x) { loiViec(x, 'Tải lại danh sách trang'); } if (phien) veTk(); }, 'phu rong')),
    the(h('p', {}, 'Bài đã hẹn vẫn đăng và vẫn có bình luận sau khi bạn đăng xuất.'),
      h('div', { class: 'hang' }, nut('Đăng xuất máy này', () => ra('logout'), 'phu'), nut('Đăng xuất mọi máy', () => ra('logoutAll'), 'xoa'))),
    h('p', { class: 'goiy', id: 'khoe', role: 'status' }, 'Phiên bản ' + CF.ver));
  goi('khoe').then(k => ['Phiên bản ' + CF.ver, k.ver === CF.ver ? 'máy chủ chạy tốt' : 'máy chủ đang ở bản ' + k.ver + ', cần cập nhật', 'AI ' + (k.ai ? 'đã bật' : 'chưa bật'), 'máy PhotoTK ' + (k.ptk ? 'đang mở' : 'chưa mở')].join(' · '),
    x => 'Phiên bản ' + CF.ver + ' · ' + (x.code === 'MANG' ? 'chưa kết nối được máy chủ' : 'máy chủ cần cập nhật')).then(t => { if ($('#khoe')) $('#khoe').textContent = t; });
}
async function ra(a) {
  if (!confirm('Đăng xuất?')) return;
  try { await goi(a); } catch (x) { if (phien && a === 'logoutAll') return loiViec(x, 'Đăng xuất mọi máy'); }
  quenPhien(); anh = []; kq = {}; bai = moi(); kho.set('nhap', null); veDangNhap();
}

/* ---------- Bong bóng góp ý + tự ghi lỗi ---------- */
const mayTinh = () => navigator.userAgent.slice(0, 250) + ' | ' + innerWidth + 'x' + innerHeight + (matchMedia('(display-mode: standalone)').matches ? ' | app' : ' | trình duyệt');
const boiCanh = () => ({ screen: man, job: viec, time: new Date().toLocaleString('vi-VN', VN), ver: CF.ver, device: mayTinh(), crumbs: [...vet] });
async function guiGopY(f) {
  try { await goi('feedback', f); return true; }
  catch (x) { if (x.code === 'MANG' || x.code === 'SERVER') { const { shot, ...nho } = f; kho.set('gopy', [...(kho.get('gopy') || []), nho].slice(-20)); } return false; }
}
async function guiCho() { const q = kho.get('gopy') || []; kho.set('gopy', null); for (const f of q) await guiGopY(f); }
addEventListener('online', guiCho);
/** Lỗi do người dùng (thiếu nội dung, sai mã...) thì không ghi. */
function loiViec(x, viTri, trang = '', imLang) {
  if (!imLang) bao(x.message);
  ghi('Lỗi: ' + (x.code || 'APP'));
  if (['AUTH', 'CODE', 'BUSY', 'TIME', 'MISSING', 'EMPTY', 'LIMIT', 'LIVE', 'MAY', 'AI_HET', 'AI_CHUA', 'PHOTO'].includes(x.code)) return;
  guiGopY({ ...boiCanh(), auto: true, target: viTri, page: trang, error: (x.code || 'APP') + ': ' + x.message + (x.detail ? ' — ' + x.detail : '') });
}
let soLoi = 0;
const loiApp = m => { if (soLoi++ < 5) guiGopY({ ...boiCanh(), auto: true, target: 'Mã nguồn app', error: String(m).slice(0, 500) }); };
addEventListener('error', e => { if (e.message) loiApp(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
addEventListener('unhandledrejection', e => loiApp(e.reason?.stack || e.reason));
document.addEventListener('click', e => { const t = e.target.closest?.('[data-ten]'); if (t && !t.closest('#lop')) ghi('Bấm ' + t.dataset.ten); }, true);

function dongLop() { aiLan++; lop.replaceChildren(); $('#bong').hidden = false; }
function moGopY(f = { kind: 'Báo lỗi', desc: '', target: '', shot: null }) {
  const bc = f.bc || (f.bc = boiCanh()); $('#bong').hidden = true; $('#bao').textContent = '';
  const loai = ['Báo lỗi', 'Góp ý', 'Muốn thêm'].map(t => h('button', { type: 'button', 'aria-pressed': String(f.kind === t), onclick: () => { f.kind = t; moGopY(f); } }, t));
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async e => { try { f.shot = await nhoAnh(e.target.files[0], 1400, 1e6); } catch { bao('Không đọc được ảnh này.'); } moGopY(f); } });
  const dong = (a, b) => b ? [h('dt', {}, a), h('dd', {}, b)] : [];
  const gui = nut('Gửi góp ý', async () => {
    if (!f.desc.trim()) return bao('Hãy ghi vài chữ mô tả.');
    gui.disabled = true;
    const ok = await guiGopY({ ...bc, kind: f.kind, desc: f.desc, target: f.target, shot: f.shot ? await doc64(f.shot) : '' });
    dongLop(); bao(ok ? 'Đã nhận góp ý. Cảm ơn bạn.' : 'Chưa gửi được. App giữ lại phần chữ và gửi sau khi có mạng.');
  });
  const moi = !lop.querySelector('.man') && !f.daMo; f.daMo = true;
  const tam = h('div', { class: 'tam' + (moi ? ' moi' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Góp ý', onkeydown: e => { if (e.key === 'Escape') dongLop(); } },
    h('div', { class: 'tren' }, h('h2', {}, 'Góp ý cho TKUP Post'), h('button', { type: 'button', class: 'tron', 'aria-label': 'Đóng', onclick: dongLop }, hinh(HINH.dong))),
    h('div', { class: 'chon', style: 'margin-bottom:0' }, loai),
    h('div', {}, h('label', { class: 'nhan', for: 'gy' }, 'Bạn gặp chuyện gì?'), h('textarea', { id: 'gy', class: 'ngan', oninput: e => { f.desc = e.target.value; } }, f.desc)),
    h('div', { class: 'hang' }, nut(f.target ? 'Chỉ lại vị trí' : 'Chỉ vị trí', () => chiViTri(f), 'phu nho'), nut(f.shot ? 'Đổi ảnh' : 'Kèm ảnh chụp', () => file.click(), 'phu nho'), file),
    h('details', { open: !!(f.target || f.shot) }, h('summary', {}, 'Thông tin gửi kèm'), h('dl', {}, ...dong('Màn hình', bc.screen), ...dong('Vị trí', f.target), ...dong('Giờ', bc.time), ...dong('Công việc', bc.job), ...dong('Ảnh', f.shot && 'Có 1 ảnh'), ...dong('Phiên bản', bc.ver), ...dong('Thiết bị', bc.device), ...dong('Thao tác', bc.crumbs.slice(-6).join(' → ')))),
    gui);
  gui.classList.add('rong');
  lop.replaceChildren(h('div', { class: 'man' + (moi ? ' moi' : ''), onclick: e => { if (e.target === e.currentTarget) dongLop(); } }, tam)); $('#gy').focus();
}
function chiViTri(f) {
  const phu = h('div', { class: 'chi', onclick: e => {
    phu.remove(); const t = document.elementFromPoint(e.clientX, e.clientY), g = t?.closest('[data-ten]');
    const ten = g ? g.dataset.ten : t?.closest('.the')?.querySelector('h2,h3,.nhan')?.textContent || t?.tagName.toLowerCase() || '';
    f.target = ten + ' (' + Math.round(e.clientX / innerWidth * 100) + '% ngang, ' + Math.round(e.clientY / innerHeight * 100) + '% dọc)'; moGopY(f);
  } }, h('p', {}, 'Chạm vào chỗ bị lỗi'));
  lop.replaceChildren(phu);
}
function bongBong() {
  const p = kho.get('bong') || { x: 1, y: 1 };
  const b = h('button', { id: 'bong', type: 'button', 'aria-label': 'Góp ý hoặc báo lỗi' });
  b.append(hinh(net('<path d="M12 4c5 0 8.500 3 8.500 7s-3.500 7-8.500 7c-1 0-2-.1-2.900-.4L5 20l.8-3.600C4.300 15 3.500 13.200 3.500 11 3.500 7 7 4 12 4z"/><path d="M8.500 11h.01M12 11h.01M15.500 11h.01"/>')));
  const dat = () => { b.style.left = 8 + p.x * (document.documentElement.clientWidth - 70) + 'px'; b.style.top = 70 + p.y * (innerHeight - 232) + 'px'; };
  let bd = null, keo = false; const kep = v => Math.min(1, Math.max(0, v));
  b.addEventListener('pointerdown', e => { bd = [e.clientX, e.clientY]; keo = false; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => { if (!bd) return; if (Math.hypot(e.clientX - bd[0], e.clientY - bd[1]) > 8) keo = true; if (keo) { p.x = kep((e.clientX - 35) / (innerWidth - 70)); p.y = kep((e.clientY - 98) / (innerHeight - 232)); dat(); } });
  b.addEventListener('pointerup', () => { bd = null; if (keo) { p.x = p.x < .5 ? 0 : 1; dat(); kho.set('bong', p); } });
  b.addEventListener('click', () => { if (!keo) moGopY(); keo = false; });
  addEventListener('resize', dat); dat(); document.body.append(b);
}

/* ---------- Khởi động ---------- */
if (window.top !== window.self && !DEMO) { document.body.textContent = 'Hãy mở TKUP Post trực tiếp.'; return; }   // chống nhúng app vào trang giả
let an = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) an = Date.now();
  else if (dangGui) giuSang();
  else if (phien && kho.get('phien') && !dangGui && Date.now() - an > 300000) { phien = null; lop.replaceChildren(); $('#bong').hidden = false; vePin(); }
});
addEventListener('beforeunload', e => { if (dangGui) e.preventDefault(); });
bongBong();
// Phông chữ tải sau, mạng yếu thì app vẫn mở ngay bằng phông của máy.
document.head.append(h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Roboto:wght@400;500;700&display=swap' }));
const q = new URLSearchParams(location.search), p = kho.get('phien'), cho = kho.get('cho');
if (q.get('state') && (q.get('code') || q.get('error'))) veTuFacebook(q);
else if (p && p.e > Date.now()) vePin();
else if (cho && Date.now() - cho.t < 600000) veMa();
else if (kho.get('cheTay')) vaoTay();
else { kho.set('phien', null); veDangNhap(p && 'Đã đủ 30 ngày. Hãy đăng nhập lại Facebook.'); }
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
