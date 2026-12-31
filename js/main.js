(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const MK = ['#00FFF0', '#FCFDAF', '#FFCAE9', '#f59ccb', '#ffffff'], chonK = () => MK[Math.random() * MK.length | 0], COM = s => `<b style="display:block;width:${s}px;height:${s * .36}px;margin:${-s * .18}px ${-s / 2}px;border-radius:9px;background:${chonK()};box-shadow:0 0 0 2px #5b3e31"></b>`, ANH = (n, s, r = 1) => `<img src="assets/img/${n}.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2 * r}px 0 0 ${-s / 2}px">`, TIM = s => `<svg width="${s}" height="${s}" viewBox="-50 -48 100 96" style="display:block;margin:${-s / 2}px"><path d="M0 40C-62 0-52-44-24-44-8-44 0-30 0-22 0-30 8-44 24-44 52-44 62 0 0 40Z" fill="#FFCAE9" stroke="#5b3e31" stroke-width="7"/></svg>`;
/* chuột rắc cốm */
const vet = (x, y) => ban(COM(ng(14, 22)), x, y, [{ transform: `rotate(${ng(0, 180)}deg) scale(.4)`, opacity: 1 }, { transform: `translate(${ng(-34, 34)}px,${ng(46, 110)}px) rotate(${ng(-260, 260)}deg)`, opacity: 0 }], ng(800, 1300));
const no = (x, y) => { ban('<b style="display:block;width:96px;height:96px;margin:-48px;border:7px solid #fff;border-radius:50%;box-shadow:0 0 0 3px #5b3e31,inset 0 0 0 3px #5b3e31"></b>', x, y, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 0 }], 480); for (let i = 0; i < 14; i++) { const g = i / 14 * 6.28 + ng(-.2, .2), r = ng(56, 130); ban(i % 5 == 0 ? ANH(['t1', 'v1', 'v2', 'v3'][Math.random() * 4 | 0], ng(34, 48), .8) : i % 4 == 1 ? TIM(ng(18, 30)) : COM(ng(16, 26)), x, y, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r}px) rotate(${ng(-160, 160)}deg)`, opacity: 1, offset: .42 }, { transform: `translate(${Math.cos(g) * r * 1.25}px,${Math.sin(g) * r + 110}px) rotate(${ng(-360, 360)}deg)`, opacity: 0 }], ng(900, 1500), 'cubic-bezier(.2,.7,.5,1)'); } };
$$('.tranh').forEach(t => nghieng(t, $('.mon', t), 10));

/* chọc vào pudding: rung như thạch, bắn cốm và siro */
{
  const p = $('.q-pud'), i = $('img', p); let d = false;
  const rung = () => { if (d) return; d = true; i.animate([{ transform: 'none' }, { transform: 'scale(1.18,.8)' }, { transform: 'scale(.86,1.16) skewX(7deg)' }, { transform: 'scale(1.1,.9) skewX(-7deg)' }, { transform: 'scale(.94,1.07) skewX(5deg)' }, { transform: 'scale(1.04,.96) skewX(-3deg)' }, { transform: 'none' }], { duration: 1200, easing: 'ease-out' }).onfinish = () => d = false; const r = p.getBoundingClientRect(); for (let k = 0; k < 18; k++) ban(k % 5 ? COM(ng(16, 30)) : TIM(ng(22, 40)), r.left + r.width * ng(.25, .75), r.top + r.height * .4, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${ng(-230, 230)}px,${ng(-240, -80)}px) rotate(${ng(-200, 200)}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${ng(-270, 270)}px,${ng(120, 260)}px) rotate(${ng(-500, 500)}deg)`, opacity: 0 }], ng(1200, 1900), 'cubic-bezier(.1,.7,.4,1)'); };
  p.addEventListener('click', rung); p.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') rung(); });
}

