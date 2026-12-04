(() => {
  'use strict';
  // Loaded after this gallery's content.js by the project homepage.
  const data = window.GAMMASCAPE_SITE;
  const timetables = window.GAMMASCAPE_FILM_TIMES;
  const byId = id => document.getElementById(id);
  const text = (id, value) => { byId(id).textContent = value; };
  const asset = name => 'assets/images/' + name;
  let lastDialogTrigger = null;
  function setImage(id, name, alt) { const el = byId(id); el.src = asset(name); el.alt = alt; }
  function selectTab(listId, index, panelId) {
    const tabs = [...byId(listId).querySelectorAll('[role="tab"]')];
    tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; });
    byId(panelId).setAttribute('aria-labelledby', tabs[index].id);
  }
  function makeTabs(listId, entries, panelId, render, className, initialIndex = 0) {
    const list = byId(listId);
    entries.forEach((entry, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = className;
      button.id = `${listId}-${index}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panelId);
      const label = entry.label || entry.title;
      button.setAttribute('aria-label', label);
      if (listId === 'task-tabs') {
        const thumb = document.createElement('span'); thumb.className = 'task-tab-thumb';
        const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy';
        img.src = entry.id === 'collection' ? asset('features/r1-mug-lift.jpg') : asset(entry.views[0].image);
        thumb.append(img); button.append(thumb);
        if (entry.clip) {
          thumb.classList.add('has-film');
          button.setAttribute('aria-description', 'Includes a complete task recording');
        }
      }
      const title = document.createElement('span'); title.textContent = label; button.append(title);
      button.addEventListener('click', () => render(index));
      list.append(button);
    });
    list.addEventListener('keydown', event => {
      const tabs = [...list.querySelectorAll('[role="tab"]')];
      let i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      if (['ArrowRight', 'ArrowDown'].includes(event.key)) i = (i + 1) % tabs.length;
      else if (['ArrowLeft', 'ArrowUp'].includes(event.key)) i = (i + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') i = 0;
      else if (event.key === 'End') i = tabs.length - 1;
      else return;
      event.preventDefault(); tabs[i].click(); tabs[i].focus();
    });
    render(initialIndex);
  }
  const film = byId('task-film');
  let activeTask;
  const covers = new Map();
  const playFilm = new Map();
  const clearSeek = new Map();
  function clockTime(t) {
    const whole = Math.round(t); return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  }
  document.querySelectorAll('video.inline-film').forEach(video => {
    // The HTML src is the no-script fallback. With JS, attach the file only
    // on Play: load() while browsing tabs otherwise fetches it in Chromium.
    video.dataset.src = video.getAttribute('src');
    video.removeAttribute('src');
    const frame = document.createElement('div'); frame.className = 'film-frame';
    video.before(frame); frame.append(video);
    const cover = document.createElement('button'); cover.type = 'button'; cover.className = 'film-cover';
    const poster = document.createElement('img'); poster.alt = ''; poster.loading = 'lazy';
    const play = document.createElement('span'); play.className = 'film-play-mark'; play.textContent = 'Play';
    cover.append(poster, play); frame.append(cover);
    let pending = null;
    function applySeek() {
      if (pending !== null && video.readyState >= 1) {
        video.currentTime = Math.min(pending, Math.max(0, video.duration - .05)); pending = null;
      }
    }
    clearSeek.set(video, () => { pending = null; });
    video.addEventListener('loadedmetadata', applySeek);
    function coverShot(label) {
      const src = video.getAttribute('poster');
      if (poster.getAttribute('src') !== src) poster.src = src;
      cover.setAttribute('aria-label', 'Play: ' + label);
      cover.hidden = false; video.tabIndex = -1;
    }
    function start(time, focus = false) {
      cover.hidden = true; video.tabIndex = 0;
      pending = Number.isFinite(time) ? time : null;
      if (!video.hasAttribute('src')) video.setAttribute('src', video.dataset.src);
      if (focus) video.focus({preventScroll:true});
      applySeek();
      video.play().catch(() => { video.controls = true; });
    }
    playFilm.set(video,start);
    cover.addEventListener('click', () => start(null,true));
    video.addEventListener('play', () => { cover.hidden = true; video.tabIndex = 0; });
    video.addEventListener('ended', () => {
      const restoreFocus = document.activeElement === video;
      cover.hidden = false; video.tabIndex = -1;
      if (restoreFocus) cover.focus({preventScroll:true});
    });
    covers.set(video, coverShot);
    const label = video.getAttribute('aria-label') || byId(video.getAttribute('aria-labelledby')).textContent;
    coverShot(label);
  });
  function setMediaMode(showFilm) {
    if (!showFilm) film.pause();
    byId('task-clip').hidden = !showFilm;
    byId('task-stills').hidden = showFilm;
    byId('task-mode-film').setAttribute('aria-pressed', String(showFilm));
    byId('task-mode-stills').setAttribute('aria-pressed', String(!showFilm));
    if (activeTask) text('task-meta', [activeTask.scene, activeTask.embodiment, showFilm ? 'Contact collection' : activeTask.mediaLabel].join(' · '));
  }
  function selectFilm(clip) {
    const src = clip ? 'assets/video/task-runs/' + clip.file + '.mp4?cut=' + timetables.edition : null;
    if ((film.dataset.src || null) !== src) {
      film.pause();
      clearSeek.get(film)();
      if (film.hasAttribute('src')) { film.removeAttribute('src'); film.load(); }
      if (clip) film.dataset.src = src; else delete film.dataset.src;
    }
    byId('task-media-switch').hidden = !clip;
    if (clip) {
      film.poster = asset('task-runs/' + clip.file + '.jpg');
      film.width = 1152; film.height = 576;
      byId('task-clip').dataset.shape = 'wide';
      byId('task-film-file').href = src;
      byId('task-download').href = src;
      text('task-film-title', clip.title); text('task-film-meta', 'Full task · ' + clockTime(timetables.runs[clip.file].seconds) + ' · Body and action views');
      covers.get(film)(clip.title);
    }
    setMediaMode(Boolean(clip));
  }
  byId('task-mode-film').addEventListener('click', () => setMediaMode(true));
  byId('task-mode-stills').addEventListener('click', () => setMediaMode(false));
  document.querySelectorAll('button[data-jump][data-film]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const video = byId(button.dataset.film);
      video.scrollIntoView({block:'nearest',behavior:'instant'});
      playFilm.get(video)(Number(button.dataset.jump));
    });
  });
  const inlineFilms = Array.from(document.querySelectorAll('.inline-film'));
  inlineFilms.forEach(video => video.addEventListener('play', () => {
    inlineFilms.forEach(other => { if (other !== video && !other.paused) other.pause(); });
  }));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) inlineFilms.forEach(video => { if (document.pictureInPictureElement !== video) video.pause(); });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting && !target.paused && document.pictureInPictureElement !== target && !document.fullscreenElement) target.pause();
    }));
    inlineFilms.forEach(video => observer.observe(video));
  }
  function renderTask(index) {
    const item = data.tasks[index];
    if (activeTask === item) return;
    activeTask = item;
    selectTab('task-tabs', index, 'task-panel');
    text('task-title', item.title); text('task-family', item.family);
    text('task-goal', item.goal);
    text('task-meta', [item.scene, item.embodiment, item.mediaLabel].join(' · '));
    byId('task-stages').replaceChildren(...item.stages.map((value,index) => {
      const li = document.createElement('li');
      const t = timetables.runs[item.clip.file].byStep[item.clip.steps[index]];
      const jump = document.createElement('button'); jump.className = 'task-chapter'; jump.type = 'button';
      jump.setAttribute('aria-label','Jump to ' + clockTime(t) + ': ' + value);
      const section = document.createElement('span'); section.textContent = value;
      const time = document.createElement('span'); time.className = 'chapter-clock'; time.textContent = clockTime(t);
      jump.append(section,time);
      jump.addEventListener('click', () => {
        setMediaMode(true);
        film.scrollIntoView({block:'nearest',behavior:'instant'});
        playFilm.get(film)(t);
      });
      li.append(jump); return li;
    }));
    const choices = byId('image-choices'); choices.replaceChildren();
    choices.hidden = item.views.length < 2;
    if (!choices.hidden) item.views.forEach(({ image, alt }, i) => {
      const b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-label', alt);
      b.setAttribute('aria-pressed', String(i === 0));
      const img = document.createElement('img'); img.src = asset(image); img.alt = ''; b.append(img);
      b.addEventListener('click', () => {
        setImage('task-image', image, alt);
        [...choices.children].forEach(child => child.setAttribute('aria-pressed', String(child === b)));
      }); choices.append(b);
    });
    setImage('task-image', item.views[0].image, item.views[0].alt);
    selectFilm(item.clip);
  }
  const requestedTask = new URLSearchParams(window.location.search).get('task');
  const firstTask = Math.max(0, data.tasks.findIndex(item => item.id === requestedTask));
  makeTabs('task-tabs', data.tasks, 'task-panel', renderTask, 'task-tab', firstTask);

  data.taxonomy.forEach(group => {
    const block = document.createElement('article'); const heading = document.createElement('h3');
    heading.textContent = group.group + ' '; const count = document.createElement('small');
    count.textContent = `(${group.families.length})`; heading.append(count);
    const list = document.createElement('ul');
    group.families.forEach(family => { const li = document.createElement('li'); li.textContent = family; list.append(li); });
    block.append(heading, list); byId('task-taxonomy').append(block);
  });

  const header = document.querySelector('.site-header');
  const navLinks = [...header.querySelectorAll('nav a')];
  let navQueued = false;
  function updateNavigation() {
    header.classList.toggle('scrolled', header.getBoundingClientRect().top <= 0);
    let active = null;
    navLinks.forEach(link => { if (document.querySelector(link.getAttribute('href')).getBoundingClientRect().top <= 160) active = link; });
    navLinks.forEach(link => { link.classList.toggle('active', link === active); if (link === active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
    navQueued = false;
  }
  addEventListener('scroll', () => { if (!navQueued) { navQueued = true; requestAnimationFrame(updateNavigation); } }, { passive: true });
  updateNavigation();

  function openDialog(id, trigger) {
    const dialog = byId(id); lastDialogTrigger = trigger || document.activeElement;
    dialog.showModal(); document.body.style.overflow = 'hidden';
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => { document.body.style.overflow = ''; lastDialogTrigger?.focus(); });
  });
  byId('task-image-open').addEventListener('click', event => {
    const image = byId('enlarged-image'); image.src = byId('task-image').src; image.alt = byId('task-image').alt;
    text('enlarged-caption', image.alt);
    openDialog('image-dialog', event.currentTarget);
  });
  const resourceIcons = {
    paper: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-16-2 20"/></svg>',
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m12 2 9 5v10l-9 5-9-5V7zm0 10v10M3 7l9 5 9-5M7 4l9 5"/></svg>'
  };
  function releaseLink(url) {
    const link = byId('resource-links').content.firstElementChild.cloneNode(false);
    link.href = url;
    return link;
  }
  function heroResource({ key, label, url, action }) {
    const card = url ? releaseLink(url) : document.createElement('div');
    card.className = 'hero-resource';
    card.innerHTML = resourceIcons[key];
    const copy = document.createElement('span');
    const title = document.createElement('strong'); title.textContent = label;
    const state = document.createElement('small'); state.textContent = url ? action : 'Coming soon';
    copy.append(title, state); card.append(copy);
    return card;
  }
  data.resources.filter(r => r.featured).forEach(r => byId('hero-resource-links').append(heroResource(r)));
  byId('footer-releases').replaceChildren(...data.resources.filter(r => r.url).map(r => {
    const link = releaseLink(r.url);
    link.textContent = r.key === 'paper' ? 'Paper on arXiv' : r.label;
    return link;
  }));
  const pending = data.resources.filter(r => !r.url);
  const note = byId('footer-upcoming');
  note.hidden = pending.length === 0;
  const names = pending.filter(r => ['code', 'data'].includes(r.key))
    .map(r => r.key === 'code' ? 'simulator code' : 'task dataset');
  const notices = [];
  if (names.length) notices.push('We will open-source the ' + new Intl.ListFormat('en-GB').format(names) + '.');
  if (pending.some(r => r.key === 'docs')) notices.push('Documentation is coming soon.');
  note.textContent = notices.join(' ');
})();
