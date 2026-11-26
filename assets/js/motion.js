(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  var body = document.body;
  var phoneFrame = document.querySelector('[data-parallax="phone"]');
  var tideFill = document.querySelector('.tide-bar__fill');
  var tideSection = document.getElementById('tide-demo');

  var stageSections = [
    { id: 'cycle', stage: 'focus' },
    { id: 'stages', stage: 'short' },
    { id: 'tide-demo', stage: 'long' },
  ];

  function setStage(stage) {
    if (body.getAttribute('data-stage') !== stage) {
      body.setAttribute('data-stage', stage);
    }
  }

  if (!prefersReducedMotion && phoneFrame) {
    var ticking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            var y = window.scrollY * 0.08;
            phoneFrame.style.setProperty('--parallax-y', y + 'px');
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true },
    );
  }

  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (!prefersReducedMotion) {
              revealObs.unobserve(entry.target);
            }
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    revealEls.forEach(function (el) {
      if (prefersReducedMotion) {
        el.classList.add('is-visible');
      } else {
        revealObs.observe(el);
      }
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  if ('IntersectionObserver' in window && stageSections.length) {
    var stageEls = stageSections
      .map(function (cfg) {
        return document.getElementById(cfg.id);
      })
      .filter(Boolean);

    var stageObs = new IntersectionObserver(
      function (entries) {
        var best = null;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (!best || entry.intersectionRatio > best.ratio) {
              best = { id: entry.target.id, ratio: entry.intersectionRatio };
            }
          }
        });
        if (best) {
          var match = stageSections.find(function (s) {
            return s.id === best.id;
          });
          if (match) setStage(match.stage);
        }
      },
      { rootMargin: '-35% 0px -40% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    stageEls.forEach(function (el) {
      stageObs.observe(el);
    });
  }

  function updateTideFill() {
    if (!tideFill || !tideSection || prefersReducedMotion) return;
    var rect = tideSection.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = vh;
    var end = vh * 0.25;
    var progress = (start - rect.top) / (start - end);
    progress = Math.min(1, Math.max(0.15, progress));
    var pct = (15 + progress * 75).toFixed(1);
    tideFill.style.setProperty('--fill', pct + '%');
  }

  if (tideFill) {
    if (prefersReducedMotion) {
      tideFill.style.setProperty('--fill', '55%');
    } else {
      updateTideFill();
      window.addEventListener('scroll', updateTideFill, { passive: true });
      window.addEventListener('resize', updateTideFill, { passive: true });
    }
  }
})();