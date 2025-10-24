// ================== CONFIG: EDIT THESE ==================
  const ALBUM = {
    title: "album name",
    artist: "artist name",
    year: 2025,
    cover: "img/",
    ALBUM_ZIP_URL: "/media/", // e.g., "/media/your-album.zip"
    // 12 demo tracks — replace src + downloadUrl with your own MP3/OGG
    tracks: [
      { name: "song one", artist: "artis name", duration: 327, src: "/media/", downloadUrl: "/media/" },
      { name: "song two", artist: "artist name", duration: 199, src: "/media/", downloadUrl: "/media/" },
      { name: "song three", artist: "artist name", duration: 298, src: "/media/", downloadUrl: "/media/" },
      { name: "song four", artist: "artist name", duration: 241, src: "/media/", downloadUrl: "/media/" },
      { name: "song five", artist: "artist name", duration: 307, src: "/media/", downloadUrl: "/media/" },
      { name: "song six", artist: "artist name", duration: 265, src: "/media/", downloadUrl: "/media/" },
      { name: "song seven", artist: "artist name", duration: 196, src: "/media/", downloadUrl: "/media/" },
      { name: "song eight", artist: "artist name", duration: 265, src: "/media/", downloadUrl: "/media/" },
      { name: "song nine", artist: "artist name", duration: 106, src: "/media/", downloadUrl: "/media/" },
      { name: "song ten", artist: "artist name", duration: 519, src: "/media/", downloadUrl: "/media/" },
    ],
  };
  // =======================================================

  // Elements
  const audio = document.getElementById('audio');
  const art   = document.getElementById('art');
  const playPause = document.getElementById('playPause');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const cur = document.getElementById('cur');
  const dur = document.getElementById('dur');
  const timeline = document.getElementById('timeline');
  const bar = document.getElementById('bar');
  const volume = document.getElementById('volume');
  const muteBtn = document.getElementById('muteBtn');
  const statusHint = document.getElementById('statusHint');
  const tracksEl = document.getElementById('tracks');
  const albumYear = document.getElementById('albumYear');
  const albumZipBtn = document.getElementById('albumZipBtn');

  // State
  let index = 0; // current track index
  let seeking = false;

  // Init UI
  function fmtTime(s){ if(!Number.isFinite(s)) return '0:00'; s = Math.max(0, Math.floor(s)); const m = Math.floor(s/60); const ss = (s%60).toString().padStart(2,'0'); return `${m}:${ss}`; }
  function setArt(url){ art.style.backgroundImage = `url('${url}')`; art.parentElement.style.setProperty('--cover', `url('${url}')`); art.parentElement.style.setProperty('--coverRaw', url); art.parentElement.style.setProperty('--coverColor', '#000'); art.parentElement.style.setProperty('--coverGrad', ''); art.parentElement.previousElementSibling?.style?.setProperty?.('backgroundImage', `url('${url}')`); }

  function loadTrack(i){
    index = (i + ALBUM.tracks.length) % ALBUM.tracks.length;
    const t = ALBUM.tracks[index];
    audio.src = t.src; 
    audio.load();

    trackTitle.textContent = t.name;
    trackArtist.textContent = t.artist || ALBUM.artist;
    setArt(ALBUM.cover);

    // Active row styling
    [...document.querySelectorAll('.track')].forEach((row, idx)=>{
      row.classList.toggle('is-active', idx === index);
      const icon = row.querySelector('.rowPlay');
      icon.textContent = (idx === index && !audio.paused) ? '⏸' : '▶';
    });
  }

  function play(){ audio.play(); art.classList.add('is-playing'); playPause.textContent = '⏸'; updateRowIcons(); }
  function pause(){ audio.pause(); art.classList.remove('is-playing'); playPause.textContent = '▶'; updateRowIcons(); }
  function toggle(){ audio.paused ? play() : pause(); }
  function next(){ loadTrack(index+1); play(); }
  function prev(){ loadTrack(index-1); play(); }

  function updateRowIcons(){
    document.querySelectorAll('.rowPlay').forEach((btn, idx)=>{
      btn.textContent = (idx === index && !audio.paused) ? '⏸' : '▶';
    });
  }

  function buildTrackRow(t, i){
    const row = document.createElement('div');
    row.className = 'track';
    row.innerHTML = `
      <div class="idx">${String(i+1).padStart(2,'0')}</div>
      <div class="meta">
        <div class="name">${t.name}</div>
        <div class="sub">${t.artist || ALBUM.artist}</div>
      </div>
      <button class="iconbtn rowPlay" aria-label="Play ${t.name}">▶</button>
      <a class="dlbtn" href="${t.downloadUrl}" download>Download</a>
    `;
    row.querySelector('.rowPlay').addEventListener('click', ()=>{
      if(index === i){ toggle(); } else { loadTrack(i); play(); }
    });
    row.addEventListener('dblclick', ()=>{ loadTrack(i); play(); });
    return row;
  }

  function renderList(){
    tracksEl.innerHTML = '';
    ALBUM.tracks.forEach((t,i)=> tracksEl.appendChild(buildTrackRow(t,i)));
    albumYear.textContent = `${ALBUM.year} • ${ALBUM.tracks.length} tracks`;
  }

  // Timeline interactions
  function seekTo(clientX){
    const rect = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rect.left)/rect.width));
    audio.currentTime = p * (audio.duration || 0);
  }
  timeline.addEventListener('pointerdown', (e)=>{ seeking = true; seekTo(e.clientX); });
  window.addEventListener('pointermove', (e)=>{ if(seeking) seekTo(e.clientX); });
  window.addEventListener('pointerup', ()=> seeking=false);

  // Volume & mute
  volume.addEventListener('input', ()=>{ audio.volume = parseFloat(volume.value); muteBtn.textContent = audio.volume === 0 ? '🔇' : '🔊'; });
  muteBtn.addEventListener('click', ()=>{ if(audio.muted || audio.volume===0){ audio.muted=false; audio.volume = Math.max(0.6, audio.volume); volume.value = audio.volume; muteBtn.textContent='🔊'; } else { audio.muted=true; muteBtn.textContent='🔇'; }});

  // Transport
  playPause.addEventListener('click', toggle);
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);

  // Audio events
  audio.addEventListener('timeupdate', ()=>{
    bar.style.width = `${(audio.currentTime / (audio.duration||1))*100}%`;
    cur.textContent = fmtTime(audio.currentTime);
    dur.textContent = fmtTime(audio.duration);
  });
  audio.addEventListener('ended', next);
  audio.addEventListener('play', ()=>{ playPause.textContent='⏸'; art.classList.add('is-playing'); updateRowIcons(); });
  audio.addEventListener('pause', ()=>{ playPause.textContent='▶'; art.classList.remove('is-playing'); updateRowIcons(); });
  audio.addEventListener('loadedmetadata', ()=>{ dur.textContent = fmtTime(audio.duration); });
  audio.addEventListener('error', ()=>{ statusHint.textContent = '⚠️ Error loading track (check URL/CORS).'; setTimeout(()=>statusHint.textContent='', 4000); });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e)=>{
    if(["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) return;
    if(e.code === 'Space'){ e.preventDefault(); toggle(); }
    if(e.key.toLowerCase() === 'k'){ next(); }
    if(e.key.toLowerCase() === 'j'){ prev(); }
    if(e.key === 'ArrowRight'){ audio.currentTime = Math.min((audio.duration||0), audio.currentTime + 5); }
    if(e.key === 'ArrowLeft'){ audio.currentTime = Math.max(0, audio.currentTime - 5); }
    if(e.key === 'ArrowUp'){ audio.volume = Math.min(1, (audio.volume||0) + 0.05); volume.value = audio.volume; }
    if(e.key === 'ArrowDown'){ audio.volume = Math.max(0, (audio.volume||0) - 0.05); volume.value = audio.volume; }
  });

  // Album ZIP (either direct link or on-the-fly)
  albumZipBtn.addEventListener('click', async ()=>{
    if(ALBUM.ALBUM_ZIP_URL){
      // Just navigate to the hosted zip
      window.location.href = ALBUM.ALBUM_ZIP_URL; return;
    }
    if(!(window.JSZip && window.saveAs)){
      alert('Zip libraries not loaded. Provide ALBUM_ZIP_URL instead.'); return;
    }
    albumZipBtn.disabled = true; albumZipBtn.textContent = 'Preparing…';
    try{
      const zip = new JSZip();
      const folder = zip.folder(ALBUM.title.replace(/[^a-z0-9\- _]/gi,'_'));
      // Fetch each track as blob and add
      for(let i=0;i<ALBUM.tracks.length;i++){
        const t = ALBUM.tracks[i];
        albumZipBtn.textContent = `Adding ${String(i+1).padStart(2,'0')}/${ALBUM.tracks.length}…`;
        const res = await fetch(t.downloadUrl, {mode:'cors'});
        if(!res.ok) throw new Error('Failed to fetch '+t.downloadUrl);
        const blob = await res.blob();
        const ext = (t.downloadUrl.split('.').pop()||'mp3').split('?')[0];
        const safeName = `${String(i+1).padStart(2,'0')} - ${t.name}.${ext}`.replace(/[/\\]/g,'-');
        folder.file(safeName, blob);
      }
      const content = await zip.generateAsync({type:"blob"});
      saveAs(content, `${ALBUM.title.replace(/[^a-z0-9\- _]/gi,'_')}.zip`);
      albumZipBtn.textContent = 'Download Album (.zip)';
    }catch(err){
      console.error(err); alert('Could not build ZIP. Consider hosting a pre-made .zip and set ALBUM_ZIP_URL.');
      albumZipBtn.textContent = 'Download Album (.zip)';
    }finally{ albumZipBtn.disabled = false; }
  });

  // Boot
  (function init(){
    document.title = `${ALBUM.title} – Player`;
    document.querySelector('.title').textContent = ALBUM.title;
    document.getElementById('albumYear').textContent = `${ALBUM.year} • ${ALBUM.tracks.length} tracks`;
    setArt(ALBUM.cover);
    renderList();
    loadTrack(0);
  })();