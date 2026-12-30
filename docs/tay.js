'use strict';
/* Chế độ tự bấm đăng: phần xử lý chữ. Không gọi máy chủ, không gọi Facebook. */
window.TKUP_TAY = (() => {
  // Giữ cùng ý với AI_LUAT trong server/Code.gs
  const LUAT = [
    'Bạn viết bài Facebook tiếng Việt cho người quản lý Trang.',
    'NGUỒN SỰ THẬT duy nhất: phần THÔNG TIN, YÊU CẦU THÊM bên dưới và chữ đọc được RÕ trong ảnh đính kèm. Không tra mạng, không dùng kiến thức riêng, không suy đoán, không làm tròn.',
    'Bài cần tên, ngày, giờ, địa điểm, con số, đường link hay số liên hệ mà nguồn không có thì viết đúng dạng [CẦN BỔ SUNG: tên dữ kiện còn thiếu] tại chỗ đó.',
    'Ảnh: chỉ mô tả bối cảnh và hoạt động nhìn thấy. Không đoán danh tính, tuổi, chức vụ từ khuôn mặt hay ngoại hình; chỉ nêu tên khi có trong nguồn hoặc in rõ trong ảnh.',
    'Câu đầu nêu ngay điều quan trọng nhất; câu ngắn, tự nhiên, đúng chính tả; đoạn 1 đến 3 câu, cách nhau một dòng trống. Tối đa 3 hashtag. Không dùng Markdown.',
    'Không giật tít, không phóng đại, không kêu gọi thích, chia sẻ, gắn thẻ hay bình luận để đổi lấy điều gì.',
    'BÌNH LUẬN là bình luận đầu tiên: chỉ gồm link hoặc thông tin liên hệ có trong nguồn. Không có thì để trống. Đã đưa link vào đó thì không lặp lại trong bài.'
  ];
  const DAI = { ngan: 'khoảng 50 đến 80 chữ', vua: 'khoảng 100 đến 180 chữ', dai: 'khoảng 220 đến 350 chữ' };
  function loiNhac(o, trang, coAnh) {
    const ds = trang.length ? trang : ['Trang chung'];
    return [...LUAT, ds.length > 1 ? 'Mỗi trang một bài riêng: khác câu mở đầu và cách diễn đạt, giống hệt dữ kiện.' : '', '',
      'Loại bài: ' + (o.kieu || 'tự chọn'), 'Giọng: ' + (o.giong || 'tự nhiên, phù hợp tên trang'), 'Độ dài: ' + (DAI[o.dai] || DAI.vua), '',
      'THÔNG TIN:', o.tin.trim() || '(xem trong ảnh)', '', 'YÊU CẦU THÊM:', o.them.trim() || '(không có)', coAnh ? '\nTôi có đính kèm ảnh, hãy đọc chữ rõ trong ảnh.' : '', '',
      'Chỉ trả lời đúng mẫu sau, giữ nguyên các dòng có dấu ###, không thêm lời nào khác:',
      ...ds.flatMap((t, i) => ['### TRANG ' + (i + 1) + ': ' + t, '(bài viết)', '### BÌNH LUẬN ' + (i + 1), '(bình luận đầu tiên, hoặc để trống)'])].join('\n');
  }
  /** Tách câu trả lời của AI thành từng bài. Trả về null nếu thiếu bài của trang nào đó. */
  function tach(chu, n) {
    const s = chu.normalize('NFC').replace(/\r/g, '').replace(/\*\*/g, '').trim(), ra = [];
    const re = /^[ \t]*(?:#+[ \t]*)?(TRANG|BÌNH LUẬN)[ \t]+(\d+)[ \t]*(?::.*)?$/gm, moc = [...s.matchAll(re)];
    if (!moc.length) return n <= 1 && s ? [{ msg: s, cm: '' }] : null;
    moc.forEach((m, i) => { const than = s.slice(m.index + m[0].length, moc[i + 1]?.index ?? s.length).replace(/^\s*```.*$/gm, '').trim(), k = +m[2] - 1; ra[k] ||= { msg: '', cm: '' }; ra[k][m[1] === 'TRANG' ? 'msg' : 'cm'] = /^\((để trống|trống|không có)\.?\)$/i.test(than) ? '' : than; });
    n = Math.max(1, n);
    for (let i = 0; i < n; i++) if (!ra[i]?.msg || /^\(bài viết\)/.test(ra[i].msg)) return null;
    return ra.slice(0, n);
  }
  // Hai hàm dưới giống lienKet_ và soLa_ trong server/Code.gs
  const lienKet = (t, nguon) => t.replace(/(?:https?:\/\/|www\.)[^\s<>()\[\]]+|[\w.+-]+@[\w-]+\.[\w.-]+/gi, m => { const g = m.replace(/[.,;:!?]+$/, ''); return nguon.toLowerCase().includes(g.toLowerCase()) ? m : '[CẦN BỔ SUNG: ' + (g.indexOf('@') > 0 ? 'email' : 'đường link') + ']' + m.slice(g.length); });
  function soLa(t, nguon) {
    const re = /\d+(?:[.,:\/ -]?\d+)*/g, nguyen = {}, phan = {}, ra = [], bo0 = x => x.replace(/^0+/, ''), nhom = x => x.split(/\D+/).map(bo0).filter(String);
    (nguon.match(re) || []).forEach(x => { nguyen[bo0(x.replace(/\D/g, ''))] = 1; nhom(x).forEach(y => { phan[y] = 1; }); });
    t.replace(re, (x, vt) => {
      const n = nhom(x), g = /(ngày|tháng|năm|lúc|thứ|sáng|chiều|tối)\s*$/i.test(t.slice(Math.max(0, vt - 12), vt)) || /^\s*(giờ|phút|h)(?![a-zà-ỹ])/i.test(t.slice(vt + x.length, vt + x.length + 8));
      if (!(nguyen[bo0(x.replace(/\D/g, ''))] || !n.length || (n.every(y => phan[y]) && (n.length > 1 || g))) && !ra.includes(x)) ra.push(x);
      return x;
    });
    return ra.slice(0, 40);
  }
  return { loiNhac, tach, lienKet, soLa };
})();
