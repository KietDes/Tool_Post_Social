/* Google Apps Script + Facebook + GitHub GIẢ LẬP, để chạy đúng file server/Code.gs mà không đụng tài khoản thật. */
'use strict';
const _now = Date.now.bind(Date);
const GL = window.GL = { lech: 0, loi: [], nhatKy: [], mail: [], luu: false, chuKy: 0 };
Date.now = () => _now() + GL.lech;

function sha256(b) {           // b: mảng byte -> mảng byte
  const K = sha256.K || (sha256.K = (() => { const r = []; for (let n = 2; r.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) r.push((Math.cbrt(n) % 1 * 4294967296) | 0); } return r; })());
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const n = b.length, m = b.concat(0x80); while (m.length % 64 !== 56) m.push(0);
  const L = n * 8; m.push(0, 0, 0, Math.floor(L / 4294967296), (L >>> 24) & 255, (L >>> 16) & 255, (L >>> 8) & 255, L & 255);
  const R = (x, c) => (x >>> c) | (x << (32 - c)), w = [];
  for (let o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3]
      : (w[i - 16] + (R(w[i - 15], 7) ^ R(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (R(w[i - 2], 17) ^ R(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
    let [a, c, d, e, f, g, h, k] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (k + (R(f, 6) ^ R(f, 11) ^ R(f, 25)) + ((f & g) ^ (~f & h)) + K[i] + w[i]) | 0, t2 = ((R(a, 2) ^ R(a, 13) ^ R(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0;
      k = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0;
    }
    [a, c, d, e, f, g, h, k].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  }
  return H.flatMap(x => [x >>> 24 & 255, x >>> 16 & 255, x >>> 8 & 255, x & 255]);
}
const utf = s => [...new TextEncoder().encode(s)], ky = a => a.map(x => x > 127 ? x - 256 : x);
function hmac(v, k) { let key = utf(k); if (key.length > 64) key = sha256(key); while (key.length < 64) key.push(0); return sha256(key.map(x => x ^ 0x5c).concat(sha256(key.map(x => x ^ 0x36).concat(utf(v))))); }

/* ---- Trạng thái ---- */
const APP = location.href.split(/[?#]/)[0] + (window.TKUP?.demo ? '?demo=1' : '');
function goc() {
  const T = ['CREATE_CONTENT', 'MODERATE', 'ANALYZE'], trang = {};
  for (let i = 1; i <= 10; i++) trang['100' + i] = { name: 'Trang mẫu ' + i, ai: { A: T } };
  trang['1002'].ai.B = T;                                 // A và B cùng quản lý
  trang['2001'] = { name: 'Trang của B', ai: { B: T } };
  trang['2002'] = { name: 'Trang chỉ được đăng', ai: { B: ['CREATE_CONTENT'] } };
  return { props: { FB_APP_ID: '111', FB_APP_SECRET: 'bimat', APP_URL: APP, PTK_KEY: 'khoaPtk', GEMINI_KEY: 'AIzaGia0000000000000000000000', GH_REPO: 'x/gopy', GH_TOKEN: 'github_pat_gia', SHEET_ID: 'S' }, cache: {},
    sheet: { jobs: [], feedback: [], luu: [], ptk: [] }, drive: {}, trang, bai: {}, anh: {}, chet: {}, so: 1, issues: [], file: {}, riengTu: true };
}
GL.S = goc(); GL.lamLai = () => { GL.S = goc(); GL.lech = 0; GL.loi = []; GL.mail = []; GL.nhatKy = []; };
GL.ghi = () => { if (!GL.luu) return; try { localStorage.setItem('gialap', JSON.stringify(GL.S)); } catch { localStorage.setItem('gialap', JSON.stringify({ ...GL.S, drive: {}, sheet: { ...GL.S.sheet, ptk: [] } })); } };      // ảnh lớn quá chỗ chứa của trình duyệt thì chỉ giữ trong lúc mở
GL.doc = () => { GL.luu = true; const s = localStorage.getItem('gialap'); if (s) { const g = goc(), c = JSON.parse(s); GL.S = { ...g, ...c, sheet: { ...g.sheet, ...c.sheet }, props: { ...g.props, ...c.props } }; } };      // dữ liệu mẫu của bản cũ vẫn dùng được

/* ---- Google ---- */
const PropertiesService = { getScriptProperties: () => ({
  getProperty: k => GL.S.props[k] ?? null, getProperties: () => ({ ...GL.S.props }),
  setProperty: (k, v) => { if (String(v).length > 9216) throw new Error('Argument too large: value'); GL.S.props[k] = String(v); },
  setProperties(o) { for (const k in o) this.setProperty(k, o[k]); }, deleteProperty: k => { delete GL.S.props[k]; } }) };
const CacheService = { getScriptCache: () => ({
  get: k => { const c = GL.S.cache[k]; return c && c.e > Date.now() ? c.v : null; },
  put: (k, v, s) => { if (k.length > 250) throw new Error('key'); GL.S.cache[k] = { v: String(v), e: Date.now() + s * 1000 }; }, remove: k => { delete GL.S.cache[k]; } }) };
const LockService = { getScriptLock: () => ({ tryLock: () => { if (GL.khoa) throw new Error('KHÓA LỒNG KHÓA'); GL.khoa = true; return true; }, releaseLock: () => { GL.khoa = false; } }) };
const bang = n => ({ getDataRange: () => ({ getValues: () => GL.S.sheet[n].length ? GL.S.sheet[n].map(r => [...r]) : [['']] }),
  appendRow: r => { if (GL.bangHong-- > 0) throw new Error('Service Spreadsheets failed');  r.forEach(o => { if (String(o).length > 50000) throw new Error('Quá 50000 ký tự'); }); GL.S.sheet[n].push([...r]); },
  deleteRow: r => { GL.S.sheet[n].splice(r - 1, 1); },
  getRange: (r) => ({ setValues: v => { if (GL.bangHong-- > 0) throw new Error('Service Spreadsheets failed');  GL.S.sheet[n][r - 1] = [...v[0]]; } }) });
const Drive = { Files: { create: (o, b) => { const id = 'f' + GL.S.so++; GL.S.drive[id] = { ten: o.name, d: b ? b.b64 : '' }; return { id }; }, update: (o, id) => { if (!GL.S.drive[id]) throw new Error('File not found'); if (o.trashed) delete GL.S.drive[id]; return { id }; } } };
const ScriptApp = { getOAuthToken: () => 'ya29.gia', getProjectTriggers: () => GL.hen_ ? [{ getHandlerFunction: () => 'chayNgam' }] : [], deleteTrigger() {}, newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create: () => { GL.hen_ = true; } }) }) }) };
const SpreadsheetApp = { openById: () => ({ getSheetByName: bang }), flush() {} };
const Utilities = { sleep: () => {}, getUuid: () => crypto.randomUUID(), DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, computeDigest: (a, s) => ky(sha256(utf(s))),
  computeHmacSha256Signature: (v, k) => ky(hmac(v, k)), base64Decode: s => ky([...atob(s)].map(c => c.charCodeAt(0))), base64Encode: b => btoa(b.map(x => String.fromCharCode(x & 255)).join('')),
  newBlob: (b, t, n) => ({ blob: true, size: b.length, t, n, get b64() { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.slice(i, i + 8192).map(x => x & 255)); return btoa(s); } }) };
