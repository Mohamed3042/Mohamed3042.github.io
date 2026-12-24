/* No tracking, remote embeds or framework runtime. */
(() => {
  'use strict';
  const config = window.MONTAGE_SITE || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('site-navigation');
  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navigation.classList.toggle('is-open', open);
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu(); menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  const desktopQuery = window.matchMedia('(min-width: 761px)');
  desktopQuery.addEventListener('change', () => { if (desktopQuery.matches) closeMenu(); });
  const safeUrl = value => {
    if (!value || typeof value !== 'string') return null;
    try {
      const url = new URL(value, location.href);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };
  document.querySelectorAll('[data-version]').forEach(node => { node.textContent = String(config.version || '0.6.1'); });
  document.querySelectorAll('[data-source-link]').forEach(link => {
    const buildLink = link.hash === '#readme' || link.pathname.endsWith('/docs/INSTALL-DESKTOP.md');
    const value = buildLink ? config.buildInstructionsUrl : config.sourceUrl;
    const url = safeUrl(value);
    if (url) link.href = url;
  });
  const download = document.querySelector('[data-direct-download]');
  const downloadUrl = safeUrl(config.downloadUrl);
  function approvedInstaller(metadata, version, tag, digest, url) {
    if (!metadata || metadata.approved !== true || metadata.publicationVerified !== true) return false;
    if (!/^\d+\.\d+\.\d+$/.test(version) || !/^recovery-\d{8}-montage-\d+\.\d+\.\d+-g\d+$/.test(tag)) return false;
    if (!/^[a-f0-9]{64}$/.test(digest || '') || metadata.sha256 !== digest) return false;
    const name = `Montage-Pro-Workroom-${version}-x64-setup.exe`;
    const expectedUrl = `https://github.com/Mohamed3042/audiosync-pro/releases/download/${tag}/${name}`;
    return url === expectedUrl && tag.includes(`-montage-${version}-`) && metadata.version === version && metadata.tag === tag && metadata.name === name && Number.isSafeInteger(metadata.releaseId) && metadata.releaseId > 0 && Number.isSafeInteger(metadata.assetId) && metadata.assetId > 0 && Number.isSafeInteger(metadata.bytes) && metadata.bytes > 0;
  }
  const installerApproved = approvedInstaller(config.installerMetadata, config.version, config.releaseTag, config.installerSha256, downloadUrl);
  download.hidden = !installerApproved;
  if (installerApproved) download.href = downloadUrl;
  const downloadStatus = document.querySelector('[data-installer-status]');
  if (downloadStatus) downloadStatus.textContent = installerApproved ? `Verified installer: ${config.version} · Windows 64-bit · Private GitHub access required.` : 'Windows installer being prepared · Private GitHub access required.';
  const installerDescription = document.querySelector('[data-installer-description]');
  if (installerDescription) installerDescription.textContent = installerApproved ? `The verified Windows installer is version ${config.version}. Use Download for Windows with an authorized GitHub account. The link targets this exact private release rather than the repository’s Latest release.` : 'The next Windows installer is being prepared. View the GitHub releases overview for published builds; private repository access is required.';
  const releaseOverview = document.querySelector('[data-release-overview]');
  const releaseOverviewUrl = safeUrl(config.releaseOverviewUrl);
  if (releaseOverview && releaseOverviewUrl) { releaseOverview.href = releaseOverviewUrl; releaseOverview.hidden = installerApproved; }
  document.querySelectorAll('[data-native-desktop]').forEach(button => { button.hidden = !safeUrl(config.nativeDesktop); });

  const mediaDialog = document.getElementById('media-dialog');
  const requirementsDialog = document.getElementById('requirements-dialog');
  const title = document.getElementById('media-title');
  const video = document.getElementById('journey-video');
  function setCaptions(url) {
    video.querySelectorAll('track').forEach(track => {
      track.track.mode = 'disabled'; track.remove();
    });
    if (!url) return;
    const track = document.createElement('track');
    track.kind = 'captions'; track.srclang = 'en'; track.label = 'English journey captions'; track.default = true; track.src = url;
    video.append(track);
  }
  const image = document.getElementById('gallery-image');
  const galleryStage = document.getElementById('gallery-stage');
  const thumbnails = document.getElementById('gallery-thumbnails');
  const caption = document.getElementById('media-caption');
  const error = document.getElementById('media-error');
  const galleries = {
    import: ['assets/app-import.jpg', 'Import your footage', 'Installed 0.6.1 G3 Import: authored camera cards, source inspection and audio channel selection.'],
    sync: ['assets/app-sync.jpg', 'Bring your angles together', 'Installed 0.6.1 G3 Sync: the authored camera pair reports a measured 0.350 s offset.'],
    edit: ['assets/app-edit.jpg', 'Review the completed output', 'Installed 0.6.1 G3 Queue: a real completed authored output, retained from the earlier G2 job; playback was reviewed.'],
    deliver: ['assets/app-deliver.jpg', 'Review delivery options', 'Installed 0.6.1 G3 delivery options (demo folder AudioSync; no export performed for this capture).'],
    topaz: ['assets/app-topaz.jpg', 'Review Topaz settings', 'Installed 0.6.1 G3: Artemis amq-13, scale 2x, CPU. Genuine processing is documented separately from this settings capture.'],
    captions: ['assets/app-captions.jpg', 'Review caption controls', 'Installed 0.6.1 G3: authored 10-second preview and zero cues; this capture does not claim generated captions.'],
    profile: ['assets/app-profile.jpg', 'Your creative profile', "Installed 0.6.1 G3 authored QA profile: two inputs and two approved results guide this person's suggestions."]
  };
  const galleryKeys = Object.keys(galleries);
  let galleryIndex = 0;
  function showGallery(index) {
    galleryIndex = (index + galleryKeys.length) % galleryKeys.length;
    const entry = galleries[galleryKeys[galleryIndex]];
    image.src = entry[0]; image.alt = entry[1];
    title.textContent = entry[1]; caption.textContent = `${galleryIndex + 1} / ${galleryKeys.length} · ${entry[2]}`;
    error.hidden = true;
    thumbnails.querySelectorAll('button').forEach((button, position) => button.setAttribute('aria-pressed', String(position === galleryIndex)));
  }
  galleryKeys.forEach((key, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.setAttribute('aria-label', galleries[key][1]); button.setAttribute('aria-pressed', 'false');
    const thumbnail = document.createElement('img'); thumbnail.src = galleries[key][0]; thumbnail.alt = ''; thumbnail.loading = 'lazy';
    button.append(thumbnail); button.addEventListener('click', () => showGallery(index)); thumbnails.append(button);
  });
  document.querySelector('.gallery-prev').addEventListener('click', () => showGallery(galleryIndex - 1));
  document.querySelector('.gallery-next').addEventListener('click', () => showGallery(galleryIndex + 1));
  document.addEventListener('keydown', event => {
    if (mediaDialog.open && !galleryStage.hidden && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault(); showGallery(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let lastTrigger = null;
  let oldOverflow = '';
  function openDialog(dialog, trigger) {
    if (document.querySelector('dialog[open]')) return;
    lastTrigger = trigger;
    oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector('.close-dialog').focus();
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelectorAll('.close-dialog').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog === mediaDialog) { video.pause(); video.removeAttribute('src'); video.load(); }
      document.body.style.overflow = oldOverflow;
      if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    });
  });
  document.querySelectorAll('[data-watch]').forEach(button => {
    button.addEventListener('click', () => {
      const phone = button.dataset.watch === 'phone';
      const desktop = button.dataset.watch === 'desktop';
      mediaDialog.classList.toggle('is-phone', phone);
      title.textContent = desktop ? 'The installed Windows app' : phone ? 'The phone journey' : 'Watch the journey';
      caption.textContent = desktop ? 'Actual installed Montage Pro 0.6.1 G3 Windows window: 12-second static Home view and Engine ready proof. No interactive journey is recorded in this clip.' : 'Montage Pro 0.6.1 G3: an edited walkthrough assembled from genuine screenshots of installed browser interactions, with authored test media. Desktop and phone viewports; not continuous screen recording or a physical-phone test.';
      error.hidden = true;
      error.textContent = 'The recording could not load. Refresh the page and try again.';
      galleryStage.hidden = true; thumbnails.hidden = true;
      video.hidden = false;
      video.poster = desktop ? config.nativeDesktopPoster || 'assets/app-home.jpg' : phone ? 'assets/app-phone.jpg' : 'assets/app-home.jpg';
      const source = safeUrl(desktop ? config.nativeDesktop : phone ? config.phoneJourney : config.journey);
      const captionsUrl = safeUrl(desktop ? config.nativeDesktopCaptions : phone ? config.phoneJourneyCaptions : config.journeyCaptions);
      setCaptions(captionsUrl);
      if (source) video.src = source;
      else error.hidden = false;
      openDialog(mediaDialog, button);
      video.load();
      // User starts playback with native controls. Opening never autoplays sound.
    });
  });
  video.addEventListener('error', () => {
    if (mediaDialog.open && !video.hidden && video.getAttribute('src')) error.hidden = false;
  });
  image.addEventListener('error', () => {
    if (mediaDialog.open && !galleryStage.hidden) { error.textContent = 'The screen could not load. Refresh the page and try again.'; error.hidden = false; }
  });
  document.querySelectorAll('[data-gallery]').forEach(button => {
    button.addEventListener('click', () => {
      const entry = galleries[button.dataset.gallery];
      if (!entry) return;
      mediaDialog.classList.remove('is-phone');
      video.pause(); video.hidden = true;
      galleryStage.hidden = false; thumbnails.hidden = false;
      showGallery(galleryKeys.indexOf(button.dataset.gallery));
      error.textContent = 'The recording could not load. Refresh the page and try again.';
      openDialog(mediaDialog, button);
    });
  });
  document.querySelectorAll('[data-requirements]').forEach(button => {
    button.addEventListener('click', () => openDialog(requirementsDialog, button));
  });
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  let scheduled = false;
  function updateParallax() {
    scheduled = false;
    if (reducedMotion.matches) {
      parallax.forEach(node => node.style.removeProperty('translate'));
      return;
    }
    const viewport = window.innerHeight;
    parallax.forEach(node => {
      const section = node.closest('section');
      const rect = section.getBoundingClientRect();
      if (rect.bottom < -viewport || rect.top > viewport * 2) return;
      const factor = Number(node.dataset.parallax);
      const shift = Math.max(-55, Math.min(55, -rect.top * factor));
      node.style.translate = `0 ${shift.toFixed(1)}px`;
    });
  }
  function queueParallax() { if (!scheduled) { scheduled = true; requestAnimationFrame(updateParallax); } }
  window.addEventListener('scroll', queueParallax, { passive: true });
  window.addEventListener('resize', queueParallax, { passive: true });
  reducedMotion.addEventListener('change', queueParallax);
  queueParallax();
})();
