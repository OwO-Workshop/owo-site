(function () {
  'use strict';

  var PROFILE_INFO = {
    '1': {
      title: 'Profile 1: Local / Solo (1 Dev · Desktop, CLI, or Edge App)',
      stack: 'Local Unix socket (0600), SQLite WAL files, modular monolith, OS peer credentials (LOCAL_PEERCRED).',
      start: 'Focus first on Sections 1, 2 (2.1, 2.2, 2.4), 3 (3.1, 3.3), 4, 6, 7, 8, 11, and the Section 12 worked case study. Defer OCI containers, remote IdP auth, ClickHouse, and multi-agent CAS/DAG queues.',
      jumps: [
        ['#sec-1', '01 Thesis'], ['#sec-2', '02 Context & Testing'], ['#sec-2-4', '2.4 Five-Stage Testing'], ['#sec-3', '03 Ticketing & Runbook'],
        ['#sec-4', '04 Supply Chain'], ['#sec-6', '06 Brain & Nerves'], ['#sec-7', '07 SQLite WAL'], ['#sec-8', '08 Parity'], ['#sec-12', '12 Worked Case Study']
      ]
    },
    '2': {
      title: 'Profile 2: Team / Production (2-30 Devs · Cloud SaaS)',
      stack: 'HTTP/2 + mTLS, PostgreSQL per-service DB/ROLE, @sha256: OCI containers, OIDC or hashed api_keys + OPA/Cedar.',
      start: 'Adopt full Sections 2-11: Git Ref CAS leases, 13-step runbook, 4 rotating daily audits, Stage 3 DST sims, Testcontainers CDC, and STEP_UP_HUMAN approvals. Defer multi-region bridges and ClickHouse.',
      jumps: [
        ['#sec-2', '02 Context & Audits'], ['#sec-3', '03 Ticketing & CAS'], ['#sec-5', '05 OCI + CDC'], ['#sec-6', '06 Stateless HA'],
        ['#sec-7', '07 PostgreSQL'], ['#sec-9', '09 OPA/Cedar'], ['#sec-10', '10 OTLP & Metrics'], ['#sec-11', '11 Roadmap']
      ]
    },
    '3': {
      title: 'Profile 3: Enterprise Fleet (30-500+ Devs · Regulated Multi-Region)',
      stack: 'Multi-region L7 gRPC + SPIFFE mTLS + bridges (hop <= 1), HA PostgreSQL + ClickHouse WORM, Okta XAA + DUAL_APPROVAL WebAuthn.',
      start: 'Deploy the complete architecture across Sections 1-11: Three-Zone SLSA/Sigstore verification, Stage 4 adversarial fuzzing, Stage 5 parity CI (all 14 scenarios), and Strangler-Fig rewrites.',
      jumps: [
        ['#sec-3', '03 CAS & DAG'], ['#sec-4', '04 Three-Zone'], ['#sec-6', '06 Multi-Region'], ['#sec-7', '07 PG + ClickHouse'],
        ['#sec-8', '08 Stage 5 CI'], ['#sec-9', '09 Dual Approval'], ['#sec-10', '10 Non-Halting'], ['#sec-11', '11 Steady State']
      ]
    }
  };

  // Reading progress bar
  var progressEl = document.getElementById('progress');
  function updateProgress() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    progressEl.style.width = max > 0 ? Math.min(100, (h.scrollTop / max) * 100) + '%' : '0%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Print button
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

  // Interactive Scaling Profile Filter
  var profileBtns = document.querySelectorAll('.p-btn');
  var profileGuide = document.getElementById('profileGuide');
  var paperSecs = document.querySelectorAll('.paper-sec[data-p1]');
  var tocBadges = document.querySelectorAll('.toc-badge');
  var defaultPillText = [];
  paperSecs.forEach(function (sec, idx) {
    var pill = sec.querySelector('[data-scope-pill]');
    defaultPillText[idx] = pill ? pill.textContent : '';
  });

  function applyProfile(profile) {
    document.body.setAttribute('data-active-profile', profile);
    profileBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-profile') === profile ? 'true' : 'false');
    });

    // Update Start Here Guide Banner
    if (profile === 'all' || !PROFILE_INFO[profile]) {
      profileGuide.classList.remove('open');
      profileGuide.innerHTML = '';
    } else {
      var info = PROFILE_INFO[profile];
      var jumpsHtml = info.jumps.map(function (j) {
        return '<a href="' + j[0] + '">' + j[1] + '</a>';
      }).join('');
      profileGuide.innerHTML =
        '<div class="profile-guide-grid">' +
          '<div><strong>' + info.title + '</strong><br>' + info.start +
          '<div class="profile-jumps">' + jumpsHtml + '</div></div>' +
          '<div><strong>Minimal Starting Stack:</strong><br>' + info.stack +
          '<br><small>Wire contracts stay 100% identical across all three profiles.</small></div>' +
        '</div>';
      profileGuide.classList.add('open');
    }

    // Update Section highlights & scope pills
    paperSecs.forEach(function (sec, idx) {
      var pill = sec.querySelector('[data-scope-pill]');
      sec.classList.remove('profile-deferred');
      if (pill) {
        pill.classList.remove('defer-state', 'accent-state');
      }
      if (profile === 'all') {
        if (pill) {
          pill.textContent = defaultPillText[idx];
          if (sec.id === 'sec-12') pill.classList.add('accent-state');
        }
      } else {
        var mode = sec.getAttribute('data-p' + profile) || 'core';
        if (mode === 'defer') {
          sec.classList.add('profile-deferred');
          if (pill) {
            pill.textContent = 'Deferred for Profile ' + profile + ' (Expand when scaling)';
            pill.classList.add('defer-state');
          }
        } else {
          if (pill) {
            pill.textContent = 'Start Here · Core for Profile ' + profile;
          }
        }
      }
    });

    // Update sidebar badges
    tocBadges.forEach(function (b) {
      b.classList.remove('core', 'defer');
      if (profile === 'all') {
        b.textContent = '';
      } else {
        var m = b.getAttribute('data-p' + profile) || 'core';
        b.textContent = m === 'core' ? 'CORE' : 'DEFER';
        b.classList.add(m);
      }
    });

    // Highlight matching rows & columns in profile tables
    document.querySelectorAll('[data-profile-row]').forEach(function (tr) {
      tr.classList.toggle('col-hl', profile !== 'all' && tr.getAttribute('data-profile-row') === profile);
    });
    document.querySelectorAll('[data-pcol]').forEach(function (cell) {
      cell.classList.toggle('col-hl', profile !== 'all' && cell.getAttribute('data-pcol') === profile);
    });
  }

  profileBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyProfile(btn.getAttribute('data-profile'));
    });
  });

  // Checklist progress counters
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

  // Copy buttons on wire panels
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

  // Embedded explainer video: default 1.5x playback speed + chapter jumps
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
          nowPlaying.textContent = titleEl.textContent + ' · 8:38 · 1080p';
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
