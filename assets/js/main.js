/* ORAFDEV: everything the pages do besides the hero scene (hero3d.js). Texts are English here; the /ar/ pages get
   theirs from ar.js (tools/build-ar.mjs lists any text without an Arabic version). */
(() => {
  const doc = document.documentElement;
  const cfg = window.ORAFDEV || { contact: {}, projects: {} };
  const c = cfg.contact || {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const I18N = window.I18N || { t: s => s, apply() {}, setAttr: (el, n, v) => el.setAttribute(n, v), lang: 'en' };
  const t = I18N.t;
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const watch = (el, fn, opt) => { if (el && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(fn), opt).observe(el); };

  requestAnimationFrame(() => document.body.classList.add('is-loaded'));
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- contact links and live sites (config.js) ----------
     A project page names its project (data-wa-about on <main>), so the first message already says what they saw. */
  const about = $('[data-wa-about]')?.dataset.waAbout;
  const hello = about ? `${t('Hi ORAFDEV, I saw this project on your website and I want something similar:')} ${about}` : t(cfg.whatsappMessage || '');
  const wa = text => `https://wa.me/${(c.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
  const urls = { ...c, whatsapp: c.whatsapp ? wa(hello) : '', email: c.email ? `mailto:${c.email}` : '' };
  $$('[data-channel]').forEach(a => { const u = urls[a.dataset.channel]; if (u) a.href = u; else (a.closest('li') || a).hidden = true; });
  $$('[data-wa-link]').forEach(a => { if (urls.whatsapp) { a.href = urls.whatsapp; a.target = '_blank'; a.rel = 'noopener'; } });
  $$('[data-live]').forEach(a => { const u = cfg.projects?.[a.dataset.live]?.live; if (u) a.href = u; else a.hidden = true; });
  $$('[data-tech]').forEach(dd => {
    const tech = cfg.projects?.[dd.closest('[data-project]')?.dataset.project]?.tech || [];
    if (tech.length) dd.textContent = tech.join(', '); else dd.parentElement.hidden = true;
  });

  /* ---------- theme ---------- */
  const themeBtn = $('[data-theme-toggle]'), themeMeta = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const dark = doc.dataset.theme === 'dark';
    if (themeBtn) I18N.setAttr(themeBtn, 'aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeMeta) themeMeta.content = dark ? '#050A1F' : '#F4F6FD';
  };
  const flip = () => { doc.classList.add('theme-switching'); doc.dataset.theme = doc.dataset.theme === 'dark' ? 'light' : 'dark'; store('orafdev-theme', doc.dataset.theme); syncTheme(); };
  let ink = null, inking = false;
  const loadInk = () => ink || (ink = Promise.all(['mask', 'glow'].map(n => {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.src = `/assets/img/ink-${n}.webp`; // masks are fetched in CORS mode: same mode, same copy
    const warm = document.createElement('i'); warm.className = `ink-warm is-${n}`; warm.setAttribute('aria-hidden', 'true'); document.body.appendChild(warm);
    return im.decode().catch(() => {});
  })));
  const fancy = !reduced && document.startViewTransition;
  if (themeBtn && fancy) ['pointerenter', 'pointerdown', 'focus'].forEach(n => themeBtn.addEventListener(n, loadInk, { once: true, passive: true }));
  themeBtn?.addEventListener('click', async () => {
    if (!fancy) { flip(); requestAnimationFrame(() => requestAnimationFrame(() => doc.classList.remove('theme-switching'))); return; }
    if (inking) return;
    inking = true;
    await Promise.race([loadInk(), new Promise(r => setTimeout(r, 500))]);
    const r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    doc.style.setProperty('--ink-x', `${x}px`); doc.style.setProperty('--ink-y', `${y}px`);
    doc.style.setProperty('--ink-s', `${Math.ceil(reach / 0.25)}px`); // the ink is solid out to 25% of the image
    doc.classList.add('ink-switch');
    const glow = document.createElement('div'); glow.className = 'ink-glow'; glow.setAttribute('aria-hidden', 'true');
    const vt = document.startViewTransition(() => { flip(); document.body.appendChild(glow); });
    vt.ready.then(() => glow.classList.add('is-on')).catch(() => {});
    vt.finished.finally(() => { inking = false; glow.remove(); doc.classList.remove('ink-switch', 'theme-switching'); });
  });
  syncTheme();

  /* ---------- language: two real pages; remember the choice and open the other one at the same section ---------- */
  const langLink = $('[data-lang-link]');
  langLink?.addEventListener('click', () => {
    store('orafdev-lang', langLink.hreflang);
    const here = $$('main > section[id]').filter(s => s.getBoundingClientRect().top < innerHeight * 0.5).pop();
    langLink.hash = here && here.id !== 'top' ? here.id : '';
  });
  const langBtn = $('[data-lang-toggle]'); // the 404 page carries both languages in one file
  const syncLang = () => { if (langBtn) { const ar = I18N.lang === 'ar'; langBtn.textContent = ar ? 'EN' : 'عربي'; langBtn.lang = ar ? 'en' : 'ar'; I18N.setAttr(langBtn, 'aria-label', ar ? 'Switch to English' : 'Switch to Arabic'); } };
  langBtn?.addEventListener('click', () => { I18N.apply(I18N.lang === 'ar' ? 'en' : 'ar'); syncLang(); syncTheme(); });
  if (langBtn && doc.lang === 'ar') I18N.apply('ar');
  syncLang();

  /* ---------- header ---------- */
  const nav = $('[data-nav]');
  if (nav) {
    const mark = document.createElement('div');
    mark.setAttribute('aria-hidden', 'true'); mark.style.cssText = 'position:absolute;top:16px;left:0;width:1px;height:1px;pointer-events:none';
    document.body.prepend(mark);
    watch(mark, e => nav.classList.toggle('is-scrolled', !e.isIntersecting));
    const links = $$('[data-spy]');
    links.forEach(a => watch(document.getElementById(a.dataset.spy), e => {
      if (e.isIntersecting) links.forEach(l => { const on = l === a; l.classList.toggle('is-active', on); if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    }, { rootMargin: '-45% 0px -50% 0px' }));
  }
  const burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    const setOpen = open => {
      burger.setAttribute('aria-expanded', String(open));
      I18N.setAttr(burger, 'aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
      $$('main, .footer, .m-cta').forEach(el => { el.inert = open; });
      if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); $('a', menu).focus({ preventScroll: true }); }
      else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 260); }
    };
    const isOpen = () => burger.getAttribute('aria-expanded') === 'true';
    burger.addEventListener('click', () => setOpen(!isOpen()));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { setOpen(false); burger.focus(); } });
    matchMedia('(min-width: 1025px)').addEventListener('change', e => { if (e.matches && isOpen()) setOpen(false); });
  }

  /* ---------- the process line draws itself once ---------- */
  watch($('.steps'), e => { if (e.isIntersecting) e.target.classList.add('is-in'); }, { threshold: 0.35 });

  /* ---------- a service link chooses its type in the form ---------- */
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => {
    const chip = $$('[data-form] input[name="type"]').find(r => r.value === a.dataset.plan);
    if (chip) { chip.checked = true; chip.dispatchEvent(new Event('change', { bubbles: true })); }
  }));

  /* ---------- contact form ----------
     Without a formEndpoint the request is written out in WhatsApp or in the visitor's email app, and they press send.
     Both already say who is writing, so the form asks for no name or address it could not deliver.
     With a formEndpoint the two contact fields appear, are required, and are sent with the rest. */
  const form = $('[data-form]');
  if (form) {
    const status = $('.form-status', form), endpoint = cfg.formEndpoint;
    const waBtn = $('[data-send="whatsapp"]', form), mailBtn = $('[data-send="email"]', form);
    if (endpoint) {
      $$('[data-endpoint-only]', form).forEach(el => { el.hidden = false; });
      waBtn.textContent = t('Send project request');
      mailBtn.hidden = true;
      $('[data-form-how]', form).textContent = t('We use these details only to reply to your request.');
    } else { mailBtn.hidden = !c.email; waBtn.hidden = !c.whatsapp; }
    const required = endpoint ? ['type', 'details', 'name', 'email'] : ['type', 'details'];
    const inputs = n => $$(`[name="${n}"]`, form);
    const box = n => $(`[data-field="${n}"]`, form);
    const validate = n => {
      const v = (new FormData(form).get(n) || '').trim();
      const ok = n === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : v.length > 0;
      box(n).classList.toggle('has-error', !ok);
      inputs(n).forEach(el => { el.setAttribute('aria-invalid', String(!ok)); if (ok) el.removeAttribute('aria-describedby'); else el.setAttribute('aria-describedby', `e-${n}`); });
      return ok;
    };
    required.forEach(n => ['input', 'change'].forEach(ev => box(n).addEventListener(ev, () => { if (box(n).classList.contains('has-error')) validate(n); })));
    const say = (msg, ok) => { status.textContent = t(msg); status.classList.toggle('is-ok', !!ok); };
    let busy = false;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = required.filter(n => !validate(n));
      if (bad.length) { inputs(bad[0])[0].focus(); say('Almost there. Check the highlighted part.'); return; }
      const d = Object.fromEntries(new FormData(form));
      if (d.company_site) { form.reset(); say('Thank you.'); return; } // honeypot: only bots fill it
      delete d.company_site;
      if (busy) return;
      busy = true; setTimeout(() => { busy = false; }, 1500); // one window per click
      if (endpoint) {
        waBtn.setAttribute('aria-disabled', 'true'); say('Sending your request…');
        try {
          const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
          if (!res.ok) throw new Error();
          form.reset(); say("Project request sent. We'll reply by email or WhatsApp.", true);
        } catch { say('The request did not send. Check your connection and try again, or message us on WhatsApp.'); } finally { waBtn.removeAttribute('aria-disabled'); }
        return;
      }
      // Only the project itself goes into the link: no name, address or phone number in a web address
      const text = [t('New project request'), `${t('What I need')}: ${t(d.type)}`, `${t('Budget')}: ${d.budget ? t(d.budget) : t('Not sure yet')}`, '', d.details.trim()].join('\n');
      if (e.submitter?.dataset.send === 'email') {
        location.href = `mailto:${c.email}?subject=${encodeURIComponent(`${t('New project request')}: ${t(d.type)}`)}&body=${encodeURIComponent(text)}`;
        say('Your email app should open with the request written out. Press send there to deliver it.', true);
        if (navigator.clipboard) { // no email app on this device: the text is not lost
          const copy = document.createElement('button');
          copy.type = 'button'; copy.className = 'btn btn-ghost btn-sm'; copy.textContent = t('Copy the request');
          copy.addEventListener('click', () => navigator.clipboard.writeText(text).then(() => { copy.textContent = t('Copied'); }, () => {}));
          status.append(' ', copy);
        }
        return;
      }
      const w = window.open(wa(text), '_blank'); // no 'noopener' here: with it the browser always returns null, so a blocked window could not be told apart
      if (w) { try { w.opener = null; } catch (err) {} say('WhatsApp opened with your request written out. Press send there to deliver it.', true); return; }
      status.classList.remove('is-ok');
      status.textContent = `${t('Your browser blocked the WhatsApp window.')} `;
      const a = document.createElement('a');
      a.className = 'btn btn-ghost btn-sm'; a.href = wa(text); a.target = '_blank'; a.rel = 'noopener'; a.textContent = t('Open WhatsApp');
      status.append(a);
    });
  }

  /* ---------- contact shortcuts: shown after the first screen, away while the form is on screen ---------- */
  const shortcuts = $$('.wa-float, .m-cta'), first = $('.hero, .case-hero'), last = $('#contact');
  let past = false, atForm = false;
  const sync = () => shortcuts.forEach(el => el.classList.toggle('is-visible', past && !atForm));
  watch(first, e => { past = e.intersectionRatio < 0.45; sync(); }, { threshold: [0, 0.45] });
  watch(last, e => { atForm = e.isIntersecting; sync(); }, { threshold: 0.08 });
})();