/* ly kem: thả viên, rắc đồ, mời ăn */
{
  const S = $('#lam-kem'), T = $('.lk-thap'), tin = $('.lk-tin'), an = $('#lkAn'), san = $('.lk-san'); let vien = 0, do_ = 0, ban_ = false;
  const dat = (n, w, x, b, z, tu, xoay = 0) => { const e = document.createElement('img'); e.src = `assets/img/${n}.webp`; e.alt = ''; e.style.cssText = `width:${w}cqw;left:${x - w / 2}cqw;bottom:${b}cqw;z-index:${z};rotate:${xoay}deg`; T.append(e); e.animate([{ transform: `translateY(${tu}cqw)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'scale(1.18,.74)', offset: .5 }, { transform: 'scale(.92,1.12)', offset: .7 }, { transform: 'scale(1.04,.96)', offset: .86 }, { transform: 'none' }], { duration: 720 }); setTimeout(() => { const r = e.getBoundingClientRect(); for (let k = 0; k < 6; k++) ban(COM(ng(12, 20)), r.left + r.width / 2, r.bottom - r.height * .2, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${ng(-90, 90)}px,${ng(-80, 20)}px) rotate(${ng(-200, 200)}deg)`, opacity: 0 }], ng(500, 800)); T.animate([{ transform: 'none' }, { transform: 'skewX(2.5deg)' }, { transform: 'skewX(-2deg)' }, { transform: 'skewX(1deg)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' }); }, 360); return e; };
  const them = v => { if (ban_) return; if (vien > 3) { tin.textContent = 'Ly đầy rồi, mời hai bé ăn nhé.'; T.animate([{ transform: 'none' }, { transform: 'skewX(6deg)' }, { transform: 'skewX(-5deg)' }, { transform: 'skewX(3deg)' }, { transform: 'none' }], { duration: 700 }); return; } if (do_) $$('img[data-t]', T).forEach(e => e.remove()), do_ = 0; dat(v, 37, vien % 2 ? 2 : -1.5, 23 + vien * 16, 5 + vien, -90, vien % 2 ? 4 : -4); vien++; tin.textContent = `Ly của bạn có ${vien} viên.`; };
  const rac = n => { if (ban_) return; if (!vien) { tin.textContent = 'Thả một viên kem trước đã.'; return; } if ($(`img[data-t="${n}"]`, T)) return; const d = 23 + vien * 16, C = { t1: [15, 5, d + 7, 20], t2: [30, 0, d - 6, 19], t3: [10, -13, d - 3, 2, -16], t4: [22, 15, d - 1, 3, 10] }[n], e = dat(n, C[0], C[1], C[2], C[3], -80, C[4]); e.dataset.t = n; do_++; tin.textContent = `Ly của bạn có ${vien} viên và ${do_} món rắc.`; };
  const moi = async () => { if (ban_) return; if (!vien) { tin.textContent = 'Ly còn trống, chọn vài viên nhé.'; return; } ban_ = true; an.disabled = true; tin.textContent = 'Măm măm...'; const A = $('.lk-a'), B = $('.lk-b'), W = san.offsetWidth; const L = $$('img', T).reverse().sort((a, b) => parseFloat(b.style.bottom) - parseFloat(a.style.bottom)); let k = 0;
    for (const e of L) { const con = k++ % 2 ? B : A, d = con === A ? 1 : -1, r = e.getBoundingClientRect(), c = con.getBoundingClientRect(), h = c.top + c.height * .55 - (r.top + r.height / 2); con.animate([{ translate: '0 0' }, { translate: `${d * W * .1}px ${-W * .12}px`, rotate: d * 8 + 'deg', offset: .5 }, { translate: '0 0' }], { duration: 480, easing: 'ease-in-out' }); await e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${c.left + c.width / 2 - r.left - r.width / 2}px,${h}px) scale(.12) rotate(${-d * 80}deg)`, opacity: 1 }], { duration: 430, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }).finished; e.remove(); for (let j = 0; j < 5; j++) ban(j % 2 ? COM(ng(12, 20)) : TIM(ng(18, 30)), c.left + c.width / 2, c.top + c.height * .45, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${ng(-80, 80)}px,${ng(-150, -40)}px) rotate(${ng(-60, 60)}deg)`, opacity: 0 }], ng(700, 1200)); }
    vien = do_ = 0; tin.textContent = 'Ngon quá, cảm ơn bạn!'; const q = san.getBoundingClientRect(); no(q.left + q.width / 2, q.top + q.height * .5); ban_ = false; an.disabled = false; };
  $$('[data-v]', S).forEach(b => b.onclick = () => them(b.dataset.v)); $$('[data-r]', S).forEach(b => b.onclick = () => rac(b.dataset.r)); an.onclick = moi;
  new MutationObserver((d, o) => { if (S.classList.contains('da')) { o.disconnect(); ['v2', 'v1', 'v3'].forEach((v, i) => setTimeout(them, 600 + i * 620, v)); setTimeout(rac, 2500, 't1'); setTimeout(rac, 2800, 't4'); } }).observe(S, { attributes: true, attributeFilter: ['class'] });
}
const CA_TU = false, LINH_VAT = '<img src="assets/img/lv.webp" alt="">';
/* phần nào hiện lần đầu thì một món nảy ngang màn hình, rắc cốm theo sau */
let lanG = 0; const GIO = () => { const w = innerWidth, s = kep(w * .06, 60, 130), d = lanG % 2 ? -1 : 1, n = ['t1', 'v2', 'v3', 'v1'][lanG++ % 4], x0 = d > 0 ? -s : w + s, y = innerHeight - s * .5, K = []; for (let i = 0; i <= 8; i++) { const t = i / 8, tr = i % 2; K.push({ transform: `translate(${d * (w + s * 2.4) * t}px,${tr ? -innerHeight * .24 : 0}px) rotate(${d * 540 * t}deg)`, offset: t, easing: tr ? 'cubic-bezier(.5,0,.9,.6)' : 'cubic-bezier(.1,.4,.5,1)' }); } ban(ANH(n, s, .8), x0, y, K, 2300, 'linear'); for (let i = 0; i < 16; i++) setTimeout(() => { const t = i / 16; ban(i % 4 ? COM(ng(16, 28)) : TIM(ng(18, 30)), x0 + d * (w + s * 2.4) * t, y - innerHeight * .24 * Math.abs(Math.sin(t * 4 * Math.PI)), [{ transform: 'rotate(0deg)', opacity: 1 }, { transform: `translate(${ng(-60, 60)}px,${ng(40, 130)}px) rotate(${ng(-300, 300)}deg)`, opacity: 0 }], ng(900, 1500), 'ease-in'); }, 80 + i * 135); };
{
  const san = $('#ket'), troi = $('.troi-dem'), co = () => kep(innerWidth * .08, 70, 190); let h = 0;
  const rac = (x, y) => { phaoHoa(troi, x, y, ['#ff7d9c', '#f59ccb', '#ffffff', '#8a5a44', '#FCFDAF'], ++h % 2 ? 'tim' : 'tron', co()); const d = Math.random() < .5 ? -1 : 1; for (let i = 0; i < 9; i++) { const e = document.createElement('i'); e.innerHTML = i % 4 ? COM(ng(18, 30)) : ANH(['t1', 'v1', 'v3'][i / 4 % 3 | 0], ng(44, 72), .8); e.style.cssText = `position:absolute;left:${x}px;top:${y}px`; troi.append(e); e.animate([{ transform: 'scale(0)' }, { transform: `translate(${ng(-160, 160)}px,${ng(-120, -20)}px) rotate(${d * ng(60, 160)}deg)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${ng(-220, 220)}px,${san.offsetHeight - y + 60}px) rotate(${d * ng(300, 700)}deg)` }], { duration: ng(2000, 3000), delay: 700 + i * 40, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove(); } };
  san.addEventListener('click', e => { if (e.target.closest('a')) return; const r = san.getBoundingClientRect(); rac(e.clientX, Math.min(e.clientY - r.top, r.height * .5)); });
  const hoi = () => { if (san.classList.contains('song') && !document.hidden && !$('dialog[open]') && san.getBoundingClientRect().top < innerHeight * .5) rac((Math.random() < .5 ? ng(.08, .3) : ng(.7, .92)) * innerWidth, ng(.2, .42) * san.offsetHeight); setTimeout(hoi, ng(2000, 3300)); }; hoi();
}
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('h1'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
