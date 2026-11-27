(() => {
  'use strict';

  const partSize = 10 * 1024 * 1024;

  for (const link of document.querySelectorAll('.game-download[data-parts]')) {
    if (location.protocol === 'file:') continue;
    const status = document.getElementById(link.dataset.status);
    if (!status) continue;
    const source = new URL(link.href);
    const count = Number(link.dataset.parts);
    const total = Number(link.dataset.bytes);
    const prefix = link.dataset.prefix;
    let active = null;
    let savedUrl = '';
    let releaseTimer;

    function releaseDownload() {
      clearTimeout(releaseTimer);
      if (savedUrl) URL.revokeObjectURL(savedUrl);
      savedUrl = '';
    }

    link.addEventListener('click', async event => {
      event.preventDefault();
      if (active) return;
      releaseDownload();

      const job = new AbortController();
      active = job;
      link.setAttribute('aria-busy', 'true');
      const label = document.createElement('span');
      label.textContent = '다운로드 준비 중… ';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'transfer-cancel';
      cancel.textContent = '취소';
      cancel.addEventListener('click', () => job.abort(), { once: true });
      status.replaceChildren(label, cancel);

      try {
        if (!Number.isSafeInteger(total) || total <= 0 || count !== Math.ceil(total / partSize)) {
          throw new Error('Invalid file metadata');
        }
        const chunks = [];
        let bytes = 0;
        for (let i = 1; i <= count; i++) {
          const chunkUrl = new URL(prefix + '-' + i + '.bin', source);
          const response = await fetch(chunkUrl, { signal: job.signal });
          if (!response.ok) throw new Error('Download failed');
          const chunk = await response.blob();
          if (chunk.size !== Math.min(partSize, total - bytes)) throw new Error('Incomplete file');
          chunks.push(chunk);
          bytes += chunk.size;
          label.textContent = '다운로드 준비 중 ' + Math.floor(bytes / total * 100) + '% ';
        }
        if (bytes !== total || job.signal.aborted) throw new Error('Incomplete file');
        const zip = new Blob(chunks, { type: 'application/zip' });
        savedUrl = URL.createObjectURL(zip);
        const save = document.createElement('a');
        save.href = savedUrl;
        save.download = link.download || source.pathname.split('/').pop();
        save.textContent = 'ZIP 다시 저장';
        const instructions = ' · 압축을 풀고 ' + link.dataset.exe + '를 실행하세요.';
        status.replaceChildren(save, instructions);
        save.click();

        // Keep a second save action available if the browser suppresses an automatic download.
        releaseTimer = setTimeout(() => {
          releaseDownload();
          status.textContent = instructions.slice(3);
        }, 5 * 60 * 1000);
      } catch {
        status.textContent = job.signal.aborted
          ? '다운로드 준비를 취소했습니다.'
          : '파일을 준비하지 못했습니다. 다운로드 버튼을 눌러 다시 시도하세요.';
      } finally {
        if (document.activeElement === cancel) link.focus({ preventScroll: true });
        active = null;
        link.removeAttribute('aria-busy');
      }
    });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = Array.from(document.querySelectorAll('.entry, [data-reveal]'));
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  let frame = 0;
  function paintProgress() {
    frame = 0;
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    const progressValue = scrollRange ? Math.max(0, Math.min(1, window.scrollY / scrollRange)) : 0;
    progress.style.transform = 'scaleX(' + progressValue + ')';
  }
  function refreshProgress() {
    if (!frame) frame = window.requestAnimationFrame(paintProgress);
  }

  window.addEventListener('scroll', refreshProgress, { passive: true });
  window.addEventListener('resize', refreshProgress);
  if ('ResizeObserver' in window) new ResizeObserver(refreshProgress).observe(document.body);
  paintProgress();

  if (!('IntersectionObserver' in window)) return;
  const active = new Map();
  const initialized = new WeakSet();
  for (const section of sections) {
    section.addEventListener('animationend', event => {
      if (event.target === section) section.classList.remove('folio-reveal');
    });
  }

  // Content is always rendered. Only an item newly entering the viewport animates.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = entry.target;
      if (entry.isIntersecting && !active.get(element)) {
        if (initialized.has(element) && !reduceMotion.matches) element.classList.add('folio-reveal');
        active.set(element, true);
      } else if (!entry.isIntersecting) {
        element.classList.remove('folio-reveal');
        active.set(element, false);
      }
      initialized.add(element);
    }
  }, { threshold: 0, rootMargin: '0px 0px -3% 0px' });
  for (const section of sections) observer.observe(section);
})();
