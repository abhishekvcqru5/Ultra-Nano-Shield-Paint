(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  if (params.get('embed') === '1') {
    document.body.classList.add('is-embed');
  }

  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var printBtn = document.getElementById('print-btn');
  var backToTopBtn = document.getElementById('back-to-top');
  var progressBar = document.getElementById('progress-bar');

  var tocSidebar = document.getElementById('toc-sidebar');
  var tocBackdrop = document.getElementById('toc-backdrop');
  var tocOpenBtn = document.getElementById('toc-open-btn');
  var jumpAllBtn = document.getElementById('jump-all-btn');
  var tocCloseBtn = document.getElementById('toc-close-btn');
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc-link'));
  var jumpChips = Array.prototype.slice.call(document.querySelectorAll('.jump-chip'));

  var searchInput = document.getElementById('search-input');
  var searchClear = document.getElementById('search-clear');
  var searchCount = document.getElementById('search-count');
  var emptySearch = document.getElementById('empty-search');
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  var toastEl = document.getElementById('toast');

  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  // Theme Toggle
  function updateThemeButton() {
    if (!themeToggle) return;
    var isDark = root.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    themeToggle.innerHTML = isDark
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
  }

  updateThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('uns-theme', next);
      } catch (e) {}
      updateThemeButton();
    });
  }

  // Print / Save PDF
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  // Mobile TOC Drawer
  function openToc() {
    if (!tocSidebar) return;
    tocSidebar.classList.add('is-open');
    tocBackdrop.classList.add('is-visible');
    tocBackdrop.setAttribute('aria-hidden', 'false');
    if (tocOpenBtn) tocOpenBtn.setAttribute('aria-expanded', 'true');
    if (jumpAllBtn) jumpAllBtn.setAttribute('aria-expanded', 'true');
    var activeLink = tocSidebar.querySelector('.toc-link.is-active');
    if (activeLink) {
      activeLink.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function closeToc() {
    if (!tocSidebar) return;
    tocSidebar.classList.remove('is-open');
    tocBackdrop.classList.remove('is-visible');
    tocBackdrop.setAttribute('aria-hidden', 'true');
    if (tocOpenBtn) tocOpenBtn.setAttribute('aria-expanded', 'false');
    if (jumpAllBtn) jumpAllBtn.setAttribute('aria-expanded', 'false');
  }

  if (tocOpenBtn) tocOpenBtn.addEventListener('click', openToc);
  if (jumpAllBtn) jumpAllBtn.addEventListener('click', openToc);
  if (tocCloseBtn) tocCloseBtn.addEventListener('click', closeToc);
  if (tocBackdrop) tocBackdrop.addEventListener('click', closeToc);

  tocLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeToc();
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeToc();
    }
  });

  // Copy Section Deep Link
  var copyButtons = document.querySelectorAll('[data-copy-anchor]');
  copyButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var anchor = btn.getAttribute('data-copy-anchor');
      var url = window.location.origin + window.location.pathname + anchor;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          function () {
            showToast('Section link copied to clipboard');
          },
          function () {
            window.location.hash = anchor;
            showToast('Section selected in address bar');
          }
        );
      } else {
        window.location.hash = anchor;
        showToast('Section selected in address bar');
      }
    });
  });

  // Scroll Progress + Back to Top + Active TOC Highlight
  var ticking = false;
  function updateScrollUI() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = pct.toFixed(1) + '%';
    }
    if (backToTopBtn) {
      if (scrollTop > 300) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    }

    // Active section scrollspy
    var activeId = null;
    var offset = 130;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].classList.contains('is-hidden')) continue;
      var rect = sections[i].getBoundingClientRect();
      if (rect.top <= offset) {
        activeId = sections[i].id;
      }
    }
    if (!activeId && sections.length > 0) {
      activeId = sections[0].id;
    }

    tocLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href === '#' + activeId) {
        link.classList.add('is-active');
      } else {
        link.classList.remove('is-active');
      }
    });

    jumpChips.forEach(function (chip) {
      var href = chip.getAttribute('href');
      if (href === '#' + activeId) {
        if (!chip.classList.contains('is-active')) {
          chip.classList.add('is-active');
          var container = chip.parentElement;
          if (container) {
            var targetLeft = chip.offsetLeft - container.clientWidth / 2 + chip.offsetWidth / 2;
            container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
          }
        }
      } else {
        chip.classList.remove('is-active');
      }
    });

    ticking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollUI);
        ticking = true;
      }
    },
    { passive: true }
  );

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Search & Highlight
  function clearHighlights(container) {
    var marks = container.querySelectorAll('mark.search-match');
    marks.forEach(function (mark) {
      var parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
  }

  function highlightMatches(container, query) {
    if (!query) return 0;
    var lowerQuery = query.toLowerCase();
    var count = 0;
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var tag = node.parentNode && node.parentNode.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'BUTTON' || tag === 'SVG') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    var nodes = [];
    var current;
    while ((current = walker.nextNode())) {
      nodes.push(current);
    }

    nodes.forEach(function (textNode) {
      var text = textNode.nodeValue;
      var lowerText = text.toLowerCase();
      var idx = lowerText.indexOf(lowerQuery);
      if (idx === -1) return;

      var frag = document.createDocumentFragment();
      var lastIdx = 0;
      while (idx !== -1) {
        if (idx > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, idx)));
        }
        var mark = document.createElement('mark');
        mark.className = 'search-match';
        mark.textContent = text.slice(idx, idx + query.length);
        frag.appendChild(mark);
        count++;
        lastIdx = idx + query.length;
        idx = lowerText.indexOf(lowerQuery, lastIdx);
      }
      if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      }
      textNode.parentNode.replaceChild(frag, textNode);
    });

    return count;
  }

  function applySearch() {
    var raw = searchInput ? searchInput.value.trim() : '';
    var visibleSections = 0;
    var totalMatches = 0;

    if (searchClear) {
      searchClear.classList.toggle('is-visible', raw.length > 0);
    }

    sections.forEach(function (section) {
      clearHighlights(section);
      if (!raw) {
        section.classList.remove('is-hidden');
        visibleSections++;
        return;
      }
      var matches = highlightMatches(section, raw);
      if (matches > 0) {
        section.classList.remove('is-hidden');
        visibleSections++;
        totalMatches += matches;
      } else {
        section.classList.add('is-hidden');
      }
    });

    if (searchCount) {
      if (!raw) {
        searchCount.textContent = '';
      } else {
        searchCount.textContent = totalMatches + (totalMatches === 1 ? ' match' : ' matches');
      }
    }

    if (emptySearch) {
      emptySearch.classList.toggle('is-visible', raw.length > 0 && visibleSections === 0);
    }

    updateScrollUI();
  }

  if (searchInput) {
    searchInput.addEventListener('input', applySearch);
  }
  if (searchClear) {
    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      applySearch();
      searchInput.focus();
    });
  }

  updateScrollUI();
})();