const ContentService = { MimeType: { JSON: 1 }, createTextOutput: s => ({ s, setMimeType() { return this; } }) };
const MailApp = { sendEmail: (to, a, b) => GL.mail.push(a + '\n' + b) }, Session = { getEffectiveUser: () => ({ getEmail: () => 'chu@example.com' }) }, Logger = { log() {} };

/* ---- Mạng ---- */
const tra = (c, d) => ({ getResponseCode: () => c, getContentText: () => typeof d === 'string' ? d : JSON.stringify(d) });
const loiFb = (c, code, sub, m) => tra(c, { error: { code, error_subcode: sub, message: m || 'loi gia' } });
/** GL.loi: [{khop: RegExp, kieu: 'mat'(chưa tới) | 'matSau'(đã làm, mất phản hồi) | {code,sub,http}, lan: số lần}] */
const UrlFetchApp = { fetchAll: ds => ds.map(({ url, ...o }) => UrlFetchApp.fetch(url, o)), fetch(url, o) {
  GL.nhatKy.push({ m: o.method, url, p: o.payload, h: o.headers });
  if (/access_token=|client_secret=/.test(url)) throw new Error('MÃ BÍ MẬT NẰM TRONG URL');
  const l = GL.loi.find(x => x.lan > 0 && x.khop.test(o.method + ' ' + url)); if (l) l.lan--;
  if (l && l.kieu === 'mat') throw new Error('Address unavailable: ' + url);
  if (l && l.kieu.code) return loiFb(l.kieu.http || 400, l.kieu.code, l.kieu.sub);
  if (l && l.kieu === 'html') return tra(502, '<html>Bad gateway</html>');
  if (GL.xen && !GL.khoa && !GL.trongXen) { GL.trongXen = true; try { GL.xen('truoc'); } finally { GL.trongXen = false; } }
  if (url.startsWith('https://www.googleapis.com/drive/')) { const f = GL.S.drive[url.split('/files/')[1].split('?')[0]]; return f ? { getResponseCode: () => 200, getContent: () => ky([...atob(f.d)].map(c => c.charCodeAt(0))) } : tra(404, {}); }
  if (url.startsWith('https://generativelanguage') && o.method === 'get') return tra(o.headers['x-goog-api-key'] === 'AIzaGia0000000000000000000000' ? 200 : 400, {});
  if (url.startsWith('https://generativelanguage')) { if (o.headers['x-goog-api-key'] !== 'AIzaGia0000000000000000000000') return tra(403, { error: { code: 'permission_denied', message: 'API key invalid' } }); const b = JSON.parse(o.payload); GL.aiHoi = b; const x = GL.aiTra ? GL.aiTra(b) : aiMau(b); return tra(x.ma || 200, x.ma ? x : { status: 'completed', steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(x) }] }] }); }
  const r = url.startsWith('https://api.github.com') ? github(url, o) : facebook(url, o);
  if (GL.xen && !GL.khoa && !GL.trongXen) { GL.trongXen = true; try { GL.xen('sau'); } finally { GL.trongXen = false; } }      // việc khác chen vào đúng lúc đang chờ mạng
  if (l && l.kieu === 'matSau') throw new Error('Timeout: ' + url);
  return r;
} };
/* AI giả lập: ghép câu có sẵn, không nhìn ảnh. Chỉ để thử luồng bấm. */
function aiMau(b) {
  const d = JSON.parse(b.input.at(-1).text.split('\n')[1]), n = b.input.length - 1, t = d.thong_tin, link = (t.match(/https?:\/\/\S+/) || [''])[0], chu = t.replace(link, '').trim();
  return { anh: Array.from({ length: n }, (_, i) => ({ thay: 'Ảnh mẫu ' + (i + 1) + ', AI giả lập không đọc ảnh thật', chu: i ? '' : 'KHÓA 2027' })), thieu: /\d/.test(t) ? [] : ['ngày giờ'],
    trang: d.trang.map((p, i) => ({ id: p.id, bai: ['Thông tin mới dành cho bạn', 'Mời bạn cùng xem', 'Có tin mới đây'][i % 3] + (p.ten ? ' từ ' + p.ten : '') + '.\n\n' + (chu || 'Hình ảnh mới của trang.') + (/\d/.test(t) ? '' : '\n\nThời gian: [CẦN BỔ SUNG: ngày giờ]') + (n ? '\n\nKhóa 2027.' : ''), binh_luan: link && 'Xem chi tiết: ' + link })) };
}
function github(url, o) {
  const p = url.split('/repos/x/gopy')[1], b = o.payload && JSON.parse(o.payload);
  if (o.headers.Authorization !== 'Bearer github_pat_gia') return tra(401, {});
  if (p === '') return tra(200, { private: GL.S.riengTu });
  if (p === '/issues') { GL.S.issues.push({ ...b, cm: [] }); return tra(201, { number: GL.S.issues.length }); }
  if (/comments$/.test(p)) { GL.S.issues[+p.split('/')[2] - 1].cm.push(b.body); return tra(201, {}); }
  if (p.startsWith('/contents/')) { GL.S.file[p] = b.content.length; return tra(201, { content: { html_url: 'https://github.com/x/gopy' + p } }); }
  return tra(404, {});
}
function facebook(url, o) {
  const S = GL.S, u = new URL(url), path = u.pathname.replace('/v27.0', ''), f = o.payload || {}, q = Object.fromEntries(u.searchParams);
  if (path === '/oauth/access_token') {
    if (f.client_secret !== 'bimat') return loiFb(400, 1, 0, 'secret');
    if (f.grant_type === 'client_credentials') return tra(200, { access_token: 'app|x' });
    if (f.grant_type) return tra(200, { access_token: f.fb_exchange_token.replace('ngan', 'dai') });
    if (f.redirect_uri !== S.props.APP_URL) return loiFb(400, 191);
    if (!/^[AB]$/.test(f.code)) return loiFb(400, 100, 36007);
    return tra(200, { access_token: 'EAAuserngan' + f.code });
  }
  const tk = (o.headers.Authorization || '').replace('Bearer ', ''), proof = f.appsecret_proof || q.appsecret_proof;
  if (proof !== hmac(tk, 'bimat').map(x => x.toString(16).padStart(2, '0')).join('')) return loiFb(400, 100, 0, 'proof');
  if (S.chet[tk]) return loiFb(400, 190, 460);
  let m = tk.match(/^EAAuserdai([AB])$/);
  if (m) {
    if (path === '/me') return tra(200, { id: 'uid' + m[1], name: 'Người dùng ' + m[1] });
    if (path === '/me/accounts') {
      const ds = Object.entries(S.trang).filter(([, t]) => t.ai[m[1]]), a = +(q.after || 0), n = 4;    // chia trang nhỏ để thử phân trang
      return tra(200, { data: ds.slice(a, a + n).map(([id, t]) => ({ id, name: t.name, tasks: t.ai[m[1]], access_token: 'EAApage' + m[1] + 'x' + id })), paging: { cursors: { after: String(a + n) }, ...(a + n < ds.length ? { next: 'co' } : {}) } });
    }
    return loiFb(400, 100);
  }
  m = tk.match(/^EAApage([AB])x(\d+)$/); if (!m) return loiFb(400, 190);
  const [, ai, pid] = m, quyen = S.trang[pid]?.ai[ai] || [], now = Math.floor(Date.now() / 1000), hien = b => !b.hen || b.hen <= now, seg = path.slice(1).split('/');
  if (!quyen.length) return loiFb(403, 200);
  if (o.method === 'post' && seg[1] === 'photos') { if (seg[0] !== pid) return loiFb(403, 200); const id = 'anh' + S.so++; S.anh[id] = { pid, t: Date.now() }; return tra(200, { id }); }
  if (o.method === 'post' && seg[1] === 'feed') {
    if (seg[0] !== pid || !quyen.includes('CREATE_CONTENT')) return loiFb(403, 200);
    const dinh = Object.keys(f).filter(k => k.startsWith('attached_media')).map(k => JSON.parse(f[k]).media_fbid);
    if (dinh.some(d => S.anh[d]?.pid !== pid || Date.now() - S.anh[d].t > 864e5)) return loiFb(400, 100, 0, 'attached_media invalid');
    const hen = +(f.scheduled_publish_time || 0); if (hen && (hen < now + 590 || hen > now + 30 * 86400 || f.published !== 'false')) return loiFb(400, 100, 0, 'time');
    const id = pid + '_' + S.so++; S.bai[id] = { pid, message: f.message, dinh, hen, t: now, cm: [] }; return tra(200, { id });
  }
  if (seg[1] === 'scheduled_posts' || seg[1] === 'published_posts') {
    const s = seg[1][0] === 's';
    return tra(200, { data: Object.entries(S.bai).filter(([, b]) => b.pid === pid && hien(b) !== s).reverse().slice(0, +(q.limit || 25)).map(([id, b]) => ({ id, message: b.message, permalink_url: 'https://www.facebook.com/' + id, created_time: new Date((b.hen && !s ? b.hen : b.t) * 1000).toISOString().replace(/\.\d+Z/, '+0000'), scheduled_publish_time: b.hen || undefined })) });
  }
  const b = S.bai[seg[0]]; if (!b || b.pid !== pid) return loiFb(400, 100, 33);
  if (seg[1] === 'comments') {
    if (o.method === 'get') return tra(200, { data: b.cm.map((message, i) => ({ id: 'c' + i, message })) });
    if (!quyen.includes('MODERATE')) return loiFb(403, 200); if (!hien(b)) return loiFb(400, 100, 33);
    b.cm.push(f.message); return tra(200, { id: 'c' });
  }
  if (o.method === 'delete') { delete S.bai[seg[0]]; return tra(200, { success: true }); }
  return tra(200, { id: seg[0], is_published: hien(b) });
}

