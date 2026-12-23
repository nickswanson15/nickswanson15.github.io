(() => {
  // The counter receives no page path, referrer, cookie or visitor ID.
  // The server deduplicates by network address for the current Pacific day.
  if (location.origin === 'https://nickswanson15.github.io' && window.top === window) {
    window.addEventListener('pageshow', () => {
      const count = () => fetch('https://ns15-daily-visits.nickswanson85.workers.dev/visit', {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true
      }).catch(() => {});
      if (document.prerendering) {
        document.addEventListener('prerenderingchange', count, {once:true});
      } else {
        count();
      }
    });
  }

  const root = document.documentElement;
  const find = s => document.querySelector(s);
  const theme = find('.theme');
  const menu = find('.menu');
  const nav = find('#nav');
  // Keep an already opened fallback menu usable during enhancement.
  const fallbackOpen = location.hash === '#nav' && matchMedia('(max-width:760px)').matches;
  root.classList.add('loaded');
  function appearance(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    find('meta[name="theme-color"]').content = dark ? '#141619' : '#fafaf8';
  }
  appearance(root.dataset.theme === 'dark');
  theme.onclick = () => {
    appearance(root.dataset.theme !== 'dark');
    try { localStorage.setItem('appearance', root.dataset.theme); } catch {}
  };
  const toggle = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  };
  if (fallbackOpen) {
    toggle(true);
    history.replaceState(history.state, '', location.pathname + location.search);
    if (!nav.contains(document.activeElement)) nav.querySelector('a').focus({preventScroll:true});
  }
  // A cached page keeps its DOM even if the theme changes on another page.
  window.addEventListener('pagehide', () => toggle(false));
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    try { appearance(localStorage.getItem('appearance') === 'dark'); } catch {}
  });
  menu.onclick = e => {
    const opening = !nav.classList.contains('open');
    toggle(opening);
    // The narrow navigation precedes its trigger in the tab order.
    if (opening && e.detail === 0) nav.querySelector('a').focus();
  };
  function dismissMenu(e) {
    if (!menu.contains(e.target) && !nav.contains(e.target)) toggle(false);
  }
  document.addEventListener('click', dismissMenu);
  document.addEventListener('focusin', dismissMenu);
  matchMedia('(max-width:760px)').addEventListener?.('change', () => toggle(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  function swipe(el, step) {
    let start;
    el.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    el.addEventListener('touchend', e => {
      if (!start || e.touches.length) return;
      const dx = start.clientX - e.changedTouches[0].clientX;
      const dy = start.clientY - e.changedTouches[0].clientY;
      start = null;
      if (Math.abs(dx) > Math.max(40,Math.abs(dy)*1.5)) {
        if (e.cancelable) e.preventDefault();
        step(Math.sign(dx));
      }
    }, {passive:false});
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function controls(el, step) {
    el.querySelector('[aria-label="Previous photo"]').onclick = () => step(-1);
    el.querySelector('[aria-label="Next photo"]').onclick = () => step(1);
    el.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }

  if (find('.album')) {
    const timeZone = 'America/Los_Angeles';
    const clock = new Intl.DateTimeFormat('en-US', {timeZone, hour:'numeric', minute:'2-digit'});
    const calendar = new Intl.DateTimeFormat('en-US', {timeZone, year:'numeric', month:'numeric', day:'numeric'});
    const quotes = JSON.parse(find('#quotes').textContent);
    const daily = find('.daily-quote');
    let lastDay;
    function tick() {
      const now = new Date();
      find('#clock').textContent = clock.format(now);
      const {year,month,day} = Object.fromEntries(calendar.formatToParts(now).map(p => [p.type,p.value]));
      // Compare calendar dates so daylight saving changes never skip or repeat a quote.
      const days = (Date.UTC(year,month-1,day) - Date.UTC(2026,11,22)) / 86400000;
      if (days === lastDay) return;
      lastDay = days;
      const [words,author] = quotes[((days % quotes.length) + quotes.length) % quotes.length];
      daily.querySelector('.words').textContent = '“' + words + '”';
      daily.querySelector('.byline').textContent = '— ' + author;
      daily.hidden = false;
    }
    tick();
    find('.local').hidden = false;
    setInterval(tick, 15000);
    document.addEventListener('visibilitychange', tick);
    const photos = JSON.parse(find('#photos').textContent);
    const stack = find('.stack');
    const pad = i => (i + photos.length) % photos.length;
    let current = 0;
    function link() {
      const item = photos[current];
      stack.href = '/life/#' + item.name;
      stack.setAttribute('aria-label','Open in Life. ' + item.alt);
    }
    function step(dir) {
      current = pad(current + dir);
      link();
      const front = stack.querySelector('.center');
      const next = stack.querySelector(dir > 0 ? '.right' : '.left');
      const back = stack.querySelector(dir > 0 ? '.left' : '.right');
      const img = back.querySelector('img');
      const photo = photos[pad(current+dir)];
      const url = '/assets/photos/' + photo.name;
      const widths = [480,880].filter(w => w < photo.width).concat(photo.width);
      img.srcset = widths.map(w => url + '-' + w + '.webp ' + w + 'w').join(', ');
      img.src = url + '-' + Math.min(880,photo.width) + '.webp';
      img.alt = photo.alt;
      img.width = photo.width;
      img.height = photo.height;
      back.className = 'print ' + (dir > 0 ? 'right' : 'left');
      front.className = 'print ' + (dir > 0 ? 'left' : 'right');
      next.className = 'print center';
      stack.append(next);
      stack.prepend(back);
      if (!reduced.matches) {
        back.animate([{opacity:0},{opacity:1}],{duration:400});
        next.animate([{transform:'translateX('+ (dir*23) +'%) rotate('+(dir*8)+'deg) scale(.92)'},{}],
          {duration:410,easing:'cubic-bezier(.2,.8,.15,1)'});
      }
      find('#caption').textContent = (current+1) + ' of ' + photos.length + '. ' + photos[current].alt;
    }
    link();
    controls(find('.album'),step);
    swipe(stack,step);
  }

  const filters = find('.filters');
  if (filters) {
    const choices = filters.querySelectorAll('button');
    const entries = document.querySelectorAll('#reading li');
    choices.forEach(choice => choice.onclick = () => {
      const kind = choice.dataset.filter;
      choices.forEach(button => button.setAttribute('aria-pressed',button === choice));
      entries.forEach(item => {item.hidden = kind !== 'all' && kind !== item.dataset.kind;});
    });
  }

  if (find('.mosaic')) {
    const tiles = Array.from(document.querySelectorAll('.tile'));
    const grid = find('.mosaic');
    const buttons = document.querySelectorAll('.views button');
    const initialSizes = tiles.map(tile => tile.querySelector('img').sizes);
    // In Large view landscape photos span both columns, up to the page width.
    const fullWidth = 'auto, (max-width: 760px) 88vw, (max-width: 920px) 90.8vw, (max-width: 1100px) 89.2vw, min(85.2vw, 1200px)';
    const columnWidth = '(max-width: 760px) 90vw, (max-width: 1400px) 45vw, 600px';
    buttons.forEach((button,i) => button.onclick = () => {
      grid.classList.toggle('big', i === 1);
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      tiles.forEach((tile, index) => {
        const largeSizes = tile.classList.contains('landscape') ? fullWidth : columnWidth;
        tile.querySelector('img').sizes = i === 1 ? largeSizes : initialSizes[index];
      });
    });
    setupViewer(tiles, find('.viewer:not(#places-viewer)'), location.pathname + location.search);
  }

  const places = find('#places-viewer');
  if (places) setupViewer(Array.from(document.querySelectorAll('.souvenir')), places, '#places');

  function setupViewer(tiles, dialog, returnUrl) {
    if (!dialog.showModal) return;
    const art = dialog.querySelector('img');
    const dismiss = dialog.querySelector('.dismiss');
    // Following a fragment can move focus back to the page after showModal().
    function restoreFocus() {
      if (dialog.open && !dialog.contains(document.activeElement)) {
        dismiss.focus({preventScroll:true});
      }
    }
    const num = i => String(i).padStart(2,'0');
    let at = 0;
    const show = i => {
      at = (i+tiles.length) % tiles.length;
      const tile = tiles[at];
      const preview = tile.querySelector('img');
      art.src = preview.currentSrc || preview.src;
      art.alt = preview.alt;
      const caption = tile.querySelector('span')?.textContent;
      dialog.querySelector('.count').textContent = (caption ? caption + '  ·  ' : '') + num(at+1) + ' / ' + num(tiles.length);
      if (!dialog.open) dialog.showModal();
      // Give the viewer one history entry, even when browsing many photos.
      if (location.hash !== '#' + tile.id) {
        history.replaceState(history.state, '', '#' + tile.id);
      }
      const high = new Image();
      high.onload = () => {if (tile === tiles[at]) art.src = high.src;};
      high.src = tile.href;
    };
    tiles.forEach((tile,i) => tile.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState({fromPhotoGrid:true}, '', '#' + tile.id);
      show(i);
    });
    const step = dir => show(at+dir);
    controls(dialog, step);
    swipe(dialog.querySelector('.stage'), step);
    function closeViewer() {
      if (history.state?.fromPhotoGrid) {
        history.back();
      } else {
        // A direct link has no preceding grid entry.
        history.replaceState(null, '', returnUrl);
        dialog.close();
      }
    }
    dismiss.onclick = closeViewer;
    dialog.addEventListener('cancel', e => {
      e.preventDefault();
      closeViewer();
    });
    dialog.addEventListener('click', e => {
      if (e.target === dialog || e.target === dialog.querySelector('.stage')) closeViewer();
    });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      tiles[at].focus({preventScroll:true});
      const b = tiles[at].getBoundingClientRect();
      if (b.bottom < 0 || b.top > window.innerHeight) tiles[at].scrollIntoView({block:'center'});
    });
    function syncViewer() {
      const index = tiles.findIndex(t => t.id === location.hash.slice(1));
      if (index >= 0) {
        show(index);
        requestAnimationFrame(restoreFocus);
      } else if (dialog.open) dialog.close();
    }
    window.addEventListener('pageshow', () => requestAnimationFrame(restoreFocus));
    window.addEventListener('popstate', syncViewer);
    syncViewer();
  }
})();
