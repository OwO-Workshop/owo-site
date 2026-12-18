(function () {
  'use strict';

  // Reading progress indicator via native <progress> value (zero inline style mutations)
  var progressEl = document.getElementById('progress');
  function updateProgress() {
    if (!progressEl) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    progressEl.value = max > 0 ? Math.min(100, Math.max(0, (h.scrollTop / max) * 100)) : 0;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Print / Save as PDF button
  var printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }

  // Mobile TOC drawer
  var tocToggle = document.getElementById('tocToggle');
  var sidebar = document.getElementById('sidebarNav');
  if (tocToggle && sidebar) {
    tocToggle.addEventListener('click', function () {
      var open = sidebar.classList.toggle('mobile-open');
      tocToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    sidebar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (sidebar.classList.contains('mobile-open')) {
          sidebar.classList.remove('mobile-open');
          tocToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // Active section tracking via IntersectionObserver
  var tocLinks = {};
  document.querySelectorAll('.toc-list a[data-toc]').forEach(function (a) {
    tocLinks[a.getAttribute('data-toc')] = a;
  });
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  function setActiveToc(id) {
    Object.keys(tocLinks).forEach(function (k) {
      tocLinks[k].setAttribute('aria-current', k === id ? 'true' : 'false');
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    var io = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (e) { return e.isIntersecting; });
      if (visible.length) {
        visible.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        setActiveToc(visible[0].target.id);
      }
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }
  setActiveToc('exec-summary');

  // Interactive adoption checklist counters
  document.querySelectorAll('details.drawer').forEach(function (drawer) {
    var boxes = drawer.querySelectorAll('.checklist input[type="checkbox"]');
    var badge = drawer.querySelector('[data-check-count]');
    if (!boxes.length || !badge) return;
    function refresh() {
      var done = 0;
      boxes.forEach(function (cb) { if (cb.checked) done += 1; });
      badge.textContent = done + ' / ' + boxes.length;
    }
    boxes.forEach(function (cb) { cb.addEventListener('change', refresh); });
    refresh();
  });

  // Copy buttons on wire and policy panels
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = btn.closest('.wire-panel');
      var pre = panel ? panel.querySelector('pre') : null;
      if (!pre) return;
      var text = pre.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          var prev = btn.textContent;
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = prev; }, 1400);
        });
      }
    });
  });

  // Embedded explainer video: default 1.5x playback speed + 12 chapter jumps
  var player = document.getElementById('explainer-player');
  if (player) {
    var chapBtns = Array.prototype.slice.call(document.querySelectorAll('#explainer-video .chap-btn'));
    var speedBtns = Array.prototype.slice.call(document.querySelectorAll('#explainer-video .speed-btn'));
    var nowPlaying = document.getElementById('videoNowPlaying');
    var chapTimes = chapBtns.map(function (b) { return parseFloat(b.getAttribute('data-time')) || 0; });
    var preferredSpeed = 1.5;
    var applyingRate = false;
    var metadataReady = false;
    var pendingSeek = null;

    function syncSpeedButtons(rate) {
      speedBtns.forEach(function (btn) {
        var val = parseFloat(btn.getAttribute('data-speed'));
        btn.setAttribute('aria-pressed', Math.abs(val - rate) < 0.01 ? 'true' : 'false');
      });
    }

    function applySpeed(rate) {
      preferredSpeed = rate;
      applyingRate = true;
      player.defaultPlaybackRate = rate;
      player.playbackRate = rate;
      applyingRate = false;
      syncSpeedButtons(rate);
    }

    function setActiveChapter(idx) {
      chapBtns.forEach(function (btn, i) {
        var active = i === idx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-current', active ? 'true' : 'false');
      });
      if (nowPlaying && chapBtns[idx]) {
        var titleEl = chapBtns[idx].querySelector('.chap-title');
        if (titleEl) {
          nowPlaying.textContent = titleEl.textContent + ' \u00b7 11:34 \u00b7 1080p';
        }
      }
    }

    applySpeed(preferredSpeed);

    player.addEventListener('loadedmetadata', function () {
      metadataReady = true;
      if (pendingSeek !== null) {
        player.currentTime = pendingSeek;
        pendingSeek = null;
      }
      applySpeed(preferredSpeed);
    });

    player.addEventListener('play', function () {
      if (Math.abs(player.playbackRate - preferredSpeed) > 0.001) {
        applySpeed(preferredSpeed);
      }
    });

    player.addEventListener('ratechange', function () {
      if (applyingRate || !metadataReady) return;
      preferredSpeed = player.playbackRate;
      player.defaultPlaybackRate = preferredSpeed;
      syncSpeedButtons(preferredSpeed);
    });

    speedBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rate = parseFloat(btn.getAttribute('data-speed'));
        if (rate > 0) applySpeed(rate);
      });
    });

    chapBtns.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        var sec = chapTimes[idx];
        setActiveChapter(idx);
        applySpeed(preferredSpeed);
        if (player.readyState >= 1) {
          player.currentTime = sec;
          var p = player.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          pendingSeek = sec;
          player.load();
          var p2 = player.play();
          if (p2 && p2.catch) p2.catch(function () {});
        }
      });
    });

    player.addEventListener('timeupdate', function () {
      var t = player.currentTime + 0.15;
      var active = 0;
      for (var i = 0; i < chapTimes.length; i++) {
        if (t >= chapTimes[i]) active = i;
      }
      setActiveChapter(active);
    });
  }
})();