/* ---- Máy PhotoTK giả lập: trả lại đúng ảnh gốc sau vài giây ---- */
GL.mayPtk = () => { const m = q => GL.goi({ ...q, action: 'ptkMay', key: 'khoaPtk' }).data, v = m({ viec: 'nhan' }); if (!v || !v.lo) return 0; for (let i = 0; i < v.n; i++) { const d = m({ viec: 'tai', lo: v.lo, i, lan: v.lan }); if (d.bo) return 0; m({ viec: 'tra', lo: v.lo, i, lan: v.lan, data: d.data }); } return v.n; };
/* ---- Bài người khác đặt sẵn trong Business Suite, chỉ có ở trang dùng thử ---- */
GL.mauNgoai = () => { if (GL.S.mau) return; GL.S.mau = 1; const n = Math.floor(Date.now() / 1000), gio = (ngay, h) => { const d = new Date(Date.now() + ngay * 864e5 + 252e5); d.setUTCHours(h, 0, 0, 0); return Math.floor((d - 252e5) / 1000); };
  [['1001', 'Lịch bảo vệ khóa luận tốt nghiệp đợt 1. Bài mẫu do người khác đặt trong Business Suite.', gio(2, 9)], ['1002', 'Câu lạc bộ tiếng Anh sinh hoạt tối thứ sáu. Bài mẫu do người khác đặt trong Business Suite.', gio(2, 19)], ['1002', 'Thông báo nghỉ Tết. Bài mẫu do người khác đặt trong Business Suite.', gio(6, 8)], ['1003', 'Hình ảnh ngày hội việc làm. Bài mẫu đã đăng từ nơi khác.', 0]].forEach(([pid, message, hen]) => { if (GL.S.trang[pid]) GL.S.bai[pid + '_' + GL.S.so++] = { pid, message, dinh: [], hen, t: n - 93600, cm: [] }; }); GL.ghi(); };
