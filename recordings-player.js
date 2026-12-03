(() => {
  const clips = window.GAMMASCAPE_RECORDINGS;
  const timing = window.GAMMASCAPE_FILM_TIMES;
  const mediaURL = file => file+'?cut='+timing.edition;
  const el = id => document.getElementById(id);
  const player = el('clip-video');
  const names = { showcase:'Showcase · 5090', paired:'Third-person + ego', 'third-person':'Third-person', ego:'Ego', 'right-wrist':'Right wrist', 'left-wrist':'Left wrist' };
  let active;
  function view(key, preserve = false) {
    const time = preserve ? player.currentTime : 0;
    player.pause();
    player.src = mediaURL(active.files[key]);
    player.poster = key === 'third-person' ? active.poster : '';
    player.load();
    if (time) player.addEventListener('loadedmetadata', () => { player.currentTime = Math.min(time, player.duration); }, { once:true });
    el('clip-download').href = mediaURL(active.files[key]);
    el('clip-render-note').textContent = key==='showcase' ? active.render_note : (active.camera_note || 'Original recorded camera stream · continuous excerpt');
    [...el('view-options').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === key)));
  }
  function select(clip, scroll = false) {
    active = clip;
    el('clip-source').textContent = clip.scene;
    el('clip-title').textContent = clip.title;
    const badge = el('clip-outcome');
    badge.textContent = clip.recorded_task_success ? 'Source trial completed' : 'Failed source trial';
    badge.classList.toggle('failure', !clip.recorded_task_success);
    el('clip-context').textContent = `${timing.excerpts[clip.id].toFixed(1)} s excerpt · ${clip.task_id}`;
    el('clip-control').textContent = `${clip.controller} · privileged feedback · no virtual grasp binding`;
    const full=window.GAMMASCAPE_FULL?.[clip.case];
    const links=el('full-episode-links');links.replaceChildren();links.hidden=!full;
    if(full) {
      const label=document.createElement('span');label.textContent='Full source episode: ';links.append(label);
      Object.entries(full).forEach(([name,url])=>{ const a=document.createElement('a');a.href=mediaURL(url);a.textContent=names[name];a.target='_blank';a.rel='noopener';links.append(a); });
    }
    const replayLinks=el('full-replay-links');replayLinks.replaceChildren();replayLinks.hidden=!clip.full_replay;
    if(clip.full_replay) {
      const label=document.createElement('span');label.textContent='Complete 5090 replay: ';replayLinks.append(label);
      Object.entries(clip.full_replay).forEach(([name,url])=>{const a=document.createElement('a');a.href=mediaURL(url);a.textContent=names[name];a.target='_blank';a.rel='noopener';replayLinks.append(a);});
    }
    const warning = el('clip-warning');
    warning.hidden = !clip.id.includes('grasp-');
    warning.textContent = 'Trial 1 and Trial 2 are separate resets. An operator supplied the earlier failure record; the agent measured the new state and revised its grasp. They are not one continuous recovery episode.';
    el('view-options').replaceChildren();
    Object.entries(names).filter(([key]) => clip.files[key]).forEach(([key,label]) => {
      const b = document.createElement('button'); b.type='button'; b.textContent=label; b.dataset.view=key;
      b.addEventListener('click',() => view(key,true)); el('view-options').append(b);
    });
    view(clip.preferredView || 'paired');
    document.querySelectorAll('.recording-card').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.id === clip.id)));
    if(el('camera-archive').open) history.replaceState(null,'','#'+clip.id);
    if(scroll) document.querySelector('.recording-player').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  clips.forEach(clip => {
    const b=document.createElement('button'); b.type='button'; b.className='recording-card'; b.dataset.id=clip.id; b.dataset.scene=clip.scene.split(' / ')[0];
    const img=document.createElement('img'); img.src=clip.poster; img.alt=clip.title; img.loading='lazy';
    const body=document.createElement('span'); body.className='recording-card-body';
    const purpose=document.createElement('small'); purpose.className='recording-purpose'; purpose.textContent=clip.purpose;
    const title=document.createElement('strong'); title.textContent=clip.title;
    const meta=document.createElement('small'); meta.textContent=`${clip.scene} · ${timing.excerpts[clip.id].toFixed(1)} s`;
    body.append(purpose,title,meta); b.append(img,body); b.addEventListener('click',()=>select(clip,true)); el('recording-cards').append(b);
  });
  el('recording-source').addEventListener('change',e => {
    const value=e.target.value;
    const shown=clips.filter(c=>!value||c.scene.startsWith(value));
    document.querySelectorAll('.recording-card').forEach(b=>b.hidden=!!value&&b.dataset.scene!==value);
    el('recording-count').textContent=`${shown.length} recorded excerpts`;
    if(!shown.includes(active)) select(shown[0]);
  });
  el('recording-count').textContent=`${clips.length} recorded excerpts`;
  const initial=clips.find(c=>c.id===location.hash.slice(1));
  if(initial) el('camera-archive').open=true;
  select(initial||clips[0]);
  if(initial) requestAnimationFrame(()=>document.querySelector('.recording-player').scrollIntoView({block:'start'}));
  el('camera-archive').addEventListener('toggle',()=>{if(!el('camera-archive').open) player.pause();});
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) player.pause(); });
})();