/* ---- Cầu nối cho app ---- */
GL.goi = q => { GL.khoa = false; const r = JSON.parse(doPost({ postData: { contents: JSON.stringify(q) } }).s); if (GL.khoa) throw new Error('QUÊN MỞ KHÓA'); GL.ghi(); return r; };
window.TKUP_DEMO = {
  tre: 120,
  goi: async q => { if (q.action === 'ptkXem' && !GL.tatPtk && (GL.demPtk = (GL.demPtk || 0) + 1) > 1) { GL.demPtk = 0; GL.mayPtk(); } await new Promise(r => setTimeout(r, window.TKUP_DEMO.tre)); if (GL.matMang) throw new TypeError('Failed to fetch'); const r = GL.goi(q); if (GL.matSau && GL.matSau(q)) throw new TypeError('Failed to fetch'); return r; },
  dangNhap: d => {
    const di = c => { location.href = APP + (APP.includes('?') ? '&' : '?') + 'state=' + d.state + (c ? '&code=' + c : '&error=access_denied'); };
    if (window.TKUP_DEMO.chon) return di(window.TKUP_DEMO.chon);
    const m = document.createElement('div'); m.className = 'man'; m.innerHTML = '<div class="tam" role="dialog" aria-modal="true" aria-label="Chọn tài khoản mẫu"><h2 style="margin:0">Chọn tài khoản mẫu</h2><p style="margin:0">Bản dùng thử không mở Facebook thật và không đăng gì lên mạng.</p><button type="button" class="nut rong">Tài khoản A, 10 trang</button><button type="button" class="nut phu rong">Tài khoản B, 3 trang</button><button type="button" class="nut phu rong">Hủy đăng nhập</button></div>';
    m.querySelectorAll('button').forEach((b, i) => { b.onclick = () => di(['A', 'B', ''][i]); }); document.body.append(m);
  },
};
