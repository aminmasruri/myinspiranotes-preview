/**
 * AS & A Level Biology (9700) — 12.2 Respiration Interactive HTML5 Presentation
 * Features:
 * 1. Clean biological terminology throughout (zero "circle" / "3D" filler words)
 * 2. Step-by-Step Process highlights ONLY the corresponding box on the right side (never covering the diagram)
 * 3. Causally accurate Oxidative Phosphorylation simulation showing BOTH:
 *    - 10 reduced NAD oxidised at Carrier 1 -> H released & splits simultaneously into H+ + e- -> 25 ATP
 *    - 2 reduced FAD oxidised at Carrier 2  -> H released & splits simultaneously into H+ + e- -> 3 ATP
 *    - Total = 28 ATP via H+ concentration gradient through ATP synthase + O2 forming H2O
 */
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const STORAGE_KEY = 'myin_cms_data_v1';
  const slidesViewport = document.getElementById('slidesViewport');
  const sidebarTreeRoot = document.getElementById('sidebarTreeRoot');
  const slideDotsContainer = document.getElementById('slideDots');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');
  const breadcrumbTopic = document.getElementById('breadcrumbTopic');
  const topSlideTitle = document.getElementById('topSlideTitle');
  const slideCounterText = document.getElementById('slideCounterText');
  const progressFill = document.getElementById('progressFill');
  const loDynamicBody = document.getElementById('loDynamicBody');

  const appShell = document.getElementById('appShell');
  const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const topWhiteBgLogo = document.getElementById('topWhiteBgLogo');
  const topLogoDivider = document.getElementById('topLogoDivider');
  const toggleAnimBtn = document.getElementById('toggleAnimBtn');

  let siteData = loadSiteData();
  let currentChapter = 'energy';
  let currentSlide = 0;
  let animationsPaused = false;
  let autoWalkTimer = null;
  let autoWalkStage = null;
  let isHomeMode = true;
  let selectedHomeBoard = null;
  let activeBoardFilter = 'all';
  let activeQualFilter = 'all';
  let activeSubjectFilter = null;
  let sidebarSearchQuery = '';
  const loadedPackageLessons = new Set();
  const loadedCssHrefs = new Set();
  const loadedScriptSrcs = new Set();
  let activeMountedLessonId = null;
  let activeLoadToken = 0;

  window.MYIN_LESSON_MODULES = window.MYIN_LESSON_MODULES || {};

  const EXAM_BOARDS = [
    {
      id: 'cambridge',
      title: 'Cambridge International',
      monogram: 'CAIE',
      accent: 'blue',
      desc: 'Cambridge IGCSE, International AS Level, and International A Level Sciences.',
      qualifications: [
        { id: 'igcse', label: 'IGCSE', sub: 'Cambridge IGCSE Sciences' },
        { id: 'ias', label: 'International AS Level', sub: 'Cambridge International AS Level' },
        { id: 'ial', label: 'International A Level', sub: 'Cambridge International A Level' }
      ]
    },
    {
      id: 'oxfordaqa',
      title: 'OxfordAQA International',
      monogram: 'OAQA',
      accent: 'green',
      desc: 'OxfordAQA International GCSE, International AS Level, and International A Level Sciences.',
      qualifications: [
        { id: 'igcse', label: 'International GCSE', sub: 'OxfordAQA International GCSE' },
        { id: 'ias', label: 'International AS Level', sub: 'OxfordAQA International AS Level' },
        { id: 'ial', label: 'International A Level', sub: 'OxfordAQA International A Level' }
      ]
    },
    {
      id: 'edexcel',
      title: 'Pearson Edexcel International',
      monogram: 'EDEX',
      accent: 'magenta',
      desc: 'Pearson Edexcel International GCSE, International AS Level, and International A Level Sciences.',
      qualifications: [
        { id: 'igcse', label: 'International GCSE', sub: 'Pearson Edexcel International GCSE' },
        { id: 'ias', label: 'International AS Level', sub: 'Pearson Edexcel International AS Level' },
        { id: 'ial', label: 'International A Level', sub: 'Pearson Edexcel International A Level' }
      ]
    }
  ];

  const CORE_SCIENCES = ['Biology', 'Chemistry', 'Physics'];

  function inferBoard(subj) {
    if (!subj) return 'cambridge';
    if (subj.board === 'cambridge' || subj.board === 'oxfordaqa' || subj.board === 'edexcel') {
      return subj.board;
    }
    const probe = `${subj.id || ''} ${subj.title || ''}`.toLowerCase();
    if (probe.includes('oxford') || probe.includes('aqa')) return 'oxfordaqa';
    if (probe.includes('edexcel') || probe.includes('pearson')) return 'edexcel';
    return 'cambridge';
  }

  function inferQualification(subj) {
    if (!subj) return 'ial';
    if (subj.qualification === 'igcse' || subj.qualification === 'ias' || subj.qualification === 'ial') {
      return subj.qualification;
    }
    const probe = `${subj.id || ''} ${subj.title || ''}`.toLowerCase();
    if (probe.includes('igcse') || probe.includes('international gcse') || probe.includes('gcse')) {
      return 'igcse';
    }
    if (
      (probe.includes('as level') || probe.includes('ias')) &&
      !probe.includes('a level') &&
      !probe.includes('as & a')
    ) {
      return 'ias';
    }
    return 'ial';
  }

  function getBoardMeta(boardId) {
    return EXAM_BOARDS.find((b) => b.id === boardId) || EXAM_BOARDS[0];
  }

  function getQualificationLabel(boardId, qualId) {
    const b = getBoardMeta(boardId);
    const q = b.qualifications.find((item) => item.id === qualId);
    return q ? q.label : 'International A Level';
  }

  function collectTopicLessonIds(topic, out) {
    const ids = out || [];
    if (!topic) return ids;
    (topic.lessons || []).forEach((lid) => {
      if (!ids.includes(lid)) ids.push(lid);
    });
    (topic.topics || []).forEach((sub) => collectTopicLessonIds(sub, ids));
    return ids;
  }

  function findTopicPathInList(topics, targetId, trail) {
    const prefix = trail || [];
    for (const topic of topics || []) {
      const nextTrail = prefix.concat(topic);
      if (topic.id === targetId) return nextTrail;
      if (Array.isArray(topic.topics) && topic.topics.length) {
        const found = findTopicPathInList(topic.topics, targetId, nextTrail);
        if (found) return found;
      }
    }
    return null;
  }

  function findLessonTopicPath(topics, lessonId, trail) {
    const prefix = trail || [];
    for (const topic of topics || []) {
      const nextTrail = prefix.concat(topic);
      if ((topic.lessons || []).includes(lessonId)) return nextTrail;
      if (Array.isArray(topic.topics) && topic.topics.length) {
        const found = findLessonTopicPath(topic.topics, lessonId, nextTrail);
        if (found) return found;
      }
    }
    return null;
  }

  function getPublishedLessonsForSubject(subj) {
    const ids = [];
    (subj && subj.topics ? subj.topics : []).forEach((t) => {
      collectTopicLessonIds(t).forEach((lid) => {
        const l = siteData.lessons && siteData.lessons[lid];
        if (l && l.status !== 'draft' && !ids.includes(lid)) ids.push(lid);
      });
    });
    return ids;
  }

  function getSubjectsForBoardQual(boardId, qualId) {
    return (siteData.menuTree || []).filter(
      (s) => inferBoard(s) === boardId && inferQualification(s) === qualId
    );
  }

  function getBoardPublishedLessonCount(boardId) {
    let total = 0;
    (siteData.menuTree || []).forEach((s) => {
      if (inferBoard(s) === boardId) total += getPublishedLessonsForSubject(s).length;
    });
    return total;
  }

  function resolvePackageAssetUrl(packagePath, relPath) {
    const cleanPkg = String(packagePath || '').replace(/^\/+|\/+$/g, '');
    const cleanRel = String(relPath || '').replace(/^\/+/, '');
    const joined = cleanRel ? `${cleanPkg}/${cleanRel}` : cleanPkg;
    if (window.MYIN_GATEWAY_URL) {
      const sep = window.MYIN_GATEWAY_URL.includes('?') ? '&' : '?';
      return `${window.MYIN_GATEWAY_URL}${sep}path=${encodeURIComponent(joined)}`;
    }
    return joined;
  }

  function rewritePackageRelativePaths(htmlStr, packagePath) {
    if (!htmlStr || !packagePath) return htmlStr || '';
    return String(htmlStr).replace(
      /\b(src|href|xlink:href)=(["'])(?!https?:|data:|#|\/|mailto:)([^"']+)\2/gi,
      (_, attr, quote, relVal) => {
        const cleanRel = relVal.replace(/^\.\//, '');
        return `${attr}=${quote}${resolvePackageAssetUrl(packagePath, cleanRel)}${quote}`;
      }
    );
  }

  function loadSiteData() {
    const base = window.MYIN_DEFAULT_DATA ? JSON.parse(JSON.stringify(window.MYIN_DEFAULT_DATA)) : { theme: {}, branding: {}, menuTree: [], lessons: {} };
    if (window.MYIN_SCORM_MODE) return base;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.lessons && parsed.menuTree) {
          // Merge any newly added default lessons and menuTree branches missing from cached localStorage
          const newlyAdded = new Set();
          Object.keys(base.lessons || {}).forEach((lid) => {
            const baseL = base.lessons[lid];
            if (!parsed.lessons[lid]) {
              parsed.lessons[lid] = baseL;
              newlyAdded.add(lid);
            } else if (
              baseL &&
              baseL.deliveryMode === 'package' &&
              baseL.packagePath &&
              parsed.lessons[lid].deliveryMode !== 'package'
            ) {
              // Upgrade legacy inline lesson entries migrated to modular packages
              parsed.lessons[lid].deliveryMode = 'package';
              parsed.lessons[lid].packagePath = baseL.packagePath;
              if (baseL.hasJs != null) parsed.lessons[lid].hasJs = baseL.hasJs;
              if (baseL.hasCss != null) parsed.lessons[lid].hasCss = baseL.hasCss;
            }
          });
          const collectNestedTopicIds = (nodes, set) => {
            (nodes || []).forEach((n) => {
              (n.topics || []).forEach((sub) => {
                set.add(sub.id);
                collectNestedTopicIds([sub], set);
              });
            });
            return set;
          };
          const mergeTopicNodes = (parsedList, baseList) => {
            const nestedInBase = collectNestedTopicIds(baseList, new Set());
            // Remove stale top-level copies that have been nested under a Unit in base
            for (let i = parsedList.length - 1; i >= 0; i--) {
              if (nestedInBase.has(parsedList[i].id) && !(baseList || []).some((b) => b.id === parsedList[i].id)) {
                parsedList.splice(i, 1);
              }
            }
            (baseList || []).forEach((baseTopic) => {
              let parsedTopic = parsedList.find((t) => t.id === baseTopic.id);
              if (!parsedTopic) {
                parsedList.push(JSON.parse(JSON.stringify(baseTopic)));
                return;
              }
              if (Array.isArray(baseTopic.topics) && baseTopic.topics.length) {
                parsedTopic.topics = parsedTopic.topics || [];
                mergeTopicNodes(parsedTopic.topics, baseTopic.topics);
              }
              if (Array.isArray(baseTopic.lessons)) {
                parsedTopic.lessons = parsedTopic.lessons || [];
                baseTopic.lessons.forEach((lid) => {
                  if (newlyAdded.has(lid) && !parsedTopic.lessons.includes(lid)) {
                    parsedTopic.lessons.push(lid);
                  }
                });
              }
            });
          };
          (base.menuTree || []).forEach((baseSubj) => {
            let parsedSubj = parsed.menuTree.find((s) => s.id === baseSubj.id);
            if (!parsedSubj) {
              parsed.menuTree.push(JSON.parse(JSON.stringify(baseSubj)));
              return;
            }
            if (baseSubj.board && !parsedSubj.board) {
              parsedSubj.board = baseSubj.board;
            }
            if (baseSubj.qualification && (!parsedSubj.qualification || parsedSubj.qualification === 'alevel')) {
              parsedSubj.qualification = baseSubj.qualification;
            }
            parsedSubj.topics = parsedSubj.topics || [];
            mergeTopicNodes(parsedSubj.topics, baseSubj.topics || []);
          });
          if (!parsed.security && base.security) {
            parsed.security = JSON.parse(JSON.stringify(base.security));
          }
          if (parsed.lessons.energy && Array.isArray(parsed.lessons.energy.slides) && parsed.lessons.energy.slides.length > 4) {
            parsed.lessons.energy.slides = parsed.lessons.energy.slides.slice(0, 4);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
            } catch (_) {}
          }
          if (parsed.lessons.substrates && base.lessons && base.lessons.substrates && Array.isArray(parsed.lessons.substrates.slides) && parsed.lessons.substrates.slides.length < 4) {
            parsed.lessons.substrates.slides = base.lessons.substrates.slides;
            parsed.lessons.substrates.indicators = base.lessons.substrates.indicators;
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
            } catch (_) {}
          }
          if (parsed.lessons.meiosis && base.lessons && base.lessons.meiosis) {
            if (!Array.isArray(parsed.lessons.meiosis.slides) || parsed.lessons.meiosis.slides.length < 6) {
              parsed.lessons.meiosis.slides = base.lessons.meiosis.slides;
              parsed.lessons.meiosis.indicators = base.lessons.meiosis.indicators;
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
              } catch (_) {}
            }
          }
          return parsed;
        }
      }
    } catch (_) {}
    return base;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatChemHtml(str) {
    return escapeHtml(str).replace(/E\u29b5/g, 'E<sup class="ep-std">\u29b5</sup>');
  }

  /* ================= DYNAMIC THEME, FONT & BRANDING ENGINE ================= */
  function applySiteTheme(data) {
    const t = (data && data.theme) || {};
    const b = (data && data.branding) || {};
    const root = document.documentElement;

    if (t.sidebarBgTop) root.style.setProperty('--sidebar-bg-top', t.sidebarBgTop);
    if (t.sidebarBgMid) root.style.setProperty('--sidebar-bg-mid', t.sidebarBgMid);
    if (t.sidebarBgBottom) root.style.setProperty('--sidebar-bg-bottom', t.sidebarBgBottom);
    if (t.sidebarText) root.style.setProperty('--sidebar-text', t.sidebarText);
    if (t.sidebarActiveBg) root.style.setProperty('--sidebar-active-bg', t.sidebarActiveBg);
    if (t.sidebarActiveText) root.style.setProperty('--sidebar-active-text', t.sidebarActiveText);
    if (t.brandPrimary) root.style.setProperty('--brand-blue', t.brandPrimary);
    if (t.brandDark) root.style.setProperty('--dark-blue', t.brandDark);
    if (t.accentMagenta) root.style.setProperty('--magenta', t.accentMagenta);
    if (t.accentGreen) root.style.setProperty('--green', t.accentGreen);

    const fontName = t.fontFamily || 'Open Sans';
    root.style.setProperty(
      '--app-font',
      `'${fontName}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
    );
    const fontLink = document.getElementById('dynamicGoogleFont');
    if (fontLink) {
      const encoded = encodeURIComponent(fontName).replace(/%20/g, '+');
      const targetHref = `https://fonts.googleapis.com/css2?family=${encoded}:ital,wght@0,400;0,600;0,700;0,800;1,400;1,600&display=swap`;
      if (fontLink.getAttribute('href') !== targetHref) {
        fontLink.setAttribute('href', targetHref);
      }
    }

    const scale = Number(t.fontScale) || 100;
    root.style.fontSize = `${(16 * scale) / 100}px`;

    const sbLogo = document.getElementById('sidebarBrandLogo');
    const loLogo = document.getElementById('loModalLogo');
    const hdrLogo = document.getElementById('topWhiteBgLogo');
    const botLogo = document.getElementById('bottomBarLogo');
    const ftrLogo = document.getElementById('footerCopyrightLogo');
    const ftrTitle = document.getElementById('footerCopyrightTitle');
    const ftrSub = document.getElementById('footerCopyrightSub');

    if (sbLogo && b.sidebarLogo) sbLogo.src = b.sidebarLogo;
    if (loLogo && b.sidebarLogo) loLogo.src = b.sidebarLogo;
    if (hdrLogo && b.headerLogo) hdrLogo.src = b.headerLogo;
    if (botLogo && b.headerLogo) botLogo.src = b.headerLogo;
    if (ftrLogo && b.footerLogo) ftrLogo.src = b.footerLogo;
    if (ftrTitle && b.copyrightTitle != null) ftrTitle.textContent = b.copyrightTitle;
    if (ftrSub && b.copyrightSub != null) ftrSub.textContent = b.copyrightSub;
  }

  /* ================= DYNAMIC SIDEBAR MENU & CLICKABLE BREADCRUMB ================= */
  function findLessonTrail(lessonId) {
    for (const subj of siteData.menuTree || []) {
      const topicPath = findLessonTopicPath(subj.topics || [], lessonId);
      if (topicPath && topicPath.length) {
        const lesson = siteData.lessons[lessonId];
        const leafTopic = topicPath[topicPath.length - 1];
        return {
          subjId: subj.id,
          subjTitle: subj.title,
          topicTrail: topicPath.map((t) => ({ id: t.id, title: t.title })),
          topicId: leafTopic.id,
          topicTitle: leafTopic.title,
          lessonId,
          lessonTitle: lesson ? lesson.title : lessonId
        };
      }
    }
    const lesson = siteData.lessons[lessonId];
    return { topicTrail: [], lessonId, lessonTitle: lesson ? lesson.title : lessonId };
  }

  const landingView = document.getElementById('landingView');
  const slideWorkspace = document.getElementById('slideWorkspace');
  const bottomNavEl = document.querySelector('.bottom-nav');

  // Strokes live only in this page and are replayed when the slide is resized.
  const slideInk = (() => {
    const open = document.getElementById('annotateBtn');
    const tools = document.getElementById('inkTools');
    const eraser = document.getElementById('inkErase');
    const colors = document.getElementById('inkColors');
    const palette = document.getElementById('inkPalette');
    const widths = document.getElementById('inkWidth');
    const sizes = document.getElementById('inkSizes');
    let width = 4;

    function closeMenus() {
      colors.open = false;
      widths.open = false;
    }

    for (const menu of [colors, widths]) {
      menu.addEventListener('toggle', () => {
        if (menu.open) (menu === colors ? widths : colors).open = false;
      });
    }
    for (const size of [1, 2, 4, 6, 8, 10, 12, 16]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = size + ' px';
      button.setAttribute('aria-label', button.title);
      button.setAttribute('aria-pressed', String(size === width));
      button.style.setProperty('--stroke-size', size + 'px');
      button.onclick = () => {
        width = size;
        for (const item of sizes.children) item.setAttribute('aria-pressed', String(item === button));
        widths.open = false;
        widths.querySelector('summary').focus();
      };
      sizes.appendChild(button);
    }
    const canvas = document.createElement('canvas');
    canvas.className = 'slide-ink';
    canvas.dataset.playerPart = 'ink';
    canvas.setAttribute('aria-label', 'Slide drawing area');
    const context = canvas.getContext('2d');
    const pages = new Map();
    let slide;
    let page;
    let pointer = null;
    let erasing = false;
    let color = '#d32f2f';

    function selectTool(useEraser) {
      erasing = useEraser;
      eraser.setAttribute('aria-pressed', String(erasing));
      closeMenus();
    }

    const swatches = {
      Black: '#161b22', Grey: '#64748b', White: '#ffffff', Red: '#d32f2f',
      Orange: '#e86612', Yellow: '#ffcf00', Green: '#248a42', Teal: '#00857e',
      Blue: '#20719c', Indigo: '#343eb5', Purple: '#8439be', Magenta: '#b8296b'
    };
    for (const [name, value] of Object.entries(swatches)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = name;
      button.setAttribute('aria-label', name);
      button.style.background = value;
      button.setAttribute('aria-pressed', String(value === color));
      button.onclick = () => {
        color = value;
        colors.style.setProperty('--ink', color);
        for (const item of palette.children) item.setAttribute('aria-pressed', String(item === button));
        selectTool(false);
        colors.querySelector('summary').focus();
      };
      palette.appendChild(button);
    }

    function draw(stroke, from, to) {
      context.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
      context.strokeStyle = stroke.color;
      context.lineWidth = stroke.size;
      context.lineCap = 'round';
      context.beginPath();
      if (from === to) {
        context.fillStyle = stroke.color;
        context.arc(from.x * slide.clientWidth, from.y * slide.scrollHeight - slide.scrollTop,
          stroke.size / 2, 0, Math.PI * 2);
        context.fill();
        return;
      }
      context.moveTo(from.x * slide.clientWidth, from.y * slide.scrollHeight - slide.scrollTop);
      context.lineTo(to.x * slide.clientWidth, to.y * slide.scrollHeight - slide.scrollTop);
      context.stroke();
    }

    function repaint() {
      if (!slide || !slide.clientWidth) return;
      const scale = window.devicePixelRatio || 1;
      canvas.width = Math.round(slide.clientWidth * scale);
      canvas.height = Math.round(slide.clientHeight * scale);
      canvas.style.width = slide.clientWidth + 'px';
      canvas.style.height = slide.clientHeight + 'px';
      context.scale(scale, scale);
      for (const stroke of page) {
        stroke.points.forEach((point, i) => draw(stroke, stroke.points[i - 1] || point, point));
      }
    }

    function addPoint(event) {
      if (pointer !== event.pointerId) return;
      const bounds = canvas.getBoundingClientRect();
      const point = {
        x: (event.clientX - bounds.left) / slide.clientWidth,
        y: (event.clientY - bounds.top + slide.scrollTop) / slide.scrollHeight
      };
      const stroke = page[page.length - 1];
      draw(stroke, stroke.points.at(-1) || point, point);
      stroke.points.push(point);
    }

    canvas.onpointerdown = event => {
      if (pointer !== null || event.button !== 0) return;
      closeMenus();
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      const size = width;
      page.push({ color, erase: erasing, size: erasing ? Math.max(16, size * 3) : size, points: [] });
      addPoint(event);
    };
    canvas.onpointermove = addPoint;
    canvas.onlostpointercapture = event => {
      if (pointer === event.pointerId) pointer = null;
    };

    function setDrawing(enabled) {
      pointer = null;
      closeMenus();
      tools.hidden = !enabled;
      open.setAttribute('aria-expanded', String(enabled));
      canvas.classList.toggle('drawing', enabled);
      if (enabled) selectTool(false);
      open.focus();
    }
    open.onclick = () => setDrawing(tools.hidden);
    eraser.onclick = () => selectTool(!erasing);
    open.closest('.ink-dock').addEventListener('keydown', event => {
      if (tools.hidden) return;
      event.stopPropagation();
      if (event.key === 'Escape') setDrawing(false);
    });
    document.getElementById('inkDone').onclick = () => setDrawing(false);
    document.getElementById('inkClear').onclick = () => {
      pointer = null;
      page.length = 0;
      repaint();
    };

    const resize = new ResizeObserver(repaint);
    function detach() {
      pointer = null;
      if (slide) slide.removeEventListener('scroll', repaint);
      resize.disconnect();
      canvas.remove();
      slide = null;
      open.hidden = true;
      tools.hidden = true;
      closeMenus();
      canvas.classList.remove('drawing');
    }
    function attach(element, chapter, index) {
      const drawing = !tools.hidden;
      detach();
      slide = element;
      const key = JSON.stringify([chapter, index]);
      if (!pages.has(key)) pages.set(key, []);
      page = pages.get(key);
      slide.parentElement.appendChild(canvas);
      open.hidden = false;
      open.setAttribute('aria-expanded', String(drawing));
      tools.hidden = !drawing;
      canvas.classList.toggle('drawing', drawing);
      slide.addEventListener('scroll', repaint);
      resize.observe(slide);
      repaint();
    }
    return { attach, detach };
  })();

  function closeLandingView() {
    if (landingView) landingView.style.display = 'none';
    slideWorkspace.style.display = '';
    const curLesson = siteData.lessons && siteData.lessons[currentChapter];
    const hideBottom = curLesson && curLesson.deliveryMode === 'iframe-deck';
    if (bottomNavEl) bottomNavEl.style.display = hideBottom ? 'none' : '';
  }

  function showLandingView() {
    slideInk.detach();
    stopAutoWalk();
    slideWorkspace.style.display = 'none';
    if (bottomNavEl) bottomNavEl.style.display = 'none';
    if (landingView) {
      landingView.style.display = 'block';
      landingView.scrollTop = 0;
    }
  }

  function renderBreadcrumbParts(parts) {
    if (!breadcrumbTopic) return;
    breadcrumbTopic.innerHTML = '';
    parts.forEach((part, idx) => {
      if (idx > 0) {
        const sep = document.createElement('span');
        sep.className = 'crumb-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.innerHTML = '&#8250;';
        breadcrumbTopic.appendChild(sep);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crumb-btn' + (part.isCurrent ? ' crumb-current' : '');
      btn.title = part.title;
      btn.textContent = part.label;
      btn.addEventListener('click', part.onClick);
      breadcrumbTopic.appendChild(btn);
    });
  }

  function getLandingFeatureMedia(id) {
    if (id === 'aerobic' || id === 'topic-energy-respiration') {
      return '<img src="cell_mitochondrion_bg.png" alt="Mitochondrion — Aerobic Respiration" />';
    }
    if (id === 'mitochondrion') {
      return '<img src="mitochondrion_tem.png" alt="Mitochondrion TEM micrograph" />';
    }
    if (id === 'energy') {
      return `
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ATP molecular structure">
          <defs>
            <linearGradient id="atpBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e8f4fb" />
              <stop offset="100%" stop-color="#f4fbf7" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#atpBg)" />
          <!-- 3 Phosphate groups (gamma, beta, alpha) -->
          <line x1="42" y1="92" x2="150" y2="92" stroke="#9db9cc" stroke-width="4" stroke-linecap="round" />
          <circle cx="46" cy="92" r="20" fill="#b8296b" stroke="#ffffff" stroke-width="3" />
          <text x="46" y="97" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">P</text>
          <circle cx="96" cy="92" r="20" fill="#20719c" stroke="#ffffff" stroke-width="3" />
          <text x="96" y="97" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">P</text>
          <circle cx="146" cy="92" r="20" fill="#c99700" stroke="#ffffff" stroke-width="3" />
          <text x="146" y="97" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">P</text>
          <!-- Ribose pentagon -->
          <line x1="166" y1="92" x2="188" y2="114" stroke="#248a62" stroke-width="3.5" stroke-linecap="round" />
          <polygon points="218,96 248,118 236,154 200,154 188,118" fill="#e2f5ed" stroke="#248a62" stroke-width="3" />
          <text x="218" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#166043">Ribose</text>
          <!-- Adenine double ring -->
          <line x1="248" y1="118" x2="254" y2="86" stroke="#0c354d" stroke-width="3.2" stroke-linecap="round" />
          <polygon points="254,40 282,40 296,63 282,86 254,86 240,63" fill="#d9eef9" stroke="#20719c" stroke-width="2.8" />
          <polygon points="222,48 240,63 222,78 206,63" fill="#e6f2f8" stroke="#20719c" stroke-width="2.6" />
          <text x="260" y="67" text-anchor="middle" font-size="11" font-weight="800" fill="#0c354d">Adenine</text>
          <text x="96" y="142" text-anchor="middle" font-size="12" font-weight="800" fill="#0c354d">ATP</text>
          <text x="96" y="157" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4a6375">3 Phosphates + Adenosine</text>
        </svg>`;
    }
    if (id === 'anaerobic') {
      return `
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anaerobic respiration pathways">
          <defs>
            <linearGradient id="anaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fdf4f8" />
              <stop offset="100%" stop-color="#eef6fc" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#anaBg)" />
          <rect x="108" y="22" width="104" height="34" rx="17" fill="#e6f2f8" stroke="#20719c" stroke-width="2.4" />
          <text x="160" y="43" text-anchor="middle" font-size="12" font-weight="800" fill="#0c354d">Glucose (6C)</text>
          <path d="M 134 58 C 110 82, 86 92, 82 118" fill="none" stroke="#b8296b" stroke-width="2.6" />
          <path d="M 186 58 C 210 82, 234 92, 238 118" fill="none" stroke="#248a62" stroke-width="2.6" />
          <rect x="26" y="122" width="114" height="52" rx="12" fill="#ffffff" stroke="#e2a6c3" stroke-width="2" />
          <text x="83" y="145" text-anchor="middle" font-size="12" font-weight="800" fill="#b8296b">Lactate (3C)</text>
          <text x="83" y="162" text-anchor="middle" font-size="9.5" font-weight="700" fill="#5b6f7e">Mammals • No O₂</text>
          <rect x="180" y="122" width="114" height="52" rx="12" fill="#ffffff" stroke="#9ed8bf" stroke-width="2" />
          <text x="237" y="145" text-anchor="middle" font-size="12" font-weight="800" fill="#248a62">Ethanol + CO₂</text>
          <text x="237" y="162" text-anchor="middle" font-size="9.5" font-weight="700" fill="#5b6f7e">Yeast &amp; Plants</text>
          <circle cx="272" cy="84" r="7" fill="#e2f5ed" stroke="#248a62" stroke-width="1.6" />
          <circle cx="288" cy="64" r="5" fill="#e2f5ed" stroke="#248a62" stroke-width="1.5" />
        </svg>`;
    }
    if (id === 'substrates') {
      return `
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Respiratory Quotient chart">
          <defs>
            <linearGradient id="subBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f0f9f5" />
              <stop offset="100%" stop-color="#eaf4fb" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#subBg)" />
          <line x1="42" y1="154" x2="284" y2="154" stroke="#8aa5b8" stroke-width="2" />
          <rect x="64" y="54" width="46" height="100" rx="8" fill="#20719c" />
          <text x="87" y="45" text-anchor="middle" font-size="12" font-weight="800" fill="#0c354d">1.0</text>
          <text x="87" y="172" text-anchor="middle" font-size="10" font-weight="700" fill="#0c354d">Carbs</text>
          <rect x="140" y="64" width="46" height="90" rx="8" fill="#248a62" />
          <text x="163" y="55" text-anchor="middle" font-size="12" font-weight="800" fill="#0c354d">0.9</text>
          <text x="163" y="172" text-anchor="middle" font-size="10" font-weight="700" fill="#0c354d">Protein</text>
          <rect x="216" y="84" width="46" height="70" rx="8" fill="#b8296b" />
          <text x="239" y="75" text-anchor="middle" font-size="12" font-weight="800" fill="#0c354d">0.7</text>
          <text x="239" y="172" text-anchor="middle" font-size="10" font-weight="700" fill="#0c354d">Lipids</text>
          <text x="163" y="25" text-anchor="middle" font-size="11" font-weight="800" fill="#20719c">Respiratory Quotient (RQ)</text>
        </svg>`;
    }
    if (id === 'electrode-potentials' || id === 'topic-electrochemistry') {
      return `
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Electrochemical cell">
          <defs>
            <linearGradient id="ecBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#edf5fc" />
              <stop offset="100%" stop-color="#f7f2fb" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#ecBg)" />
          <rect x="44" y="92" width="84" height="82" rx="10" fill="#d9eef9" stroke="#20719c" stroke-width="2.2" />
          <rect x="192" y="92" width="84" height="82" rx="10" fill="#fce8f2" stroke="#b8296b" stroke-width="2.2" />
          <rect x="70" y="64" width="16" height="82" rx="4" fill="#6f8da3" stroke="#0c354d" stroke-width="1.8" />
          <rect x="234" y="64" width="16" height="82" rx="4" fill="#d97b54" stroke="#7d340d" stroke-width="1.8" />
          <path d="M 104 114 L 104 72 L 216 72 L 216 114" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 104 114 L 104 72 L 216 72 L 216 114" fill="none" stroke="#8aa5b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 78 64 L 78 34 L 242 34 L 242 64" fill="none" stroke="#0c354d" stroke-width="2.2" />
          <circle cx="160" cy="34" r="18" fill="#ffffff" stroke="#20719c" stroke-width="2.4" />
          <text x="160" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#0c354d">V</text>
          <text x="160" y="186" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0c354d">E&#730; Cell Potential</text>
        </svg>`;
    }
    const lessonObj = siteData.lessons && siteData.lessons[id];
    if (lessonObj && lessonObj.thumbnailUrl) {
      const thumbSrc = lessonObj.packagePath
        ? resolvePackageAssetUrl(lessonObj.packagePath, lessonObj.thumbnailUrl)
        : lessonObj.thumbnailUrl;
      return `<img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(lessonObj.title || id)}" />`;
    }
    const lowerId = String(id || '').toLowerCase();
    if (lowerId.includes('wave') || lowerId.includes('phys')) {
      return `
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Physics wave diagram">
          <defs>
            <linearGradient id="phBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e6f2f8" />
              <stop offset="100%" stop-color="#fce8f2" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#phBg)" />
          <line x1="26" y1="102" x2="294" y2="102" stroke="#8aa5b8" stroke-width="1.8" stroke-dasharray="5 4" />
          <path d="M 28 102 Q 61 36, 94 102 T 160 102 T 226 102 T 292 102" fill="none" stroke="#20719c" stroke-width="4" stroke-linecap="round" />
          <line x1="94" y1="48" x2="226" y2="48" stroke="#b8296b" stroke-width="2.2" />
          <text x="160" y="40" text-anchor="middle" font-size="12" font-weight="800" fill="#b8296b">&lambda; (Wavelength)</text>
          <text x="160" y="178" text-anchor="middle" font-size="11" font-weight="800" fill="#0c354d">v = f &times; &lambda;</text>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lesson preview">
        <defs>
          <linearGradient id="genBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e6f2f8" />
            <stop offset="100%" stop-color="#eef8f3" />
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill="url(#genBg)" />
        <circle cx="160" cy="100" r="42" fill="#ffffff" opacity="0.85" stroke="#20719c" stroke-width="2.2" />
        <polygon points="150,84 178,100 150,116" fill="#20719c" />
      </svg>`;
  }

  function buildLandingNodeCardHtml(subjId, node) {
    const childTopics = node.topics || [];
    let subLinksHtml = '';
    if (childTopics.length > 0) {
      subLinksHtml = childTopics
        .map(
          (sub) =>
            `<button type="button" class="landing-sublink-pill" data-landing-topic="${escapeHtml(sub.id)}" data-landing-subj="${escapeHtml(subjId)}">${escapeHtml(sub.title)}</button>`
        )
        .join('');
    } else {
      const publishedLessons = (node.lessons || []).filter((lid) => {
        const l = siteData.lessons && siteData.lessons[lid];
        return l && l.status !== 'draft';
      });
      subLinksHtml = publishedLessons
        .map((lid) => {
          const l = siteData.lessons[lid];
          return `<button type="button" class="landing-sublink-pill" data-landing-lesson="${escapeHtml(lid)}">${escapeHtml(l.title)}</button>`;
        })
        .join('');
    }
    return `
      <article class="landing-card" data-landing-topic="${escapeHtml(node.id)}" data-landing-subj="${escapeHtml(subjId)}">
        <div class="landing-card-media">${getLandingFeatureMedia(node.id)}</div>
        <div class="landing-card-body">
          <h2 class="landing-card-title">${escapeHtml(node.title)}</h2>
          <span class="landing-card-arrow" aria-hidden="true">&rarr;</span>
        </div>
        <div class="landing-sublinks">${subLinksHtml}</div>
      </article>`;
  }

  function openSubjectLanding(subjId) {
    const subj = (siteData.menuTree || []).find((s) => s.id === subjId);
    if (!subj || !landingView) return;
    showLandingView();

    renderBreadcrumbParts([
      {
        label: subj.title,
        isCurrent: true,
        title: subj.title,
        onClick: () => openSubjectLanding(subj.id)
      }
    ]);

    const topics = subj.topics || [];
    const topicCardsHtml = topics.map((topic) => buildLandingNodeCardHtml(subj.id, topic)).join('');

    landingView.innerHTML = `
      <div class="landing-inner">
        <div class="landing-hero">
          <div>
            <span class="landing-hero-kicker">${escapeHtml(getBoardMeta(inferBoard(subj)).title)} &middot; ${escapeHtml(getQualificationLabel(inferBoard(subj), inferQualification(subj)))}</span>
            <h1 class="landing-hero-title">${escapeHtml(subj.title)}</h1>
          </div>
          <div class="landing-hero-actions">
            <button type="button" class="ctrl-btn" id="landingResumeBtn">&larr; Back to Slide</button>
          </div>
        </div>
        ${
          topicCardsHtml
            ? `<div class="landing-grid">${topicCardsHtml}</div>`
            : `<div class="package-state-card"><strong>No topics published in ${escapeHtml(subj.title)} yet.</strong><span>Prepare a lesson package separately and upload its <code>.zip</code> in CMS Studio to populate this subject automatically.</span></div>`
        }
      </div>`;

    bindLandingEvents();
  }

  function openTopicLanding(subjId, topicId) {
    const subj = (siteData.menuTree || []).find((s) => s.id === subjId);
    const topicPath = subj ? findTopicPathInList(subj.topics || [], topicId) : null;
    const topic = topicPath && topicPath.length ? topicPath[topicPath.length - 1] : null;
    if (!subj || !topic || !landingView) return;
    showLandingView();

    const parentTopic = topicPath.length > 1 ? topicPath[topicPath.length - 2] : null;
    const crumbs = [
      {
        label: subj.title,
        title: `View ${subj.title}`,
        onClick: () => openSubjectLanding(subj.id)
      }
    ];
    topicPath.forEach((node, idx) => {
      crumbs.push({
        label: node.title,
        isCurrent: idx === topicPath.length - 1,
        title: node.title,
        onClick: () => openTopicLanding(subj.id, node.id)
      });
    });
    renderBreadcrumbParts(crumbs);

    const childTopics = topic.topics || [];
    const subTopicCardsHtml = childTopics.map((sub) => buildLandingNodeCardHtml(subj.id, sub)).join('');

    const publishedLessons = (topic.lessons || []).filter((lid) => {
      const l = siteData.lessons && siteData.lessons[lid];
      return l && l.status !== 'draft';
    });
    const lessonCardsHtml = publishedLessons
      .map((lid) => {
        const l = siteData.lessons[lid];
        return `
          <article class="landing-card" data-landing-lesson="${escapeHtml(lid)}">
            <div class="landing-card-media">${getLandingFeatureMedia(lid)}</div>
            <div class="landing-card-body">
              <h2 class="landing-card-title">${escapeHtml(l.title)}</h2>
              <span class="landing-card-arrow" aria-hidden="true">&rarr;</span>
            </div>
          </article>`;
      })
      .join('');

    const cardsHtml = subTopicCardsHtml + lessonCardsHtml;
    const kickerText = parentTopic ? `${subj.title} · ${parentTopic.title}` : subj.title;
    const backBtnHtml = parentTopic
      ? `<button type="button" class="ctrl-btn" data-landing-topic="${escapeHtml(parentTopic.id)}" data-landing-subj="${escapeHtml(subj.id)}">&larr; ${escapeHtml(parentTopic.title)}</button>`
      : `<button type="button" class="ctrl-btn" data-landing-subj-back="${escapeHtml(subj.id)}">&larr; ${escapeHtml(subj.title)}</button>`;

    landingView.innerHTML = `
      <div class="landing-inner">
        <div class="landing-hero">
          <div>
            <span class="landing-hero-kicker">${escapeHtml(kickerText)}</span>
            <h1 class="landing-hero-title">${escapeHtml(topic.title)}</h1>
          </div>
          <div class="landing-hero-actions">
            ${backBtnHtml}
            <button type="button" class="ctrl-btn" id="landingResumeBtn">Back to Slide</button>
          </div>
        </div>
        ${
          cardsHtml
            ? `<div class="landing-grid">${cardsHtml}</div>`
            : `<div class="package-state-card"><strong>No published lessons in ${escapeHtml(topic.title)} yet.</strong><span>Import a lesson <code>.zip</code> package in CMS Studio to add slides here.</span></div>`
        }
      </div>`;

    bindLandingEvents();
  }

  function bindLandingEvents() {
    if (!landingView) return;
    const resumeBtn = landingView.querySelector('#landingResumeBtn');
    if (resumeBtn) resumeBtn.addEventListener('click', () => closeLandingView());

    const subjBack = landingView.querySelector('[data-landing-subj-back]');
    if (subjBack) {
      subjBack.addEventListener('click', () => openSubjectLanding(subjBack.dataset.landingSubjBack));
    }

    landingView.querySelectorAll('[data-landing-lesson]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        goToChapter(el.dataset.landingLesson, 0);
      });
    });

    landingView.querySelectorAll('[data-landing-topic]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-landing-lesson]')) return;
        const innerTopic = e.target.closest('[data-landing-topic]');
        if (innerTopic && innerTopic !== el) return;
        e.stopPropagation();
        openTopicLanding(el.dataset.landingSubj, el.dataset.landingTopic);
      });
    });
  }

  function renderBreadcrumb(lessonId) {
    if (!breadcrumbTopic) return;
    const trail = findLessonTrail(lessonId);
    const parts = [];
    if (trail.subjTitle) {
      parts.push({
        label: trail.subjTitle,
        title: `View ${trail.subjTitle} landing page`,
        onClick: () => openSubjectLanding(trail.subjId)
      });
    }
    if (trail.topicTrail && trail.topicTrail.length) {
      trail.topicTrail.forEach((node) => {
        parts.push({
          label: node.title,
          title: `View ${node.title} landing page`,
          onClick: () => openTopicLanding(trail.subjId, node.id)
        });
      });
    } else if (trail.topicTitle) {
      parts.push({
        label: trail.topicTitle,
        title: `View ${trail.topicTitle} landing page`,
        onClick: () => openTopicLanding(trail.subjId, trail.topicId)
      });
    }
    parts.push({
      label: trail.lessonTitle,
      isCurrent: true,
      title: `Go to first slide of ${trail.lessonTitle}`,
      onClick: () => {
        closeLandingView();
        goToSlide(0);
      }
    });
    renderBreadcrumbParts(parts);
  }

  /* ================= SIDEBAR-FREE HOMEPAGE (EXAM BOARD -> QUALIFICATION -> SUBJECT) ================= */
  const homeViewEl = document.getElementById('homeView');
  const sidebarContextPill = document.getElementById('sidebarContextPill');

  function enterWorkspaceMode(boardId, qualId, subjId) {
    isHomeMode = false;
    if (boardId) activeBoardFilter = boardId;
    if (qualId) activeQualFilter = qualId;
    activeSubjectFilter = subjId || null;
    if (appShell) appShell.classList.remove('home-mode');
    syncSidebarContextPill();
    renderSidebarMenu();
    syncSidebarLogoState();
  }

  function syncSidebarContextPill() {
    if (!sidebarContextPill) return;
    const activeSubj = activeSubjectFilter
      ? (siteData.menuTree || []).find((s) => s.id === activeSubjectFilter)
      : null;
    if (activeSubj) {
      const b = getBoardMeta(inferBoard(activeSubj));
      const qLabel = getQualificationLabel(inferBoard(activeSubj), inferQualification(activeSubj));
      sidebarContextPill.innerHTML = `<div style="font-size:10px; opacity:0.82; font-weight:700;">${escapeHtml(b.title)} &middot; ${escapeHtml(qLabel)}</div><div style="font-size:12.5px; font-weight:800; color:#ffffff; margin-top:2px;">${escapeHtml(activeSubj.title)}</div>`;
      sidebarContextPill.style.display = 'block';
      sidebarContextPill.style.cursor = 'pointer';
      sidebarContextPill.title = `View all units in ${activeSubj.title}`;
      sidebarContextPill.onclick = () => openSubjectLanding(activeSubj.id);
    } else if (activeBoardFilter !== 'all' && activeQualFilter !== 'all') {
      const b = getBoardMeta(activeBoardFilter);
      const qLabel = getQualificationLabel(activeBoardFilter, activeQualFilter);
      sidebarContextPill.textContent = `${b.title} \u2022 ${qLabel}`;
      sidebarContextPill.style.display = 'block';
      sidebarContextPill.style.cursor = 'default';
      sidebarContextPill.onclick = null;
    } else {
      sidebarContextPill.style.display = 'none';
      sidebarContextPill.onclick = null;
    }
  }

  const openHomeBoards = new Set(['cambridge']);

  function getBoardScienceRows(boardId, qualId) {
    const matchingSubjs = getSubjectsForBoardQual(boardId, qualId);
    const usedSubjIds = new Set();
    const scienceRows = CORE_SCIENCES.map((sciName) => {
      const match = matchingSubjs.find((s) =>
        String(s.title || '').toLowerCase().includes(sciName.toLowerCase())
      );
      if (match) usedSubjIds.add(match.id);
      const cnt = match ? getPublishedLessonsForSubject(match).length : 0;
      return { label: sciName, subjId: match ? match.id : null, count: cnt };
    });
    matchingSubjs.forEach((s) => {
      if (!usedSubjIds.has(s.id)) {
        scienceRows.push({
          label: s.title,
          subjId: s.id,
          count: getPublishedLessonsForSubject(s).length
        });
      }
    });
    return scienceRows;
  }

  function renderHomeView() {
    if (!homeViewEl) return;
    const bData = (siteData && siteData.branding) || {};
    const sidebarLogo = bData.sidebarLogo || 'logo_full_white.png';
    const siteName = bData.siteName || 'MyInspiraNotes';
    const copy1 = bData.copyrightTitle || '\u00a9 2026 MyInspiraNotes';
    const copy2 = bData.copyrightSub || 'All rights reserved.';

    const navShortLabels = {
      cambridge: 'Cambridge International',
      oxfordaqa: 'OxfordAQA',
      edexcel: 'Pearson Edexcel'
    };

    const navBoardLinks = EXAM_BOARDS.map((board) => {
      const qualSubmenuHtml = board.qualifications
        .map((q) => {
          const rows = getBoardScienceRows(board.id, q.id);
          const qualTotal = rows.reduce((sum, r) => sum + r.count, 0);
          const flyoutItemsHtml = rows
            .map((row) => {
              const live = row.subjId && row.count > 0;
              if (live) {
                return `<button type="button" class="home-flyout-link live" data-home-open-subj="${escapeHtml(row.subjId)}" data-home-b="${board.id}" data-home-q="${q.id}"><span>${escapeHtml(row.label)}</span><span class="home-flyout-meta">${row.count} ${row.count === 1 ? 'lesson' : 'lessons'} &rarr;</span></button>`;
              }
              return `<span class="home-flyout-link muted"><span>${escapeHtml(row.label)}</span><span class="home-flyout-meta">Soon</span></span>`;
            })
            .join('');

          return `
            <div class="home-nav-subitem" data-nav-qual="${board.id}:${q.id}">
              <button type="button" class="home-nav-subbtn" aria-expanded="false">
                <span class="home-nav-sublabel">${escapeHtml(q.label)}</span>
                <span class="home-nav-subright">
                  ${qualTotal === 0 ? '<span class="home-soon-mini">Soon</span>' : ''}
                  <span class="home-nav-subarrow" aria-hidden="true">&#9656;</span>
                </span>
              </button>
              <div class="home-nav-flyout" role="menu" aria-label="${escapeHtml(q.label)} subjects">
                ${flyoutItemsHtml}
              </div>
            </div>`;
        })
        .join('');

      return `
        <div class="home-nav-item" data-nav-board-item="${board.id}">
          <button type="button" class="home-nav-link" data-home-nav-toggle="${board.id}" aria-expanded="false" aria-haspopup="true">
            ${escapeHtml(navShortLabels[board.id] || board.title)} <span class="home-nav-caret" aria-hidden="true">&#9662;</span>
          </button>
          <div class="home-nav-dropdown" role="menu" aria-label="${escapeHtml(board.title)} qualifications">
            ${qualSubmenuHtml}
          </div>
        </div>`;
    }).join('');

    const boardsHtml = EXAM_BOARDS.map((board) => {
      const boardCount = getBoardPublishedLessonCount(board.id);
      const isOpen = openHomeBoards.has(board.id);

      const qualRowsHtml = board.qualifications
        .map((q) => {
          const scienceRows = getBoardScienceRows(board.id, q.id);
          const qualTotal = scienceRows.reduce((sum, r) => sum + r.count, 0);

          const subjInlineHtml = scienceRows
            .map((row) => {
              const hasLessons = row.subjId && row.count > 0;
              if (hasLessons) {
                return `<button type="button" class="home-acc-subj live" data-home-open-subj="${escapeHtml(row.subjId)}" data-home-b="${board.id}" data-home-q="${q.id}">${escapeHtml(row.label)} <span class="home-acc-arrow" aria-hidden="true">&rarr;</span></button>`;
              }
              return `<span class="home-acc-subj muted">${escapeHtml(row.label)}</span>`;
            })
            .join('<span class="home-acc-dot" aria-hidden="true">&middot;</span>');

          return `
            <div class="home-acc-row">
              <div class="home-acc-row-main">
                <div class="home-acc-qual">${escapeHtml(q.label)}</div>
                <div class="home-acc-subjects">${subjInlineHtml}</div>
              </div>
              ${qualTotal === 0 ? '<span class="home-soon-pill">Coming soon</span>' : ''}
            </div>`;
        })
        .join('');

      return `
        <article class="home-acc-card${isOpen ? ' open' : ''}" data-acc-board="${board.id}">
          <button type="button" class="home-acc-head" data-home-board="${board.id}" aria-expanded="${String(isOpen)}">
            <span class="home-acc-title">${escapeHtml(board.title)}</span>
            <span class="home-acc-right">
              ${boardCount === 0 ? '<span class="home-soon-pill">Coming soon</span>' : ''}
              <span class="home-acc-chevron" aria-hidden="true">${isOpen ? '&#9652;' : '&#9662;'}</span>
            </span>
          </button>
          <div class="home-acc-body"${isOpen ? '' : ' hidden'}>
            ${qualRowsHtml}
          </div>
        </article>`;
    }).join('');

    homeViewEl.innerHTML = `
      <div class="home-hero-band">
        <div class="home-hero-bg" aria-hidden="true">
          <img src="hero_wave_pattern.png" alt="" class="home-hero-pattern-img" />
        </div>
        <header class="home-nav">
          <div class="home-nav-brand">
            <img src="${escapeHtml(sidebarLogo)}" alt="${escapeHtml(siteName)}" class="home-nav-logo" />
          </div>
          <nav class="home-nav-links" aria-label="Examination Boards">
            ${navBoardLinks}
          </nav>
          <button type="button" class="home-nav-enter" id="homeEnterBtn">Enter Platform</button>
        </header>

        <div class="home-hero-inner">
          <div class="home-hero-copy">
            <span class="home-hero-kicker">Classroom &amp; Self-Study Science Platform</span>
            <h1 class="home-hero-title">${escapeHtml(siteName)}</h1>
            <p class="home-hero-sub">Structured science lessons for IGCSE, International GCSE, AS, and A Level across 3 awarding bodies. Built for self-study and classroom teaching.</p>
            <div class="home-hero-actions">
              <button type="button" class="home-cta-primary" id="homeBrowseBtn">Browse Lessons &rarr;</button>
              <button type="button" class="home-cta-ghost" id="homeExploreBtn">Explore Platform</button>
            </div>
          </div>
        </div>
      </div>

      <section class="home-boards-section" id="homeBoardsSection" aria-labelledby="homeBoardsHeading">
        <div class="home-boards-head">
          <h2 id="homeBoardsHeading">Examination Boards</h2>
          <p>Select an awarding body to view syllabus courses</p>
        </div>
        <div class="home-boards-grid">${boardsHtml}</div>
      </section>

      <footer class="home-footer">
        <span><strong>${escapeHtml(copy1)}</strong> &middot; ${escapeHtml(copy2)}</span>
        <span>Designed for Classroom Projectors, Smartboards &amp; Tablets</span>
      </footer>`;

    const enterPlatform = () => {
      const firstId = getFirstMenuLessonId();
      if (firstId) goToChapter(firstId, 0);
    };

    const closeAllNavMenus = () => {
      homeViewEl.querySelectorAll('.home-nav-item.open').forEach((item) => {
        item.classList.remove('open');
        const t = item.querySelector('[data-home-nav-toggle]');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
      homeViewEl.querySelectorAll('.home-nav-subitem.open').forEach((sub) => {
        sub.classList.remove('open');
        const b = sub.querySelector('.home-nav-subbtn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    };

    const enterBtn = homeViewEl.querySelector('#homeEnterBtn');
    const exploreBtn = homeViewEl.querySelector('#homeExploreBtn');
    const browseBtn = homeViewEl.querySelector('#homeBrowseBtn');
    if (enterBtn) enterBtn.addEventListener('click', enterPlatform);
    if (exploreBtn) exploreBtn.addEventListener('click', enterPlatform);
    if (browseBtn) {
      browseBtn.addEventListener('click', () => {
        closeAllNavMenus();
        if (!openHomeBoards.size) {
          openHomeBoards.add('cambridge');
          renderHomeView();
        }
        const sec = homeViewEl.querySelector('#homeBoardsSection');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    homeViewEl.querySelectorAll('[data-home-nav-toggle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = btn.closest('.home-nav-item');
        const wasOpen = item.classList.contains('open');
        closeAllNavMenus();
        if (!wasOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    homeViewEl.querySelectorAll('.home-nav-subitem').forEach((sub) => {
      const subBtn = sub.querySelector('.home-nav-subbtn');
      if (!subBtn) return;
      subBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const parentDrop = sub.closest('.home-nav-dropdown');
        const wasOpen = sub.classList.contains('open');
        parentDrop.querySelectorAll('.home-nav-subitem.open').forEach((other) => {
          other.classList.remove('open');
          const ob = other.querySelector('.home-nav-subbtn');
          if (ob) ob.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          sub.classList.add('open');
          subBtn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    homeViewEl.onclick = (e) => {
      if (!e.target.closest('.home-nav-item')) {
        closeAllNavMenus();
      }
    };

    homeViewEl.querySelectorAll('[data-home-board]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bId = btn.dataset.homeBoard;
        if (openHomeBoards.has(bId)) {
          openHomeBoards.delete(bId);
        } else {
          openHomeBoards.add(bId);
        }
        renderHomeView();
      });
    });

    homeViewEl.querySelectorAll('[data-home-open-subj]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllNavMenus();
        const subjId = btn.dataset.homeOpenSubj;
        const bId = btn.dataset.homeB;
        const qId = btn.dataset.homeQ;
        enterWorkspaceMode(bId, qId, subjId);
        openSubjectLanding(subjId);
      });
    });
  }

  function openHomeView(updateHash) {
    stopAutoWalk();
    unmountActiveLessonModule();
    isHomeMode = true;
    if (appShell) appShell.classList.add('home-mode');
    const siteName = (siteData.branding && siteData.branding.siteName) || 'MyInspiraNotes';
    document.title = `${siteName} \u2014 Interactive Science Presentations`;
    if (updateHash !== false && window.location.hash && window.location.hash !== '#home') {
      history.replaceState(null, '', '#home');
    }
    renderHomeView();
    if (homeViewEl) homeViewEl.scrollTop = 0;
  }

  const sidebarHomeBtn = document.getElementById('sidebarHomeBtn');
  if (sidebarHomeBtn) {
    sidebarHomeBtn.addEventListener('click', () => openHomeView(true));
  }
  const sidebarHomeLogoBtn = document.getElementById('sidebarHomeLogoBtn');
  if (sidebarHomeLogoBtn) {
    sidebarHomeLogoBtn.addEventListener('click', () => openHomeView(true));
  }

  const sidebarSearchEl = document.getElementById('sidebarSearchInput');
  if (sidebarSearchEl) {
    sidebarSearchEl.addEventListener('input', (e) => {
      sidebarSearchQuery = (e.target.value || '').trim().toLowerCase();
      renderSidebarMenu();
    });
  }

  function renderSidebarMenu() {
    if (!sidebarTreeRoot) return;
    sidebarTreeRoot.innerHTML = '';
    let renderedCount = 0;
    const q = sidebarSearchQuery;

    (siteData.menuTree || []).forEach((subj) => {
      const board = inferBoard(subj);
      const qual = inferQualification(subj);
      if (activeSubjectFilter) {
        if (subj.id !== activeSubjectFilter) return;
      } else {
        if (activeBoardFilter !== 'all' && board !== activeBoardFilter) return;
        if (activeQualFilter !== 'all' && qual !== activeQualFilter) return;
      }

      const subjMatches = !q || String(subj.title || '').toLowerCase().includes(q);
      const filterTopicNodes = (nodes, ancestorMatched) => {
        const result = [];
        (nodes || []).forEach((topic) => {
          const selfMatched = ancestorMatched || String(topic.title || '').toLowerCase().includes(q);
          const matchingSubTopics = filterTopicNodes(topic.topics || [], selfMatched);
          const matchingLessons = (topic.lessons || []).filter((lessonId) => {
            const lesson = siteData.lessons && siteData.lessons[lessonId];
            if (!lesson || lesson.status === 'draft') return false;
            if (!q || selfMatched) return true;
            return String(lesson.title || '').toLowerCase().includes(q);
          });
          if (!q || selfMatched || matchingSubTopics.length > 0 || matchingLessons.length > 0) {
            result.push({ topic, matchingSubTopics, matchingLessons });
          }
        });
        return result;
      };
      const filteredTopics = filterTopicNodes(subj.topics || [], subjMatches);

      if (q && !subjMatches && filteredTopics.length === 0) return;
      renderedCount += 1;

      // Helper to render nested Unit -> Topic -> Lesson hierarchy recursively
      const appendTopicsTo = (containerUl, nodes, depth) => {
        nodes.forEach(({ topic, matchingSubTopics, matchingLessons }) => {
          const topicForceOpen = Boolean(q) || topic.open !== false;
          const topicLi = document.createElement('li');
          topicLi.className = 'nav-group' + (topicForceOpen ? ' open' : '');

          const topicBtn = document.createElement('button');
          topicBtn.type = 'button';
          const levelClass = depth === 0 ? 'nav-level-1' : 'nav-level-2';
          topicBtn.className = 'nav-menu-btn ' + levelClass;
          topicBtn.setAttribute('aria-expanded', String(topicForceOpen));
          topicBtn.innerHTML = `
            <span class="nav-menu-label">
              <span class="nav-branch-dot" aria-hidden="true"></span>
              <span>${escapeHtml(topic.title)}</span>
            </span>
            <svg class="nav-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>`;
          topicBtn.addEventListener('click', (e) => {
            if (e.target.closest('.nav-chevron')) {
              const open = topicLi.classList.toggle('open');
              topicBtn.setAttribute('aria-expanded', String(open));
              return;
            }
            topicLi.classList.add('open');
            topicBtn.setAttribute('aria-expanded', 'true');
            openTopicLanding(subj.id, topic.id);
            if (window.innerWidth <= 900) {
              appShell.classList.add('sidebar-collapsed');
              syncSidebarLogoState();
            }
          });
          topicLi.appendChild(topicBtn);

          const childUl = document.createElement('ul');
          childUl.className = 'nav-subtree';

          if (matchingSubTopics.length > 0) {
            appendTopicsTo(childUl, matchingSubTopics, depth + 1);
          }

          matchingLessons.forEach((lessonId) => {
            const lesson = siteData.lessons && siteData.lessons[lessonId];
            if (!lesson || lesson.status === 'draft') return;

            const lessonLi = document.createElement('li');
            const lessonBtn = document.createElement('button');
            lessonBtn.type = 'button';
            lessonBtn.className =
              'nav-menu-btn nav-level-3 nav-chapter-btn' + (lessonId === currentChapter ? ' active-topic' : '');
            lessonBtn.dataset.chapter = lessonId;
            if (lessonId === currentChapter) lessonBtn.setAttribute('aria-current', 'page');
            lessonBtn.innerHTML = `
              <span class="nav-menu-label">
                <span class="nav-active-pill" aria-hidden="true"></span>
                <span>${escapeHtml(lesson.title)}</span>
              </span>`;
            lessonBtn.addEventListener('click', () => {
              goToChapter(lessonId, 0);
              if (window.innerWidth <= 900) {
                appShell.classList.add('sidebar-collapsed');
                syncSidebarLogoState();
              }
            });
            lessonLi.appendChild(lessonBtn);
            childUl.appendChild(lessonLi);
          });

          topicLi.appendChild(childUl);
          containerUl.appendChild(topicLi);
        });
      };

      // When scoped to a single selected subject, show ONLY its Units/Topics -> Lessons directly!
      if (activeSubjectFilter) {
        appendTopicsTo(sidebarTreeRoot, filteredTopics, 0);
        return;
      }

      const forceOpen = Boolean(q) || subj.open !== false;
      const subjLi = document.createElement('li');
      subjLi.className = 'nav-group' + (forceOpen ? ' open' : '');

      const qualBadgeHtml =
        activeQualFilter === 'all'
          ? `<span class="nav-qual-badge">${escapeHtml(getQualificationLabel(board, qual))}</span>`
          : '';

      const subjBtn = document.createElement('button');
      subjBtn.type = 'button';
      subjBtn.className = 'nav-menu-btn nav-level-1';
      subjBtn.setAttribute('aria-expanded', String(forceOpen));
      subjBtn.innerHTML = `
        <span class="nav-menu-label">
          <svg class="nav-menu-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
          <span>${escapeHtml(subj.title)}</span>
        </span>
        <span style="display:inline-flex; align-items:center; gap:5px; flex-shrink:0;">
          ${qualBadgeHtml}
          <svg class="nav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </span>`;
      subjBtn.addEventListener('click', (e) => {
        if (e.target.closest('.nav-chevron')) {
          const open = subjLi.classList.toggle('open');
          subjBtn.setAttribute('aria-expanded', String(open));
          return;
        }
        subjLi.classList.add('open');
        subjBtn.setAttribute('aria-expanded', 'true');
        openSubjectLanding(subj.id);
        if (window.innerWidth <= 900) {
          appShell.classList.add('sidebar-collapsed');
          syncSidebarLogoState();
        }
      });
      subjLi.appendChild(subjBtn);

      const topicUl = document.createElement('ul');
      topicUl.className = 'nav-subtree';
      appendTopicsTo(topicUl, filteredTopics, 1);

      subjLi.appendChild(topicUl);
      sidebarTreeRoot.appendChild(subjLi);
    });

    if (renderedCount === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'sidebar-empty-hint';
      emptyLi.textContent = q
        ? `No lessons matching "${sidebarSearchEl ? sidebarSearchEl.value : q}".`
        : 'No subjects in this qualification yet.';
      sidebarTreeRoot.appendChild(emptyLi);
    }
  }

  /* ================= DYNAMIC CUSTOM SLIDE RENDERER ================= */
  function buildCustomSlideElement(slideData, slideIdx, lessonId) {
    const sec = document.createElement('section');
    sec.className = 'slide';
    sec.dataset.index = String(slideIdx);
    sec.dataset.title = slideData.title || `Slide ${slideIdx + 1}`;
    sec.dataset.cmsGenerated = 'true';

    const pillColor = slideData.pillColor || 'blue';
    const stageId = `cms-${lessonId}-s${slideIdx}`;
    const hasSteps =
      slideData.type === 'visual-split' && Array.isArray(slideData.steps) && slideData.steps.length > 0;

    let controlsHtml = '';
    if (hasSteps) {
      STAGE_MAX_STEPS[stageId] = slideData.steps.length;
      activeStageStep[stageId] = 'all';
      const stepBtns = slideData.steps
        .map(
          (_, i) =>
            `<button type="button" class="ctrl-btn" data-stage-id="${stageId}" data-step-idx="${i + 1}">${i + 1}</button>`
        )
        .join('');
      controlsHtml = `
        <div class="figure-controls" data-step-bar="${stageId}">
          <button type="button" class="step-walk-btn" data-walk-stage="${stageId}">&#9654; Step-by-Step Process</button>
          <button type="button" class="ctrl-btn active" data-stage-id="${stageId}" data-step-idx="all">All</button>
          ${stepBtns}
        </div>`;
    } else if (slideData.type === 'practice') {
      controlsHtml = `<button type="button" class="ctrl-btn" id="${stageId}-resetBtn">&#8635; Reset Practice</button>`;
    }

    const bannerHtml = `
      <div class="slide-banner">
        <div class="slide-title-group">
          <span class="stage-pill ${escapeHtml(pillColor)}">${escapeHtml(slideData.pillText || 'Lesson')}</span>
          ${slideData.subtitle ? `<span class="location-tag">${escapeHtml(slideData.subtitle)}</span>` : ''}
        </div>
        ${controlsHtml}
      </div>`;

    if (slideData.type === 'visual-split') {
      const wideClass = slideData.wideVisual ? ' energy-wide-grid' : '';
      let mediaInner = '';
      if (slideData.svgCode && slideData.svgCode.trim().startsWith('<svg')) {
        mediaInner = `<div class="cms-media-box">${slideData.svgCode}</div>`;
      } else if (slideData.imageUrl) {
        mediaInner = `<div class="cms-media-box"><img src="${escapeHtml(slideData.imageUrl)}" alt="${escapeHtml(slideData.title)}" /></div>`;
      } else {
        mediaInner = `<div class="cms-media-box" style="color:var(--text-muted); font-weight:700;">No diagram/image added yet</div>`;
      }

      const cardsHtml = (slideData.cards || [])
        .map(
          (c) => `
          <div class="info-card highlight-${escapeHtml(c.color || 'blue')}">
            <h3>${escapeHtml(c.heading || '')}</h3>
            <div class="cms-rich-body">${c.bodyHtml || ''}</div>
          </div>`
        )
        .join('');

      let stepsCardHtml = '';
      if (hasSteps) {
        const itemsHtml = slideData.steps
          .map(
            (st, i) => `
            <li class="step-item" data-stage-id="${stageId}" data-step-idx="${i + 1}" style="cursor:pointer;">
              <span class="step-badge ${escapeHtml(st.badgeColor || '')}">${i + 1}</span>
              <div><strong>${escapeHtml(st.title || '')}${st.title ? ':' : ''}</strong> ${escapeHtml(st.text || '')}</div>
            </li>`
          )
          .join('');
        stepsCardHtml = `
          <div class="info-card highlight-blue">
            <h3>${escapeHtml(slideData.stepsHeading || 'Key Steps')}</h3>
            <ul class="step-list" data-bullet-list="${stageId}">${itemsHtml}</ul>
          </div>`;
      }

      sec.innerHTML = `
        ${bannerHtml}
        <div class="slide-grid${wideClass}">
          <div class="figure-card">
            <div class="figure-svg-wrap">${mediaInner}</div>
            ${slideData.footnote ? `<div class="figure-footnote"><span>${slideData.footnote}</span></div>` : ''}
          </div>
          <div class="info-column">
            ${cardsHtml}
            ${stepsCardHtml}
          </div>
        </div>`;
    } else if (slideData.type === 'practice') {
      const hasClassifier = Array.isArray(slideData.classifierItems) && slideData.classifierItems.length > 0;
      const hasQuiz = Array.isArray(slideData.quizBank) && slideData.quizBank.length > 0;
      sec.innerHTML = `
        ${bannerHtml}
        <div class="practice-grid" style="${!hasClassifier || !hasQuiz ? 'grid-template-columns:1fr;' : ''}">
          ${
            hasClassifier
              ? `<div class="info-card highlight-green practice-card">
                  <div class="practice-head">
                    <div>
                      <h3 style="margin-bottom:2px;">${escapeHtml(slideData.classifierHeading || 'Activity 1: Classification Check')}</h3>
                      <p style="font-size:12px; color:var(--text-secondary);">${escapeHtml(slideData.classifierSub || 'Select the best match for each prompt.')}</p>
                    </div>
                    <span class="stage-pill green" id="${stageId}-clsScore">0 / ${slideData.classifierItems.length}</span>
                  </div>
                  <div class="classifier-list" id="${stageId}-clsList"></div>
                </div>`
              : ''
          }
          ${
            hasQuiz
              ? `<div class="info-card highlight-magenta practice-card">
                  <div class="practice-head">
                    <h3 style="margin:0;">${escapeHtml(slideData.quizHeading || 'Exam-Style Quick Check')}</h3>
                    <span class="stage-pill magenta" id="${stageId}-qCounter">Q1 / ${slideData.quizBank.length}</span>
                  </div>
                  <p class="practice-quiz-q" id="${stageId}-qText"></p>
                  <div class="quiz-options" id="${stageId}-qOpts"></div>
                  <div class="practice-quiz-footer">
                    <span class="practice-quiz-fb" id="${stageId}-qFb">Select an answer to check!</span>
                    <button type="button" class="ctrl-btn accent-magenta" id="${stageId}-qNext">Next Question &rarr;</button>
                  </div>
                </div>`
              : ''
          }
        </div>`;
    } else {
      // rich-content (1 or 2 columns)
      const colsClass = slideData.columns === 2 ? ' two-col' : '';
      const blocksHtml = (slideData.blocks || [])
        .map(
          (blk) => `
          <div class="info-card highlight-${escapeHtml(blk.color || 'blue')}" style="padding:18px 20px;">
            ${blk.heading ? `<h3 style="font-size:15px; margin-bottom:8px;">${escapeHtml(blk.heading)}</h3>` : ''}
            <div class="cms-rich-body">${blk.bodyHtml || ''}</div>
          </div>`
        )
        .join('');
      sec.innerHTML = `
        ${bannerHtml}
        <div class="cms-rich-grid${colsClass}">${blocksHtml}</div>`;
    }

    return { sec, stageId };
  }

  function syncDecksFromSiteData() {
    // 1. Remove previously generated dynamic decks & slides (keep lazy-loaded package decks intact)
    document
      .querySelectorAll('[data-cms-generated-deck="true"]:not([data-package-deck="true"])')
      .forEach((d) => d.remove());
    document.querySelectorAll('[data-cms-generated="true"]').forEach((s) => s.remove());

    // 2. Sync non-package lessons in siteData.lessons (package & iframe-deck lessons lazy-load on demand)
    Object.values(siteData.lessons || {}).forEach((lesson) => {
      if (lesson.deliveryMode === 'package' || lesson.deliveryMode === 'iframe-deck') {
        return;
      }
      let deck = document.querySelector(`.chapter-deck[data-chapter-deck="${lesson.id}"]`);
      if (!deck) {
        deck = document.createElement('div');
        deck.className = 'chapter-deck';
        deck.dataset.chapterDeck = lesson.id;
        deck.dataset.cmsGeneratedDeck = 'true';
        slidesViewport.appendChild(deck);
      }

      const builtinSections = Array.from(deck.querySelectorAll('.slide:not([data-cms-generated="true"], [data-quiz-page])'));
      const postMountTasks = [];

      (lesson.slides || []).forEach((sl, idx) => {
        if (sl.type === 'builtin') {
          const targetSec = builtinSections[sl.builtinIndex != null ? sl.builtinIndex : idx];
          if (targetSec) {
            targetSec.dataset.index = String(idx);
            if (sl.title) targetSec.dataset.title = sl.title;
            const pillEl = targetSec.querySelector('.slide-banner .stage-pill');
            if (pillEl && sl.pillText) {
              pillEl.innerHTML = formatChemHtml(sl.pillText);
              pillEl.className = `stage-pill ${sl.pillColor || 'blue'}`;
            }
            const locEl = targetSec.querySelector('.slide-banner .location-tag');
            if (locEl && sl.subtitle) {
              locEl.innerHTML = formatChemHtml(sl.subtitle);
            }
          }
        } else {
          const { sec, stageId } = buildCustomSlideElement(sl, idx, lesson.id);
          deck.appendChild(sec);
          if (sl.type === 'practice') {
            postMountTasks.push(() => {
              let resetCls = () => {};
              let resetQz = () => {};
              if (Array.isArray(sl.classifierItems) && sl.classifierItems.length) {
                resetCls = buildClassifier({
                  containerId: `${stageId}-clsList`,
                  scoreId: `${stageId}-clsScore`,
                  choices: sl.classifierChoices || ['Option A', 'Option B', 'Option C'],
                  items: sl.classifierItems
                });
              }
              if (Array.isArray(sl.quizBank) && sl.quizBank.length) {
                resetQz = buildMcqQuiz({
                  counterId: `${stageId}-qCounter`,
                  questionId: `${stageId}-qText`,
                  optionsId: `${stageId}-qOpts`,
                  feedbackId: `${stageId}-qFb`,
                  nextBtnId: `${stageId}-qNext`,
                  bank: sl.quizBank
                });
              }
              const rBtn = document.getElementById(`${stageId}-resetBtn`);
              if (rBtn) {
                rBtn.onclick = () => {
                  resetCls();
                  if (sec.querySelector('.quiz-options')) resetQz();
                };
              }
            });
          }
        }
      });

      postMountTasks.forEach((fn) => fn());
    });

    // 3. Re-bind legacy practice slides if their deck is already mounted in DOM
    ['energy', 'aerobic', 'mitochondrion', 'anaerobic', 'electrode-potentials', 'reproduction', 'meiosis'].forEach((lid) => {
      if (document.querySelector(`.chapter-deck[data-chapter-deck="${lid}"]`) && siteData.lessons && siteData.lessons[lid]) {
        bindLegacyPracticeWidgets(lid, siteData.lessons[lid]);
      }
    });
  }

  function bindLegacyPracticeWidgets(lessonId, lesson) {
    if (!lesson || !Array.isArray(lesson.slides)) return;

    if (lessonId === 'energy') {
      const s1 = lesson.slides.find((s) => s.id === 'energy-s1');
      if (s1) {
        const r1 = buildDragSorter({
          containerId: 'needClassifierList',
          scoreId: 'needClassifierScore',
          choices: s1.classifierChoices || ['Active Transport', 'Movement', 'Anabolic Reaction'],
          items: s1.classifierItems || []
        });
        buildMcqQuiz({
          counterId: 'needQuizCounter',
          questionId: 'needQuizQuestion',
          optionsId: 'needQuizOptions',
          feedbackId: 'needQuizFeedback',
          nextBtnId: 'nextNeedQuizBtn',
          bank: s1.quizBank || []
        });
        const btn1 = document.getElementById('resetEnergyNeedPracticeBtn');
        if (btn1) btn1.onclick = r1;
      }

      const s3 = lesson.slides.find((s) => s.id === 'energy-s3');
      if (s3) {
        const r3 = buildAtpDragBuilder({
          containerId: 'atpBuilderList',
          scoreId: 'atpBuilderScore'
        });
        buildMcqQuiz({
          counterId: 'atpQuizCounter',
          questionId: 'atpQuizQuestion',
          optionsId: 'atpQuizOptions',
          feedbackId: 'atpQuizFeedback',
          nextBtnId: 'nextAtpQuizBtn',
          bank: s3.quizBank || []
        });
        const btn3 = document.getElementById('resetAtpPracticeBtn');
        if (btn3) btn3.onclick = r3;
      }
    } else if (lessonId === 'aerobic') {
      const s5 = lesson.slides.find((s) => s.id === 'aero-s5');
      if (s5 && Array.isArray(s5.quizBank) && s5.quizBank.length) {
        buildMcqQuiz({
          counterId: 'quizCounter',
          questionId: 'quizQuestion',
          optionsId: 'quizOptions',
          feedbackId: 'quizFeedback',
          nextBtnId: 'nextQuizBtn',
          bank: s5.quizBank
        });
      }
    } else if (lessonId === 'mitochondrion') {
      const resolveAsset = lesson.packagePath
        ? (rel) => resolvePackageAssetUrl(lesson.packagePath, rel)
        : null;
      const ms1 = lesson.slides.find((s) => s.id === 'mito-s1');
      if (ms1) {
        const rm = buildMitoDiagramLabeler({
          containerId: 'mitoClassifierList',
          scoreId: 'mitoClassifierScore',
          resolveAsset
        });
        buildMcqQuiz({
          counterId: 'mitoQuizCounter',
          questionId: 'mitoQuizQuestion',
          optionsId: 'mitoQuizOptions',
          feedbackId: 'mitoQuizFeedback',
          nextBtnId: 'nextMitoQuizBtn',
          bank: ms1.quizBank || []
        });
        const btnM = document.getElementById('resetMitoPracticeBtn');
        if (btnM) btnM.onclick = rm;
      }
    } else if (lessonId === 'anaerobic') {
      const as2 = lesson.slides.find((s) => s.id === 'anaerobic-s2');
      if (as2) {
        const ra = buildDragSorter({
          containerId: 'anaerobicClassifierList',
          scoreId: 'anaerobicClassifierScore',
          choices: as2.classifierChoices || ['Lactate (Mammals)', 'Ethanol (Yeast/Plants)', 'Both Pathways'],
          items: as2.classifierItems || []
        });
        buildMcqQuiz({
          counterId: 'anaerobicQuizCounter',
          questionId: 'anaerobicQuizQuestion',
          optionsId: 'anaerobicQuizOptions',
          feedbackId: 'anaerobicQuizFeedback',
          nextBtnId: 'nextAnaerobicQuizBtn',
          bank: as2.quizBank || []
        });
        const btnA = document.getElementById('resetAnaerobicPracticeBtn');
        if (btnA) btnA.onclick = ra;
      }
    } else if (lessonId === 'electrode-potentials') {
      const eps4 = lesson.slides.find((s) => s.id === 'ep-s4');
      if (eps4) {
        const rep = buildClassifier({
          containerId: 'epClassifierList',
          scoreId: 'epClassifierScore',
          choices: eps4.classifierChoices || [
            'Metal / Metal Ion (Metal Rod)',
            'Non-Metal / Ion (Pt Electrode)',
            'Ion / Ion (Pt + Both Ions)'
          ],
          items: eps4.classifierItems || []
        });
        buildMcqQuiz({
          counterId: 'epQuizCounter',
          questionId: 'epQuizQuestion',
          optionsId: 'epQuizOptions',
          feedbackId: 'epQuizFeedback',
          nextBtnId: 'nextEpQuizBtn',
          bank: eps4.quizBank || []
        });
        const btnEp = document.getElementById('resetEpPracticeBtn');
        if (btnEp) btnEp.onclick = rep;
      }
    } else if (lessonId === 'reproduction') {
      const rs3 = lesson.slides.find((s) => s.id === 'reproduction-s3');
      if (rs3) {
        const rfc = buildFlashcardDeck({
          containerId: 'reproFlashcardApp',
          masteryId: 'reproFlashMastery',
          cards: rs3.flashcards || []
        });
        buildMcqQuiz({
          counterId: 'reproQuizCounter',
          questionId: 'reproQuizQuestion',
          optionsId: 'reproQuizOptions',
          feedbackId: 'reproQuizFeedback',
          nextBtnId: 'nextReproQuizBtn',
          bank: rs3.quizBank || []
        });
        const btnRepro = document.getElementById('resetReproPracticeBtn');
        if (btnRepro) btnRepro.onclick = rfc;
      }
    } else if (lessonId === 'meiosis') {
      const resolveAsset = lesson.packagePath
        ? (rel) => resolvePackageAssetUrl(lesson.packagePath, rel)
        : null;
      const ms3 = lesson.slides.find((s) => s.id === 'meiosis-s3');
      if (ms3) {
        const rmeio = buildMicrographIdentifier({
          containerId: 'meiosisMicrographApp',
          scoreId: 'meiosisMicroScore',
          items: ms3.micrographs || [],
          resolveAsset
        });
        const btnMicro = document.getElementById('resetMeiosisMicroBtn');
        if (btnMicro) btnMicro.onclick = () => { rmeio(); };
      }
      const ms4 = lesson.slides.find((s) => s.id === 'meiosis-s4');
      if (ms4) {
        const rdiag = buildDiagramIdentifier({
          containerId: 'meiosisDiagramApp',
          scoreId: 'meiosisDiagramScore',
          items: ms4.diagrams || []
        });
        const btnDiag = document.getElementById('resetMeiosisDiagramBtn');
        if (btnDiag) btnDiag.onclick = () => { rdiag(); };
      }
      const ms5 = lesson.slides.find((s) => s.id === 'meiosis-s5');
      if (ms5) {
        const qmeio = buildMcqQuiz({
          counterId: 'meiosisQuizCounter',
          questionId: 'meiosisQuizQuestion',
          optionsId: 'meiosisQuizOptions',
          feedbackId: 'meiosisQuizFeedback',
          nextBtnId: 'nextMeiosisQuizBtn',
          bank: ms5.quizBank || []
        });
        const btnQuiz = document.getElementById('resetMeiosisQuizBtn');
        if (btnQuiz) btnQuiz.onclick = () => { qmeio(); };
      }
    }
  }

  const initializedLegacyLessons = new Set();
  function initLegacyLessonIfNeeded(chapterId, lesson) {
    if (initializedLegacyLessons.has(chapterId)) return;
    initializedLegacyLessons.add(chapterId);
    if (chapterId === 'energy') {
      initEnergyAtpExplorer();
      bindLegacyPracticeWidgets('energy', lesson);
    } else if (chapterId === 'aerobic') {
      initAerobicControls();
      initOxPhosSimulation();
      initGlycolysisCarbonAnimation();
      initLinkReactionAnimation();
      initKrebsCycleAnimation();
      bindLegacyPracticeWidgets('aerobic', lesson);
    } else if (chapterId === 'mitochondrion') {
      bindLegacyPracticeWidgets('mitochondrion', lesson);
    } else if (chapterId === 'anaerobic') {
      bindLegacyPracticeWidgets('anaerobic', lesson);
    } else if (chapterId === 'substrates') {
      initRqExercise();
      initRqStepCalculator();
      initRespirometerSim();
    } else if (chapterId === 'electrode-potentials') {
      initElectrochemistryInteractives();
      bindLegacyPracticeWidgets('electrode-potentials', lesson);
    } else if (chapterId === 'reproduction') {
      initReproductionInteractives();
      bindLegacyPracticeWidgets('reproduction', lesson);
    } else if (chapterId === 'meiosis') {
      initMeiosisInteractives();
      bindLegacyPracticeWidgets('meiosis', lesson);
    }
  }

  function renderLearningObjectives(lessonId) {
    if (!loDynamicBody) return;
    const lesson = siteData.lessons && siteData.lessons[lessonId];
    if (!lesson) {
      loDynamicBody.innerHTML = '';
      return;
    }

    // Objectives refer to authored slides, before companion quiz pages are inserted.
    const pages = getActiveSlides();
    const authored = pages.filter(page => !page.hasAttribute('data-quiz-page'));
    const indicatorsHtml = (lesson.indicators || [])
      .map((ind) => {
        const dotCls = ind.dotColor && ind.dotColor !== 'blue' ? ` ${escapeHtml(ind.dotColor)}` : '';
        const sourceIndex = Number(ind.slideIndex) || 0;
        const sIdx = authored[sourceIndex] ? pages.indexOf(authored[sourceIndex]) : sourceIndex;
        return `
          <li class="indicator-item" data-lo-slide="${sIdx}">
            <div style="display:flex; gap:10px; align-items:flex-start;">
              <span class="indicator-dot${dotCls}"></span>
              <span>${ind.boldPrefix ? `<strong>${formatChemHtml(ind.boldPrefix)}</strong> ` : ''}${formatChemHtml(ind.text || '')}</span>
            </div>
            <span class="lo-jump-hint">Slide ${sIdx + 1} &rarr;</span>
          </li>`;
      })
      .join('');

    loDynamicBody.innerHTML = `
      <div class="smart-objective-box">
        <span class="smart-objective-label">SMART Objective &mdash; ${formatChemHtml(lesson.title)}</span>
        <p class="smart-objective-text">${formatChemHtml(lesson.smartObjective || '')}</p>
      </div>
      <div>
        <div class="indicators-heading">Success Indicators (Click any indicator to jump to its slide)</div>
        <ul class="indicators-list">${indicatorsHtml}</ul>
      </div>`;

    loDynamicBody.querySelectorAll('[data-lo-slide]').forEach((li) => {
      li.addEventListener('click', () => {
        closeLoModal();
        goToSlide(Number(li.dataset.loSlide));
      });
    });
  }

  function getActiveSlides() {
    const deck = document.querySelector(`.chapter-deck[data-chapter-deck="${currentChapter}"]`);
    return deck ? Array.from(deck.querySelectorAll('.slide')) : [];
  }

  function stopAutoWalk() {
    if (autoWalkTimer) {
      clearInterval(autoWalkTimer);
      autoWalkTimer = null;
    }
    if (autoWalkStage) {
      const btn = document.querySelector(`[data-walk-stage="${autoWalkStage}"]`);
      if (btn) {
        btn.classList.remove('playing');
        btn.innerHTML = '&#9654; Step-by-Step Process';
      }
      autoWalkStage = null;
    }
  }

  function renderSlideHeading(slide, lessonTitle) {
    const banner = slide.querySelector(':scope > .slide-banner');
    const group = banner?.querySelector('.slide-title-group');
    let host = group || banner || slide;
    if (slide.classList.contains('single-practice')) {
      host = banner?.querySelector('button') ? banner : slide;
    }
    let heading = slide.querySelector('.player-slide-heading');
    const text = slide.dataset.title?.trim();
    if (!text || text === lessonTitle) {
      heading?.remove();
      return;
    }
    if (!heading) {
      heading = document.createElement('h2');
      heading.className = 'player-slide-heading';
      heading.dataset.slidePart = 'heading';
      host.prepend(heading);
    }
    heading.innerHTML = formatChemHtml(text);
    const label = group?.querySelector(':scope > .stage-pill:not([id])');
    if (label) {
      const name = label.textContent.trim().toLowerCase();
      label.hidden = lessonTitle.toLowerCase() === name || text.toLowerCase().startsWith(name);
    }
  }

  function renderSlideDots() {
    const activeSlides = getActiveSlides();
    const lessonTitle = siteData.lessons[currentChapter]?.title || '';
    const title = document.getElementById('playerSlideTitle');
    title.innerHTML = formatChemHtml(lessonTitle);
    title.hidden = !lessonTitle;
    if (topSlideTitle) topSlideTitle.innerHTML = title.innerHTML;
    activeSlides.forEach((slide, index) => {
      slide.dataset.index = String(index);
      renderSlideHeading(slide, lessonTitle);
    });
    slideDotsContainer.innerHTML = '';
    activeSlides.forEach((sl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slide-dot' + (idx === currentSlide ? ' active' : '');
      btn.dataset.slide = String(idx);
      btn.title = `Slide ${idx + 1}: ${sl.dataset.title || ''}`;
      btn.textContent = String(idx + 1);
      btn.addEventListener('click', () => goToSlide(idx));
      slideDotsContainer.appendChild(btn);
    });
  }

  /* ================= MODULAR LESSON PACKAGE & IFRAME DECK LOADER ================= */
  function unmountActiveLessonModule() {
    if (!activeMountedLessonId) return;
    const prevMod = window.MYIN_LESSON_MODULES && window.MYIN_LESSON_MODULES[activeMountedLessonId];
    if (prevMod && typeof prevMod.unmount === 'function') {
      try {
        prevMod.unmount();
      } catch (err) {
        console.warn('Error unmounting lesson module:', err);
      }
    }
    activeMountedLessonId = null;
  }

  function loadLessonStylesheetOnce(href) {
    if (!href || loadedCssHrefs.has(href)) return;
    loadedCssHrefs.add(href);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.lessonCss = 'true';
    document.head.appendChild(link);
  }

  function loadLessonScriptOnce(src) {
    if (!src || loadedScriptSrcs.has(src)) return Promise.resolve();
    loadedScriptSrcs.add(src);
    return new Promise((resolve, reject) => {
      const sc = document.createElement('script');
      sc.src = src;
      sc.async = true;
      sc.onload = () => resolve();
      sc.onerror = () => {
        loadedScriptSrcs.delete(src);
        reject(new Error('Failed to load lesson script: ' + src));
      };
      document.body.appendChild(sc);
    });
  }

  function wireModularDeckWidgets(deck, chapterId, lesson) {
    // 1. Auto-register any step-by-step bars inside slides.html
    deck.querySelectorAll('[data-step-bar]').forEach((bar) => {
      const stg = bar.dataset.stepBar;
      if (!stg) return;
      const stepBtns = bar.querySelectorAll('[data-step-idx]:not([data-step-idx="all"])');
      if (stepBtns.length > 0) {
        STAGE_MAX_STEPS[stg] = stepBtns.length;
        if (!activeStageStep[stg]) activeStageStep[stg] = 'all';
      }
    });

    deck.querySelectorAll('.svg-step-node[data-stage-group]').forEach((node) => {
      if (node.dataset.stepBound === 'true') return;
      node.dataset.stepBound = 'true';
      node.addEventListener('click', () => {
        setStageStep(node.dataset.stageGroup, node.dataset.step);
      });
    });

    // 2. Auto-wire declarative MCQ / DragSorter / Classifier / Flashcard containers matched by slide id
    (lesson.slides || []).forEach((sl) => {
      if (!sl || !sl.id) return;
      const resetFns = [];

      const mcqHost = deck.querySelector(`[data-myin-mcq="${sl.id}"]`);
      if (mcqHost && Array.isArray(sl.quizBank) && sl.quizBank.length) {
        const uid = `pkg-${chapterId}-${sl.id}`;
        mcqHost.innerHTML = `
          <div class="practice-head">
            <h3 style="margin:0;">${escapeHtml(sl.quizHeading || 'Exam-Style Quick Check')}</h3>
            <span class="stage-pill magenta" id="${uid}-qCounter">Q1 / ${sl.quizBank.length}</span>
          </div>
          <p class="practice-quiz-q" id="${uid}-qText"></p>
          <div class="quiz-options" id="${uid}-qOpts"></div>
          <div class="practice-quiz-footer">
            <span class="practice-quiz-fb" id="${uid}-qFb">Select an answer to check!</span>
            <button type="button" class="ctrl-btn accent-magenta" id="${uid}-qNext">Next Question &rarr;</button>
          </div>`;
        const resetQuiz = buildMcqQuiz({
          counterId: `${uid}-qCounter`,
          questionId: `${uid}-qText`,
          optionsId: `${uid}-qOpts`,
          feedbackId: `${uid}-qFb`,
          nextBtnId: `${uid}-qNext`,
          bank: sl.quizBank
        });
        if (!mcqHost.closest('[data-quiz-page]')) resetFns.push(resetQuiz);
      }

      const sorterHost = deck.querySelector(`[data-myin-sorter="${sl.id}"]`);
      if (sorterHost && Array.isArray(sl.classifierItems) && sl.classifierItems.length) {
        const uid = `pkg-${chapterId}-${sl.id}-srt`;
        const scoreElId = sorterHost.dataset.scoreTarget || `${uid}-score`;
        resetFns.push(
          buildDragSorter({
            containerId: sorterHost.id || (sorterHost.id = `${uid}-list`),
            scoreId: scoreElId,
            choices: sl.classifierChoices || ['Group A', 'Group B', 'Group C'],
            items: sl.classifierItems
          })
        );
      }

      const flashHost = deck.querySelector(`[data-myin-flashcards="${sl.id}"]`);
      if (flashHost && Array.isArray(sl.flashcards) && sl.flashcards.length) {
        const uid = `pkg-${chapterId}-${sl.id}-fc`;
        resetFns.push(
          buildFlashcardDeck({
            containerId: flashHost.id || (flashHost.id = `${uid}-app`),
            masteryId: flashHost.dataset.masteryTarget || `${uid}-mastery`,
            cards: sl.flashcards
          })
        );
      }

      const resetBtn = deck.querySelector(`[data-myin-reset="${sl.id}"]`);
      if (resetBtn && resetFns.length) {
        resetBtn.onclick = () => resetFns.forEach((fn) => fn());
      }
    });
  }

  async function ensureModularLessonLoaded(chapterId, lesson, targetSlideIdx, loadToken) {
    let deck = document.querySelector(`.chapter-deck[data-chapter-deck="${chapterId}"]`);
    if (!deck) {
      deck = document.createElement('div');
      deck.className = 'chapter-deck active';
      deck.dataset.chapterDeck = chapterId;
      deck.dataset.cmsGeneratedDeck = 'true';
      deck.dataset.packageDeck = 'true';
      slidesViewport.appendChild(deck);
    }

    document.querySelectorAll('.chapter-deck').forEach((d) => {
      d.classList.toggle('active', d.dataset.chapterDeck === chapterId);
    });

    // Mode B: Standalone / Exported HTML5 Deck (iframe-deck)
    if (lesson.deliveryMode === 'iframe-deck') {
      if (bottomNavEl) bottomNavEl.style.display = 'none';
      if (!loadedPackageLessons.has(chapterId)) {
        const entryUrl = resolvePackageAssetUrl(lesson.packagePath, lesson.entryFile || 'index.html');
        deck.innerHTML = `
          <section class="slide active" data-index="0" data-title="${escapeHtml(lesson.title || chapterId)}">
            <div class="iframe-deck-wrap">
              <iframe class="iframe-deck-frame" src="${escapeHtml(entryUrl)}" title="${escapeHtml(lesson.title || chapterId)}" allowfullscreen></iframe>
            </div>
          </section>`;
        loadedPackageLessons.add(chapterId);
      }
      renderLearningObjectives(chapterId);
      renderSlideDots();
      goToSlide(0);
      return;
    }

    if (bottomNavEl) bottomNavEl.style.display = '';

    // Mode A: Native Modular Lesson Package (lessons/<qual>/<subj>/<topic>/<slug>/)
    if (!loadedPackageLessons.has(chapterId)) {
      deck.innerHTML = `
        <section class="slide active" data-index="0" data-title="${escapeHtml(lesson.title || 'Loading Lesson...')}">
          <div class="package-state-card">
            <div class="package-spinner" aria-hidden="true"></div>
            <strong>Loading ${escapeHtml(lesson.title || 'Lesson')}...</strong>
          </div>
        </section>`;

      try {
        const jsonUrl = resolvePackageAssetUrl(lesson.packagePath, lesson.manifestFile || 'lesson.json');
        const jsonRes = await fetch(jsonUrl, { cache: 'no-store', credentials: 'same-origin' });
        if (jsonRes.ok) {
          const pkgMeta = await jsonRes.json();
          if (pkgMeta && typeof pkgMeta === 'object') {
            if (pkgMeta.smartObjective && !lesson.smartObjective) lesson.smartObjective = pkgMeta.smartObjective;
            if (Array.isArray(pkgMeta.indicators) && (!lesson.indicators || !lesson.indicators.length)) {
              lesson.indicators = pkgMeta.indicators;
            }
            if (Array.isArray(pkgMeta.slides)) lesson.slides = pkgMeta.slides;
            if (pkgMeta.hasCss != null) lesson.hasCss = pkgMeta.hasCss;
            if (pkgMeta.hasJs != null) lesson.hasJs = pkgMeta.hasJs;
            if (pkgMeta.assetVersion) lesson.assetVersion = pkgMeta.assetVersion;
            if (pkgMeta.cssFile) lesson.cssFile = pkgMeta.cssFile;
            if (pkgMeta.scriptFile) lesson.scriptFile = pkgMeta.scriptFile;
            if (pkgMeta.slidesFile) lesson.slidesFile = pkgMeta.slidesFile;
          }
        }

        if (loadToken !== activeLoadToken) return;

        function packageFile(file) {
          const url = resolvePackageAssetUrl(lesson.packagePath, file);
          if (!lesson.assetVersion) return url;
          const separator = url.includes('?') ? '&' : '?';
          return url + separator + 'v=' + encodeURIComponent(lesson.assetVersion);
        }

        if (lesson.hasCss || lesson.cssFile) {
          loadLessonStylesheetOnce(packageFile(lesson.cssFile || 'lesson.css'));
        }

        let slidesHtml = '';
        if (lesson.slidesFile !== false) {
          const htmlUrl = packageFile(lesson.slidesFile || 'slides.html');
          const htmlRes = await fetch(htmlUrl, { cache: 'no-store', credentials: 'same-origin' });
          if (htmlRes.ok) {
            slidesHtml = await htmlRes.text();
          }
        }

        if (loadToken !== activeLoadToken) return;

        if (slidesHtml && slidesHtml.trim()) {
          deck.innerHTML = rewritePackageRelativePaths(slidesHtml, lesson.packagePath);
          wireModularDeckWidgets(deck, chapterId, lesson);
          initLegacyLessonIfNeeded(chapterId, lesson);
        } else if (Array.isArray(lesson.slides) && lesson.slides.length) {
          deck.innerHTML = '';
          lesson.slides.forEach((sl, idx) => {
            const { sec } = buildCustomSlideElement(sl, idx, chapterId);
            deck.appendChild(sec);
          });
          wireModularDeckWidgets(deck, chapterId, lesson);
        } else {
          throw new Error('No slides.html or JSON slides found in package.');
        }

        if (lesson.hasJs || lesson.scriptFile) {
          await loadLessonScriptOnce(packageFile(lesson.scriptFile || 'lesson.js'));
        }

        loadedPackageLessons.add(chapterId);
      } catch (err) {
        if (loadToken !== activeLoadToken) return;
        deck.innerHTML = `
          <section class="slide active" data-index="0" data-title="${escapeHtml(lesson.title || chapterId)}">
            <div class="package-state-card">
              <strong style="color:var(--magenta);">Could not load lesson package "${escapeHtml(lesson.title || chapterId)}"</strong>
              <span>${escapeHtml(err.message || 'Ensure you are running via start_cms.bat / HTTP server.')}</span>
            </div>
          </section>`;
        renderSlideDots();
        goToSlide(0);
        return;
      }
    }

    if (loadToken !== activeLoadToken) return;

    const mod = window.MYIN_LESSON_MODULES && window.MYIN_LESSON_MODULES[chapterId];
    if (mod && typeof mod.mount === 'function' && activeMountedLessonId !== chapterId) {
      try {
        mod.mount({
          lessonId: chapterId,
          deck,
          lesson,
          engine: window.MYIN_ENGINE,
          resolveAsset: (rel) => resolvePackageAssetUrl(lesson.packagePath, rel)
        });
        activeMountedLessonId = chapterId;
      } catch (err) {
        console.warn('Error mounting lesson module:', err);
      }
    }

    renderLearningObjectives(chapterId);
    renderSlideDots();
    goToSlide(typeof targetSlideIdx === 'number' ? targetSlideIdx : 0);
  }

  /* ================= CHAPTER & SLIDE NAVIGATION ENGINE ================= */
  function goToChapter(chapterId, slideIndex) {
    if (!siteData.lessons || !siteData.lessons[chapterId]) {
      const firstIds = Object.keys(siteData.lessons || {});
      if (!firstIds.length) return;
      chapterId = firstIds[0];
    }
    if (activeMountedLessonId && activeMountedLessonId !== chapterId) {
      unmountActiveLessonModule();
    }
    stopAutoWalk();
    currentChapter = chapterId;
    const lesson = siteData.lessons[chapterId];
    const trail = findLessonTrail(chapterId);
    const trailSubj = trail.subjId ? (siteData.menuTree || []).find((s) => s.id === trail.subjId) : null;
    if (isHomeMode || (trailSubj && activeSubjectFilter !== trailSubj.id)) {
      enterWorkspaceMode(
        trailSubj ? inferBoard(trailSubj) : 'all',
        trailSubj ? inferQualification(trailSubj) : 'all',
        trailSubj ? trailSubj.id : null
      );
    }
    closeLandingView();

    document.querySelectorAll('.chapter-deck').forEach((deck) => {
      deck.classList.toggle('active', deck.dataset.chapterDeck === chapterId);
    });

    document.querySelectorAll('.nav-chapter-btn').forEach((btn) => {
      const isMatch = btn.dataset.chapter === chapterId;
      btn.classList.toggle('active-topic', isMatch);
      if (isMatch) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    renderBreadcrumb(chapterId);
    const siteName = (siteData.branding && siteData.branding.siteName) || 'MyInspiraNotes';
    document.title = `${lesson.title} \u2014 ${siteName}`;

    renderLearningObjectives(chapterId);

    const slugHash = '#' + (lesson.slug || chapterId);
    if (window.location.hash !== slugHash) {
      history.replaceState(null, '', slugHash);
    }

    if (
      (lesson.deliveryMode === 'package' || lesson.deliveryMode === 'iframe-deck') &&
      lesson.packagePath
    ) {
      activeLoadToken += 1;
      ensureModularLessonLoaded(chapterId, lesson, slideIndex, activeLoadToken);
      return;
    }

    renderSlideDots();
    goToSlide(typeof slideIndex === 'number' ? slideIndex : 0);
  }

  function goToSlide(index) {
    stopAutoWalk();
    const activeSlides = getActiveSlides();
    if (!activeSlides.length) return;

    const target = Math.max(0, Math.min(activeSlides.length - 1, Number(index)));
    currentSlide = target;

    activeSlides.forEach((sl, idx) => sl.classList.toggle('active', idx === target));
    Array.from(slideDotsContainer.querySelectorAll('.slide-dot')).forEach((dot) => {
      dot.classList.toggle('active', Number(dot.dataset.slide) === target);
    });

    const activeSlideEl = activeSlides[target];
    slideInk.attach(activeSlideEl, currentChapter, target);
    slideCounterText.textContent = `Slide ${target + 1} of ${activeSlides.length}`;
    progressFill.style.width = `${((target + 1) / activeSlides.length) * 100}%`;

    prevBtn.disabled = target === 0;
    nextBtn.disabled = target === activeSlides.length - 1;

    window.dispatchEvent(
      new CustomEvent('myin:slidechange', {
        detail: { chapterId: currentChapter, slideIndex: target, totalSlides: activeSlides.length }
      })
    );
  }

  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  document.addEventListener('click', (e) => {
    const jumpEl = e.target.closest('[data-jump]');
    if (jumpEl) {
      goToSlide(Number(jumpEl.dataset.jump));
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const jumpEl = e.target && e.target.closest ? e.target.closest('[data-jump]') : null;
    if (jumpEl) {
      e.preventDefault();
      goToSlide(Number(jumpEl.dataset.jump));
    }
  });

  function syncSidebarLogoState() {
    const collapsed = appShell.classList.contains('sidebar-collapsed');
    topWhiteBgLogo.style.display = collapsed ? 'block' : 'none';
    topLogoDivider.style.display = collapsed ? 'block' : 'none';
  }

  toggleSidebarBtn.addEventListener('click', () => {
    appShell.classList.toggle('sidebar-collapsed');
    syncSidebarLogoState();
  });

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', () => {
      appShell.classList.add('sidebar-collapsed');
      syncSidebarLogoState();
    });
  }

  if (window.innerWidth <= 900) {
    appShell.classList.add('sidebar-collapsed');
    syncSidebarLogoState();
  }

  toggleAnimBtn.addEventListener('click', () => {
    animationsPaused = !animationsPaused;
    document.body.classList.toggle('animations-paused', animationsPaused);
    toggleAnimBtn.title = animationsPaused ? 'Resume animations' : 'Pause animations';
    toggleAnimBtn.setAttribute('aria-label', toggleAnimBtn.title);
  });

  document.addEventListener('keydown', (e) => {
    const modalOpen = document.getElementById('loModal').classList.contains('open');
    if (modalOpen) {
      if (e.key === 'Escape') closeLoModal();
      return;
    }
    if (e.target && ['INPUT', 'TEXTAREA', 'BUTTON'].includes(e.target.tagName) && e.key === ' ') {
      return;
    }
    const activeSlides = getActiveSlides();
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      if (currentSlide < activeSlides.length - 1) goToSlide(currentSlide + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      if (currentSlide > 0) goToSlide(currentSlide - 1);
    } else if (e.key === 'Home') {
      goToSlide(0);
    } else if (e.key === 'f' || e.key === 'F') {
      appShell.classList.toggle('sidebar-collapsed');
      syncSidebarLogoState();
    }
  });

  /* ================= SLIDE 0: STAGE HOVER & STEP INSPECTOR ================= */
  const stageMeta = {
    glycolysis: {
      pill: 'Stage 1 • Cytoplasm',
      pillClass: 'stage-pill green',
      loc: 'Cytoplasm (Cytosol)',
      title: '1. Glycolysis',
      desc: 'Glucose (6C) is phosphorylated using 2 ATP to fructose 1,6-bisphosphate (6C), split into two triose phosphate (3C) molecules, and oxidised to two pyruvate (3C) molecules.',
      products: 'Net Yield: 2 ATP, 2 reduced NAD, 2 pyruvate'
    },
    link: {
      pill: 'Stage 2 • Matrix',
      pillClass: 'stage-pill magenta',
      loc: 'Mitochondrial Matrix',
      title: '2. The Link Reaction',
      desc: 'Pyruvate (3C) enters the mitochondrial matrix by active transport, undergoes decarboxylation (−CO₂) and dehydrogenation (reduced NAD), and combines with CoA to form acetyl CoA (2C).',
      products: 'Per Glucose: 2 acetyl CoA, 2 CO₂, 2 reduced NAD, 0 ATP'
    },
    krebs: {
      pill: 'Stage 3 • Matrix',
      pillClass: 'stage-pill yellow',
      loc: 'Mitochondrial Matrix',
      title: '3. The Krebs Cycle',
      desc: 'Oxaloacetate (4C) accepts the 2C acetyl group from acetyl CoA to form citrate (6C), which is decarboxylated and dehydrogenated back to oxaloacetate.',
      products: 'Per Glucose (2 turns): 4 CO₂, 2 ATP, 6 reduced NAD, 2 reduced FAD'
    },
    oxphos: {
      pill: 'Stage 4 • Inner Membrane',
      pillClass: 'stage-pill darkblue',
      loc: 'Inner Mitochondrial Membrane',
      title: '4. Oxidative Phosphorylation',
      desc: '10 reduced NAD and 2 reduced FAD are oxidised, releasing H atoms that split into H⁺ and e⁻. Electron energy pumps H⁺ into the intermembrane space; H⁺ diffuses back via ATP synthase to form 28 ATP.',
      products: 'Per Glucose: 28 ATP (25 from NAD + 3 from FAD) & metabolic water'
    }
  };

  function updateOverviewInspector(key) {
    const info = stageMeta[key];
    const previewPill = document.getElementById('previewPill');
    const previewLoc = document.getElementById('previewLoc');
    const previewTitle = document.getElementById('previewTitle');
    const previewDesc = document.getElementById('previewDesc');
    const previewProducts = document.getElementById('previewProducts');
    if (!info || !previewPill || !previewLoc || !previewTitle || !previewDesc || !previewProducts) return;
    previewPill.className = info.pillClass;
    previewPill.textContent = info.pill;
    previewLoc.textContent = info.loc;
    previewTitle.textContent = info.title;
    previewDesc.textContent = info.desc;
    previewProducts.textContent = info.products;
  }

  /* ================= STEP-BY-STEP ENGINE (Highlights ONLY Right-Side Boxes!) ================= */
  const STAGE_MAX_STEPS = {
    'energy-need': 3,
    overview: 4,
    glycolysis: 4,
    link: 4,
    krebs: 6,
    oxphos: 5,
    'mito-tem': 4,
    'anaerobic-paths': 3,
    'rice-adapt': 3,
    'chem-ep-def': 4,
    'chem-she': 4,
    'repro-cycle': 4,
    'meiosis-all': 8
  };

  const OVERVIEW_STEP_KEYS = { 1: 'glycolysis', 2: 'link', 3: 'krebs', 4: 'oxphos' };

  const activeStageStep = {
    'energy-need': 'all',
    overview: 'all',
    glycolysis: 'all',
    link: 'all',
    krebs: 'all',
    oxphos: 'all',
    'mito-tem': 'all',
    'anaerobic-paths': 'all',
    'rice-adapt': 'all',
    'chem-ep-def': 'all',
    'chem-she': 'all',
    'repro-cycle': 'all',
    'meiosis-all': 'all'
  };

  let oxSimClock = 0;
  let glySimClock = 0;
  let linkSimClock = 0;
  let linkMult = 1;
  let krebsSimClock = 0;
  let krebsTurns = 1;
  let meioSimClock = 0;

  function syncMeiosisView(stepNorm) {
    const staticSvg = document.getElementById('meiosisOverviewSvg');
    const animSvg = document.getElementById('meiosisAnimSvg');
    if (!staticSvg || !animSvg) return;
    const isAll = stepNorm === 'all';
    staticSvg.style.display = isAll ? 'block' : 'none';
    animSvg.style.display = isAll ? 'none' : 'block';
  }

  function syncGlycolysisView(stepNorm) {
    const staticSvg = document.getElementById('glycolysisSvg');
    const animSvg = document.getElementById('glycolysisAnimSvg');
    if (!staticSvg || !animSvg) return;
    const isAll = stepNorm === 'all';
    staticSvg.style.display = isAll ? 'block' : 'none';
    animSvg.style.display = isAll ? 'none' : 'block';
  }

  function syncLinkView(stepNorm) {
    const staticSvg = document.getElementById('linkSvg');
    const animSvg = document.getElementById('linkAnimSvg');
    if (!staticSvg || !animSvg) return;
    const isAll = stepNorm === 'all';
    staticSvg.style.display = isAll ? 'block' : 'none';
    animSvg.style.display = isAll ? 'none' : 'block';
  }

  function syncKrebsView(stepNorm) {
    const staticSvg = document.getElementById('krebsSvg');
    const animSvg = document.getElementById('krebsAnimSvg');
    if (!staticSvg || !animSvg) return;
    const isAll = stepNorm === 'all';
    staticSvg.style.display = isAll ? 'block' : 'none';
    animSvg.style.display = isAll ? 'none' : 'block';
  }

  function setStageStep(stageId, stepIdx, keepWalkRunning) {
    if (!keepWalkRunning) stopAutoWalk();

    const maxSteps = STAGE_MAX_STEPS[stageId];
    if (!maxSteps) return;
    const normalized = stepIdx === 'all' ? 'all' : String(stepIdx);
    activeStageStep[stageId] = normalized;

    if (stageId === 'oxphos') {
      oxSimClock = 0;
    }
    if (stageId === 'glycolysis') {
      glySimClock = 0;
      syncGlycolysisView(normalized);
    }
    if (stageId === 'link') {
      linkSimClock = 0;
      syncLinkView(normalized);
    }
    if (stageId === 'krebs') {
      krebsSimClock = 0;
      syncKrebsView(normalized);
    }
    if (stageId === 'meiosis-all') {
      meioSimClock = 0;
      syncMeiosisView(normalized);
    }

    // 1. Update toolbar buttons
    document.querySelectorAll(`[data-step-bar="${stageId}"] [data-step-idx]`).forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.stepIdx === normalized);
    });

    // 2. Progressive Reveal on SVG step groups (diagram stays 100% clean and uncovered!)
    const currentNum = normalized === 'all' ? null : Number(normalized);
    document.querySelectorAll(`[data-stage-group="${stageId}"]`).forEach((node) => {
      node.classList.remove('past-step', 'future-step', 'active-step');
      if (currentNum !== null) {
        const nodeNum = Number(node.dataset.step);
        if (nodeNum < currentNum) {
          node.classList.add('past-step');
        } else if (nodeNum === currentNum) {
          node.classList.add('active-step');
        } else {
          node.classList.add('future-step');
        }
      }
    });

    // 3. Highlight ONLY the corresponding box on the right side!
    const listContainer = document.querySelector(`[data-bullet-list="${stageId}"]`);
    if (listContainer) {
      listContainer.classList.toggle('stepping-active', normalized !== 'all');
      listContainer.querySelectorAll('[data-step-idx]').forEach((item) => {
        const isMatch = normalized !== 'all' && item.dataset.stepIdx === normalized;
        item.classList.toggle('highlighted', isMatch);
        if (isMatch) {
          item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    // Update Slide 0 right-hand inspector card if stepping on overview
    if (stageId === 'overview' && currentNum !== null) {
      updateOverviewInspector(OVERVIEW_STEP_KEYS[currentNum]);
    }
  }

  // Event delegation so both built-in and CMS-created step-by-step slides work seamlessly!
  document.addEventListener('click', (e) => {
    const walkBtn = e.target.closest('[data-walk-stage]');
    if (walkBtn) {
      const stageId = walkBtn.dataset.walkStage;
      if (autoWalkStage === stageId) {
        stopAutoWalk();
        return;
      }
      stopAutoWalk();
      autoWalkStage = stageId;
      walkBtn.classList.add('playing');
      walkBtn.innerHTML = '&#9646;&#9646; Auto-Stepping...';

      const maxSteps = STAGE_MAX_STEPS[stageId];
      const startStep =
        activeStageStep[stageId] === 'all' || Number(activeStageStep[stageId]) >= maxSteps
          ? 1
          : Number(activeStageStep[stageId]);

      setStageStep(stageId, startStep, true);

      autoWalkTimer = setInterval(() => {
        const cur = activeStageStep[stageId];
        if (cur === 'all') {
          stopAutoWalk();
          return;
        }
        const nextNum = Number(cur) + 1;
        if (nextNum <= maxSteps) {
          setStageStep(stageId, nextNum, true);
        } else {
          setStageStep(stageId, 'all', true);
          stopAutoWalk();
        }
      }, stageId === 'meiosis-all' ? 5200 : stageId === 'glycolysis' || stageId === 'link' || stageId === 'krebs' ? 4800 : 4000);
      return;
    }

    const stepTrigger = e.target.closest('[data-stage-id][data-step-idx]');
    if (stepTrigger) {
      setStageStep(stepTrigger.dataset.stageId, stepTrigger.dataset.stepIdx);
      return;
    }

    const svgNode = e.target.closest('.svg-step-node[data-stage-group]');
    if (svgNode) {
      const grp = svgNode.dataset.stageGroup;
      if (grp && grp !== 'overview') {
        setStageStep(grp, svgNode.dataset.step);
      }
    }
  });

  /* ================= AEROBIC RESPIRATION SLIDE CONTROLS (Lazy-Mounted) ================= */
  let currentOxView = 'etc';
  let oxDiagramExercise = null;

  function initAerobicControls() {
    document.querySelectorAll('[data-stage-key]').forEach((el) => {
      el.addEventListener('mouseenter', () => updateOverviewInspector(el.dataset.stageKey));
      el.addEventListener('focus', () => updateOverviewInspector(el.dataset.stageKey));
    });

    const linkBtns = Array.from(document.querySelectorAll('[data-link-mult]'));
    linkBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = Number(btn.dataset.linkMult);
        linkMult = m;
        linkBtns.forEach((b) => b.classList.toggle('active', b === btn));

        document.getElementById('svgLinkPyrTop').textContent = m === 1 ? 'pyruvate' : '2 pyruvate';
        document.getElementById('svgLinkPyr').textContent = m === 1 ? 'pyruvate (3C)' : '2 pyruvate (3C)';
        document.getElementById('svgLinkCo2').textContent = m === 1 ? 'CO₂ (decarboxylation)' : '2 CO₂ (decarboxylation)';
        document.getElementById('svgLinkNadIn').textContent = m === 1 ? 'NAD' : '2 NAD';
        document.getElementById('svgLinkNadOut').textContent = m === 1 ? 'reduced NAD' : '2 reduced NAD';
        document.getElementById('svgLinkCoa').textContent = m === 1 ? 'coenzyme A (CoA)' : '2 coenzyme A (CoA)';
        document.getElementById('svgLinkAcetyl').textContent = m === 1 ? 'acetyl coenzyme A (2C)' : '2 acetyl coenzyme A (2C)';

        document.getElementById('linkYieldHeader').textContent =
          m === 1 ? 'Net Yield (Per Pyruvate)' : 'Net Yield (Per Glucose = 2 Pyruvate)';
        document.getElementById('linkValCo2').textContent = String(m);
        document.getElementById('linkValNad').textContent = String(m);
      });
    });

    const krebsBtns = Array.from(document.querySelectorAll('[data-krebs-turns]'));
    krebsBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = Number(btn.dataset.krebsTurns);
        krebsTurns = t;
        krebsBtns.forEach((b) => b.classList.toggle('active', b === btn));

        document.getElementById('krbAcetyl').textContent = t === 1 ? 'acetyl CoA' : '2 acetyl CoA';
        document.getElementById('krbCoaOut').textContent = t === 1 ? 'CoA (reused)' : '2 CoA (reused)';
        document.getElementById('krbCo2A').textContent = t === 1 ? 'CO₂' : '2 CO₂';
        document.getElementById('krbCo2B').textContent = t === 1 ? 'CO₂' : '2 CO₂';
        document.getElementById('krbNad1').textContent = t === 1 ? 'reduced NAD' : '2 reduced NAD';
        document.getElementById('krbNad2').textContent = t === 1 ? 'reduced NAD' : '2 reduced NAD';
        document.getElementById('krbNad3').textContent = t === 1 ? 'reduced NAD' : '2 reduced NAD';
        document.getElementById('krbFad').textContent = t === 1 ? 'reduced FAD' : '2 reduced FAD';
        document.getElementById('krbAtp').textContent = t === 1 ? 'ATP' : '2 ATP';

        document.getElementById('krebsYieldHeader').textContent =
          t === 1 ? 'Yield Per Turn (Per Acetyl CoA)' : 'Yield Per 2 Turns (Per Glucose)';
        document.getElementById('krbValCo2').textContent = String(2 * t);
        document.getElementById('krbValNad').textContent = String(3 * t);
        document.getElementById('krbValFad').textContent = String(1 * t);
        document.getElementById('krbValAtp').textContent = String(1 * t);
      });
    });

    const oxBtns = Array.from(document.querySelectorAll('[data-ox-view]'));
    const oxEtcSvg = document.getElementById('oxEtcSvg');
    const oxAtpaseSvg = document.getElementById('oxAtpaseSvg');
    oxDiagramExercise = document.getElementById('oxDiagramExercise');
    const oxFigCaption = document.getElementById('oxFigCaption');

    oxBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentOxView = btn.dataset.oxView;
        oxBtns.forEach((b) => b.classList.toggle('active', b === btn));
        const bannerEl = document.getElementById('oxLivePhaseBanner');
        if (currentOxView === 'etc') {
          if (oxEtcSvg) oxEtcSvg.style.display = 'block';
          if (oxAtpaseSvg) oxAtpaseSvg.style.display = 'none';
          if (oxDiagramExercise) oxDiagramExercise.style.display = 'none';
          if (bannerEl) bannerEl.style.display = 'block';
          if (oxFigCaption) oxFigCaption.textContent = 'Figure 12.7: Electron Transport Chain & Chemiosmosis';
        } else if (currentOxView === 'atpase') {
          if (oxEtcSvg) oxEtcSvg.style.display = 'none';
          if (oxAtpaseSvg) oxAtpaseSvg.style.display = 'block';
          if (oxDiagramExercise) oxDiagramExercise.style.display = 'none';
          if (bannerEl) bannerEl.style.display = 'block';
          if (oxFigCaption) oxFigCaption.textContent = 'Figure 12.8: Rotary F₀F₁ ATP Synthase Close-up';
        } else {
          if (oxEtcSvg) oxEtcSvg.style.display = 'none';
          if (oxAtpaseSvg) oxAtpaseSvg.style.display = 'none';
          if (oxDiagramExercise) oxDiagramExercise.style.display = 'flex';
          if (bannerEl) bannerEl.style.display = 'none';
          if (oxFigCaption) oxFigCaption.textContent = 'Interactive Diagram Exercise: Label Oxidative Phosphorylation';
        }
      });
    });

    initOxDiagramExercise();
  }

  /* ================= CREATIVE ON-DIAGRAM EXERCISE FOR OXIDATIVE PHOSPHORYLATION ================= */
  function initOxDiagramExercise() {
    if (!oxDiagramExercise) return;

    const slotsDef = [
      { id: 'ims', label: 'Space Above Membrane', accept: 'ims', explain: 'Intermembrane space accumulates pumped H⁺ ions (high [H⁺], low pH).' },
      { id: 'etc', label: 'Membrane Carriers', accept: 'etc', explain: 'Electron transport chain transfers e⁻ and uses energy to pump H⁺ up.' },
      { id: 'coenz', label: 'Hydrogen Donors', accept: 'coenz', explain: '10 reduced NAD and 2 reduced FAD are oxidised, releasing H⁺ and e⁻.' },
      { id: 'atpase', label: 'Rotary Membrane Enzyme', accept: 'atpase', explain: 'Rotary F₀F₁ ATP synthase lets H⁺ diffuse down gradient to make ATP.' },
      { id: 'water', label: 'Final Acceptor Reaction', accept: 'water', explain: 'O₂ combines with e⁻ and H⁺ (after ATP synthase) to form H₂O.' },
      { id: 'atp', label: 'Chemiosmotic Yield', accept: 'atp', explain: '25 ATP (from 10 red. NAD) + 3 ATP (from 2 red. FAD) = 28 ATP.' }
    ];

    const baseTiles = [
      { id: 'ox-ims', text: 'Intermembrane space (High [H⁺])', type: 'ims', kind: 'mol' },
      { id: 'ox-etc', text: 'Electron Transport Chain', type: 'etc', kind: 'mol' },
      { id: 'ox-coenz', text: '10 red. NAD & 2 red. FAD', type: 'coenz', kind: 'mol' },
      { id: 'ox-atpase', text: 'Rotary ATP Synthase', type: 'atpase', kind: 'mol' },
      { id: 'ox-water', text: 'O₂ + 4H⁺ + 4e⁻ → 2H₂O', type: 'water', kind: 'eng' },
      { id: 'ox-atp', text: '28 ADP + 28 Pᵢ → 28 ATP', type: 'atp', kind: 'eng' },
      { id: 'ox-dist1', text: 'Cytoplasm (Glycolysis)', type: 'dist1', kind: 'mol' },
      { id: 'ox-dist2', text: '2 Net ATP (Substrate-linked)', type: 'dist2', kind: 'eng' }
    ];

    function renderEx() {
      let draggedId = null;
      let selectedId = null;
      let checked = false;
      const placed = {};
      slotsDef.forEach((s) => { placed[s.id] = null; });
      const tiles = [...baseTiles].sort(() => Math.random() - 0.5);

      oxDiagramExercise.innerHTML = '';

      const head = document.createElement('div');
      head.className = 'ox-ex-header';
      head.innerHTML = `<span>Drag the correct labels directly onto the blank Oxidative Phosphorylation diagram (ignore 2 distractors):</span><span class="stage-pill magenta" id="oxExScore">0 / ${slotsDef.length}</span>`;
      const scoreBadge = head.querySelector('#oxExScore');

      const bank = document.createElement('div');
      bank.className = 'atp-tile-bank';
      bank.addEventListener('dragover', (e) => { if (!checked) { e.preventDefault(); bank.classList.add('drag-over'); } });
      bank.addEventListener('dragleave', () => bank.classList.remove('drag-over'));
      bank.addEventListener('drop', (e) => {
        e.preventDefault();
        bank.classList.remove('drag-over');
        if (checked || !draggedId) return;
        Object.keys(placed).forEach((k) => { if (placed[k] === draggedId) placed[k] = null; });
        draggedId = null;
        selectedId = null;
        sync();
      });
      bank.addEventListener('click', (e) => {
        if (checked || !selectedId || e.target.closest('.atp-tile')) return;
        Object.keys(placed).forEach((k) => { if (placed[k] === selectedId) placed[k] = null; });
        selectedId = null;
        sync();
      });

      const canvas = document.createElement('div');
      canvas.className = 'ox-ex-canvas';
      canvas.innerHTML = `
        <svg viewBox="0 0 680 355" aria-hidden="true">
          <rect x="6" y="6" width="668" height="82" rx="8" fill="#e6f4fc" stroke="#b5d8ec" stroke-width="1.4" />
          <rect x="6" y="88" width="668" height="100" fill="#fff8d6" stroke="#e3cc74" stroke-width="1.4" />
          <rect x="6" y="188" width="668" height="161" rx="8" fill="#fffdf2" stroke="#ebd98a" stroke-width="1.4" />
          <!-- Blank dashed ETC carriers -->
          <rect x="68" y="76" width="54" height="124" rx="18" fill="#eef5fa" stroke="#7ba6c2" stroke-width="2" stroke-dasharray="5 3" />
          <rect x="142" y="106" width="48" height="94" rx="16" fill="#eef5fa" stroke="#7ba6c2" stroke-width="2" stroke-dasharray="5 3" />
          <rect x="210" y="76" width="54" height="124" rx="18" fill="#eef5fa" stroke="#7ba6c2" stroke-width="2" stroke-dasharray="5 3" />
          <rect x="284" y="76" width="54" height="124" rx="18" fill="#eef5fa" stroke="#7ba6c2" stroke-width="2" stroke-dasharray="5 3" />
          <path d="M 95 162 Q 166 136 237 162 Q 275 142 311 162" fill="none" stroke="#b8296b" stroke-width="2" stroke-dasharray="4 3" />
          <!-- Proton pump dashed vertical lines -->
          <line x1="95" y1="204" x2="95" y2="56" stroke="#20719c" stroke-width="1.8" stroke-dasharray="4 3" />
          <line x1="237" y1="204" x2="237" y2="56" stroke="#20719c" stroke-width="1.8" stroke-dasharray="4 3" />
          <line x1="311" y1="204" x2="311" y2="56" stroke="#20719c" stroke-width="1.8" stroke-dasharray="4 3" />
          <!-- Blank Rotary ATP Synthase Outline -->
          <path d="M 526 98 C 554 98, 554 244, 526 248" fill="none" stroke="#8da7ba" stroke-width="6" stroke-linecap="round" stroke-dasharray="5 4" />
          <rect x="466" y="84" width="58" height="108" rx="12" fill="#eef5fa" stroke="#7ba6c2" stroke-width="2" stroke-dasharray="5 3" />
          <rect x="488" y="192" width="14" height="30" rx="4" fill="#d9e8f2" stroke="#7ba6c2" stroke-width="1.6" />
          <circle cx="495" cy="248" r="36" fill="#eef5fa" stroke="#7ba6c2" stroke-width="2" stroke-dasharray="5 3" />
          <circle cx="495" cy="248" r="14" fill="#d9e8f2" stroke="#20719c" stroke-width="1.6" />
        </svg>
      `;

      const slotEls = {};
      slotsDef.forEach((s) => {
        const el = document.createElement('div');
        el.className = `ox-ex-slot pos-${s.id}`;
        el.addEventListener('dragover', (e) => { if (!checked) { e.preventDefault(); el.classList.add('drag-over'); } });
        el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
        el.addEventListener('drop', (e) => {
          e.preventDefault();
          el.classList.remove('drag-over');
          if (checked || !draggedId) return;
          Object.keys(placed).forEach((k) => { if (placed[k] === draggedId) placed[k] = null; });
          placed[s.id] = draggedId;
          draggedId = null;
          selectedId = null;
          sync();
        });
        el.addEventListener('click', (e) => {
          if (checked || !selectedId) return;
          if (e.target.closest('.atp-tile') && placed[s.id] === selectedId) return;
          Object.keys(placed).forEach((k) => { if (placed[k] === selectedId) placed[k] = null; });
          placed[s.id] = selectedId;
          selectedId = null;
          sync();
        });
        slotEls[s.id] = el;
        canvas.appendChild(el);
      });

      const bar = document.createElement('div');
      bar.className = 'drag-check-bar';
      const status = document.createElement('span');
      status.className = 'drag-status-text';
      const actions = document.createElement('div');
      actions.className = 'drag-actions-group';

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'drag-retry-btn';
      retryBtn.innerHTML = '&#8635; Retry';
      retryBtn.addEventListener('click', () => renderEx());

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'drag-check-btn';
      checkBtn.textContent = 'Check';
      checkBtn.disabled = true;
      checkBtn.addEventListener('click', () => {
        if (checked || slotsDef.some((s) => !placed[s.id])) return;
        checked = true;
        selectedId = null;
        let sc = 0;
        slotsDef.forEach((s) => {
          const tile = tiles.find((t) => t.id === placed[s.id]);
          if (tile && tile.type === s.accept) sc += 1;
        });
        scoreBadge.textContent = `${sc} / ${slotsDef.length}`;
        status.textContent =
          sc === slotsDef.length
            ? `All ${slotsDef.length} diagram labels correct!`
            : `Score: ${sc} / ${slotsDef.length}. Review the highlighted labels or press Retry.`;
        status.style.color = sc === slotsDef.length ? 'var(--green)' : 'var(--magenta)';
        checkBtn.disabled = true;
        sync();
      });

      actions.appendChild(retryBtn);
      actions.appendChild(checkBtn);
      bar.appendChild(status);
      bar.appendChild(actions);

      const split = document.createElement('div');
      split.className = 'diagram-ex-split';

      const stage = document.createElement('div');
      stage.className = 'diagram-ex-stage';
      stage.appendChild(canvas);

      const panel = document.createElement('aside');
      panel.className = 'diagram-ex-panel';
      const panelHead = document.createElement('div');
      panelHead.className = 'diagram-ex-panel-head';
      panelHead.innerHTML = '<h4>Label Bank</h4>';
      panelHead.appendChild(scoreBadge);
      const panelHint = document.createElement('p');
      panelHint.className = 'diagram-ex-panel-hint';
      panelHint.textContent = 'Drag each label onto the diagram (or tap a label, then tap a target; ignore 2 distractors).';

      panel.appendChild(panelHead);
      panel.appendChild(panelHint);
      panel.appendChild(bank);
      panel.appendChild(bar);

      split.appendChild(stage);
      split.appendChild(panel);
      oxDiagramExercise.appendChild(split);

      function makeTile(tile) {
        const el = document.createElement('div');
        el.className = `atp-tile kind-${tile.kind}`;
        el.style.fontSize = '10.8px';
        el.style.padding = '4px 8px';
        el.textContent = tile.text;
        el.draggable = !checked;
        if (selectedId === tile.id && !checked) el.classList.add('selected');
        if (!checked) {
          el.addEventListener('dragstart', () => { draggedId = tile.id; el.classList.add('dragging'); });
          el.addEventListener('dragend', () => el.classList.remove('dragging'));
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedId = selectedId === tile.id ? null : tile.id;
            sync();
          });
        }
        return el;
      }

      function sync() {
        bank.innerHTML = '';
        const used = new Set(Object.values(placed).filter(Boolean));
        tiles.forEach((t) => { if (!used.has(t.id)) bank.appendChild(makeTile(t)); });
        let count = 0;
        slotsDef.forEach((s) => {
          const el = slotEls[s.id];
          el.innerHTML = '';
          el.classList.remove('graded-correct', 'graded-wrong');
          const lbl = document.createElement('div');
          lbl.className = 'atp-slot-label';
          lbl.style.fontSize = '9.8px';
          lbl.textContent = s.label;
          el.appendChild(lbl);

          const tid = placed[s.id];
          if (tid) {
            count += 1;
            const tile = tiles.find((t) => t.id === tid);
            el.appendChild(makeTile(tile));
            if (checked) {
              const ok = tile.type === s.accept;
              el.classList.add(ok ? 'graded-correct' : 'graded-wrong');
              const fb = document.createElement('div');
              fb.className = 'atp-slot-fb';
              fb.style.fontSize = '9.2px';
              fb.textContent = ok ? '\u2713 Correct' : `\u2717 ${s.explain}`;
              el.appendChild(fb);
            }
          } else {
            const ph = document.createElement('div');
            ph.className = 'atp-slot-placeholder';
            ph.style.fontSize = '9.5px';
            ph.textContent = 'Drop label';
            el.appendChild(ph);
          }
        });
        if (!checked) {
          const ready = count === slotsDef.length;
          checkBtn.disabled = !ready;
          status.style.color = 'var(--text-secondary)';
          status.textContent = ready
            ? 'All 6 diagram targets filled — press Check!'
            : `Filled ${count} of ${slotsDef.length} diagram targets.`;
        }
      }

      sync();
    }

    renderEx();
  }

  /* =========================================================================
     CAUSALLY SYNCHRONIZED OXIDATIVE PHOSPHORYLATION SIMULATION (60 FPS)
     Shows BOTH 10 Reduced NAD (at Carrier 1) AND 2 Reduced FAD (at Carrier 2):
     1. [0.00..0.24] BOTH 10 reduced NAD (Carrier 1) AND 2 reduced FAD (Carrier 2)
        oxidise along their curly arrows -> each releases H -> each H splits
        SIMULTANEOUSLY at the same moment into H+ and energetic e-!
     2. [0.24..0.56] Both e- pass along membrane carriers, releasing golden energy
        pulses that pump H+ UP from the matrix into the high-[H+] intermembrane space.
     3. [0.56..0.84] High [H+] concentration gradient drives H+ back DOWN through
        ATP synthase, transforming ADP + Pi -> ATP (25 ATP from NAD + 3 ATP from FAD = 28 ATP)!
     4. [0.84..1.00] Electrons exit Carrier 4 and combine with O2 + H+ -> H2O!
     ========================================================================= */
  function createSvgBadge(parent, label, bg, stroke, textFill, rOrW, isPill) {
    if (!parent) return null;
    const g = document.createElementNS(SVG_NS, 'g');
    if (isPill) {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(-rOrW / 2));
      rect.setAttribute('y', '-10');
      rect.setAttribute('width', String(rOrW));
      rect.setAttribute('height', '20');
      rect.setAttribute('rx', '7');
      rect.setAttribute('fill', bg);
      rect.setAttribute('stroke', stroke);
      rect.setAttribute('stroke-width', '1.8');
      g.appendChild(rect);
    } else {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '0');
      c.setAttribute('cy', '0');
      c.setAttribute('r', String(rOrW));
      c.setAttribute('fill', bg);
      c.setAttribute('stroke', stroke);
      c.setAttribute('stroke-width', '1.8');
      g.appendChild(c);
    }
    const t = document.createElementNS(SVG_NS, 'text');
    t.setAttribute('x', '0');
    t.setAttribute('y', '3.8');
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-size', isPill ? '9.5' : '9.5');
    t.setAttribute('font-weight', '800');
    t.setAttribute('fill', textFill);
    t.textContent = label;
    g.appendChild(t);
    parent.appendChild(g);
    return { g, textEl: t, shapeEl: g.firstChild };
  }

  function lerp(a, b, t) {
    return a + (b - a) * Math.max(0, Math.min(1, t));
  }

  function samplePolyline(pts, u) {
    const clamped = Math.max(0, Math.min(0.9999, u));
    const segs = pts.length - 1;
    const f = clamped * segs;
    const idx = Math.floor(f);
    const local = f - idx;
    return [
      lerp(pts[idx][0], pts[idx + 1][0], local),
      lerp(pts[idx][1], pts[idx + 1][1], local)
    ];
  }

  function initOxPhosSimulation() {
    const etcLayer = document.getElementById('liveEtcParticles');
    const zoomLayer = document.getElementById('liveZoomParticles');
    if (!etcLayer && !zoomLayer) return;
    const etcFlashRing = document.getElementById('etcFlashRing');
    const zoomFlashRing = document.getElementById('zoomFlashRing');
    const carrier1Pulse = document.getElementById('carrier1Pulse');
    const carrier3Pulse = document.getElementById('carrier3Pulse');
    const carrier4Pulse = document.getElementById('carrier4Pulse');
    const etcTurbineRotor = document.getElementById('etcTurbineRotor');
    const etcCRingBars = document.getElementById('etcCRingBars');
    const zoomTurbineRotor = document.getElementById('zoomTurbineRotor');
    const zoomCRingBars = document.getElementById('zoomCRingBars');
    const imsGradLabel = document.getElementById('imsGradLabel');
    const imsBgRect = document.getElementById('imsBgRect');
    const oxLivePhaseBanner = document.getElementById('oxLivePhaseBanner');

  // =========================================================================
  // MULTI-MOLECULE CAUSAL OXIDATIVE PHOSPHORYLATION SIMULATION
  // - ZERO H+ in intermembrane space at t = 0
  // - 12 moving coenzymes (10 [NAD][H] + 2 [FAD][H]) drawn as a [NAD]/[FAD] box
  //   with an attached [H] box:
  //   1. On contact with Carrier I / II, the [H] box visibly detaches while bare
  //      [NAD] / [FAD] swims away.
  //   2. The detached [H] box visibly splits into:
  //      * e- -> enters Electron Transport Chain
  //      * H+ -> drops into Mitochondrial Matrix (12 conserved H+ total)
  // - EVERY SINGLE matrix H+ is pumped UP into IMS when e- passes Carriers I/III/IV
  //   (ZERO disappearing H+ ions!).
  // - As soon as H+ builds up in IMS, 6 continuous overlapping waves run:
  //   * H+ flows down through rotating F0F1 ATP synthase
  //   * ADP + Pi visibly approach ATP synthase and combine into ATP as H+ passes
  //   * NO e- accumulates at Carrier IV: each e- immediately descends on arrival to
  //     react with exiting H+ and 1/2 O2 -> H2O, continuing until ALL 12 e- react!
  // =========================================================================

  const DOCK_DUR = 0.084;
  const DETACH_U = 0.46;
  const SPLIT_DUR = 0.030;
  const PUMP_DUR = 0.055;
  const TUNNEL_DUR = 0.075;
  const DESCEND_DUR = 0.055;
  const H2O_DUR = 0.055;

  // Helper: Creates a [NAD]/[FAD] box + separate detachable [H] box
  function createCoenzymeHWidget(parent, kind) {
    if (!parent) return null;
    const isNad = kind === 'NAD';
    const ns = 'http://www.w3.org/2000/svg';

    const coenzG = document.createElementNS(ns, 'g');
    const cRect = document.createElementNS(ns, 'rect');
    cRect.setAttribute('x', '-19');
    cRect.setAttribute('y', '-9.5');
    cRect.setAttribute('width', '38');
    cRect.setAttribute('height', '19');
    cRect.setAttribute('rx', '4.5');
    cRect.setAttribute('fill', isNad ? '#e6f2f8' : '#fce8f2');
    cRect.setAttribute('stroke', isNad ? '#20719c' : '#b8296b');
    cRect.setAttribute('stroke-width', '1.6');
    const cText = document.createElementNS(ns, 'text');
    cText.setAttribute('x', '0');
    cText.setAttribute('y', '3.5');
    cText.setAttribute('text-anchor', 'middle');
    cText.setAttribute('font-size', '9.5');
    cText.setAttribute('font-weight', '800');
    cText.setAttribute('fill', isNad ? '#20719c' : '#b8296b');
    cText.textContent = kind;
    coenzG.appendChild(cRect);
    coenzG.appendChild(cText);
    coenzG.style.opacity = '0';
    parent.appendChild(coenzG);

    const hBoxG = document.createElementNS(ns, 'g');
    const hRect = document.createElementNS(ns, 'rect');
    hRect.setAttribute('x', '-9');
    hRect.setAttribute('y', '-9.5');
    hRect.setAttribute('width', '18');
    hRect.setAttribute('height', '19');
    hRect.setAttribute('rx', '4');
    hRect.setAttribute('fill', '#fff5bf');
    hRect.setAttribute('stroke', '#b8296b');
    hRect.setAttribute('stroke-width', '1.7');
    const hText = document.createElementNS(ns, 'text');
    hText.setAttribute('x', '0');
    hText.setAttribute('y', '3.5');
    hText.setAttribute('text-anchor', 'middle');
    hText.setAttribute('font-size', '10');
    hText.setAttribute('font-weight', '800');
    hText.setAttribute('fill', '#8f184e');
    hText.textContent = 'H';
    hBoxG.appendChild(hRect);
    hBoxG.appendChild(hText);
    hBoxG.style.opacity = '0';
    parent.appendChild(hBoxG);

    return { coenzG, cRect, cText, hBoxG, hRect };
  }

  // 6 Continuous Reaction Waves (each wave reacts 2 e- + 2 H+ + 1/2 O2 -> H2O & makes ATP)
  const waveReactTimes = [0.42, 0.51, 0.60, 0.69, 0.78, 0.87];

  // 12 Individual Moving Coenzymes (10 [NAD][H] + 2 [FAD][H]) — exact 10:2 stoichiometry!
  const coenzymeStreams = [
    // Wave 0 (reacts @ 0.42)
    { kind: 'NAD', wave: 0, pairSlot: 0, startT: 0.000, startX: 36,  exitX: 122, startY: 326, entryCarrier: 1, matX: 88,  matY: 274, pumpX: 105, pumpStartT: 0.112, pulseIdx: 0, imsX: 46,  imsY: 54 },
    { kind: 'FAD', wave: 0, pairSlot: 1, startT: 0.045, startX: 146, exitX: 214, startY: 330, entryCarrier: 2, matX: 242, matY: 276, pumpX: 265, pumpStartT: 0.162, pulseIdx: 1, imsX: 84,  imsY: 38 },
    // Wave 1 (reacts @ 0.51)
    { kind: 'NAD', wave: 1, pairSlot: 0, startT: 0.090, startX: 46,  exitX: 128, startY: 332, entryCarrier: 1, matX: 118, matY: 292, pumpX: 105, pumpStartT: 0.202, pulseIdx: 0, imsX: 126, imsY: 62 },
    { kind: 'NAD', wave: 1, pairSlot: 1, startT: 0.130, startX: 32,  exitX: 118, startY: 324, entryCarrier: 1, matX: 280, matY: 290, pumpX: 265, pumpStartT: 0.242, pulseIdx: 1, imsX: 168, imsY: 40 },
    // Wave 2 (reacts @ 0.60)
    { kind: 'NAD', wave: 2, pairSlot: 0, startT: 0.180, startX: 42,  exitX: 126, startY: 330, entryCarrier: 1, matX: 94,  matY: 296, pumpX: 105, pumpStartT: 0.290, pulseIdx: 0, imsX: 210, imsY: 64 },
    { kind: 'FAD', wave: 2, pairSlot: 1, startT: 0.225, startX: 152, exitX: 218, startY: 328, entryCarrier: 2, matX: 334, matY: 276, pumpX: 347, pumpStartT: 0.340, pulseIdx: 2, imsX: 252, imsY: 42 },
    // Wave 3 (reacts @ 0.69)
    { kind: 'NAD', wave: 3, pairSlot: 0, startT: 0.270, startX: 38,  exitX: 124, startY: 326, entryCarrier: 1, matX: 116, matY: 274, pumpX: 105, pumpStartT: 0.382, pulseIdx: 0, imsX: 294, imsY: 62 },
    { kind: 'NAD', wave: 3, pairSlot: 1, startT: 0.310, startX: 48,  exitX: 130, startY: 332, entryCarrier: 1, matX: 252, matY: 296, pumpX: 265, pumpStartT: 0.422, pulseIdx: 1, imsX: 334, imsY: 40 },
    // Wave 4 (reacts @ 0.78)
    { kind: 'NAD', wave: 4, pairSlot: 0, startT: 0.360, startX: 34,  exitX: 120, startY: 328, entryCarrier: 1, matX: 96,  matY: 280, pumpX: 105, pumpStartT: 0.472, pulseIdx: 0, imsX: 374, imsY: 64 },
    { kind: 'NAD', wave: 4, pairSlot: 1, startT: 0.400, startX: 44,  exitX: 126, startY: 334, entryCarrier: 1, matX: 356, matY: 290, pumpX: 347, pumpStartT: 0.512, pulseIdx: 2, imsX: 408, imsY: 42 },
    // Wave 5 (reacts @ 0.87)
    { kind: 'NAD', wave: 5, pairSlot: 0, startT: 0.450, startX: 38,  exitX: 122, startY: 326, entryCarrier: 1, matX: 274, matY: 274, pumpX: 265, pumpStartT: 0.562, pulseIdx: 1, imsX: 438, imsY: 64 },
    { kind: 'NAD', wave: 5, pairSlot: 1, startT: 0.490, startX: 48,  exitX: 128, startY: 332, entryCarrier: 1, matX: 342, matY: 284, pumpX: 347, pumpStartT: 0.602, pulseIdx: 2, imsX: 462, imsY: 46 }
  ].map((cfg, i) => {
    const isNad = cfg.kind === 'NAD';
    const hContactX = cfg.entryCarrier === 1 ? 105 : 186;
    const dockX = hContactX - 28; // so attached [H] box lands dead center on Carrier I / II!
    const detachT = cfg.startT + DOCK_DUR * DETACH_U;
    const splitT = detachT + SPLIT_DUR;
    const reactT = waveReactTimes[cfg.wave];
    const eArriveC4 = reactT + (cfg.pairSlot === 0 ? -0.004 : 0.004);
    const tunnelStartT = reactT - TUNNEL_DUR + (cfg.pairSlot === 0 ? -0.006 : 0.006);
    const tunnelEndT = reactT + (cfg.pairSlot === 0 ? -0.004 : 0.004);
    return {
      ...cfg,
      idx: i,
      hContactX,
      dockX,
      detachT,
      splitT,
      reactT,
      eArriveC4,
      eTravelDur: eArriveC4 - splitT,
      tunnelStartT,
      tunnelEndT,
      hExitX: cfg.pairSlot === 0 ? 486 : 502,
      hExitY: cfg.pairSlot === 0 ? 356 : 364,
      ph: i * 0.65,
      widget: createCoenzymeHWidget(etcLayer, cfg.kind),
      eEl: createSvgBadge(
        etcLayer,
        'e⁻',
        '#fff5bf',
        isNad ? '#20719c' : '#b8296b',
        '#0c354d',
        8.6,
        false
      ),
      hEl: createSvgBadge(etcLayer, 'H⁺', '#fce8f2', '#b8296b', '#b8296b', 8.2, false)
    };
  });

  // Per-wave actors (ADP + Pi -> ATP at ATP synthase, and 1/2 O2 -> H2O at Carrier IV matrix site)
  const waveActors = waveReactTimes.map((reactT, w) => ({
    w,
    reactT,
    atpStartT: reactT - TUNNEL_DUR,
    atpEndT: reactT + 0.015,
    o2StartT: reactT - 0.004,
    h2oStartT: reactT + DESCEND_DUR,
    h2oEndT: reactT + DESCEND_DUR + H2O_DUR,
    adpEl: createSvgBadge(etcLayer, 'ADP', '#ffffff', '#0c354d', '#0c354d', 36, true),
    piEl: createSvgBadge(etcLayer, 'Pᵢ', '#fff5bf', '#dfb228', '#6e5200', 8.5, false),
    atpEl: createSvgBadge(etcLayer, 'ATP', '#e2f5ed', '#248a62', '#0f5438', 38, true),
    o2El: createSvgBadge(etcLayer, '½O₂', '#ffffff', '#20719c', '#0c354d', 34, true),
    h2oEl: createSvgBadge(etcLayer, 'H₂O', '#d9eef9', '#20719c', '#0c354d', 38, true)
  }));

  // Fig 12.8 Rotary Zoom View Elements
  const zoomPoolProtons = [
    [60, 44], [105, 76], [155, 46], [205, 78], [248, 48],
    [378, 46], [422, 76], [472, 42], [595, 74], [632, 44]
  ].map(([x, y], i) => ({
    x,
    y,
    ph: i * 0.8,
    el: createSvgBadge(zoomLayer, 'H⁺', '#fce8f2', '#b8296b', '#b8296b', 10.5, false)
  }));
  const zoomTunnelProton = createSvgBadge(zoomLayer, 'H⁺', '#e2f5ed', '#248a62', '#0f5438', 12, false);
  const zoomAdpAtp = createSvgBadge(zoomLayer, 'ADP', '#ffffff', '#0c354d', '#0c354d', 50, true);
  const zoomPi = createSvgBadge(zoomLayer, 'Pᵢ', '#fff5bf', '#dfb228', '#6e5200', 10.5, false);

  let ambientClock = 0;
  let lastTs = performance.now();

  function styleProtonBadge(badge, inAtpSynthase) {
    if (inAtpSynthase) {
      badge.shapeEl.setAttribute('fill', '#e2f5ed');
      badge.shapeEl.setAttribute('stroke', '#248a62');
      badge.textEl.setAttribute('fill', '#0f5438');
    } else {
      badge.shapeEl.setAttribute('fill', '#fce8f2');
      badge.shapeEl.setAttribute('stroke', '#b8296b');
      badge.textEl.setAttribute('fill', '#b8296b');
    }
  }

  function tickSimulation(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    const etcActive = !!(etcLayer && etcLayer.closest('.slide.active'));
    const zoomActive = !!(zoomLayer && zoomLayer.closest('.slide.active'));
    if (!animationsPaused && currentChapter === 'aerobic' && (etcActive || zoomActive)) {
      ambientClock += dt;
      oxSimClock += dt;

      const stepSel = activeStageStep.oxphos;
      let t = 0;
      if (stepSel === 'all') {
        t = (oxSimClock / 24.0) % 1;
      } else if (stepSel === '1') {
        t = lerp(0.0, 0.30, (oxSimClock / 7.0) % 1);
      } else if (stepSel === '2') {
        t = lerp(0.10, 0.56, (oxSimClock / 8.0) % 1);
      } else if (stepSel === '3') {
        t = lerp(0.08, 0.56, (oxSimClock / 8.0) % 1);
      } else if (stepSel === '4') {
        t = lerp(0.32, 0.88, (oxSimClock / 9.0) % 1);
      } else if (stepSel === '5') {
        t = lerp(0.36, 0.98, (oxSimClock / 9.0) % 1);
      }

      if (etcActive) {
        let imsCount = 0;
        let h2oDone = 0;
        const pulses = [0, 0, 0];
        let atpSpinActive = false;
        let atpFlash = 0;

        // --- ANIMATE ALL 12 COENZYMES ([NAD][H] / [FAD][H]), THEIR [H] SPLIT, e-, AND CONSERVED H+ ---
        coenzymeStreams.forEach((s) => {
          const isNad = s.kind === 'NAD';
          const w = s.widget;

          // 1. Moving [NAD]/[FAD] box + attached [H] box that detaches at carrier & splits!
          if (t >= s.startT && t <= s.startT + DOCK_DUR) {
            const u = (t - s.startT) / DOCK_DUR;
            const detached = u >= DETACH_U;
            const [cx, cy] = !detached
              ? samplePolyline([[s.startX, s.startY], [s.dockX - 8, 268], [s.dockX, 246]], u / DETACH_U)
              : samplePolyline([[s.dockX, 246], [s.dockX + 12, 268], [s.exitX, s.startY]], (u - DETACH_U) / (1 - DETACH_U));
            w.coenzG.style.opacity = '1';
            w.coenzG.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`);
            w.cRect.setAttribute('fill', detached ? '#ffffff' : (isNad ? '#e6f2f8' : '#fce8f2'));

            if (!detached) {
              // [H] box rides attached right next to [NAD] / [FAD]
              w.hBoxG.style.opacity = '1';
              w.hBoxG.setAttribute('transform', `translate(${(cx + 28).toFixed(1)}, ${cy.toFixed(1)})`);
            }
          } else {
            w.coenzG.style.opacity = '0';
          }

          // Detached [H] box sitting at carrier contact, glowing before splitting into e- and H+
          if (t >= s.detachT && t < s.splitT) {
            const ks = (t - s.detachT) / SPLIT_DUR;
            const hy = lerp(246, 232, ks);
            const sc = (1 + Math.sin(ks * Math.PI) * 0.22).toFixed(2);
            w.hBoxG.style.opacity = '1';
            w.hBoxG.setAttribute('transform', `translate(${s.hContactX}, ${hy.toFixed(1)}) scale(${sc})`);
          } else if (t < s.startT || t >= s.splitT) {
            w.hBoxG.style.opacity = '0';
          }

          // 2. Electron (e-) splits UP from [H] at splitT -> travels ETC -> IMMEDIATELY descends at Carrier IV (ZERO pileup!)
          const ePts =
            s.entryCarrier === 1
              ? [[105, 232], [105, 202], [146, 182], [186, 198], [226, 182], [265, 198], [306, 182], [347, 198]]
              : [[186, 232], [186, 204], [226, 186], [265, 202], [306, 186], [347, 204]];
          const eReactEndT = s.reactT + DESCEND_DUR;

          if (t < s.splitT) {
            s.eEl.g.style.opacity = '0';
          } else if (t < s.eArriveC4) {
            const ke = (t - s.splitT) / s.eTravelDur;
            const [ex, ey] = samplePolyline(ePts, ke);
            s.eEl.g.style.opacity = '1';
            s.eEl.g.setAttribute('transform', `translate(${ex.toFixed(1)}, ${ey.toFixed(1)})`);
          } else if (t < eReactEndT) {
            // Immediately leaves Carrier IV to meet H+ (from ATP synthase) + 1/2 O2 at (316, 360)
            const kd = (t - s.eArriveC4) / (eReactEndT - s.eArriveC4);
            const xOff = s.pairSlot === 0 ? -5 : 5;
            const [ex, ey] = samplePolyline([[347, 200], [334 + xOff, 290], [316 + xOff * 0.5, 360]], kd);
            s.eEl.g.style.opacity = '1';
            s.eEl.g.setAttribute('transform', `translate(${ex.toFixed(1)}, ${ey.toFixed(1)})`);
          } else {
            // Reacted into H2O!
            s.eEl.g.style.opacity = '0';
          }

          // 3. Conserved H+ ion: splits DOWN from [H] -> Matrix -> Pumped UP into IMS -> ATP synthase -> H2O!
          const pumpEndT = s.pumpStartT + PUMP_DUR;
          if (t < s.splitT) {
            s.hEl.g.style.opacity = '0';
            styleProtonBadge(s.hEl, false);
          } else if (t < s.pumpStartT) {
            // Drops from [H] split point into mitochondrial matrix & waits visibly below its pump
            const kMat = Math.min(1, (t - s.splitT) / 0.036);
            const bob = Math.sin(ambientClock * 2.4 + s.ph) * 2.0;
            const px = lerp(s.hContactX, s.matX, kMat);
            const py = lerp(234, s.matY, kMat) + bob * kMat;
            styleProtonBadge(s.hEl, false);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
          } else if (t < pumpEndT) {
            // Actively pumped UP through Carrier I / III / IV into intermembrane space!
            const kPump = (t - s.pumpStartT) / PUMP_DUR;
            const [px, py] = samplePolyline(
              [[s.matX, s.matY], [s.pumpX, 240], [s.pumpX, 64], [s.imsX, s.imsY]],
              kPump
            );
            styleProtonBadge(s.hEl, false);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
            pulses[s.pulseIdx] = Math.max(pulses[s.pulseIdx], Math.sin(kPump * Math.PI) * 0.9);
          } else if (t < s.tunnelStartT) {
            // Accumulated in intermembrane space — creating the [H+] concentration gradient!
            imsCount += 1;
            const dy = Math.sin(ambientClock * 2.4 + s.ph) * 2.5;
            styleProtonBadge(s.hEl, false);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${s.imsX}, ${(s.imsY + dy).toFixed(1)})`);
          } else if (t < s.tunnelEndT) {
            // Passing down through rotating F0F1 ATP synthase channel!
            atpSpinActive = true;
            const kTun = (t - s.tunnelStartT) / (s.tunnelEndT - s.tunnelStartT);
            const [hx, hy] = samplePolyline(
              [[s.imsX, s.imsY], [462, 118], [494, 158], [494, 296], [s.hExitX, s.hExitY]],
              kTun
            );
            styleProtonBadge(s.hEl, true);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);
          } else if (t < eReactEndT) {
            // Glides from bottom of ATP synthase to meet descending e- + 1/2 O2 at (316, 360)!
            const ko = (t - s.tunnelEndT) / (eReactEndT - s.tunnelEndT);
            const [hx, hy] = samplePolyline([[s.hExitX, s.hExitY], [410, 368], [316, 360]], ko);
            styleProtonBadge(s.hEl, true);
            s.hEl.g.style.opacity = '1';
            s.hEl.g.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);
          } else {
            // Combined with e- and O2 to form H2O!
            s.hEl.g.style.opacity = '0';
          }
        });

        // --- ANIMATE PER-WAVE ADP + Pi -> ATP (APPROACHING CHANNEL!) AND 1/2 O2 -> H2O ---
        waveActors.forEach((wa) => {
          if (t >= wa.h2oStartT) h2oDone += 1;

          // 1. Live ADP + Pi approaching ATP synthase -> combining into ATP as H+ passes!
          if (t >= wa.atpStartT && t < wa.atpEndT) {
            const kw = (t - wa.atpStartT) / (wa.atpEndT - wa.atpStartT);
            if (kw < 0.52) {
              const ka = kw / 0.52;
              wa.adpEl.g.style.opacity = '1';
              wa.adpEl.g.setAttribute('transform', `translate(${lerp(414, 484, ka).toFixed(1)}, ${lerp(336, 302, ka).toFixed(1)})`);
              wa.piEl.g.style.opacity = '1';
              wa.piEl.g.setAttribute('transform', `translate(${lerp(438, 504, ka).toFixed(1)}, ${lerp(360, 308, ka).toFixed(1)})`);
              wa.atpEl.g.style.opacity = '0';
            } else {
              const kb = (kw - 0.52) / 0.48;
              wa.adpEl.g.style.opacity = '0';
              wa.piEl.g.style.opacity = '0';
              const fadeAtp = kb > 0.78 ? (1 - (kb - 0.78) / 0.22) : 1;
              wa.atpEl.g.style.opacity = fadeAtp.toFixed(2);
              wa.atpEl.g.setAttribute('transform', `translate(${lerp(494, 594, kb).toFixed(1)}, ${lerp(304, 344, kb).toFixed(1)})`);
              atpFlash = Math.max(atpFlash, Math.max(0, 1 - kb * 2.4));
            }
          } else {
            wa.adpEl.g.style.opacity = '0';
            wa.piEl.g.style.opacity = '0';
            wa.atpEl.g.style.opacity = '0';
          }

          // 2. Incoming 1/2 O2 meets e- + H+ -> forms H2O!
          if (t >= wa.o2StartT && t < wa.h2oStartT) {
            const ko = (t - wa.o2StartT) / (wa.h2oStartT - wa.o2StartT);
            wa.o2El.g.style.opacity = '1';
            wa.o2El.g.setAttribute('transform', `translate(${lerp(264, 316, ko).toFixed(1)}, 360)`);
            wa.h2oEl.g.style.opacity = '0';
          } else if (t >= wa.h2oStartT && t < wa.h2oEndT) {
            const kh = (t - wa.h2oStartT) / (wa.h2oEndT - wa.h2oStartT);
            wa.o2El.g.style.opacity = '0';
            const fadeW = kh > 0.70 ? (1 - (kh - 0.70) / 0.30) : 1;
            const sc = (1 + Math.sin(kh * Math.PI) * 0.16).toFixed(2);
            wa.h2oEl.g.style.opacity = fadeW.toFixed(2);
            wa.h2oEl.g.setAttribute('transform', `translate(316, ${lerp(360, 344, kh).toFixed(1)}) scale(${sc})`);
          } else {
            wa.o2El.g.style.opacity = '0';
            wa.h2oEl.g.style.opacity = '0';
          }
        });

        // Continuous rotary spin of F0F1 ATP synthase whenever H+ is flowing through it!
        if (atpSpinActive) {
          const rotDeg = ((t * 2880) % 360).toFixed(1);
          if (etcTurbineRotor) etcTurbineRotor.setAttribute('transform', `translate(494, 296) rotate(${rotDeg})`);
          if (etcCRingBars) {
            const shift = ((t * 280) % 12) - 6;
            etcCRingBars.setAttribute('transform', `translate(${shift.toFixed(1)}, 0)`);
          }
        }

        carrier1Pulse.setAttribute('opacity', pulses[0].toFixed(2));
        carrier3Pulse.setAttribute('opacity', pulses[1].toFixed(2));
        carrier4Pulse.setAttribute('opacity', pulses[2].toFixed(2));
        etcFlashRing.setAttribute('opacity', atpFlash.toFixed(2));

        // Dynamic IMS concentration gradient label & background depth
        if (imsGradLabel) {
          if (imsCount === 0 && h2oDone === 0) imsGradLabel.textContent = '0 H⁺ (no gradient yet)';
          else if (imsCount === 0 && h2oDone >= 6) imsGradLabel.textContent = 'All H⁺ & e⁻ reacted → H₂O!';
          else if (imsCount < 4) imsGradLabel.textContent = `${imsCount} H⁺ in IMS — pumping & flowing...`;
          else imsGradLabel.textContent = `${imsCount} H⁺ — High [H⁺] gradient drives ATP synthase!`;
        }
        if (imsBgRect) {
          imsBgRect.setAttribute('fill', imsCount === 0 ? '#ecf7fd' : imsCount < 4 ? '#dceff9' : '#c6e5f7');
        }

        if (t < 0.15) {
          oxLivePhaseBanner.innerHTML = '1. [NAD][H] &amp; [FAD][H] touch carriers &rarr; [H] detaches &amp; splits into e&#8315; (ETC) + H&#8314; (matrix)';
        } else if (t < 0.34) {
          oxLivePhaseBanner.innerHTML = `2&ndash;3. Moving e&#8315; pump matrix H&#8314; UP into intermembrane space (${imsCount} H&#8314; building gradient)`;
        } else if (h2oDone < 6) {
          oxLivePhaseBanner.innerHTML = `4&ndash;5. Continuous flow: H&#8314; spins ATP synthase (ADP + P&#7522; &rarr; ATP) &amp; reacts with e&#8315; + O&#8322; &rarr; H&#8322;O (${h2oDone}/6)`;
        } else {
          oxLivePhaseBanner.innerHTML = 'Complete: all 12 e&#8315; &amp; H&#8314; reacted with O&#8322; &rarr; H&#8322;O (Net yield per glucose: 28 ATP)';
        }
      } else {
        // Fig 12.8 Rotary ATP Synthase Close-up View Choreography
        oxLivePhaseBanner.innerHTML = 'High [H&#8314;] gradient spins the F&#8320;F&#8321; rotary ATP synthase &rarr; ADP + P&#7522; becomes ATP';
        zoomPoolProtons.forEach((p) => {
          const dy = Math.sin(ambientClock * 2.3 + p.ph) * 4.5;
          p.el.g.setAttribute('transform', `translate(${p.x}, ${(p.y + dy).toFixed(1)})`);
        });

        const uZ = (ambientClock * 0.36) % 1;
        // Continuous rotary spin of F1 turbine & c-ring bars!
        const zDeg = ((ambientClock * 130) % 360).toFixed(1);
        if (zoomTurbineRotor) zoomTurbineRotor.setAttribute('transform', `translate(319, 310) rotate(${zDeg})`);
        if (zoomCRingBars) {
          const zShift = ((ambientClock * 28) % 16) - 8;
          zoomCRingBars.setAttribute('transform', `translate(${zShift.toFixed(1)}, 0)`);
        }

        if (uZ < 0.56) {
          const k = uZ / 0.56;
          const [hx, hy] = samplePolyline([[248, 48], [262, 120], [319, 160], [319, 310]], k);
          zoomTunnelProton.g.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);

          zoomAdpAtp.g.setAttribute(
            'transform',
            `translate(${lerp(200, 306, k).toFixed(1)}, ${lerp(358, 314, k).toFixed(1)})`
          );
          zoomAdpAtp.textEl.textContent = 'ADP';
          zoomAdpAtp.shapeEl.setAttribute('fill', '#ffffff');
          zoomAdpAtp.shapeEl.setAttribute('stroke', '#0c354d');
          zoomAdpAtp.textEl.setAttribute('fill', '#0c354d');

          zoomPi.g.style.opacity = '1';
          zoomPi.g.setAttribute(
            'transform',
            `translate(${lerp(232, 330, k).toFixed(1)}, ${lerp(380, 316, k).toFixed(1)})`
          );
          zoomFlashRing.setAttribute('opacity', '0');
        } else {
          const k = (uZ - 0.56) / 0.44;
          zoomTunnelProton.g.setAttribute('transform', `translate(319, ${lerp(310, 382, k).toFixed(1)})`);

          zoomAdpAtp.g.setAttribute(
            'transform',
            `translate(${lerp(319, 434, k).toFixed(1)}, ${lerp(314, 358, k).toFixed(1)})`
          );
          zoomAdpAtp.textEl.textContent = 'ATP';
          zoomAdpAtp.shapeEl.setAttribute('fill', '#e2f5ed');
          zoomAdpAtp.shapeEl.setAttribute('stroke', '#248a62');
          zoomAdpAtp.textEl.setAttribute('fill', '#0f5438');

          zoomPi.g.style.opacity = '0';
          zoomFlashRing.setAttribute('opacity', Math.max(0, 1 - k * 2.4).toFixed(2));
        }
      }
    }

    requestAnimationFrame(tickSimulation);
  }
  requestAnimationFrame(tickSimulation);
  }

  /* ================= SLIDE 1: GLYCOLYSIS CARBON-BEAD STEP ANIMATION ================= */
  function initGlycolysisCarbonAnimation() {
    const stage = document.getElementById('glyAnimStage');
    const headerBg = document.getElementById('glyAnimHeaderBg');
    const headerText = document.getElementById('glyAnimHeaderText');
    const footerBg = document.getElementById('glyAnimFooterBg');
    const footerText = document.getElementById('glyAnimFooterText');
    if (!stage) return;

    const ns = 'http://www.w3.org/2000/svg';
    function mkEl(tag, attrs, parent) {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      (parent || stage).appendChild(el);
      return el;
    }

    // Smooth ease-in-out helper
    function ease(x) {
      const c = Math.max(0, Math.min(1, x));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    }

    // Layer order: bonds -> cleavage -> carbons -> phosphates -> cofactors -> labels
    const bondLayer = mkEl('g', {});
    const fxLayer = mkEl('g', {});
    const molLayer = mkEl('g', {});
    const actorLayer = mkEl('g', {});
    const labelLayer = mkEl('g', {});

    // 5 carbon-carbon covalent bond bars (b0..b4)
    const cBonds = Array.from({ length: 5 }, () =>
      mkEl('line', { stroke: '#3a5970', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: 0 }, bondLayer)
    );
    // 4 phosphate-carbon bond bars (pb0..pb3)
    const pBonds = Array.from({ length: 4 }, (_, i) =>
      mkEl('line', { stroke: i < 2 ? '#b8296b' : '#20719c', 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: 0 }, bondLayer)
    );
    // 2 H-carbon tiny bond ticks for Step 3
    const hBonds = Array.from({ length: 2 }, () =>
      mkEl('line', { stroke: '#b8296b', 'stroke-width': 2.5, opacity: 0 }, bondLayer)
    );

    // Cleavage FX (Step 2)
    const splitLine = mkEl('line', {
      x1: 340, y1: 144, x2: 340, y2: 286,
      stroke: '#248a62', 'stroke-width': 2.6, 'stroke-dasharray': '6 5', opacity: 0
    }, fxLayer);
    const splitSpark = mkEl('circle', {
      cx: 340, cy: 216, r: 22, fill: 'none', stroke: '#248a62', 'stroke-width': 4, opacity: 0
    }, fxLayer);

    // 6 Carbon Beads (each circle = 1 carbon atom!)
    const carbons = Array.from({ length: 6 }, () => {
      const g = mkEl('g', { opacity: 0 }, molLayer);
      const circle = mkEl('circle', { cx: 0, cy: 0, r: 19, fill: '#e6f2f8', stroke: '#20719c', 'stroke-width': 2.8 }, g);
      const txt = mkEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d' }, g);
      txt.textContent = 'C';
      return { g, circle, txt };
    });

    function styleCarbon(cObj, palette) {
      if (palette === 'blue') {
        cObj.circle.setAttribute('fill', '#e6f2f8');
        cObj.circle.setAttribute('stroke', '#20719c');
      } else if (palette === 'amber') {
        cObj.circle.setAttribute('fill', '#fff5bf');
        cObj.circle.setAttribute('stroke', '#dfb228');
      } else if (palette === 'green') {
        cObj.circle.setAttribute('fill', '#e2f5ed');
        cObj.circle.setAttribute('stroke', '#248a62');
      } else {
        cObj.circle.setAttribute('fill', '#ffffff');
        cObj.circle.setAttribute('stroke', '#20719c');
      }
    }

    // 4 Phosphate Beads (p0, p1 = magenta ATP phosphates; p2, p3 = blue inorganic Pi)
    const phosphates = Array.from({ length: 4 }, (_, i) => {
      const isAtpP = i < 2;
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      const circle = mkEl('circle', {
        cx: 0, cy: 0, r: 13,
        fill: isAtpP ? '#b8296b' : '#20719c',
        stroke: '#ffffff', 'stroke-width': 2
      }, g);
      const txt = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#ffffff' }, g);
      txt.textContent = isAtpP ? 'P' : 'Pᵢ';
      return { g, circle, txt };
    });

    // 4 Nucleotide Boxes (ADP / ATP)
    const nucs = Array.from({ length: 4 }, () => {
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      const rect = mkEl('rect', { x: -24, y: -12, width: 48, height: 24, rx: 7, fill: '#fce8f2', stroke: '#b8296b', 'stroke-width': 2 }, g);
      const txt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#b8296b' }, g);
      txt.textContent = 'ATP';
      return { g, rect, txt };
    });

    function styleNuc(nObj, mode) {
      if (mode === 'atp-spend') {
        nObj.rect.setAttribute('fill', '#fce8f2');
        nObj.rect.setAttribute('stroke', '#b8296b');
        nObj.txt.setAttribute('fill', '#b8296b');
        nObj.txt.textContent = 'ATP';
      } else if (mode === 'adp') {
        nObj.rect.setAttribute('fill', '#ffffff');
        nObj.rect.setAttribute('stroke', '#0c354d');
        nObj.txt.setAttribute('fill', '#0c354d');
        nObj.txt.textContent = 'ADP';
      } else {
        nObj.rect.setAttribute('fill', '#e2f5ed');
        nObj.rect.setAttribute('stroke', '#248a62');
        nObj.txt.setAttribute('fill', '#0f5438');
        nObj.txt.textContent = 'ATP';
      }
    }

    // 2 NAD boxes + 2 detachable [H] boxes for Step 3 (matching OxPhos [NAD][H] language!)
    const nads = Array.from({ length: 2 }, () => {
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      const rect = mkEl('rect', { x: -22, y: -11, width: 44, height: 22, rx: 5, fill: '#ffffff', stroke: '#20719c', 'stroke-width': 1.9 }, g);
      const txt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#20719c' }, g);
      txt.textContent = 'NAD';
      return { g, rect, txt };
    });
    const hBoxes = Array.from({ length: 2 }, () => {
      const g = mkEl('g', { opacity: 0 }, actorLayer);
      mkEl('rect', { x: -10, y: -11, width: 20, height: 22, rx: 4.5, fill: '#fff5bf', stroke: '#b8296b', 'stroke-width': 1.9 }, g);
      const txt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#8f184e' }, g);
      txt.textContent = 'H';
      return { g };
    });

    // Dynamic Molecule Labels
    const lblCenter = mkEl('text', { x: 340, y: 292, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblSub = mkEl('text', { x: 340, y: 332, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#4a6375', opacity: 0 }, labelLayer);
    const lblLeft = mkEl('text', { x: 194, y: 292, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblRight = mkEl('text', { x: 486, y: 292, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblTopL = mkEl('text', { x: 132, y: 84, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c', opacity: 0 }, labelLayer);
    const lblTopR = mkEl('text', { x: 548, y: 84, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c', opacity: 0 }, labelLayer);

    function setPos(el, x, y, sc) {
      el.setAttribute('transform', sc ? `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(2)})` : `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    }
    function setLine(ln, x1, y1, x2, y2, op) {
      ln.setAttribute('x1', x1.toFixed(1));
      ln.setAttribute('y1', y1.toFixed(1));
      ln.setAttribute('x2', x2.toFixed(1));
      ln.setAttribute('y2', y2.toFixed(1));
      ln.setAttribute('opacity', op.toFixed(2));
    }

    function resetAll() {
      cBonds.forEach((b) => b.setAttribute('opacity', '0'));
      pBonds.forEach((b) => b.setAttribute('opacity', '0'));
      hBonds.forEach((b) => b.setAttribute('opacity', '0'));
      splitLine.setAttribute('opacity', '0');
      splitSpark.setAttribute('opacity', '0');
      carbons.forEach((c) => c.g.setAttribute('opacity', '0'));
      phosphates.forEach((p) => p.g.setAttribute('opacity', '0'));
      nucs.forEach((n) => n.g.setAttribute('opacity', '0'));
      nads.forEach((n) => n.g.setAttribute('opacity', '0'));
      hBoxes.forEach((h) => h.g.setAttribute('opacity', '0'));
      [lblCenter, lblSub, lblLeft, lblRight, lblTopL, lblTopR].forEach((l) => l.setAttribute('opacity', '0'));
    }

    let glyLastTs = performance.now();
    function tickGly(now) {
      const dt = Math.min(0.05, (now - glyLastTs) / 1000);
      glyLastTs = now;

      const step = activeStageStep.glycolysis;
      if (!animationsPaused && currentChapter === 'aerobic' && currentSlide === 1 && step !== 'all') {
        glySimClock += dt;
        const u = (glySimClock / 4.6) % 1;
        resetAll();

        // ===================================================================
        // STEP 1: PHOSPHORYLATION (6C Glucose + 2 ATP -> 6C + 2 P + 2 ADP)
        // ===================================================================
        if (step === '1') {
          headerBg.setAttribute('stroke', '#e2a6c3');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 1: Phosphorylation — 2 ATP donate 2 phosphates to 6-carbon glucose';
          footerBg.setAttribute('stroke', '#e2a6c3');
          footerText.textContent = 'Glucose (6C) + 2 ATP  →  Fructose 1,6-bisphosphate (6C + 2 P) + 2 ADP';

          const baseX = [220, 268, 316, 364, 412, 460];
          const yC = 216;
          const p1Docked = u >= 0.34;
          const p2Docked = u >= 0.62;
          const pal = p2Docked ? 'amber' : 'blue';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, baseX[i], yC);
          }
          for (let i = 0; i < 5; i++) {
            setLine(cBonds[i], baseX[i] + 19, yC, baseX[i + 1] - 19, yC, 1);
          }

          // ATP #1 approaches C1 (left) and donates P0, leaving as ADP
          nucs[0].g.setAttribute('opacity', '1');
          phosphates[0].g.setAttribute('opacity', '1');
          phosphates[0].txt.textContent = 'P';
          if (u < 0.34) {
            const k = ease(u / 0.34);
            const nx = lerp(110, 148, k);
            const ny = lerp(104, 198, k);
            styleNuc(nucs[0], 'atp-spend');
            setPos(nucs[0].g, nx, ny);
            setPos(phosphates[0].g, nx + 34, ny);
          } else {
            const k = ease(Math.min(1, (u - 0.34) / 0.22));
            styleNuc(nucs[0], 'adp');
            setPos(nucs[0].g, lerp(148, 102, k), lerp(198, 310, k));
            const px = lerp(182, 174, k);
            const py = lerp(198, yC, k);
            setPos(phosphates[0].g, px, py);
            setLine(pBonds[0], 187, yC, 201, yC, k);
          }

          // ATP #2 approaches C6 (right) and donates P1, leaving as ADP
          nucs[1].g.setAttribute('opacity', '1');
          phosphates[1].g.setAttribute('opacity', '1');
          phosphates[1].txt.textContent = 'P';
          if (u < 0.28) {
            styleNuc(nucs[1], 'atp-spend');
            setPos(nucs[1].g, 570, 104);
            setPos(phosphates[1].g, 536, 104);
          } else if (u < 0.62) {
            const k = ease((u - 0.28) / 0.34);
            const nx = lerp(570, 532, k);
            const ny = lerp(104, 198, k);
            styleNuc(nucs[1], 'atp-spend');
            setPos(nucs[1].g, nx, ny);
            setPos(phosphates[1].g, nx - 34, ny);
          } else {
            const k = ease(Math.min(1, (u - 0.62) / 0.20));
            styleNuc(nucs[1], 'adp');
            setPos(nucs[1].g, lerp(532, 578, k), lerp(198, 310, k));
            const px = lerp(498, 506, k);
            const py = lerp(198, yC, k);
            setPos(phosphates[1].g, px, py);
            setLine(pBonds[1], 479, yC, 493, yC, k);
          }

          lblCenter.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          if (!p1Docked) {
            lblCenter.textContent = 'Glucose (6 carbons)';
            lblSub.textContent = 'ATP approaches carbon 1 to transfer a phosphate group (P)';
          } else if (!p2Docked) {
            lblCenter.textContent = 'Glucose phosphate (6C + 1 P)';
            lblSub.textContent = '1st ADP leaves (reused to make ATP) • 2nd ATP approaches carbon 6';
          } else {
            lblCenter.textContent = 'Fructose 1,6-bisphosphate (6C + 2 P) → splits in Step 2';
            lblSub.textContent = '2 ADP released (reused to make ATP) • 6-carbon chain is now reactive!';
          }

        // ===================================================================
        // STEP 2: LYSIS / SPLITTING (6C + 2P -> 2 x Triose Phosphate 3C + P)
        // ===================================================================
        } else if (step === '2') {
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 2: Lysis — 6-carbon bisphosphate splits cleanly into two 3-carbon molecules';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = 'Fructose 1,6-bisphosphate (6C + 2 P)  →  2 × Triose phosphate (3C + P)';

          const yC = 216;
          const kSplit = u < 0.36 ? 0 : ease(Math.min(1, (u - 0.36) / 0.36));
          const sep = kSplit * 74;
          const baseX = [220, 268, 316, 364, 412, 460];
          const curX = baseX.map((x, i) => (i < 3 ? x - sep : x + sep));
          const pal = kSplit > 0.45 ? 'green' : 'amber';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, curX[i], yC);
          }
          // Outer 4 bonds stay intact; middle bond b2 breaks at u = 0.36!
          [0, 1, 3, 4].forEach((bi) => {
            setLine(cBonds[bi], curX[bi] + 19, yC, curX[bi + 1] - 19, yC, 1);
          });
          if (kSplit < 0.15) {
            setLine(cBonds[2], curX[2] + 19, yC, curX[3] - 19, yC, 1 - kSplit / 0.15);
          }

          // Cleavage dashed line & spark right at C3-C4 bond before splitting
          if (u >= 0.18 && u < 0.56) {
            const ks = Math.sin(((u - 0.18) / 0.38) * Math.PI);
            splitLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            splitSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
            splitSpark.setAttribute('r', (16 + ks * 16).toFixed(1));
          }

          // Left & right attached phosphates travel with their 3C halves
          phosphates[0].g.setAttribute('opacity', '1');
          phosphates[0].txt.textContent = 'P';
          setPos(phosphates[0].g, curX[0] - 44, yC);
          setLine(pBonds[0], curX[0] - 31, yC, curX[0] - 19, yC, 1);

          phosphates[1].g.setAttribute('opacity', '1');
          phosphates[1].txt.textContent = 'P';
          setPos(phosphates[1].g, curX[5] + 44, yC);
          setLine(pBonds[1], curX[5] + 19, yC, curX[5] + 31, yC, 1);

          if (kSplit < 0.45) {
            lblCenter.setAttribute('opacity', '1');
            lblCenter.textContent = 'Fructose 1,6-bisphosphate (6C + 2 P)';
            lblSub.setAttribute('opacity', '1');
            lblSub.textContent = 'Enzyme cleaves the central C–C bond between carbon 3 and carbon 4';
          } else {
            const kLbl = Math.min(1, (kSplit - 0.45) / 0.35);
            lblLeft.setAttribute('opacity', kLbl.toFixed(2));
            lblLeft.textContent = 'Triose phosphate (3C + P)';
            lblRight.setAttribute('opacity', kLbl.toFixed(2));
            lblRight.textContent = 'Triose phosphate (3C + P)';
            lblSub.setAttribute('opacity', kLbl.toFixed(2));
            lblSub.textContent = 'Both 3-carbon molecules now proceed through Steps 3 & 4 in parallel!';
          }

        // ===================================================================
        // STEP 3: OXIDATION (-2H -> 2 reduced NAD) + 2 Pi ADDED
        // ===================================================================
        } else if (step === '3') {
          headerBg.setAttribute('stroke', '#a6cde3');
          headerBg.setAttribute('fill', '#f2f8fc');
          headerText.setAttribute('fill', '#20719c');
          headerText.textContent = 'Step 3: Oxidation — Each 3C loses H to NAD (→ reduced NAD) and gains Pᵢ';
          footerBg.setAttribute('stroke', '#a6cde3');
          footerText.textContent = '2 Triose phosphate + 2 NAD + 2 Pᵢ  →  2 × 3C bisphosphate (3C + 2 P) + 2 reduced NAD';

          const yC = 224;
          const xL = [146, 194, 242];
          const xR = [438, 486, 534];
          const allX = [...xL, ...xR];
          const oxDone = u >= 0.46;
          const pal = oxDone ? 'white' : 'green';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, allX[i], yC);
          }
          [0, 1, 3, 4].forEach((bi) => {
            setLine(cBonds[bi], allX[bi] + 19, yC, allX[bi + 1] - 19, yC, 1);
          });

          // Existing outer magenta P groups
          phosphates[0].g.setAttribute('opacity', '1');
          phosphates[0].txt.textContent = 'P';
          setPos(phosphates[0].g, 102, yC);
          setLine(pBonds[0], 115, yC, 127, yC, 1);

          phosphates[1].g.setAttribute('opacity', '1');
          phosphates[1].txt.textContent = 'P';
          setPos(phosphates[1].g, 578, yC);
          setLine(pBonds[1], 553, yC, 565, yC, 1);

          // Two cytoplasm Pi (p2, p3) approach & attach to inner ends (x=286 and x=394)
          const kPi = ease(Math.min(1, u / 0.56));
          phosphates[2].g.setAttribute('opacity', '1');
          phosphates[2].txt.textContent = kPi > 0.9 ? 'P' : 'Pᵢ';
          setPos(phosphates[2].g, lerp(314, 286, kPi), lerp(112, yC, kPi));
          if (kPi > 0.85) setLine(pBonds[2], 261, yC, 273, yC, (kPi - 0.85) / 0.15);

          phosphates[3].g.setAttribute('opacity', '1');
          phosphates[3].txt.textContent = kPi > 0.9 ? 'P' : 'Pᵢ';
          setPos(phosphates[3].g, lerp(366, 394, kPi), lerp(112, yC, kPi));
          if (kPi > 0.85) setLine(pBonds[3], 407, yC, 419, yC, (kPi - 0.85) / 0.15);

          // Two [NAD] approach, pick up [H] directly off both 3C chains -> leave as [NAD][H] (reduced NAD)!
          nads[0].g.setAttribute('opacity', '1');
          nads[1].g.setAttribute('opacity', '1');
          hBoxes[0].g.setAttribute('opacity', '1');
          hBoxes[1].g.setAttribute('opacity', '1');

          if (!oxDone) {
            const k = ease(u / 0.46);
            nads[0].rect.setAttribute('fill', '#ffffff');
            nads[1].rect.setAttribute('fill', '#ffffff');
            setPos(nads[0].g, lerp(86, 162, k), lerp(116, 182, k));
            setPos(nads[1].g, lerp(594, 518, k), lerp(116, 182, k));
            // [H] sits attached right on top of middle carbon of each 3C
            setPos(hBoxes[0].g, 194, 182);
            setPos(hBoxes[1].g, 486, 182);
            setLine(hBonds[0], 194, 193, 194, 205, 1);
            setLine(hBonds[1], 486, 193, 486, 205, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.30));
            nads[0].rect.setAttribute('fill', '#e6f2f8');
            nads[1].rect.setAttribute('fill', '#e6f2f8');
            const lx = lerp(162, 118, k);
            const ly = lerp(182, 112, k);
            setPos(nads[0].g, lx, ly);
            setPos(hBoxes[0].g, lx + 32, ly);

            const rx = lerp(518, 562, k);
            const ry = lerp(182, 112, k);
            setPos(nads[1].g, rx, ry);
            setPos(hBoxes[1].g, rx - 32, ry);

            lblTopL.setAttribute('x', '166');
            lblTopL.setAttribute('fill', '#20719c');
            lblTopL.setAttribute('opacity', k.toFixed(2));
            lblTopL.textContent = 'reduced NAD → oxidative phosphorylation';
            lblTopR.setAttribute('x', '514');
            lblTopR.setAttribute('fill', '#20719c');
            lblTopR.setAttribute('opacity', k.toFixed(2));
            lblTopR.textContent = 'reduced NAD → oxidative phosphorylation';
          }

          lblLeft.setAttribute('opacity', '1');
          lblRight.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblLeft.textContent = oxDone ? '3C bisphosphate (3C + 2 P)' : 'Triose phosphate (3C + P)';
          lblRight.textContent = oxDone ? '3C bisphosphate (3C + 2 P)' : 'Triose phosphate (3C + P)';
          lblSub.textContent = oxDone
            ? '2 reduced NAD → to oxidative phosphorylation • 3C bisphosphates continue to Step 4'
            : 'NAD removes hydrogen while inorganic phosphate (Pᵢ) attaches to each 3C chain';

        // ===================================================================
        // STEP 4: SUBSTRATE-LINKED ATP (2 x 3C + 4 P + 4 ADP -> 2 Pyruvate + 4 ATP)
        // ===================================================================
        } else if (step === '4') {
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 4: Substrate-Linked ATP — 4 ADP collect all 4 phosphates → 4 ATP + 2 Pyruvate';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = 'Gross = 4 ATP  •  Used in Step 1 = 2 ATP  •  Net Gain = 2 ATP + 2 Pyruvate (3C)';

          const yC = 232;
          const xL = [146, 194, 242];
          const xR = [438, 486, 534];
          const allX = [...xL, ...xR];
          const pickedUp = u >= 0.44;
          const pal = pickedUp ? 'blue' : 'white';

          for (let i = 0; i < 6; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleCarbon(carbons[i], pal);
            setPos(carbons[i].g, allX[i], yC);
          }
          [0, 1, 3, 4].forEach((bi) => {
            setLine(cBonds[bi], allX[bi] + 19, yC, allX[bi + 1] - 19, yC, 1);
          });

          // 4 phosphate anchor positions on the two 3C bisphosphates
          const pCoords = [
            { px: 102, bx1: 115, bx2: 127, startX: 88,  endX: 84  }, // left outer P (p0)
            { px: 578, bx1: 553, bx2: 565, startX: 592, endX: 596 }, // right outer P (p1)
            { px: 286, bx1: 261, bx2: 273, startX: 286, endX: 268 }, // left inner P (p2)
            { px: 394, bx1: 407, bx2: 419, startX: 394, endX: 412 }  // right inner P (p3)
          ];

          pCoords.forEach((pc, idx) => {
            phosphates[idx].g.setAttribute('opacity', '1');
            phosphates[idx].txt.textContent = 'P';
            nucs[idx].g.setAttribute('opacity', '1');

            if (!pickedUp) {
              const k = ease(u / 0.44);
              // P stays bonded to 3C chain while ADP approaches from above
              setPos(phosphates[idx].g, pc.px, yC);
              setLine(pBonds[idx], pc.bx1, yC, pc.bx2, yC, 1);
              styleNuc(nucs[idx], 'adp');
              setPos(nucs[idx].g, lerp(pc.startX, pc.px, k), lerp(112, yC - 32, k));
            } else {
              const k = ease(Math.min(1, (u - 0.44) / 0.34));
              // P detaches from 3C and rides away fused onto ADP -> ATP!
              const ny = lerp(yC - 32, 114, k);
              const nx = lerp(pc.px, pc.endX, k);
              styleNuc(nucs[idx], 'atp-made');
              setPos(nucs[idx].g, nx, ny);
              // Phosphate snaps smoothly into the new ATP badge and fades as ATP forms
              const pOp = Math.max(0, 1 - k * 2.1);
              phosphates[idx].g.setAttribute('opacity', pOp.toFixed(2));
              setPos(phosphates[idx].g, nx, lerp(yC, ny + 14, Math.min(1, k * 2)));
            }
          });

          lblLeft.setAttribute('opacity', '1');
          lblRight.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          if (!pickedUp) {
            lblLeft.textContent = '3C bisphosphate (3C + 2 P)';
            lblRight.textContent = '3C bisphosphate (3C + 2 P)';
            lblSub.textContent = '4 ADP molecules approach the 4 attached phosphate groups';
          } else {
            const kFade = Math.min(1, (u - 0.44) / 0.25);
            lblTopL.setAttribute('x', '176');
            lblTopL.setAttribute('fill', '#248a62');
            lblTopL.setAttribute('opacity', kFade.toFixed(2));
            lblTopL.textContent = '2 ATP → used for cellular work';
            lblTopR.setAttribute('x', '504');
            lblTopR.setAttribute('fill', '#248a62');
            lblTopR.setAttribute('opacity', kFade.toFixed(2));
            lblTopR.textContent = '2 ATP → used for cellular work';
            lblLeft.textContent = 'Pyruvate (3C) → to link reaction';
            lblRight.textContent = 'Pyruvate (3C) → to link reaction';
            lblSub.textContent = '4 ATP made (net +2 ATP) for cell work • 2 Pyruvate actively transported to mitochondrial matrix!';
          }
        }
      }

      requestAnimationFrame(tickGly);
    }
    requestAnimationFrame(tickGly);
  }

  /* ================= SLIDE 2: LINK REACTION CARBON-BEAD STEP ANIMATION ================= */
  function initLinkReactionAnimation() {
    const stage = document.getElementById('linkAnimStage');
    const headerBg = document.getElementById('linkAnimHeaderBg');
    const headerText = document.getElementById('linkAnimHeaderText');
    const footerBg = document.getElementById('linkAnimFooterBg');
    const footerText = document.getElementById('linkAnimFooterText');
    if (!stage) return;

    const ns = 'http://www.w3.org/2000/svg';
    function mkEl(tag, attrs, parent) {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      (parent || stage).appendChild(el);
      return el;
    }
    function ease(x) {
      const c = Math.max(0, Math.min(1, x));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    }
    function setPos(el, x, y, sc) {
      el.setAttribute('transform', sc ? `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(2)})` : `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    }
    function setLine(ln, x1, y1, x2, y2, op) {
      ln.setAttribute('x1', x1.toFixed(1));
      ln.setAttribute('y1', y1.toFixed(1));
      ln.setAttribute('x2', x2.toFixed(1));
      ln.setAttribute('y2', y2.toFixed(1));
      ln.setAttribute('opacity', op.toFixed(2));
    }

    const bgLayer = mkEl('g', {});
    const bondLayer = mkEl('g', {});
    const fxLayer = mkEl('g', {});
    const molLayer = mkEl('g', {});
    const actorLayer = mkEl('g', {});
    const labelLayer = mkEl('g', {});

    // Step 1 Compartment Backdrop (Cytoplasm + Mitochondrial Envelope + Matrix)
    const step1Bg = mkEl('g', { opacity: 0 }, bgLayer);
    mkEl('rect', { x: 24, y: 60, width: 612, height: 82, rx: 10, fill: '#eaf5fc' }, step1Bg);
    const s1CytoLbl = mkEl('text', { x: 38, y: 80, 'font-size': 11.5, 'font-weight': 800, fill: '#20719c' }, step1Bg);
    s1CytoLbl.textContent = 'Cytoplasm (Cytosol)';
    mkEl('rect', { x: 514, y: 67, width: 110, height: 22, rx: 11, fill: '#e2f5ed', stroke: '#9ed8bf', 'stroke-width': 1.2 }, step1Bg);
    const s1O2Lbl = mkEl('text', { x: 569, y: 81.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#248a62' }, step1Bg);
    s1O2Lbl.textContent = 'O₂ available ✓';

    mkEl('rect', { x: 24, y: 146, width: 612, height: 34, rx: 6, fill: '#d97b54', stroke: '#8c2910', 'stroke-width': 1.5 }, step1Bg);
    mkEl('line', { x1: 28, y1: 163, x2: 280, y2: 163, stroke: '#fff5bf', 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }, step1Bg);
    mkEl('line', { x1: 380, y1: 163, x2: 632, y2: 163, stroke: '#fff5bf', 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }, step1Bg);
    mkEl('rect', { x: 284, y: 141, width: 92, height: 44, rx: 12, fill: '#e2f5ed', stroke: '#248a62', 'stroke-width': 2.2 }, step1Bg);
    const s1GatePulse = mkEl('rect', { x: 280, y: 137, width: 100, height: 52, rx: 15, fill: 'none', stroke: '#248a62', 'stroke-width': 4, opacity: 0 }, step1Bg);
    const s1EnvLbl = mkEl('text', { x: 510, y: 167, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#ffffff' }, step1Bg);
    s1EnvLbl.textContent = 'Mitochondrial Envelope';

    mkEl('rect', { x: 24, y: 184, width: 612, height: 164, rx: 10, fill: '#fffbeb', stroke: '#ebd38a', 'stroke-width': 1.4 }, step1Bg);
    const s1MatLbl = mkEl('text', { x: 38, y: 204, 'font-size': 11.5, 'font-weight': 800, fill: '#8a6800' }, step1Bg);
    s1MatLbl.textContent = 'Mitochondrial Matrix';

    // Steps 2-4 Matrix Backdrop
    const matrixBg = mkEl('g', { opacity: 0 }, bgLayer);
    mkEl('rect', { x: 24, y: 60, width: 612, height: 288, rx: 10, fill: '#fffbeb', stroke: '#ebd38a', 'stroke-width': 1.4 }, matrixBg);
    const mBgLbl = mkEl('text', { x: 38, y: 80, 'font-size': 11.5, 'font-weight': 800, fill: '#8a6800' }, matrixBg);
    mBgLbl.textContent = 'Mitochondrial Matrix';

    // 2× Multiplier Pill (visible whenever user switches to "Per Glucose (2×)")
    const multPillG = mkEl('g', { opacity: 0 }, labelLayer);
    mkEl('rect', { x: 534, y: 66, width: 92, height: 22, rx: 11, fill: '#fce8f2', stroke: '#e3a9c5', 'stroke-width': 1.2 }, multPillG);
    const multPillTxt = mkEl('text', { x: 580, y: 80.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#b8296b' }, multPillG);
    multPillTxt.textContent = '×2 per glucose';

    // Covalent bonds (C1-C2, C2-C3, C2-CoA, C1-H)
    const bond12 = mkEl('line', { stroke: '#3a5970', 'stroke-width': 4.8, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const bond23 = mkEl('line', { stroke: '#b8296b', 'stroke-width': 4.8, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const bondCoa = mkEl('line', { stroke: '#248a62', 'stroke-width': 4.4, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const bondH = mkEl('line', { stroke: '#b8296b', 'stroke-width': 2.8, opacity: 0 }, bondLayer);

    // Cleavage FX (Step 2) & Coupling Flash (Step 4)
    const cleaveLine = mkEl('line', { x1: 358, y1: 150, x2: 358, y2: 274, stroke: '#b8296b', 'stroke-width': 2.6, 'stroke-dasharray': '6 4', opacity: 0 }, fxLayer);
    const cleaveSpark = mkEl('circle', { cx: 358, cy: 212, r: 22, fill: 'none', stroke: '#b8296b', 'stroke-width': 4, opacity: 0 }, fxLayer);
    const coaFlash = mkEl('circle', { cx: 330, cy: 214, r: 42, fill: 'none', stroke: '#248a62', 'stroke-width': 5, opacity: 0 }, fxLayer);

    // 3 Carbon Beads (C1, C2, C3)
    const carbons = Array.from({ length: 3 }, () => {
      const g = mkEl('g', { opacity: 0 }, molLayer);
      const circle = mkEl('circle', { cx: 0, cy: 0, r: 21, fill: '#e6f2f8', stroke: '#20719c', 'stroke-width': 2.8 }, g);
      const txt = mkEl('text', { x: 0, y: 5.5, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: '#0c354d' }, g);
      txt.textContent = 'C';
      return { g, circle, txt };
    });

    function styleC(cObj, pal) {
      if (pal === 'blue') {
        cObj.circle.setAttribute('fill', '#e6f2f8');
        cObj.circle.setAttribute('stroke', '#20719c');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else if (pal === 'magenta') {
        cObj.circle.setAttribute('fill', '#fce8f2');
        cObj.circle.setAttribute('stroke', '#b8296b');
        cObj.txt.setAttribute('fill', '#b8296b');
      } else {
        cObj.circle.setAttribute('fill', '#e2f5ed');
        cObj.circle.setAttribute('stroke', '#248a62');
        cObj.txt.setAttribute('fill', '#0c354d');
      }
    }

    // Two Oxygen atoms flanking C3 when CO2 forms in Step 2 (O=C=O!)
    const oxyLeft = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 12, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyLeft);
    const oxTxtL = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#ffffff' }, oxyLeft);
    oxTxtL.textContent = 'O';

    const oxyRight = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 12, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyRight);
    const oxTxtR = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#ffffff' }, oxyRight);
    oxTxtR.textContent = 'O';

    // Step 3: [NAD] + detachable [H] box
    const nadG = mkEl('g', { opacity: 0 }, actorLayer);
    const nadRect = mkEl('rect', { x: -24, y: -12, width: 48, height: 24, rx: 5.5, fill: '#ffffff', stroke: '#20719c', 'stroke-width': 2 }, nadG);
    const nadTxt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c' }, nadG);
    nadTxt.textContent = 'NAD';

    const hBoxG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -11, y: -12, width: 22, height: 24, rx: 5, fill: '#fff5bf', stroke: '#b8296b', 'stroke-width': 2 }, hBoxG);
    const hBoxTxt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#8f184e' }, hBoxG);
    hBoxTxt.textContent = 'H';

    // Step 4: Coenzyme A (CoA) carrier block
    const coaG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -36, y: -18, width: 72, height: 36, rx: 9, fill: '#fff5bf', stroke: '#dfb228', 'stroke-width': 2.2 }, coaG);
    const coaTxt = mkEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#6e5200' }, coaG);
    coaTxt.textContent = 'CoA';

    // Dynamic Stage Labels
    const lblMain = mkEl('text', { x: 330, y: 286, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblSub = mkEl('text', { x: 330, y: 318, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#4a6375', opacity: 0 }, labelLayer);
    const lblCallout = mkEl('text', { x: 474, y: 98, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#b8296b', opacity: 0 }, labelLayer);

    function resetLinkStage() {
      step1Bg.setAttribute('opacity', '0');
      matrixBg.setAttribute('opacity', '0');
      s1GatePulse.setAttribute('opacity', '0');
      multPillG.setAttribute('opacity', '0');
      [bond12, bond23, bondCoa, bondH, cleaveLine, cleaveSpark, coaFlash].forEach((e) => e.setAttribute('opacity', '0'));
      carbons.forEach((c) => c.g.setAttribute('opacity', '0'));
      [oxyLeft, oxyRight, nadG, hBoxG, coaG, lblMain, lblSub, lblCallout].forEach((e) => e.setAttribute('opacity', '0'));
    }

    let linkLastTs = performance.now();
    function tickLink(now) {
      const dt = Math.min(0.05, (now - linkLastTs) / 1000);
      linkLastTs = now;

      const step = activeStageStep.link;
      if (!animationsPaused && currentChapter === 'aerobic' && currentSlide === 2 && step !== 'all') {
        linkSimClock += dt;
        const u = (linkSimClock / 4.6) % 1;
        const px = linkMult === 2 ? '2 ' : '';
        resetLinkStage();

        // ===================================================================
        // STEP 1: ACTIVE TRANSPORT OF PYRUVATE (3C) INTO MITOCHONDRIAL MATRIX
        // ===================================================================
        if (step === '1') {
          step1Bg.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 1: Active Transport — Pyruvate (3C) enters the mitochondrial matrix';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = `${px}Pyruvate (3C) crosses mitochondrial envelope by active transport (requires O₂)`;

          const kMove = u < 0.14 ? 0 : ease(Math.min(1, (u - 0.14) / 0.56));
          const cy = lerp(102, 244, kMove);
          const xs = [278, 330, 382];

          for (let i = 0; i < 3; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], 'blue');
            setPos(carbons[i].g, xs[i], cy);
          }
          setLine(bond12, xs[0] + 21, cy, xs[1] - 21, cy, 1);
          setLine(bond23, xs[1] + 21, cy, xs[2] - 21, cy, 1);

          // Active transport glow on the membrane carrier protein as pyruvate passes through
          if (u >= 0.28 && u < 0.64) {
            const kp = Math.sin(((u - 0.28) / 0.36) * Math.PI);
            s1GatePulse.setAttribute('opacity', (kp * 0.9).toFixed(2));
          }

          lblMain.setAttribute('x', '330');
          lblMain.setAttribute('y', '298');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '324');
          lblSub.setAttribute('opacity', '1');
          if (kMove < 0.35) {
            lblMain.textContent = `${px}Pyruvate (3 carbons) in cytoplasm`;
            lblSub.textContent = 'Approaching pyruvate carrier protein in the mitochondrial envelope...';
          } else if (kMove < 0.85) {
            lblMain.textContent = 'Active transport through carrier protein';
            lblSub.textContent = 'Oxygen is available → pyruvate actively transported into matrix';
          } else {
            lblMain.textContent = `${px}Pyruvate (3C) inside mitochondrial matrix`;
            lblSub.textContent = 'Ready for decarboxylation and dehydrogenation!';
          }

        // ===================================================================
        // STEP 2: DECARBOXYLATION (3C Pyruvate -> 2C Acetyl unit + CO2)
        // ===================================================================
        } else if (step === '2') {
          matrixBg.setAttribute('opacity', '1');
          if (linkMult === 2) multPillG.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 2: Decarboxylation — 1 carbon removed from pyruvate as CO₂';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}Pyruvate (3C)  →  ${px}Acetyl unit (2C) + ${px}CO₂ (1C gas released)`;

          const kBreak = u < 0.36 ? 0 : ease(Math.min(1, (u - 0.36) / 0.38));
          const c1x = lerp(272, 232, kBreak);
          const c2x = lerp(330, 290, kBreak);
          const yC = 212;

          // C1 and C2 stay bonded as 2C unit
          carbons[0].g.setAttribute('opacity', '1');
          carbons[1].g.setAttribute('opacity', '1');
          styleC(carbons[0], kBreak > 0.5 ? 'green' : 'blue');
          styleC(carbons[1], kBreak > 0.5 ? 'green' : 'blue');
          setPos(carbons[0].g, c1x, yC);
          setPos(carbons[1].g, c2x, yC);
          setLine(bond12, c1x + 21, yC, c2x - 21, yC, 1);

          // C3 breaks off & becomes O=C=O (CO2)!
          const c3x = lerp(388, 474, kBreak);
          const c3y = lerp(yC, 134, kBreak);
          carbons[2].g.setAttribute('opacity', '1');
          styleC(carbons[2], 'magenta');
          setPos(carbons[2].g, c3x, c3y);

          if (kBreak < 0.16) {
            setLine(bond23, c2x + 21, yC, c3x - 21, yC, 1 - kBreak / 0.16);
          }

          // Cleavage spark at C2-C3 bond
          if (u >= 0.18 && u < 0.54) {
            const ks = Math.sin(((u - 0.18) / 0.36) * Math.PI);
            cleaveLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            cleaveSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
            cleaveSpark.setAttribute('r', (16 + ks * 15).toFixed(1));
          }

          // Flanking oxygens appear cleanly around C3 as CO2 leaves
          if (kBreak > 0.25) {
            const ko = Math.min(1, (kBreak - 0.25) / 0.45);
            oxyLeft.setAttribute('opacity', ko.toFixed(2));
            oxyRight.setAttribute('opacity', ko.toFixed(2));
            setPos(oxyLeft, c3x - 30, c3y);
            setPos(oxyRight, c3x + 30, c3y);

            lblCallout.setAttribute('x', '474');
            lblCallout.setAttribute('y', '104');
            lblCallout.setAttribute('fill', '#b8296b');
            lblCallout.setAttribute('opacity', ko.toFixed(2));
            lblCallout.textContent = `${px}CO₂ → diffuses out of cell (waste)`;
          }

          lblMain.setAttribute('x', kBreak > 0.5 ? '261' : '330');
          lblMain.setAttribute('y', '278');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '316');
          lblSub.setAttribute('opacity', '1');
          if (kBreak < 0.45) {
            lblMain.textContent = `${px}Pyruvate (3 carbons)`;
            lblSub.textContent = 'Decarboxylase removes the 3rd carbon atom (carboxyl group)';
          } else {
            lblMain.textContent = `${px}2-carbon unit (2C)`;
            lblSub.textContent = `1 carbon leaves as ${px}CO₂ → a 2-carbon chain remains!`;
          }

        // ===================================================================
        // STEP 3: DEHYDROGENATION (NAD + [H] -> reduced NAD)
        // ===================================================================
        } else if (step === '3') {
          matrixBg.setAttribute('opacity', '1');
          if (linkMult === 2) multPillG.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#a6cde3');
          headerBg.setAttribute('fill', '#f2f8fc');
          headerText.setAttribute('fill', '#20719c');
          headerText.textContent = 'Step 3: Dehydrogenation — Hydrogen removed & accepted by NAD → reduced NAD';
          footerBg.setAttribute('stroke', '#a6cde3');
          footerText.textContent = `${px}2C unit + ${px}NAD  →  ${px}Oxidised acetyl group (2C) + ${px}reduced NAD`;

          const yC = 228;
          const c1x = 298;
          const c2x = 358;
          const picked = u >= 0.46;

          carbons[0].g.setAttribute('opacity', '1');
          carbons[1].g.setAttribute('opacity', '1');
          styleC(carbons[0], picked ? 'green' : 'blue');
          styleC(carbons[1], picked ? 'green' : 'blue');
          setPos(carbons[0].g, c1x, yC);
          setPos(carbons[1].g, c2x, yC);
          setLine(bond12, c1x + 21, yC, c2x - 21, yC, 1);

          nadG.setAttribute('opacity', '1');
          hBoxG.setAttribute('opacity', '1');

          if (!picked) {
            const k = ease(u / 0.46);
            nadRect.setAttribute('fill', '#ffffff');
            setPos(nadG, lerp(118, 263, k), lerp(114, 182, k));
            setPos(hBoxG, c1x, 182);
            setLine(bondH, c1x, 194, c1x, 207, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            nadRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(263, 470, k);
            const ny = lerp(182, 122, k);
            setPos(nadG, nx, ny);
            setPos(hBoxG, nx + 35, ny);

            lblCallout.setAttribute('x', '456');
            lblCallout.setAttribute('y', '96');
            lblCallout.setAttribute('fill', '#20719c');
            lblCallout.setAttribute('opacity', k.toFixed(2));
            lblCallout.textContent = `${px}reduced NAD → to oxidative phosphorylation`;
          }

          lblMain.setAttribute('x', '328');
          lblMain.setAttribute('y', '286');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '318');
          lblSub.setAttribute('opacity', '1');
          if (!picked) {
            lblMain.textContent = `${px}2-carbon unit carrying H`;
            lblSub.textContent = `${px}NAD approaches to accept hydrogen (dehydrogenation)`;
          } else {
            lblMain.textContent = `${px}Oxidised acetyl group (2C) → binds CoA in Step 4`;
            lblSub.textContent = `${px}reduced NAD carries hydrogen to oxidative phosphorylation (inner membrane)`;
          }

        // ===================================================================
        // STEP 4: COENZYME A COUPLING (2C Acetyl + CoA -> Acetyl CoA)
        // ===================================================================
        } else if (step === '4') {
          matrixBg.setAttribute('opacity', '1');
          if (linkMult === 2) multPillG.setAttribute('opacity', '1');
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 4: Acetyl CoA Formation — Coenzyme A binds the 2C acetyl group';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = `${px}Acetyl group (2C) + ${px}CoA  →  ${px}Acetyl CoA (2C) → Krebs Cycle  •  0 ATP directly`;

          const yC = 210;
          const docked = u >= 0.46;
          const kDock = ease(Math.min(1, u / 0.46));
          const kGlide = docked ? ease(Math.min(1, (u - 0.46) / 0.34)) : 0;
          const shiftX = kGlide * 38;

          const c1x = 224 + shiftX;
          const c2x = 282 + shiftX;
          const coaX = docked ? c2x + 76 : lerp(516, 358, kDock);

          carbons[0].g.setAttribute('opacity', '1');
          carbons[1].g.setAttribute('opacity', '1');
          styleC(carbons[0], 'green');
          styleC(carbons[1], 'green');
          setPos(carbons[0].g, c1x, yC);
          setPos(carbons[1].g, c2x, yC);
          setLine(bond12, c1x + 21, yC, c2x - 21, yC, 1);

          coaG.setAttribute('opacity', '1');
          setPos(coaG, coaX, yC);

          if (docked) {
            setLine(bondCoa, c2x + 21, yC, coaX - 36, yC, 1);
            const kf = Math.max(0, 1 - kGlide * 2.2);
            coaFlash.setAttribute('cx', ((c2x + coaX) / 2).toFixed(1));
            coaFlash.setAttribute('cy', yC);
            coaFlash.setAttribute('opacity', kf.toFixed(2));

            lblCallout.setAttribute('x', '504');
            lblCallout.setAttribute('y', '134');
            lblCallout.setAttribute('fill', '#248a62');
            lblCallout.setAttribute('opacity', kGlide.toFixed(2));
            lblCallout.textContent = '→ enters Krebs Cycle (Stage 3)';
          }

          lblMain.setAttribute('x', docked ? (290 + shiftX).toFixed(1) : '330');
          lblMain.setAttribute('y', '278');
          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('y', '314');
          lblSub.setAttribute('opacity', '1');
          if (!docked) {
            lblMain.textContent = `${px}Acetyl group (2C)  +  ${px}Coenzyme A (CoA)`;
            lblSub.textContent = 'Coenzyme A approaches to bind and carry the 2-carbon acetyl group';
          } else {
            lblMain.textContent = `${px}Acetyl Coenzyme A (2C)`;
            lblSub.textContent = 'CoA delivers the 2C acetyl group to the Krebs cycle (0 ATP made directly)';
          }
        }
      }

      requestAnimationFrame(tickLink);
    }
    requestAnimationFrame(tickLink);
  }

  /* ================= SLIDE 3: KREBS CYCLE CARBON-BEAD STEP ANIMATION ================= */
  function initKrebsCycleAnimation() {
    const stage = document.getElementById('krebsAnimStage');
    const headerBg = document.getElementById('krebsAnimHeaderBg');
    const headerText = document.getElementById('krebsAnimHeaderText');
    const footerBg = document.getElementById('krebsAnimFooterBg');
    const footerText = document.getElementById('krebsAnimFooterText');
    if (!stage) return;

    const ns = 'http://www.w3.org/2000/svg';
    function mkEl(tag, attrs, parent) {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      (parent || stage).appendChild(el);
      return el;
    }
    function ease(x) {
      const c = Math.max(0, Math.min(1, x));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    }
    function setPos(el, x, y, sc) {
      el.setAttribute('transform', sc ? `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(2)})` : `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    }
    function setLine(ln, x1, y1, x2, y2, op) {
      ln.setAttribute('x1', x1.toFixed(1));
      ln.setAttribute('y1', y1.toFixed(1));
      ln.setAttribute('x2', x2.toFixed(1));
      ln.setAttribute('y2', y2.toFixed(1));
      ln.setAttribute('opacity', op.toFixed(2));
    }

    const bgLayer = mkEl('g', {});
    const bondLayer = mkEl('g', {});
    const fxLayer = mkEl('g', {});
    const molLayer = mkEl('g', {});
    const actorLayer = mkEl('g', {});
    const labelLayer = mkEl('g', {});

    // Mitochondrial Matrix Backdrop
    mkEl('rect', { x: 24, y: 62, width: 602, height: 298, rx: 10, fill: '#fffbeb', stroke: '#ebd38a', 'stroke-width': 1.4 }, bgLayer);
    const matLbl = mkEl('text', { x: 132, y: 82, 'font-size': 11, 'font-weight': 800, fill: '#8a6800' }, bgLayer);
    matLbl.textContent = 'Mitochondrial Matrix • Krebs Cycle';

    // MINIATURE KREBS CYCLE LOCATOR INSET (top-left — highlights where the current step happens!)
    const miniG = mkEl('g', {}, bgLayer);
    mkEl('rect', { x: 32, y: 70, width: 92, height: 92, rx: 10, fill: '#ffffff', stroke: '#e4c65a', 'stroke-width': 1.4 }, miniG);
    const mCx = 78, mCy = 114, mR = 27;
    mkEl('circle', { cx: mCx, cy: mCy, r: mR, fill: '#fff9d6', stroke: '#dfb228', 'stroke-width': 1.4 }, miniG);
    mkEl('circle', { cx: mCx, cy: mCy, r: 16, fill: '#ffffff', stroke: '#ebd06b', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, miniG);
    const miniStepLbl = mkEl('text', { x: mCx, y: mCy + 3.5, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 800, fill: '#0c354d' }, miniG);
    miniStepLbl.textContent = '1/6';
    const miniCapLbl = mkEl('text', { x: mCx, y: 156, 'text-anchor': 'middle', 'font-size': 7.5, 'font-weight': 800, fill: '#8a6800' }, miniG);
    miniCapLbl.textContent = 'CYCLE POSITION';

    // Active highlighted arc & pulsing marker dot on the mini-cycle
    const miniActiveArc = mkEl('path', { fill: 'none', stroke: '#b8296b', 'stroke-width': 4.8, 'stroke-linecap': 'round' }, miniG);
    const miniPulseDot = mkEl('circle', { cx: mCx, cy: mCy - mR, r: 5.5, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.6 }, miniG);
    const miniPulseHalo = mkEl('circle', { cx: mCx, cy: mCy - mR, r: 9, fill: 'none', stroke: '#b8296b', 'stroke-width': 2, opacity: 0.6 }, miniG);

    // 6 miniature nodes on exact circumference of mini-cycle (same angles as full cycle!)
    const miniNodeAngles = [-132, -48, 20, 90, 142, 188];
    const miniNodeLabels = ['4C', '6C', '5C', '4C', '4C', '4C'];
    const miniNodes = miniNodeAngles.map((deg, idx) => {
      const a = (deg * Math.PI) / 180;
      const nx = mCx + mR * Math.cos(a);
      const ny = mCy + mR * Math.sin(a);
      const dot = mkEl('circle', { cx: nx.toFixed(1), cy: ny.toFixed(1), r: 6.2, fill: '#ffffff', stroke: '#0c354d', 'stroke-width': 1.2 }, miniG);
      const tEl = mkEl('text', { x: nx.toFixed(1), y: (ny + 2.4).toFixed(1), 'text-anchor': 'middle', 'font-size': 5.8, 'font-weight': 800, fill: '#0c354d' }, miniG);
      tEl.textContent = miniNodeLabels[idx];
      return { dot, tEl, deg };
    });

    function updateMiniMap(stepNum, uCycle, accentColor) {
      const idx = stepNum - 1;
      const d1 = miniNodeAngles[idx];
      let d2 = miniNodeAngles[(idx + 1) % 6];
      if (d2 <= d1) d2 += 360;
      const a1 = (d1 * Math.PI) / 180;
      const a2 = (d2 * Math.PI) / 180;
      const x1 = mCx + mR * Math.cos(a1);
      const y1 = mCy + mR * Math.sin(a1);
      const x2 = mCx + mR * Math.cos(a2);
      const y2 = mCy + mR * Math.sin(a2);
      miniActiveArc.setAttribute('d', `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${mR} ${mR} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`);
      miniActiveArc.setAttribute('stroke', accentColor);

      const midA = ((d1 + (d2 - d1) * (0.2 + 0.6 * uCycle)) * Math.PI) / 180;
      const px = mCx + mR * Math.cos(midA);
      const py = mCy + mR * Math.sin(midA);
      miniPulseDot.setAttribute('cx', px.toFixed(1));
      miniPulseDot.setAttribute('cy', py.toFixed(1));
      miniPulseDot.setAttribute('fill', accentColor);
      miniPulseHalo.setAttribute('cx', px.toFixed(1));
      miniPulseHalo.setAttribute('cy', py.toFixed(1));
      miniPulseHalo.setAttribute('stroke', accentColor);
      miniPulseHalo.setAttribute('r', (6.5 + Math.sin(uCycle * Math.PI * 4) * 2.5).toFixed(1));
      miniStepLbl.textContent = `${stepNum}/6`;

      miniNodes.forEach((mn, i) => {
        const isEnd = i === idx || i === (idx + 1) % 6;
        mn.dot.setAttribute('stroke', isEnd ? accentColor : '#7a94a8');
        mn.dot.setAttribute('fill', isEnd ? '#fff5bf' : '#ffffff');
      });
    }

    // 2 Turns Multiplier Badge
    const turnsPillG = mkEl('g', { opacity: 0 }, labelLayer);
    mkEl('rect', { x: 516, y: 68, width: 98, height: 22, rx: 11, fill: '#fff5bf', stroke: '#dfb228', 'stroke-width': 1.2 }, turnsPillG);
    const turnsPillTxt = mkEl('text', { x: 565, y: 82.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#6e5200' }, turnsPillG);
    turnsPillTxt.textContent = '×2 turns / glucose';

    // 5 carbon-carbon bonds + aux bonds (CoA, H, P)
    const cBonds = Array.from({ length: 5 }, () =>
      mkEl('line', { stroke: '#3a5970', 'stroke-width': 4.6, 'stroke-linecap': 'round', opacity: 0 }, bondLayer)
    );
    const auxBond = mkEl('line', { stroke: '#248a62', 'stroke-width': 3.6, 'stroke-linecap': 'round', opacity: 0 }, bondLayer);
    const hBond = mkEl('line', { stroke: '#b8296b', 'stroke-width': 2.6, opacity: 0 }, bondLayer);

    // Cleavage FX & Catalytic Flash
    const cleaveLine = mkEl('line', { x1: 425, y1: 164, x2: 425, y2: 292, stroke: '#b8296b', 'stroke-width': 2.6, 'stroke-dasharray': '6 4', opacity: 0 }, fxLayer);
    const cleaveSpark = mkEl('circle', { cx: 425, cy: 228, r: 20, fill: 'none', stroke: '#b8296b', 'stroke-width': 4, opacity: 0 }, fxLayer);
    const flashRing = mkEl('circle', { cx: 325, cy: 228, r: 42, fill: 'none', stroke: '#248a62', 'stroke-width': 5, opacity: 0 }, fxLayer);

    // 6 Carbon Beads (C0..C5)
    const carbons = Array.from({ length: 6 }, () => {
      const g = mkEl('g', { opacity: 0 }, molLayer);
      const circle = mkEl('circle', { cx: 0, cy: 0, r: 19, fill: '#e6f2f8', stroke: '#20719c', 'stroke-width': 2.7 }, g);
      const txt = mkEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d' }, g);
      txt.textContent = 'C';
      return { g, circle, txt };
    });

    function styleC(cObj, pal) {
      if (pal === 'navy') {
        cObj.circle.setAttribute('fill', '#ffffff');
        cObj.circle.setAttribute('stroke', '#0c354d');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else if (pal === 'green') {
        cObj.circle.setAttribute('fill', '#e2f5ed');
        cObj.circle.setAttribute('stroke', '#248a62');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else if (pal === 'blue') {
        cObj.circle.setAttribute('fill', '#e6f2f8');
        cObj.circle.setAttribute('stroke', '#20719c');
        cObj.txt.setAttribute('fill', '#0c354d');
      } else {
        cObj.circle.setAttribute('fill', '#fce8f2');
        cObj.circle.setAttribute('stroke', '#b8296b');
        cObj.txt.setAttribute('fill', '#b8296b');
      }
    }

    // Two O beads for O=C=O (CO2)
    const oxyL = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 11.5, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyL);
    const oxLT = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#ffffff' }, oxyL);
    oxLT.textContent = 'O';

    const oxyR = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 11.5, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 1.8 }, oxyR);
    const oxRT = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#ffffff' }, oxyR);
    oxRT.textContent = 'O';

    // CoA carrier box (Step 1)
    const coaG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -30, y: -15, width: 60, height: 30, rx: 8, fill: '#fff5bf', stroke: '#dfb228', 'stroke-width': 2 }, coaG);
    const coaT = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#6e5200' }, coaG);
    coaT.textContent = 'CoA';

    // Coenzyme box ([NAD] or [FAD]) + detachable [H] box
    const coenzG = mkEl('g', { opacity: 0 }, actorLayer);
    const coenzRect = mkEl('rect', { x: -24, y: -12, width: 48, height: 24, rx: 5.5, fill: '#ffffff', stroke: '#20719c', 'stroke-width': 2 }, coenzG);
    const coenzTxt = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c' }, coenzG);
    coenzTxt.textContent = 'NAD';

    const hBoxG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('rect', { x: -11, y: -12, width: 22, height: 24, rx: 5, fill: '#fff5bf', stroke: '#b8296b', 'stroke-width': 2 }, hBoxG);
    const hBoxT = mkEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#8f184e' }, hBoxG);
    hBoxT.textContent = 'H';

    // ADP/ATP + P bead (Step 4)
    const nucG = mkEl('g', { opacity: 0 }, actorLayer);
    const nucRect = mkEl('rect', { x: -26, y: -13, width: 52, height: 26, rx: 7, fill: '#ffffff', stroke: '#0c354d', 'stroke-width': 2 }, nucG);
    const nucTxt = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#0c354d' }, nucG);
    nucTxt.textContent = 'ADP';

    const pBeadG = mkEl('g', { opacity: 0 }, actorLayer);
    mkEl('circle', { cx: 0, cy: 0, r: 13, fill: '#b8296b', stroke: '#ffffff', 'stroke-width': 2 }, pBeadG);
    const pBeadT = mkEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#ffffff' }, pBeadG);
    pBeadT.textContent = 'P';

    // Labels
    const lblMain = mkEl('text', { x: 325, y: 294, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0c354d', opacity: 0 }, labelLayer);
    const lblSub = mkEl('text', { x: 325, y: 326, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#4a6375', opacity: 0 }, labelLayer);
    const lblLeft = mkEl('text', { x: 140, y: 94, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#20719c', opacity: 0 }, labelLayer);
    const lblRight = mkEl('text', { x: 500, y: 98, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#b8296b', opacity: 0 }, labelLayer);

    function resetKrebsStage() {
      turnsPillG.setAttribute('opacity', '0');
      cBonds.forEach((b) => b.setAttribute('opacity', '0'));
      [auxBond, hBond, cleaveLine, cleaveSpark, flashRing].forEach((e) => e.setAttribute('opacity', '0'));
      carbons.forEach((c) => c.g.setAttribute('opacity', '0'));
      [oxyL, oxyR, coaG, coenzG, hBoxG, nucG, pBeadG, lblMain, lblSub, lblLeft, lblRight].forEach((e) => e.setAttribute('opacity', '0'));
    }

    let krebsLastTs = performance.now();
    function tickKrebs(now) {
      const dt = Math.min(0.05, (now - krebsLastTs) / 1000);
      krebsLastTs = now;

      const step = activeStageStep.krebs;
      if (!animationsPaused && currentChapter === 'aerobic' && currentSlide === 3 && step !== 'all') {
        krebsSimClock += dt;
        const u = (krebsSimClock / 4.6) % 1;
        const px = krebsTurns === 2 ? '2 ' : '';
        resetKrebsStage();
        if (krebsTurns === 2) turnsPillG.setAttribute('opacity', '1');

        // ===================================================================
        // STEP 1: CITRATE FORMATION (4C Oxaloacetate + 2C Acetyl CoA -> 6C Citrate)
        // ===================================================================
        if (step === '1') {
          updateMiniMap(1, u, '#248a62');
          headerBg.setAttribute('stroke', '#dfb228');
          headerBg.setAttribute('fill', '#fffdf0');
          headerText.setAttribute('fill', '#8a6800');
          headerText.textContent = 'Step 1: Citrate Formation — 4C oxaloacetate joins 2C acetyl group → 6C citrate';
          footerBg.setAttribute('stroke', '#dfb228');
          footerText.textContent = `${px}Oxaloacetate (4C) + ${px}Acetyl CoA (2C)  →  ${px}Citrate (6C) + ${px}CoA (reused)`;

          const joined = u >= 0.46;
          const kIn = ease(Math.min(1, u / 0.46));
          const kOut = joined ? ease(Math.min(1, (u - 0.46) / 0.34)) : 0;

          // Oxaloacetate (4C: c0..c3) slides gently from left to form C1-C4 of 6C citrate
          const oxY = lerp(244, 228, kOut);
          const oxShift = lerp(0, 25, kOut);
          const oxXs = [175, 225, 275, 325].map((x) => x + oxShift);

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], joined ? 'green' : 'navy');
            setPos(carbons[i].g, oxXs[i], oxY);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], oxXs[i] + 19, oxY, oxXs[i + 1] - 19, oxY, 1);
          }

          // Acetyl (2C: c4, c5) + CoA descends from top-right to bond onto C4!
          const aY = joined ? oxY : lerp(124, 244, kIn);
          const c4x = joined ? oxXs[3] + 50 : lerp(410, 375, kIn);
          const c5x = c4x + 50;

          carbons[4].g.setAttribute('opacity', '1');
          carbons[5].g.setAttribute('opacity', '1');
          styleC(carbons[4], 'green');
          styleC(carbons[5], 'green');
          setPos(carbons[4].g, c4x, aY);
          setPos(carbons[5].g, c5x, aY);
          setLine(cBonds[4], c4x + 19, aY, c5x - 19, aY, 1);

          // Bond between C4 (oxaloacetate) and C5 (acetyl) forms at join!
          if (joined) {
            setLine(cBonds[3], oxXs[3] + 19, oxY, c4x - 19, oxY, 1);
            const kf = Math.max(0, 1 - kOut * 2.2);
            flashRing.setAttribute('cx', ((oxXs[3] + c4x) / 2).toFixed(1));
            flashRing.setAttribute('cy', oxY.toFixed(1));
            flashRing.setAttribute('opacity', kf.toFixed(2));
          }

          // CoA detaches at join and flies away to be reused in Link Reaction!
          coaG.setAttribute('opacity', '1');
          if (!joined) {
            const coaX = c5x + 62;
            setPos(coaG, coaX, aY);
            setLine(auxBond, c5x + 19, aY, coaX - 30, aY, 1);
          } else {
            const coaX = lerp(487, 520, kOut);
            const coaY = lerp(244, 128, kOut);
            setPos(coaG, coaX, coaY);
            lblRight.setAttribute('x', '508');
            lblRight.setAttribute('y', '104');
            lblRight.setAttribute('fill', '#248a62');
            lblRight.setAttribute('opacity', kOut.toFixed(2));
            lblRight.textContent = `${px}CoA → reused in the link reaction`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          if (!joined) {
            lblMain.textContent = `${px}Oxaloacetate (4C)  +  ${px}Acetyl CoA (2C)`;
            lblSub.textContent = 'Acetyl CoA delivers the 2-carbon acetyl group to oxaloacetate';
          } else {
            lblMain.textContent = `${px}Citrate (6 carbons) → continues to Step 2`;
            lblSub.textContent = '4C + 2C = 6C citrate formed • Coenzyme A returns to the link reaction!';
          }

        // ===================================================================
        // STEP 2: 6C CITRATE -> 5C INTERMEDIATE + CO2 + reduced NAD
        // ===================================================================
        } else if (step === '2') {
          updateMiniMap(2, u, '#b8296b');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 2: 1st Decarboxylation & Oxidation — 6C citrate → 5C + CO₂ + reduced NAD';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}Citrate (6C) + ${px}NAD → ${px}5C + ${px}CO₂ (waste) + ${px}reduced NAD (→ oxidative phosphorylation)`;

          const yC = 228;
          const kBreak = u < 0.42 ? 0 : ease(Math.min(1, (u - 0.42) / 0.36));
          const shift = kBreak * 25;
          const xs = [200, 250, 300, 350, 400].map((x) => x + shift);

          for (let i = 0; i < 5; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], kBreak > 0.5 ? 'blue' : 'green');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 4; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          // C6 detaches as O=C=O (CO2)
          const c6x = lerp(450, 512, kBreak);
          const c6y = lerp(yC, 136, kBreak);
          carbons[5].g.setAttribute('opacity', '1');
          styleC(carbons[5], 'magenta');
          setPos(carbons[5].g, c6x, c6y);
          if (kBreak < 0.16) setLine(cBonds[4], xs[4] + 19, yC, c6x - 19, yC, 1 - kBreak / 0.16);

          if (u >= 0.22 && u < 0.56) {
            const ks = Math.sin(((u - 0.22) / 0.34) * Math.PI);
            cleaveLine.setAttribute('x1', '425'); cleaveLine.setAttribute('x2', '425');
            cleaveSpark.setAttribute('cx', '425');
            cleaveLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            cleaveSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
          }

          if (kBreak > 0.25) {
            const ko = Math.min(1, (kBreak - 0.25) / 0.45);
            oxyL.setAttribute('opacity', ko.toFixed(2));
            oxyR.setAttribute('opacity', ko.toFixed(2));
            setPos(oxyL, c6x - 28, c6y);
            setPos(oxyR, c6x + 28, c6y);
            lblRight.setAttribute('x', '510'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#b8296b');
            lblRight.setAttribute('opacity', ko.toFixed(2));
            lblRight.textContent = `${px}CO₂ → diffuses out of cell`;
          }

          // [NAD] picks up [H] off C3 -> [NAD][H] (kept clear of top-left mini-map!)
          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#20719c');
          coenzTxt.setAttribute('fill', '#20719c');
          coenzTxt.textContent = 'NAD';
          hBoxG.setAttribute('opacity', '1');
          if (u < 0.42) {
            const k = ease(u / 0.42);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 265, k), lerp(132, 184, k));
            setPos(hBoxG, 300, 184);
            setLine(hBond, 300, 196, 300, 209, 1);
          } else {
            coenzRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(265, 224, kBreak);
            const ny = lerp(184, 134, kBreak);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);
            lblLeft.setAttribute('x', '258'); lblLeft.setAttribute('y', '108');
            lblLeft.setAttribute('fill', '#20719c');
            lblLeft.setAttribute('opacity', kBreak.toFixed(2));
            lblLeft.textContent = `${px}reduced NAD → oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = kBreak > 0.5 ? `${px}5-carbon intermediate (5C) → Step 3` : `${px}Citrate (6 carbons)`;
          lblSub.textContent = kBreak > 0.5
            ? `${px}CO₂ diffuses out as waste • ${px}reduced NAD goes to oxidative phosphorylation!`
            : 'Decarboxylation removes 1 carbon while NAD accepts hydrogen';

        // ===================================================================
        // STEP 3: 5C INTERMEDIATE -> 4C INTERMEDIATE + CO2 + reduced NAD
        // ===================================================================
        } else if (step === '3') {
          updateMiniMap(3, u, '#b8296b');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 3: 2nd Decarboxylation & Oxidation — 5C → 4C + CO₂ + reduced NAD';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}5C intermediate + ${px}NAD  →  ${px}4C intermediate + ${px}CO₂ (waste) + ${px}reduced NAD`;

          const yC = 228;
          const kBreak = u < 0.42 ? 0 : ease(Math.min(1, (u - 0.42) / 0.36));
          const shift = kBreak * 25;
          const xs = [225, 275, 325, 375].map((x) => x + shift);

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], kBreak > 0.5 ? 'navy' : 'blue');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          // C5 detaches as 2nd CO2
          const c5x = lerp(425, 512, kBreak);
          const c5y = lerp(yC, 136, kBreak);
          carbons[4].g.setAttribute('opacity', '1');
          styleC(carbons[4], 'magenta');
          setPos(carbons[4].g, c5x, c5y);
          if (kBreak < 0.16) setLine(cBonds[3], xs[3] + 19, yC, c5x - 19, yC, 1 - kBreak / 0.16);

          if (u >= 0.22 && u < 0.56) {
            const ks = Math.sin(((u - 0.22) / 0.34) * Math.PI);
            cleaveLine.setAttribute('x1', '400'); cleaveLine.setAttribute('x2', '400');
            cleaveSpark.setAttribute('cx', '400');
            cleaveLine.setAttribute('opacity', (ks * 0.95).toFixed(2));
            cleaveSpark.setAttribute('opacity', (ks * 0.9).toFixed(2));
          }

          if (kBreak > 0.25) {
            const ko = Math.min(1, (kBreak - 0.25) / 0.45);
            oxyL.setAttribute('opacity', ko.toFixed(2));
            oxyR.setAttribute('opacity', ko.toFixed(2));
            setPos(oxyL, c5x - 28, c5y);
            setPos(oxyR, c5x + 28, c5y);
            lblRight.setAttribute('x', '510'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#b8296b');
            lblRight.setAttribute('opacity', ko.toFixed(2));
            lblRight.textContent = `${px}CO₂ → diffuses out of cell`;
          }

          // [NAD] picks up [H] off C2 -> 2nd [NAD][H] (clear of top-left mini-map!)
          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#20719c');
          coenzTxt.setAttribute('fill', '#20719c');
          coenzTxt.textContent = 'NAD';
          hBoxG.setAttribute('opacity', '1');
          if (u < 0.42) {
            const k = ease(u / 0.42);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 240, k), lerp(132, 184, k));
            setPos(hBoxG, 275, 184);
            setLine(hBond, 275, 196, 275, 209, 1);
          } else {
            coenzRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(240, 224, kBreak);
            const ny = lerp(184, 134, kBreak);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);
            lblLeft.setAttribute('x', '258'); lblLeft.setAttribute('y', '108');
            lblLeft.setAttribute('fill', '#20719c');
            lblLeft.setAttribute('opacity', kBreak.toFixed(2));
            lblLeft.textContent = `${px}reduced NAD → oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = kBreak > 0.5 ? `${px}4-carbon intermediate (4C) → Step 4` : `${px}5-carbon intermediate (5C)`;
          lblSub.textContent = kBreak > 0.5
            ? `${px}CO₂ diffuses out as waste • ${px}reduced NAD goes to oxidative phosphorylation!`
            : '2nd decarboxylation & dehydrogenation remove 1 carbon and H';

        // ===================================================================
        // STEP 4: SUBSTRATE-LINKED ATP SYNTHESIS (4C -> 4C + ATP)
        // ===================================================================
        } else if (step === '4') {
          updateMiniMap(4, u, '#248a62');
          headerBg.setAttribute('stroke', '#9ed8bf');
          headerBg.setAttribute('fill', '#f3faf7');
          headerText.setAttribute('fill', '#248a62');
          headerText.textContent = 'Step 4: Substrate-Linked ATP — Direct transfer of P to ADP → ATP';
          footerBg.setAttribute('stroke', '#9ed8bf');
          footerText.textContent = `${px}4C intermediate + ${px}ADP + ${px}Pᵢ  →  ${px}4C intermediate + ${px}ATP (for cellular work)`;

          const yC = 234;
          const xs = [250, 300, 350, 400];
          const made = u >= 0.46;

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], 'navy');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          nucG.setAttribute('opacity', '1');
          pBeadG.setAttribute('opacity', '1');
          if (!made) {
            const k = ease(u / 0.46);
            nucRect.setAttribute('fill', '#ffffff');
            nucRect.setAttribute('stroke', '#0c354d');
            nucTxt.setAttribute('fill', '#0c354d');
            nucTxt.textContent = 'ADP';
            setPos(nucG, lerp(180, 300, k), lerp(128, 154, k));
            setPos(pBeadG, 300, 190);
            setLine(hBond, 300, 203, 300, 215, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            nucRect.setAttribute('fill', '#e2f5ed');
            nucRect.setAttribute('stroke', '#248a62');
            nucTxt.setAttribute('fill', '#0f5438');
            nucTxt.textContent = 'ATP';
            const ax = lerp(300, 488, k);
            const ay = lerp(154, 132, k);
            setPos(nucG, ax, ay);
            pBeadG.setAttribute('opacity', Math.max(0, 1 - k * 2.2).toFixed(2));
            setPos(pBeadG, ax, lerp(190, ay + 12, Math.min(1, k * 2)));

            flashRing.setAttribute('cx', '300');
            flashRing.setAttribute('cy', '172');
            flashRing.setAttribute('opacity', Math.max(0, 1 - k * 2.2).toFixed(2));

            lblRight.setAttribute('x', '488'); lblRight.setAttribute('y', '106');
            lblRight.setAttribute('fill', '#248a62');
            lblRight.setAttribute('opacity', k.toFixed(2));
            lblRight.textContent = `${px}ATP → used for cellular work`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = `${px}4-carbon intermediate (4C) → Step 5`;
          lblSub.textContent = made
            ? `${px}ATP produced by substrate-linked phosphorylation → supplies immediate cellular energy!`
            : `${px}ADP approaches to accept phosphate directly from the 4C intermediate`;

        // ===================================================================
        // STEP 5: FAD REDUCTION (4C + FAD -> 4C + reduced FAD)
        // ===================================================================
        } else if (step === '5') {
          updateMiniMap(5, u, '#b8296b');
          headerBg.setAttribute('stroke', '#e3a9c5');
          headerBg.setAttribute('fill', '#fdf5f9');
          headerText.setAttribute('fill', '#b8296b');
          headerText.textContent = 'Step 5: Dehydrogenation — Hydrogen transferred to FAD → reduced FAD';
          footerBg.setAttribute('stroke', '#e3a9c5');
          footerText.textContent = `${px}4C intermediate + ${px}FAD  →  ${px}4C intermediate + ${px}reduced FAD (→ oxidative phosphorylation)`;

          const yC = 234;
          const xs = [250, 300, 350, 400];
          const picked = u >= 0.46;

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], picked ? 'blue' : 'navy');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#b8296b');
          coenzTxt.setAttribute('fill', '#b8296b');
          coenzTxt.textContent = 'FAD';
          hBoxG.setAttribute('opacity', '1');

          if (!picked) {
            const k = ease(u / 0.46);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 265, k), lerp(132, 188, k));
            setPos(hBoxG, 300, 188);
            setLine(hBond, 300, 200, 300, 215, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            coenzRect.setAttribute('fill', '#fce8f2');
            const nx = lerp(265, 456, k);
            const ny = lerp(188, 134, k);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);

            lblRight.setAttribute('x', '456'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#b8296b');
            lblRight.setAttribute('opacity', k.toFixed(2));
            lblRight.textContent = `${px}reduced FAD → to oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = `${px}4-carbon intermediate (4C) → Step 6`;
          lblSub.textContent = picked
            ? `${px}reduced FAD carries hydrogen to Carrier II in oxidative phosphorylation!`
            : `${px}FAD approaches to accept hydrogen from the 4C compound`;

        // ===================================================================
        // STEP 6: REGENERATING OXALOACETATE (4C + NAD -> Oxaloacetate + reduced NAD)
        // ===================================================================
        } else if (step === '6') {
          updateMiniMap(6, u, '#20719c');
          headerBg.setAttribute('stroke', '#a6cde3');
          headerBg.setAttribute('fill', '#f2f8fc');
          headerText.setAttribute('fill', '#20719c');
          headerText.textContent = 'Step 6: Regeneration — Final oxidation produces 3rd reduced NAD & oxaloacetate';
          footerBg.setAttribute('stroke', '#a6cde3');
          footerText.textContent = `Per ${krebsTurns === 2 ? '2 turns (glucose)' : '1 turn'}: ${2 * krebsTurns} CO₂ • ${3 * krebsTurns} reduced NAD • ${1 * krebsTurns} reduced FAD • ${1 * krebsTurns} ATP`;

          const yC = 234;
          const xs = [250, 300, 350, 400];
          const picked = u >= 0.46;

          for (let i = 0; i < 4; i++) {
            carbons[i].g.setAttribute('opacity', '1');
            styleC(carbons[i], picked ? 'navy' : 'blue');
            setPos(carbons[i].g, xs[i], yC);
          }
          for (let i = 0; i < 3; i++) {
            setLine(cBonds[i], xs[i] + 19, yC, xs[i + 1] - 19, yC, 1);
          }

          coenzG.setAttribute('opacity', '1');
          coenzRect.setAttribute('stroke', '#20719c');
          coenzTxt.setAttribute('fill', '#20719c');
          coenzTxt.textContent = 'NAD';
          hBoxG.setAttribute('opacity', '1');

          if (!picked) {
            const k = ease(u / 0.46);
            coenzRect.setAttribute('fill', '#ffffff');
            setPos(coenzG, lerp(180, 315, k), lerp(132, 188, k));
            setPos(hBoxG, 350, 188);
            setLine(hBond, 350, 200, 350, 215, 1);
          } else {
            const k = ease(Math.min(1, (u - 0.46) / 0.34));
            coenzRect.setAttribute('fill', '#e6f2f8');
            const nx = lerp(315, 456, k);
            const ny = lerp(188, 134, k);
            setPos(coenzG, nx, ny);
            setPos(hBoxG, nx + 35, ny);

            lblRight.setAttribute('x', '456'); lblRight.setAttribute('y', '108');
            lblRight.setAttribute('fill', '#20719c');
            lblRight.setAttribute('opacity', k.toFixed(2));
            lblRight.textContent = `${px}reduced NAD → to oxidative phosphorylation`;
          }

          lblMain.setAttribute('opacity', '1');
          lblSub.setAttribute('opacity', '1');
          lblMain.textContent = picked ? `${px}Oxaloacetate (4C) → reused in Step 1 ↻` : `${px}4-carbon intermediate (4C)`;
          lblSub.textContent = picked
            ? 'Cycle complete — oxaloacetate binds the next acetyl CoA; reduced NAD goes to oxidative phosphorylation!'
            : 'Final dehydrogenation transfers H to NAD to regenerate oxaloacetate';
        }
      }

      requestAnimationFrame(tickKrebs);
    }
    requestAnimationFrame(tickKrebs);
  }

  /* ================= LEARNING OBJECTIVES MODAL ================= */
  const loModal = document.getElementById('loModal');
  const openLoBtn = document.getElementById('openLoBtn');
  const closeLoBtn = document.getElementById('closeLoBtn');
  const closeLoFooterBtn = document.getElementById('closeLoFooterBtn');

  function openLoModal() {
    loModal.classList.add('open');
  }

  function closeLoModal() {
    loModal.classList.remove('open');
  }

  const sidebarLoBtn = document.getElementById('sidebarLoBtn');
  if (sidebarLoBtn) {
    sidebarLoBtn.addEventListener('click', () => {
      if (window.innerWidth <= 900) {
        appShell.classList.add('sidebar-collapsed');
        syncSidebarLogoState();
      }
      openLoModal();
    });
  }
  openLoBtn.addEventListener('click', openLoModal);
  closeLoBtn.addEventListener('click', closeLoModal);
  closeLoFooterBtn.addEventListener('click', closeLoModal);

  loModal.addEventListener('click', (e) => {
    if (e.target === loModal) closeLoModal();
  });

  document.querySelectorAll('[data-jump-close]').forEach((card) => {
    card.addEventListener('click', () => {
      const targetChapter = card.dataset.jumpChapter;
      const targetSlide = Number(card.dataset.jumpClose);
      closeLoModal();
      if (targetChapter && targetChapter !== currentChapter) {
        goToChapter(targetChapter, targetSlide);
      } else {
        goToSlide(targetSlide);
      }
    });
  });

  /* ================= ENERGY SLIDE 2: INTERACTIVE ATP / ADP / AMP EXPLORER ================= */
  const atpStateMeta = {
    ATP: {
      banner: 'ATP (Adenosine Triphosphate) \u2014 Full Structure: Adenine + Ribose + 3 Phosphate Groups',
      detail: '<strong>Full ATP Structure:</strong> Removing 1 phosphate group (ATP + H<sub>2</sub>O &rarr; ADP + P<sub>i</sub>) releases <strong>30.5 kJ mol<sup>&minus;1</sup></strong> of energy.',
      phosphates: 3,
      bracket: 'bracketATP',
      cleavageX: 272,
      badgeTitle: '',
      badgeVal: ''
    },
    ADP: {
      banner: 'ADP (Adenosine Diphosphate) \u2014 1 Phosphate Removed \u2192 30.5 kJ mol\u207b\u00b9 Released',
      detail: '<strong>ATP &rarr; ADP:</strong> ATP + H<sub>2</sub>O &rarr; ADP + P<sub>i</sub> releases <strong>30.5 kJ mol<sup>&minus;1</sup></strong> when 1 terminal phosphate group is removed.',
      phosphates: 2,
      bracket: 'bracketADP',
      cleavageX: 266,
      badgeTitle: '1 Phosphate Removed (ATP \u2192 ADP)',
      badgeVal: '30.5 kJ mol\u207b\u00b9 released'
    },
    AMP: {
      banner: 'AMP (Adenosine Monophosphate) \u2014 Another Phosphate Removed \u2192 30.5 kJ mol\u207b\u00b9 Released (61.0 Total)',
      detail: '<strong>ADP &rarr; AMP:</strong> Removing 1 phosphate from ADP releases another <strong>30.5 kJ mol<sup>&minus;1</sup></strong> (total ATP &rarr; AMP = <strong>61.0 kJ mol<sup>&minus;1</sup></strong>).',
      phosphates: 1,
      bracket: 'bracketAMP',
      cleavageX: 382,
      badgeTitle: 'ADP \u2192 AMP (\u22121 P\u1d62) | ATP \u2192 AMP (\u22122 P\u1d62)',
      badgeVal: '30.5 kJ mol\u207b\u00b9 per P\u1d62 (61.0 total)'
    }
  };

  function setAtpState(stateKey) {
    const info = atpStateMeta[stateKey];
    if (!info) return;

    document.querySelectorAll('#atpStateControls [data-atp-state]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.atpState === stateKey);
    });

    const bannerEl = document.getElementById('atpBannerText');
    const detailEl = document.getElementById('atpReactionDetail');
    if (bannerEl) bannerEl.textContent = info.banner;
    if (detailEl) detailEl.innerHTML = info.detail;

    const p2 = document.getElementById('chemP2Group');
    const p3 = document.getElementById('chemP3Group');
    const bondOb1P2 = document.getElementById('bondOb1P2');
    const bondOb2P3 = document.getElementById('bondOb2P3');
    const chargeOb1 = document.getElementById('chargeOb1');
    const chargeOb2 = document.getElementById('chargeOb2');
    const capOH2 = document.getElementById('capOH2');
    const capBond2 = document.getElementById('capBond2');
    const capOH3 = document.getElementById('capOH3');
    const capBond3 = document.getElementById('capBond3');
    const callout = document.getElementById('hydrolysisEnergyCallout');
    const cleavageLine = document.getElementById('cleavageLine');
    const badgeTitle = document.getElementById('energyBadgeTitle');
    const badgeVal = document.getElementById('energyBadgeVal');

    if (stateKey === 'ATP') {
      if (p3) { p3.style.transform = 'translateX(0px)'; p3.style.opacity = '1'; }
      if (p2) { p2.style.transform = 'translateX(0px)'; p2.style.opacity = '1'; }
      if (bondOb2P3) bondOb2P3.style.opacity = '1';
      if (bondOb1P2) bondOb1P2.style.opacity = '1';
      if (chargeOb2) chargeOb2.setAttribute('opacity', '0');
      if (chargeOb1) chargeOb1.setAttribute('opacity', '0');
      if (capOH3) capOH3.setAttribute('opacity', '0');
      if (capBond3) capBond3.setAttribute('opacity', '0');
      if (capOH2) capOH2.setAttribute('opacity', '0');
      if (capBond2) capBond2.setAttribute('opacity', '0');
      if (callout) callout.setAttribute('opacity', '0');
    } else if (stateKey === 'ADP') {
      // Cleave 3rd phosphate to the left as free inorganic phosphate (Pi)
      if (p3) { p3.style.transform = 'translateX(-118px)'; p3.style.opacity = '0.88'; }
      if (p2) { p2.style.transform = 'translateX(0px)'; p2.style.opacity = '1'; }
      if (bondOb2P3) bondOb2P3.style.opacity = '0';
      if (bondOb1P2) bondOb1P2.style.opacity = '1';
      if (chargeOb2) chargeOb2.setAttribute('opacity', '1');
      if (chargeOb1) chargeOb1.setAttribute('opacity', '0');
      if (capOH3) capOH3.setAttribute('opacity', '1');
      if (capBond3) capBond3.setAttribute('opacity', '1');
      if (capOH2) capOH2.setAttribute('opacity', '0');
      if (capBond2) capBond2.setAttribute('opacity', '0');
      if (cleavageLine) {
        cleavageLine.setAttribute('x1', '224');
        cleavageLine.setAttribute('x2', '224');
      }
      if (badgeTitle) badgeTitle.textContent = info.badgeTitle;
      if (badgeVal) badgeVal.textContent = info.badgeVal;
      if (callout) callout.setAttribute('opacity', '1');
    } else if (stateKey === 'AMP') {
      // Cleave both 3rd and 2nd phosphates to the left
      if (p3) { p3.style.transform = 'translateX(-146px)'; p3.style.opacity = '0.52'; }
      if (p2) { p2.style.transform = 'translateX(-124px)'; p2.style.opacity = '0.88'; }
      if (bondOb2P3) bondOb2P3.style.opacity = '0';
      if (bondOb1P2) bondOb1P2.style.opacity = '0';
      if (chargeOb2) chargeOb2.setAttribute('opacity', '1');
      if (chargeOb1) chargeOb1.setAttribute('opacity', '1');
      if (capOH3) capOH3.setAttribute('opacity', '1');
      if (capBond3) capBond3.setAttribute('opacity', '1');
      if (capOH2) capOH2.setAttribute('opacity', '1');
      if (capBond2) capBond2.setAttribute('opacity', '1');
      if (cleavageLine) {
        cleavageLine.setAttribute('x1', '334');
        cleavageLine.setAttribute('x2', '334');
      }
      if (badgeTitle) badgeTitle.textContent = info.badgeTitle;
      if (badgeVal) badgeVal.textContent = info.badgeVal;
      if (callout) callout.setAttribute('opacity', '1');
    }

    ['bracketATP', 'bracketADP', 'bracketAMP', 'bracketAdenosine'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('dimmed', id !== info.bracket);
    });
  }

  function initEnergyAtpExplorer() {
    document.querySelectorAll('#atpStateControls [data-atp-state]').forEach((btn) => {
      btn.addEventListener('click', () => setAtpState(btn.dataset.atpState));
    });

    [['bracketATP', 'ATP'], ['bracketADP', 'ADP'], ['bracketAMP', 'AMP']].forEach(([id, st]) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => setAtpState(st));
      }
    });

    setAtpState('ATP');
  }

  /* ================= HELPER: CREATIVE ATP MOLECULE & HYDROLYSIS DRAG BUILDER ================= */
  function buildAtpDragBuilder({ containerId, scoreId }) {
    const container = document.getElementById(containerId);
    const scoreEl = document.getElementById(scoreId);
    if (!container || !scoreEl) return () => {};

    const slotsDef = [
      { id: 'p3', group: 'structure', label: 'Outer Phosphate (γ)', acceptType: 'phosphate', explain: 'Third terminal phosphate group (removed first to form ADP).' },
      { id: 'p2', group: 'structure', label: 'Middle Phosphate (β)', acceptType: 'phosphate', explain: 'Second phosphate group (removed to form AMP).' },
      { id: 'p1', group: 'structure', label: 'Inner Phosphate (α)', acceptType: 'phosphate', explain: 'First phosphate group attached to ribose.' },
      { id: 'sugar', group: 'structure', label: 'Pentose Sugar', acceptType: 'ribose', explain: 'Ribose (5-carbon pentose sugar, not deoxyribose).' },
      { id: 'base', group: 'structure', label: 'Nitrogenous Base', acceptType: 'adenine', explain: 'Adenine (purine base — together with ribose it forms adenosine).' },
      { id: 'e1', group: 'energy', label: 'ATP → ADP + Pᵢ', acceptType: 'e305', explain: 'Hydrolysis of the outermost phosphate releases 30.5 kJ mol⁻¹.' },
      { id: 'e2', group: 'energy', label: 'ADP → AMP + Pᵢ', acceptType: 'e305', explain: 'Hydrolysis of the second phosphate also releases 30.5 kJ mol⁻¹.' },
      { id: 'e3', group: 'energy', label: 'AMP → Adenosine + Pᵢ', acceptType: 'e142', explain: 'Hydrolysis of the last phosphate releases only 14.2 kJ mol⁻¹.' }
    ];

    const initialTiles = [
      { id: 't-adn', text: 'Adenine', type: 'adenine', kind: 'mol' },
      { id: 't-rib', text: 'Ribose', type: 'ribose', kind: 'mol' },
      { id: 't-p1', text: 'Phosphate (Pᵢ)', type: 'phosphate', kind: 'mol' },
      { id: 't-p2', text: 'Phosphate (Pᵢ)', type: 'phosphate', kind: 'mol' },
      { id: 't-p3', text: 'Phosphate (Pᵢ)', type: 'phosphate', kind: 'mol' },
      { id: 't-deox', text: 'Deoxyribose', type: 'deoxyribose', kind: 'mol' },
      { id: 't-thy', text: 'Thymine', type: 'thymine', kind: 'mol' },
      { id: 't-305a', text: '30.5 kJ mol⁻¹', type: 'e305', kind: 'eng' },
      { id: 't-305b', text: '30.5 kJ mol⁻¹', type: 'e305', kind: 'eng' },
      { id: 't-142', text: '14.2 kJ mol⁻¹', type: 'e142', kind: 'eng' },
      { id: 't-180', text: '18.0 kJ mol⁻¹', type: 'e180', kind: 'eng' }
    ];

    function render() {
      let draggedTileId = null;
      let selectedTileId = null;
      let checked = false;
      const slotMap = {}; // slotId -> tileId
      slotsDef.forEach((s) => {
        slotMap[s.id] = null;
      });

      // Shuffle tiles slightly each reset for fresh practice
      const tiles = [...initialTiles].sort(() => Math.random() - 0.5);

      scoreEl.textContent = `0 / ${slotsDef.length}`;
      container.innerHTML = '';

      // 1. Tile Bank
      const bank = document.createElement('div');
      bank.className = 'atp-tile-bank';
      bank.addEventListener('dragover', (e) => {
        if (checked) return;
        e.preventDefault();
        bank.classList.add('drag-over');
      });
      bank.addEventListener('dragleave', () => bank.classList.remove('drag-over'));
      bank.addEventListener('drop', (e) => {
        e.preventDefault();
        bank.classList.remove('drag-over');
        if (checked || !draggedTileId) return;
        Object.keys(slotMap).forEach((k) => {
          if (slotMap[k] === draggedTileId) slotMap[k] = null;
        });
        draggedTileId = null;
        selectedTileId = null;
        syncDom();
      });
      bank.addEventListener('click', (e) => {
        if (checked || !selectedTileId || e.target.closest('.atp-tile')) return;
        Object.keys(slotMap).forEach((k) => {
          if (slotMap[k] === selectedTileId) slotMap[k] = null;
        });
        selectedTileId = null;
        syncDom();
      });

      // 2. Blueprint Area (Structure Row + Brackets + Energy Row)
      const blueprint = document.createElement('div');
      blueprint.className = 'atp-blueprint';

      const structTitle = document.createElement('div');
      structTitle.className = 'atp-bp-section-title';
      structTitle.textContent = '1. Drag the Correct Building Blocks onto the Blank ATP Structure';
      blueprint.appendChild(structTitle);

      const structCanvas = document.createElement('div');
      structCanvas.className = 'atp-struct-canvas';

      // Blank chemical structure matching Slide 3 (dashed skeleton without labels)
      structCanvas.innerHTML = `
        <svg viewBox="0 0 800 285" class="atp-blank-svg" aria-hidden="true">
          <!-- Adenine (blank purine fused ring) -->
          <g class="bp-skel" data-skel="base">
            <line x1="612" y1="51" x2="612" y2="31" />
            <circle cx="612" cy="21" r="7" />
            <line x1="612" y1="51" x2="584" y2="67" />
            <line x1="584" y1="67" x2="584" y2="99" />
            <line x1="584" y1="99" x2="612" y2="115" />
            <line x1="612" y1="115" x2="640" y2="99" />
            <line x1="640" y1="99" x2="640" y2="67" />
            <line x1="640" y1="67" x2="612" y2="51" />
            <line x1="640" y1="67" x2="670" y2="57" />
            <line x1="670" y1="57" x2="689" y2="83" />
            <line x1="689" y1="83" x2="670" y2="109" />
            <line x1="670" y1="109" x2="640" y2="99" />
          </g>
          <!-- Glycosidic bond -->
          <line x1="670" y1="109" x2="670" y2="188" class="bp-bond-line" />
          <!-- Ribose (blank pentose ring) -->
          <g class="bp-skel" data-skel="sugar">
            <line x1="611" y1="152" x2="670" y2="188" />
            <line x1="611" y1="152" x2="552" y2="188" />
            <line x1="670" y1="188" x2="647" y2="234" />
            <line x1="647" y1="234" x2="575" y2="234" />
            <line x1="575" y1="234" x2="552" y2="188" />
            <circle cx="611" cy="152" r="7" />
            <line x1="575" y1="234" x2="575" y2="258" />
            <line x1="647" y1="234" x2="647" y2="258" />
            <line x1="552" y1="188" x2="552" y2="144" />
          </g>
          <!-- 5' Ester bond -->
          <line x1="552" y1="144" x2="482" y2="144" class="bp-bond-line" />
          <!-- Inner Phosphate (alpha) -->
          <g class="bp-skel" data-skel="p1">
            <line x1="482" y1="144" x2="430" y2="144" />
            <circle cx="430" cy="144" r="10" />
            <line x1="427" y1="134" x2="427" y2="104" />
            <line x1="433" y1="134" x2="433" y2="104" />
            <line x1="430" y1="154" x2="430" y2="184" />
            <line x1="420" y1="144" x2="366" y2="144" />
          </g>
          <!-- Middle Phosphate (beta) -->
          <g class="bp-skel" data-skel="p2">
            <line x1="366" y1="144" x2="294" y2="144" />
            <circle cx="294" cy="144" r="10" />
            <line x1="291" y1="134" x2="291" y2="104" />
            <line x1="297" y1="134" x2="297" y2="104" />
            <line x1="294" y1="154" x2="294" y2="184" />
            <line x1="284" y1="144" x2="230" y2="144" />
          </g>
          <!-- Outer Phosphate (gamma) -->
          <g class="bp-skel" data-skel="p3">
            <line x1="230" y1="144" x2="158" y2="144" />
            <circle cx="158" cy="144" r="10" />
            <line x1="155" y1="134" x2="155" y2="104" />
            <line x1="161" y1="134" x2="161" y2="104" />
            <line x1="158" y1="154" x2="158" y2="184" />
            <line x1="148" y1="144" x2="96" y2="144" />
          </g>
        </svg>
      `;

      const slotEls = {};
      slotsDef
        .filter((s) => s.group === 'structure')
        .forEach((s) => {
          const slot = createSlotEl(s);
          slot.classList.add(`pos-${s.id}`);
          slotEls[s.id] = slot;
          structCanvas.appendChild(slot);
        });
      blueprint.appendChild(structCanvas);

      // Visual Bracket Legend (AMP / ADP / ATP / Adenosine)
      const bracketBar = document.createElement('div');
      bracketBar.className = 'atp-bracket-bar';
      bracketBar.innerHTML = `
        <span class="bp-tag amp">AMP (1 Pᵢ + Adenosine)</span>
        <span class="bp-tag adp">ADP (2 Pᵢ + Adenosine)</span>
        <span class="bp-tag atp">ATP (3 Pᵢ + Adenosine)</span>
        <span class="bp-tag ado">Adenosine = Ribose + Adenine</span>
      `;
      blueprint.appendChild(bracketBar);

      const engTitle = document.createElement('div');
      engTitle.className = 'atp-bp-section-title';
      engTitle.style.marginTop = '8px';
      engTitle.textContent = '2. Match Energy Released per Hydrolysis Step';
      blueprint.appendChild(engTitle);

      const engRow = document.createElement('div');
      engRow.className = 'atp-energy-row';
      slotsDef
        .filter((s) => s.group === 'energy')
        .forEach((s) => {
          const slot = createSlotEl(s);
          slotEls[s.id] = slot;
          engRow.appendChild(slot);
        });
      blueprint.appendChild(engRow);

      // 3. Check & Retry Bar
      const checkBar = document.createElement('div');
      checkBar.className = 'drag-check-bar';

      const statusText = document.createElement('span');
      statusText.className = 'drag-status-text';

      const actionsGroup = document.createElement('div');
      actionsGroup.className = 'drag-actions-group';

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'drag-retry-btn';
      retryBtn.innerHTML = '&#8635; Retry';
      retryBtn.addEventListener('click', () => render());

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'drag-check-btn';
      checkBtn.textContent = 'Check';
      checkBtn.disabled = true;

      checkBtn.addEventListener('click', () => {
        if (checked) return;
        const allFilled = slotsDef.every((s) => slotMap[s.id] !== null);
        if (!allFilled) return;
        checked = true;
        selectedTileId = null;

        let score = 0;
        slotsDef.forEach((s) => {
          const tile = tiles.find((t) => t.id === slotMap[s.id]);
          if (tile && tile.type === s.acceptType) score += 1;
        });

        scoreEl.textContent = `${score} / ${slotsDef.length}`;
        statusText.textContent =
          score === slotsDef.length
            ? `Perfect! All ${slotsDef.length} ATP components and hydrolysis values matched.`
            : `You got ${score} out of ${slotsDef.length} correct. Review the feedback or press Retry.`;
        statusText.style.color = score === slotsDef.length ? 'var(--green)' : 'var(--magenta)';
        checkBtn.disabled = true;
        syncDom();
      });

      actionsGroup.appendChild(retryBtn);
      actionsGroup.appendChild(checkBtn);
      checkBar.appendChild(statusText);
      checkBar.appendChild(actionsGroup);

      const split = document.createElement('div');
      split.className = 'diagram-ex-split';

      const stage = document.createElement('div');
      stage.className = 'diagram-ex-stage atp-ex-stage';
      stage.appendChild(blueprint);

      const panel = document.createElement('aside');
      panel.className = 'diagram-ex-panel';
      const panelHead = document.createElement('div');
      panelHead.className = 'diagram-ex-panel-head';
      panelHead.innerHTML = '<h4>Build ATP &amp; Match Energy</h4>';
      const panelScore = document.createElement('span');
      panelScore.className = 'stage-pill blue';
      panelScore.textContent = scoreEl.textContent;
      panelHead.appendChild(panelScore);

      const panelHint = document.createElement('p');
      panelHint.className = 'diagram-ex-panel-hint';
      panelHint.innerHTML = 'Drag or tap blocks onto the <strong>ATP blueprint</strong> and match each <strong>hydrolysis energy</strong> (ignore distractors).';

      checkBtn.addEventListener('click', () => {
        panelScore.textContent = scoreEl.textContent;
      });

      panel.appendChild(panelHead);
      panel.appendChild(panelHint);
      panel.appendChild(bank);
      panel.appendChild(checkBar);

      split.appendChild(stage);
      split.appendChild(panel);
      container.appendChild(split);

      function createSlotEl(slotDef) {
        const slot = document.createElement('div');
        slot.className = `atp-slot ${slotDef.group === 'energy' ? 'energy-slot' : 'struct-slot'}`;
        slot.dataset.slotId = slotDef.id;

        slot.addEventListener('dragover', (e) => {
          if (checked) return;
          e.preventDefault();
          slot.classList.add('drag-over');
        });
        slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
        slot.addEventListener('drop', (e) => {
          e.preventDefault();
          slot.classList.remove('drag-over');
          if (checked || !draggedTileId) return;
          assignTileToSlot(draggedTileId, slotDef.id);
          draggedTileId = null;
          selectedTileId = null;
          syncDom();
        });
        slot.addEventListener('click', (e) => {
          if (checked || !selectedTileId) return;
          if (e.target.closest('.atp-tile') && slotMap[slotDef.id] === selectedTileId) return;
          assignTileToSlot(selectedTileId, slotDef.id);
          selectedTileId = null;
          syncDom();
        });
        return slot;
      }

      function assignTileToSlot(tileId, targetSlotId) {
        Object.keys(slotMap).forEach((k) => {
          if (slotMap[k] === tileId) slotMap[k] = null;
        });
        slotMap[targetSlotId] = tileId;
      }

      function makeTileEl(tile) {
        const el = document.createElement('div');
        el.className = `atp-tile kind-${tile.kind}`;
        el.textContent = tile.text;
        el.draggable = !checked;
        if (selectedTileId === tile.id && !checked) el.classList.add('selected');

        if (!checked) {
          el.addEventListener('dragstart', () => {
            draggedTileId = tile.id;
            el.classList.add('dragging');
          });
          el.addEventListener('dragend', () => el.classList.remove('dragging'));
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedTileId = selectedTileId === tile.id ? null : tile.id;
            syncDom();
          });
        }
        return el;
      }

      function syncDom() {
        bank.innerHTML = '';
        const usedIds = new Set(Object.values(slotMap).filter(Boolean));
        tiles.forEach((t) => {
          if (!usedIds.has(t.id)) {
            bank.appendChild(makeTileEl(t));
          }
        });
        if (bank.children.length === 0) {
          const msg = document.createElement('span');
          msg.className = 'drag-bank-empty';
          msg.textContent = 'All tiles placed!';
          bank.appendChild(msg);
        }

        let filledCount = 0;
        slotsDef.forEach((s) => {
          const slotEl = slotEls[s.id];
          slotEl.innerHTML = '';
          slotEl.classList.remove('graded-correct', 'graded-wrong');

          const skel = blueprint.querySelector(`[data-skel="${s.id}"]`);
          if (skel) skel.classList.remove('filled', 'ok', 'bad');

          const lbl = document.createElement('div');
          lbl.className = 'atp-slot-label';
          lbl.textContent = s.label;
          slotEl.appendChild(lbl);

          const tid = slotMap[s.id];
          if (tid) {
            filledCount += 1;
            if (skel) skel.classList.add('filled');
            const tile = tiles.find((t) => t.id === tid);
            const tileEl = makeTileEl(tile);
            slotEl.appendChild(tileEl);

            if (checked) {
              const ok = tile.type === s.acceptType;
              slotEl.classList.add(ok ? 'graded-correct' : 'graded-wrong');
              if (skel) skel.classList.add(ok ? 'ok' : 'bad');
              const fb = document.createElement('div');
              fb.className = 'atp-slot-fb';
              fb.textContent = ok ? `\u2713 ${s.explain}` : `\u2717 ${s.explain}`;
              slotEl.appendChild(fb);
            }
          } else {
            const ph = document.createElement('div');
            ph.className = 'atp-slot-placeholder';
            ph.textContent = 'Drop here';
            slotEl.appendChild(ph);
          }
        });

        if (!checked) {
          const ready = filledCount === slotsDef.length;
          checkBtn.disabled = !ready;
          statusText.style.color = 'var(--text-secondary)';
          statusText.textContent = ready
            ? 'All 8 slots filled — press Check to grade!'
            : `Filled ${filledCount} of ${slotsDef.length} slots (ignore distractor tiles).`;
        }
      }

      syncDom();
    }

    render();
    return render;
  }

  /* ================= HELPER: MITOCHONDRION TEM DIAGRAM LABELLER ================= */
  function buildMitoDiagramLabeler({ containerId, scoreId, resolveAsset }) {
    const temImgUrl = resolveAsset ? resolveAsset('assets/mitochondrion_tem.png') : 'mitochondrion_tem.png';
    const container = document.getElementById(containerId);
    const scoreEl = document.getElementById(scoreId);
    if (!container || !scoreEl) return () => {};

    const slotsDef = [
      {
        id: 'outer',
        num: 1,
        accept: 'outer',
        correctLabel: 'Outer Membrane (smooth)',
        explain: 'Smooth outer envelope, permeable to small molecules (pyruvate, O₂, CO₂, ATP).'
      },
      {
        id: 'inner',
        num: 2,
        accept: 'inner',
        correctLabel: 'Inner Membrane (cristae)',
        explain: 'Deeply folded cristae giving large surface area for ETC carriers & ATP synthase.'
      },
      {
        id: 'ims',
        num: 3,
        accept: 'ims',
        correctLabel: 'Intermembrane Space',
        explain: 'Narrow space between membranes where pumped H⁺ ions accumulate (low pH).'
      },
      {
        id: 'matrix',
        num: 4,
        accept: 'matrix',
        correctLabel: 'Mitochondrial Matrix',
        explain: 'Fluid interior containing Krebs/link enzymes, 70S ribosomes, and circular DNA.'
      }
    ];

    const baseTiles = [
      { id: 'mito-outer', text: 'Outer Membrane (smooth)', type: 'outer', kind: 'mol' },
      { id: 'mito-inner', text: 'Inner Membrane (cristae)', type: 'inner', kind: 'eng' },
      { id: 'mito-ims', text: 'Intermembrane Space', type: 'ims', kind: 'mol' },
      { id: 'mito-matrix', text: 'Mitochondrial Matrix', type: 'matrix', kind: 'eng' },
      { id: 'mito-dist1', text: 'Cytoplasm (Cytosol)', type: 'dist1', kind: 'mol' },
      { id: 'mito-dist2', text: 'Cell Surface Membrane', type: 'dist2', kind: 'eng' }
    ];

    function render() {
      let draggedId = null;
      let selectedId = null;
      let checked = false;
      const placed = {};
      slotsDef.forEach((s) => { placed[s.id] = null; });
      const tiles = [...baseTiles].sort(() => Math.random() - 0.5);

      scoreEl.textContent = `0 / ${slotsDef.length}`;
      container.innerHTML = '';

      const bank = document.createElement('div');
      bank.className = 'atp-tile-bank';
      bank.addEventListener('dragover', (e) => {
        if (!checked) {
          e.preventDefault();
          bank.classList.add('drag-over');
        }
      });
      bank.addEventListener('dragleave', () => bank.classList.remove('drag-over'));
      bank.addEventListener('drop', (e) => {
        e.preventDefault();
        bank.classList.remove('drag-over');
        if (checked || !draggedId) return;
        Object.keys(placed).forEach((k) => { if (placed[k] === draggedId) placed[k] = null; });
        draggedId = null;
        selectedId = null;
        sync();
      });
      bank.addEventListener('click', (e) => {
        if (checked || !selectedId || e.target.closest('.atp-tile')) return;
        Object.keys(placed).forEach((k) => { if (placed[k] === selectedId) placed[k] = null; });
        selectedId = null;
        sync();
      });

      const canvas = document.createElement('div');
      canvas.className = 'mito-ex-canvas';
      canvas.innerHTML = `
        <svg viewBox="0 0 820 450" role="img" aria-label="Unlabelled transmission electron micrograph of a mitochondrion with four numbered target pointers">
          <defs>
            <clipPath id="mitoPracticeTemClip">
              <rect x="6" y="6" width="808" height="438" rx="12" />
            </clipPath>
          </defs>
          <g clip-path="url(#mitoPracticeTemClip)">
            <image href="${escapeHtml(temImgUrl)}" x="6" y="6" width="808" height="438" preserveAspectRatio="xMidYMid slice" />
          </g>
          <rect x="6" y="6" width="808" height="438" rx="12" fill="none" stroke="#c5d9e8" stroke-width="2" />

          <!-- Pointer 1: Outer Membrane -->
          <line x1="205" y1="68" x2="300" y2="134" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" />
          <line x1="205" y1="68" x2="300" y2="134" stroke="#248a62" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="300" cy="134" r="5" fill="#248a62" stroke="#ffffff" stroke-width="1.8" />

          <!-- Pointer 2: Inner Membrane (Cristae) -->
          <line x1="600" y1="68" x2="480" y2="152" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" />
          <line x1="600" y1="68" x2="480" y2="152" stroke="#b8296b" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="480" cy="152" r="5" fill="#b8296b" stroke="#ffffff" stroke-width="1.8" />

          <!-- Pointer 3: Intermembrane Space -->
          <line x1="255" y1="388" x2="378" y2="345" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" />
          <line x1="255" y1="388" x2="378" y2="345" stroke="#20719c" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="378" cy="345" r="5" fill="#20719c" stroke="#ffffff" stroke-width="1.8" />

          <!-- Pointer 4: Mitochondrial Matrix -->
          <line x1="560" y1="388" x2="496" y2="252" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" />
          <line x1="560" y1="388" x2="496" y2="252" stroke="#c99700" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="496" cy="252" r="5" fill="#c99700" stroke="#ffffff" stroke-width="1.8" />

          <!-- Scale bar & TEM magnification badge -->
          <rect x="692" y="388" width="104" height="38" rx="8" fill="#0c354d" opacity="0.92" />
          <line x1="708" y1="403" x2="780" y2="403" stroke="#ffffff" stroke-width="2.6" />
          <line x1="708" y1="399" x2="708" y2="407" stroke="#ffffff" stroke-width="2" />
          <line x1="780" y1="399" x2="780" y2="407" stroke="#ffffff" stroke-width="2" />
          <text x="744" y="419" text-anchor="middle" font-size="10" font-weight="800" fill="#fff5bf">0.5 &mu;m &bull; &times;15 000</text>
        </svg>
      `;

      const slotEls = {};
      slotsDef.forEach((s) => {
        const el = document.createElement('div');
        el.className = `mito-ex-slot pos-${s.id}`;
        el.addEventListener('dragover', (e) => {
          if (!checked) {
            e.preventDefault();
            el.classList.add('drag-over');
          }
        });
        el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
        el.addEventListener('drop', (e) => {
          e.preventDefault();
          el.classList.remove('drag-over');
          if (checked || !draggedId) return;
          Object.keys(placed).forEach((k) => { if (placed[k] === draggedId) placed[k] = null; });
          placed[s.id] = draggedId;
          draggedId = null;
          selectedId = null;
          sync();
        });
        el.addEventListener('click', (e) => {
          if (checked || !selectedId) return;
          if (e.target.closest('.atp-tile') && placed[s.id] === selectedId) return;
          Object.keys(placed).forEach((k) => { if (placed[k] === selectedId) placed[k] = null; });
          placed[s.id] = selectedId;
          selectedId = null;
          sync();
        });
        slotEls[s.id] = el;
        canvas.appendChild(el);
      });

      const bar = document.createElement('div');
      bar.className = 'drag-check-bar';
      const status = document.createElement('span');
      status.className = 'drag-status-text';
      const actions = document.createElement('div');
      actions.className = 'drag-actions-group';

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'drag-retry-btn';
      retryBtn.innerHTML = '&#8635; Retry';
      retryBtn.addEventListener('click', () => render());

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'drag-check-btn';
      checkBtn.textContent = 'Check';
      checkBtn.disabled = true;
      checkBtn.addEventListener('click', () => {
        if (checked || slotsDef.some((s) => !placed[s.id])) return;
        checked = true;
        selectedId = null;
        let sc = 0;
        slotsDef.forEach((s) => {
          const tile = tiles.find((t) => t.id === placed[s.id]);
          if (tile && tile.type === s.accept) sc += 1;
        });
        scoreEl.textContent = `${sc} / ${slotsDef.length}`;
        status.textContent =
          sc === slotsDef.length
            ? `All ${slotsDef.length} mitochondrion labels correct! Great job.`
            : `Score: ${sc} / ${slotsDef.length}. Review the highlighted labels or press Retry.`;
        status.style.color = sc === slotsDef.length ? 'var(--green)' : 'var(--magenta)';
        checkBtn.disabled = true;
        sync();
      });

      actions.appendChild(retryBtn);
      actions.appendChild(checkBtn);
      bar.appendChild(status);
      bar.appendChild(actions);

      const split = document.createElement('div');
      split.className = 'diagram-ex-split';

      const stage = document.createElement('div');
      stage.className = 'diagram-ex-stage';
      stage.appendChild(canvas);

      const panel = document.createElement('aside');
      panel.className = 'diagram-ex-panel';
      const panelHead = document.createElement('div');
      panelHead.className = 'diagram-ex-panel-head';
      panelHead.innerHTML = '<h4>Label the Mitochondrion (TEM)</h4>';
      const panelScore = document.createElement('span');
      panelScore.className = 'stage-pill green';
      panelScore.textContent = scoreEl.textContent;
      panelHead.appendChild(panelScore);
      const panelHint = document.createElement('p');
      panelHint.className = 'diagram-ex-panel-hint';
      panelHint.innerHTML = 'Drag each label onto the micrograph (or tap a label, then tap a target; ignore 2 distractors). Press <strong>Check</strong> when all 4 are placed.';

      const origCheck = checkBtn.onclick;
      checkBtn.addEventListener('click', () => {
        panelScore.textContent = scoreEl.textContent;
      });

      panel.appendChild(panelHead);
      panel.appendChild(panelHint);
      panel.appendChild(bank);
      panel.appendChild(bar);

      split.appendChild(stage);
      split.appendChild(panel);
      container.appendChild(split);

      function makeTile(tile) {
        const el = document.createElement('div');
        el.className = `atp-tile kind-${tile.kind}`;
        el.style.fontSize = '10.6px';
        el.style.padding = '3.5px 8px';
        el.textContent = tile.text;
        el.draggable = !checked;
        if (selectedId === tile.id && !checked) el.classList.add('selected');
        if (!checked) {
          el.addEventListener('dragstart', () => { draggedId = tile.id; el.classList.add('dragging'); });
          el.addEventListener('dragend', () => el.classList.remove('dragging'));
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedId = selectedId === tile.id ? null : tile.id;
            sync();
          });
        }
        return el;
      }

      function sync() {
        bank.innerHTML = '';
        const used = new Set(Object.values(placed).filter(Boolean));
        tiles.forEach((t) => { if (!used.has(t.id)) bank.appendChild(makeTile(t)); });

        let count = 0;
        slotsDef.forEach((s) => {
          const el = slotEls[s.id];
          el.innerHTML = '';
          el.classList.remove('graded-correct', 'graded-wrong');

          const head = document.createElement('div');
          head.className = 'mito-slot-head';
          const badge = document.createElement('span');
          badge.className = `mito-slot-num num-${s.num}`;
          badge.textContent = String(s.num);
          head.appendChild(badge);
          const cap = document.createElement('span');
          cap.textContent = placed[s.id] ? `Structure ${s.num}` : `Drop label ${s.num}`;
          head.appendChild(cap);
          el.appendChild(head);

          const tid = placed[s.id];
          if (tid) {
            count += 1;
            const tile = tiles.find((t) => t.id === tid);
            el.appendChild(makeTile(tile));
            if (checked) {
              const ok = tile.type === s.accept;
              el.classList.add(ok ? 'graded-correct' : 'graded-wrong');
              const fb = document.createElement('div');
              fb.className = 'atp-slot-fb';
              fb.style.fontSize = '9.2px';
              fb.textContent = ok
                ? `\u2713 ${s.explain}`
                : `\u2717 Answer: ${s.correctLabel}`;
              el.appendChild(fb);
            }
          }
        });

        if (!checked) {
          const ready = count === slotsDef.length;
          checkBtn.disabled = !ready;
          status.style.color = 'var(--text-secondary)';
          status.textContent = ready
            ? 'All 4 targets filled \u2014 press Check!'
            : `Placed ${count} of ${slotsDef.length} labels on the micrograph.`;
        }
      }

      sync();
    }

    render();
    return render;
  }

  /* ================= HELPER: 3-COLUMN DRAG-AND-DROP SORTER ================= */
  function buildDragSorter({ containerId, scoreId, items, choices }) {
    const container = document.getElementById(containerId);
    const scoreEl = document.getElementById(scoreId);
    if (!container || !scoreEl) return () => {};

    function render() {
      let draggedIdx = null;
      let selectedIdx = null;
      let checked = false;
      const placements = new Array(items.length).fill(null); // null = bank, 0/1/2 = column index

      scoreEl.textContent = `0 / ${items.length}`;
      container.innerHTML = '';

      const bank = document.createElement('div');
      bank.className = 'drag-bank';

      const colsRow = document.createElement('div');
      colsRow.className = 'drag-columns';

      const dropzones = [];
      choices.forEach((choiceTitle, colIdx) => {
        const col = document.createElement('div');
        col.className = `drag-column col-${colIdx}`;

        const header = document.createElement('div');
        header.className = 'drag-col-header';
        header.textContent = choiceTitle;
        col.appendChild(header);

        const dz = document.createElement('div');
        dz.className = 'drag-col-dropzone';
        col.appendChild(dz);

        col.addEventListener('dragover', (e) => {
          if (checked) return;
          e.preventDefault();
          col.classList.add('drag-over');
        });
        col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
        col.addEventListener('drop', (e) => {
          e.preventDefault();
          col.classList.remove('drag-over');
          if (checked || draggedIdx === null) return;
          placements[draggedIdx] = colIdx;
          draggedIdx = null;
          selectedIdx = null;
          syncDom();
        });

        col.addEventListener('click', (e) => {
          if (checked || selectedIdx === null) return;
          if (e.target.closest('.drag-card')) return;
          placements[selectedIdx] = colIdx;
          selectedIdx = null;
          syncDom();
        });

        dropzones.push(dz);
        colsRow.appendChild(col);
      });

      bank.addEventListener('dragover', (e) => {
        if (checked) return;
        e.preventDefault();
        bank.classList.add('drag-over');
      });
      bank.addEventListener('dragleave', () => bank.classList.remove('drag-over'));
      bank.addEventListener('drop', (e) => {
        e.preventDefault();
        bank.classList.remove('drag-over');
        if (checked || draggedIdx === null) return;
        placements[draggedIdx] = null;
        draggedIdx = null;
        selectedIdx = null;
        syncDom();
      });
      bank.addEventListener('click', (e) => {
        if (checked || selectedIdx === null) return;
        if (e.target.closest('.drag-card')) return;
        placements[selectedIdx] = null;
        selectedIdx = null;
        syncDom();
      });

      const checkBar = document.createElement('div');
      checkBar.className = 'drag-check-bar';

      const statusText = document.createElement('span');
      statusText.className = 'drag-status-text';

      const actionsGroup = document.createElement('div');
      actionsGroup.className = 'drag-actions-group';

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'drag-retry-btn';
      retryBtn.innerHTML = '&#8635; Retry';
      retryBtn.addEventListener('click', () => {
        render();
      });

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'drag-check-btn';
      checkBtn.textContent = 'Check';
      checkBtn.disabled = true;

      checkBtn.addEventListener('click', () => {
        if (checked || placements.some((p) => p === null)) return;
        checked = true;
        selectedIdx = null;
        let score = 0;
        items.forEach((item, idx) => {
          if (placements[idx] === item.ans) score += 1;
        });
        scoreEl.textContent = `${score} / ${items.length}`;
        statusText.textContent =
          score === items.length
            ? `All ${items.length} correct! Great job.`
            : `You got ${score} out of ${items.length} correct. Review the feedback or press Retry.`;
        statusText.style.color = score === items.length ? 'var(--green)' : 'var(--magenta)';
        checkBtn.disabled = true;
        syncDom();
      });

      actionsGroup.appendChild(retryBtn);
      actionsGroup.appendChild(checkBtn);
      checkBar.appendChild(statusText);
      checkBar.appendChild(actionsGroup);

      container.appendChild(bank);
      container.appendChild(colsRow);
      container.appendChild(checkBar);

      function syncDom() {
        bank.innerHTML = '';
        dropzones.forEach((dz) => {
          dz.innerHTML = '';
        });

        let placedCount = 0;
        items.forEach((item, idx) => {
          const card = document.createElement('div');
          card.className = 'drag-card';
          card.draggable = !checked;
          if (selectedIdx === idx && !checked) card.classList.add('selected');

          const textDiv = document.createElement('div');
          textDiv.textContent = item.prompt;
          card.appendChild(textDiv);

          if (checked) {
            const isCorrect = placements[idx] === item.ans;
            card.classList.add(isCorrect ? 'graded-correct' : 'graded-wrong');
            const fb = document.createElement('div');
            fb.className = 'drag-card-fb';
            fb.textContent = isCorrect
              ? `\u2713 ${item.explain}`
              : `\u2717 Correct column: ${choices[item.ans]} \u2014 ${item.explain}`;
            card.appendChild(fb);
          } else {
            card.addEventListener('dragstart', () => {
              draggedIdx = idx;
              card.classList.add('dragging');
            });
            card.addEventListener('dragend', () => {
              card.classList.remove('dragging');
            });
            card.addEventListener('click', (e) => {
              e.stopPropagation();
              selectedIdx = selectedIdx === idx ? null : idx;
              syncDom();
            });
          }

          if (placements[idx] === null) {
            bank.appendChild(card);
          } else {
            placedCount += 1;
            dropzones[placements[idx]].appendChild(card);
          }
        });

        if (bank.children.length === 0) {
          const emptyMsg = document.createElement('span');
          emptyMsg.className = 'drag-bank-empty';
          emptyMsg.textContent = checked
            ? 'All statements checked!'
            : 'All statements placed \u2014 press Check to grade!';
          bank.appendChild(emptyMsg);
        }

        if (!checked) {
          const allPlaced = placedCount === items.length && items.length > 0;
          checkBtn.disabled = !allPlaced;
          statusText.style.color = 'var(--text-secondary)';
          statusText.textContent = allPlaced
            ? `All ${items.length} statements placed. Ready to check!`
            : `Placed ${placedCount} of ${items.length} statements. Place all to enable Check.`;
        }
      }

      syncDom();
    }

    render();
    return render;
  }

  /* ================= HELPER: REUSABLE CLASSIFIER & QUIZ BUILDERS ================= */
  function buildClassifier({ containerId, scoreId, items, choices }) {
    const container = document.getElementById(containerId);
    const scoreEl = document.getElementById(scoreId);
    if (!container || !scoreEl) return () => {};

    function render() {
      let score = 0;
      scoreEl.textContent = `0 / ${items.length}`;
      container.innerHTML = '';

      items.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'classifier-row';

        const prompt = document.createElement('div');
        prompt.className = 'classifier-prompt';
        prompt.textContent = `${idx + 1}. ${item.prompt}`;
        row.appendChild(prompt);

        const btnWrap = document.createElement('div');
        btnWrap.className = 'classifier-btns';

        const fb = document.createElement('div');
        fb.className = 'classifier-fb';

        const opts = item.choices || choices;
        opts.forEach((choiceText, cIdx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'classifier-btn';
          btn.textContent = choiceText;
          btn.addEventListener('click', () => {
            Array.from(btnWrap.children).forEach((b, i) => {
              b.disabled = true;
              if (i === item.ans) b.classList.add('correct');
            });
            if (cIdx === item.ans) {
              score += 1;
              scoreEl.textContent = `${score} / ${items.length}`;
              row.classList.add('solved-correct');
              fb.style.color = 'var(--green)';
              fb.textContent = `\u2713 ${item.explain}`;
            } else {
              btn.classList.add('wrong');
              row.classList.add('solved-wrong');
              fb.style.color = 'var(--magenta)';
              fb.textContent = `Not quite \u2014 ${item.explain}`;
            }
          });
          btnWrap.appendChild(btn);
        });

        row.appendChild(btnWrap);
        row.appendChild(fb);
        container.appendChild(row);
      });
    }

    render();
    return render;
  }

  // Move the live quiz, preserving its CMS bank, element IDs and listeners.
  function separateQuiz(card, reset) {
    const source = card.closest('.slide');
    if (!source) return;
    let page = source;
    if (!source.hasAttribute('data-quiz-page')) {
      const paired = card.parentElement.matches('.practice-grid, [data-paired-practice]') &&
        card.parentElement.children.length > 1;
      if (!paired && !card.hasAttribute('data-separate-quiz')) return;
      page = document.createElement('section');
      page.className = 'slide';
      page.dataset.quizPage = '';
      if (source.dataset.cmsGenerated) page.dataset.cmsGenerated = 'true';
      const topic = source.dataset.title.replace(/^Practice:\s*/i, '').replace(/ & Quick Check$/, '');
      page.dataset.title = 'Quiz: ' + (card.dataset.quizTopic || topic);
      const toolbar = document.createElement('div');
      toolbar.className = 'slide-banner';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ctrl-btn';
      button.textContent = 'Reset quiz';
      toolbar.append(button);
      const grid = document.createElement('div');
      grid.className = 'practice-grid';
      grid.append(card);
      page.append(toolbar, grid);
      source.after(page);
      if (paired) {
        source.classList.add('single-practice');
        source.dataset.title = source.dataset.activityTitle || 'Practice: ' + topic;
        const heading = source.querySelector('.practice-head h3');
        if (heading) heading.textContent = heading.textContent.replace(/^Activity 1:\s*/, '');
      }
    }
    page.querySelector('.slide-banner button').onclick = reset;
  }

  function buildMcqQuiz({ counterId, questionId, optionsId, feedbackId, nextBtnId, bank }) {
    const counterEl = document.getElementById(counterId);
    const questionEl = document.getElementById(questionId);
    const optionsEl = document.getElementById(optionsId);
    const feedbackEl = document.getElementById(feedbackId);
    const nextEl = document.getElementById(nextBtnId);
    if (!counterEl || !questionEl || !optionsEl || !feedbackEl || !nextEl) return () => {};

    let idx = 0;

    function render() {
      const item = bank[idx];
      counterEl.textContent = `Q${idx + 1} / ${bank.length}`;
      questionEl.innerHTML = formatChemHtml(item.q);
      feedbackEl.textContent = 'Select an answer to check!';
      feedbackEl.style.color = 'var(--text-secondary)';
      optionsEl.innerHTML = '';

      item.options.forEach((optText, optIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt-btn';
        btn.innerHTML = formatChemHtml(optText);
        btn.addEventListener('click', () => {
          Array.from(optionsEl.children).forEach((b, i) => {
            b.disabled = true;
            if (i === item.ans) b.classList.add('correct');
          });
          if (optIdx === item.ans) {
            feedbackEl.innerHTML = formatChemHtml(item.explain);
            feedbackEl.style.color = 'var(--green)';
          } else {
            btn.classList.add('wrong');
            feedbackEl.innerHTML = `Not quite \u2014 ${formatChemHtml(item.explain)}`;
            feedbackEl.style.color = 'var(--magenta)';
          }
          window.dispatchEvent(
            new CustomEvent('myin:quizanswer', {
              detail: {
                counterId,
                chapterId: currentChapter,
                questionIndex: idx,
                totalQuestions: bank.length,
                isCorrect: optIdx === item.ans
              }
            })
          );
        });
        optionsEl.appendChild(btn);
      });
    }

    nextEl.onclick = () => {
      idx = (idx + 1) % bank.length;
      render();
    };

    render();
    const reset = () => {
      idx = 0;
      render();
    };
    const card = questionEl.closest('.practice-card');
    if (card) separateQuiz(card, reset);
    return reset;
  }

  /* ================= SUBSTRATES SLIDE 1: RQ CALCULATION EXERCISE ================= */
  function initRqExercise() {
    const container = document.getElementById('rqExerciseGrid');
    const scoreEl = document.getElementById('rqExerciseScore');
    const resetBtn = document.getElementById('resetRqExerciseBtn');
    if (!container || !scoreEl) return;

    // 6 fresh balanced equations (NONE repeated from the Slide 2 step-by-step examples!)
    const questions = [
      {
        title: 'Sucrose (Disaccharide)',
        prompt: 'Calculate the Respiratory Quotient (RQ) to 2 decimal places for the aerobic respiration of sucrose:',
        eqHtml: 'C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> + 12 O<sub>2</sub> &rarr; 12 CO<sub>2</sub> + 11 H<sub>2</sub>O',
        options: ['0.70', '0.92', '1.00', '1.09'],
        correctIdx: 2,
        co2: '12',
        o2: '12',
        rqStr: '1.00',
        note: 'RQ = 1.00 confirms a carbohydrate substrate (equal volumes of CO<sub>2</sub> produced and O<sub>2</sub> taken in).'
      },
      {
        title: 'Stearic Acid (Saturated Fatty Acid)',
        prompt: 'Calculate the Respiratory Quotient (RQ) to 2 decimal places for the complete oxidation of stearic acid:',
        eqHtml: 'C<sub>18</sub>H<sub>36</sub>O<sub>2</sub> + 26 O<sub>2</sub> &rarr; 18 CO<sub>2</sub> + 18 H<sub>2</sub>O',
        options: ['0.69', '0.78', '1.00', '1.44'],
        correctIdx: 0,
        co2: '18',
        o2: '26',
        rqStr: '0.69',
        note: 'RQ &asymp; 0.70 is characteristic of a lipid, which has a high H : O ratio and requires much more O<sub>2</sub>.'
      },
      {
        title: 'Tripalmitin (Triglyceride Lipid)',
        prompt: 'Calculate the Respiratory Quotient (RQ) to 2 decimal places for the aerobic respiration of tripalmitin:',
        eqHtml: '2 C<sub>51</sub>H<sub>98</sub>O<sub>6</sub> + 145 O<sub>2</sub> &rarr; 102 CO<sub>2</sub> + 98 H<sub>2</sub>O',
        options: ['0.68', '0.70', '0.96', '1.42'],
        correctIdx: 1,
        co2: '102',
        o2: '145',
        rqStr: '0.70',
        note: '102 &divide; 145 = 0.703 &rarr; 0.70 (2 d.p.), typical for a triglyceride lipid.'
      },
      {
        title: 'Alanine (Amino Acid / Protein)',
        prompt: 'Calculate the Respiratory Quotient (RQ) to 2 decimal places when alanine is respired (forming urea, CH<sub>4</sub>N<sub>2</sub>O):',
        eqHtml: '2 C<sub>3</sub>H<sub>7</sub>O<sub>2</sub>N + 6 O<sub>2</sub> &rarr; 5 CO<sub>2</sub> + 5 H<sub>2</sub>O + CH<sub>4</sub>N<sub>2</sub>O',
        options: ['0.70', '0.83', '1.00', '1.20'],
        correctIdx: 1,
        co2: '5',
        o2: '6',
        rqStr: '0.83',
        note: '5 &divide; 6 = 0.833 &rarr; 0.83 (2 d.p.), within the typical 0.8&ndash;0.9 range for proteins / amino acids.'
      },
      {
        title: 'Oxalic Acid (Organic Acid)',
        prompt: 'Calculate the Respiratory Quotient (RQ) to 2 decimal places for the oxidation of oxalic acid:',
        eqHtml: '2 C<sub>2</sub>H<sub>2</sub>O<sub>4</sub> + O<sub>2</sub> &rarr; 4 CO<sub>2</sub> + 2 H<sub>2</sub>O',
        options: ['0.25', '0.50', '2.00', '4.00'],
        correctIdx: 3,
        co2: '4',
        o2: '1',
        rqStr: '4.00',
        note: 'When no number is written in front of O<sub>2</sub>, the coefficient is 1. 4 &divide; 1 = 4.00 (oxygen-rich organic acid, RQ &gt; 1.0).'
      },
      {
        title: 'Germinating Seeds (Aerobic + Anaerobic)',
        prompt: 'Calculate the Respiratory Quotient (RQ) to 2 decimal places for germinating seeds undergoing both aerobic and anaerobic respiration:',
        eqHtml: '2 C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6 O<sub>2</sub> &rarr; 8 CO<sub>2</sub> + 6 H<sub>2</sub>O + 2 C<sub>2</sub>H<sub>5</sub>OH',
        options: ['0.75', '1.00', '1.33', '1.50'],
        correctIdx: 2,
        co2: '8',
        o2: '6',
        rqStr: '1.33',
        note: '8 &divide; 6 = 1.333 &rarr; 1.33 (2 d.p.). RQ &gt; 1.0 indicates extra CO<sub>2</sub> is released by anaerobic respiration without using O<sub>2</sub>.'
      }
    ];

    let curIdx = 0;
    let state = [];

    function resetState() {
      curIdx = 0;
      state = questions.map(() => ({ selected: null, checked: false, isCorrect: false, showCalc: false }));
      render();
    }

    function updateScore() {
      const score = state.filter((s) => s.checked && s.isCorrect).length;
      scoreEl.textContent = `${score} / ${questions.length}`;
    }

    function render() {
      updateScore();
      const q = questions[curIdx];
      const st = state[curIdx];
      const letters = ['A', 'B', 'C', 'D'];

      const dotsHtml = questions
        .map((_, i) => {
          const s = state[i];
          const cls = ['rq-q-pill'];
          if (i === curIdx) cls.push('current');
          if (s.checked) cls.push(s.isCorrect ? 'done-ok' : 'done-bad');
          return `<button type="button" class="${cls.join(' ')}" data-rq-jump="${i}">${i + 1}</button>`;
        })
        .join('');

      const optsHtml = q.options
        .map((opt, i) => {
          const cls = ['rq-mcq-opt'];
          if (st.selected === i) cls.push('selected');
          if (st.checked) {
            if (i === q.correctIdx) cls.push('correct');
            else if (st.selected === i) cls.push('wrong');
          }
          return `
            <button type="button" class="${cls.join(' ')}" data-rq-opt="${i}" ${st.checked ? 'disabled' : ''}>
              <span class="rq-opt-letter">${letters[i]}</span>
              <span class="rq-opt-val">RQ = ${opt}</span>
            </button>`;
        })
        .join('');

      const fbHtml = st.checked
        ? st.isCorrect
          ? `<div class="rq-mcq-fb ok">&#10003; Correct! RQ = <strong>${q.rqStr}</strong></div>`
          : `<div class="rq-mcq-fb bad">&#10007; Not quite &mdash; the correct answer is <strong>${letters[q.correctIdx]} (RQ = ${q.rqStr})</strong>. Click &ldquo;Show Calculation&rdquo; to see the steps.</div>`
        : `<div class="rq-mcq-fb">Select an option, then click <strong>Check Answer</strong>.</div>`;

      const calcHtml = st.showCalc
        ? `
          <div class="rq-calc-reveal">
            <div class="rq-calc-reveal-title">Worked Calculation</div>
            <div class="rq-calc-reveal-steps">
              <div><strong>1. Identify CO<sub>2</sub> produced (products):</strong> <span class="rq-val rq-val-co2">${q.co2}</span></div>
              <div><strong>2. Identify O<sub>2</sub> taken in (reactants):</strong> <span class="rq-val rq-val-o2">${q.o2}</span></div>
              <div><strong>3. Apply formula:</strong> <span class="rq-calc-line">RQ = CO<sub>2</sub> &divide; O<sub>2</sub> = ${q.co2} &divide; ${q.o2} = ${q.rqStr}</span></div>
              <div class="rq-calc-note">${q.note}</div>
            </div>
          </div>`
        : '';

      container.innerHTML = `
        <div class="rq-mcq-card">
          <div class="rq-mcq-top">
            <span class="stage-pill blue">Question ${curIdx + 1} of ${questions.length} &bull; ${escapeHtml(q.title)}</span>
            <div class="rq-q-pills">${dotsHtml}</div>
          </div>

          <p class="rq-mcq-prompt">${q.prompt}</p>
          <div class="rq-mcq-eq">${q.eqHtml}</div>

          <div class="rq-mcq-options">${optsHtml}</div>

          ${fbHtml}
          ${calcHtml}

          <div class="rq-mcq-actions">
            <div class="rq-mcq-actions-left">
              <button type="button" class="ctrl-btn active" id="rqCheckBtn" ${st.checked || st.selected === null ? 'disabled' : ''}>Check Answer</button>
              <button type="button" class="ctrl-btn accent-magenta" id="rqShowCalcBtn">${st.showCalc ? 'Hide Calculation' : 'Show Calculation'}</button>
            </div>
            <div class="rq-mcq-actions-right">
              <button type="button" class="ctrl-btn" id="rqPrevBtn" ${curIdx === 0 ? 'disabled' : ''}>&larr; Previous</button>
              <button type="button" class="ctrl-btn active" id="rqNextBtn" ${curIdx === questions.length - 1 ? 'disabled' : ''}>Next Question &rarr;</button>
            </div>
          </div>
        </div>`;

      container.querySelectorAll('[data-rq-jump]').forEach((b) => {
        b.addEventListener('click', () => {
          curIdx = Number(b.dataset.rqJump);
          render();
        });
      });

      container.querySelectorAll('[data-rq-opt]').forEach((b) => {
        b.addEventListener('click', () => {
          if (state[curIdx].checked) return;
          state[curIdx].selected = Number(b.dataset.rqOpt);
          render();
        });
      });

      const checkBtn = container.querySelector('#rqCheckBtn');
      if (checkBtn) {
        checkBtn.addEventListener('click', () => {
          const s = state[curIdx];
          if (s.selected === null || s.checked) return;
          s.checked = true;
          s.isCorrect = s.selected === questions[curIdx].correctIdx;
          render();
        });
      }

      const calcBtn = container.querySelector('#rqShowCalcBtn');
      if (calcBtn) {
        calcBtn.addEventListener('click', () => {
          state[curIdx].showCalc = !state[curIdx].showCalc;
          render();
        });
      }

      const prevBtn = container.querySelector('#rqPrevBtn');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (curIdx > 0) {
            curIdx -= 1;
            render();
          }
        });
      }

      const nextBtn = container.querySelector('#rqNextBtn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (curIdx < questions.length - 1) {
            curIdx += 1;
            render();
          }
        });
      }
    }

    if (resetBtn) resetBtn.addEventListener('click', resetState);
    resetState();
  }

  /* ================= SUBSTRATES SLIDE 3: VIRTUAL RESPIROMETER SIMULATOR ================= */
  function initRespirometerSim() {
    const orgSel = document.getElementById('respOrganismSelect');
    const tempSlider = document.getElementById('respTempSlider');
    const durSel = document.getElementById('respDurationSelect');
    const tempValEl = document.getElementById('respTempVal');
    const tempLabelSvg = document.getElementById('respTempLabel');
    const thermCol = document.getElementById('respThermColumn');
    const waterBathSvg = document.getElementById('respWaterBath');
    const kohBtn = document.getElementById('respModeKohBtn');
    const noKohBtn = document.getElementById('respModeNoKohBtn');
    const runBtn = document.getElementById('respRunBtn');
    const levelBtn = document.getElementById('respLevelSyringeBtn');
    const resetBtn = document.getElementById('respResetBtn');
    if (!orgSel || !tempSlider || !kohBtn || !noKohBtn || !runBtn || !resetBtn) return;

    const tabRqBtn = document.getElementById('respTabRqBtn');
    const tabTempBtn = document.getElementById('respTabTempBtn');
    const viewApparatusBtn = document.getElementById('respViewApparatusBtn');
    const viewGraphBtn = document.getElementById('respViewGraphBtn');
    const viewTitleEl = document.getElementById('respViewTitle');
    const graphCountBadge = document.getElementById('respGraphCountBadge');
    const apparatusWrap = document.getElementById('respApparatusWrap');
    const graphWrap = document.getElementById('respGraphWrap');
    const graphSvg = document.getElementById('respGraphSvg');
    const graphNote = document.getElementById('respGraphNote');
    const bannerTag = document.getElementById('respBannerTag');

    const kohField = document.getElementById('respKohField');
    const tempActionsField = document.getElementById('respTempActionsField');
    const runRepeatBtn = document.getElementById('respRunRepeatBtn');
    const runAllTempsBtn = document.getElementById('respRunAllTempsBtn');
    const rqCard = document.getElementById('respRqCard');
    const tempTableCard = document.getElementById('respTempTableCard');
    const tempTableBody = document.getElementById('respTempTableBody');
    const openGraphBtn = document.getElementById('respOpenGraphBtn');
    const clearTempBtn = document.getElementById('respClearTempBtn');
    const tempHint = document.getElementById('respTempHint');

    const kohTray = document.getElementById('respKohTray');
    const kohPellets = document.getElementById('respKohPellets');
    const kohTitle = document.getElementById('respKohTitle');
    const kohSub = document.getElementById('respKohSub');
    const orgLabelSvg = document.getElementById('respOrganismLabel');
    const orgGraphicSvg = document.getElementById('respOrganismGraphic');
    const fluidPath = document.getElementById('respFluidPath');
    const syringePlunger = document.getElementById('respSyringePlunger');
    const syringeLabel = document.getElementById('respSyringeLabel');
    const clipLabel = document.getElementById('respClipLabel');
    const liveReadout = document.getElementById('respLiveReadout');
    const liveSub = document.getElementById('respLiveSub');

    const valX = document.getElementById('respValX');
    const valZ = document.getElementById('respValZ');
    const valCo2 = document.getElementById('respValCo2');
    const valRq = document.getElementById('respValRq');
    const statusHint = document.getElementById('respStatusHint');

    const TEMPS = [15, 20, 25, 30, 35, 40, 45];
    const REPEAT_JITTER = [-0.028, 0.032, -0.004];

    // Base O2 uptake rate in cm^3 per minute at 25 °C
    const ORGANISMS = {
      peas: { name: 'germinating pea seeds', shortName: 'Germinating Pea Seeds', rq: 1.0, ratePerMin: 0.16, yMax: 0.35 },
      sunflower: { name: 'germinating sunflower seeds', shortName: 'Germinating Sunflower Seeds', rq: 0.7, ratePerMin: 0.19, yMax: 0.40 },
      larvae: { name: 'blowfly larvae (invertebrates)', shortName: 'Blowfly Larvae', rq: 0.85, ratePerMin: 0.22, yMax: 0.45 }
    };

    // Enzyme Q10 ~2x from 15-35 °C, optimum at 35 °C, then denaturation above 35 °C
    const TEMP_FACTOR = { 15: 0.48, 20: 0.72, 25: 1.0, 30: 1.42, 35: 1.78, 40: 1.22, 45: 0.42 };

    let invMode = 'rq'; // 'rq' | 'temp'
    let leftView = 'apparatus'; // 'apparatus' | 'graph'
    let withKoh = true;
    let simAnimId = null;
    let seriesTimerId = null;
    let lastTrialVol = 0;
    let lastTrialMm = 0;
    const records = {}; // key: `${org}_${temp}` -> { xRate, zRate }
    const tempTrials = {}; // key: orgKey -> { [temp]: number[] }

    function getOrgTempMap(orgKey) {
      if (!tempTrials[orgKey]) tempTrials[orgKey] = {};
      return tempTrials[orgKey];
    }

    function recordTempRepeat(orgKey, temp, baseRate) {
      const map = getOrgTempMap(orgKey);
      if (!map[temp]) map[temp] = [];
      const idx = map[temp].length % 3;
      const jitter = REPEAT_JITTER[idx] || 0;
      const measured = +Math.max(0.01, baseRate * (1 + jitter)).toFixed(3);
      if (map[temp].length < 3) {
        map[temp].push(measured);
      } else {
        map[temp].shift();
        map[temp].push(measured);
      }
      return measured;
    }

    function getMean(arr) {
      if (!arr || !arr.length) return null;
      return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    function setLeftView(view) {
      leftView = view === 'graph' ? 'graph' : 'apparatus';
      if (apparatusWrap) apparatusWrap.hidden = leftView !== 'apparatus';
      if (graphWrap) graphWrap.hidden = leftView !== 'graph';
      if (viewApparatusBtn) viewApparatusBtn.classList.toggle('active', leftView === 'apparatus');
      if (viewGraphBtn) viewGraphBtn.classList.toggle('active', leftView === 'graph');
      if (viewTitleEl) {
        viewTitleEl.textContent =
          leftView === 'graph'
            ? 'Mean O\u2082 Consumption Rate vs Temperature'
            : 'Differential Respirometer';
      }
      if (leftView === 'graph') renderTempGraph();
    }

    function setInvMode(mode) {
      stopAllAnims();
      invMode = mode === 'temp' ? 'temp' : 'rq';
      if (invMode === 'temp') withKoh = true;

      if (tabRqBtn) {
        tabRqBtn.classList.toggle('active', invMode === 'rq');
        tabRqBtn.setAttribute('aria-selected', invMode === 'rq' ? 'true' : 'false');
      }
      if (tabTempBtn) {
        tabTempBtn.classList.toggle('active', invMode === 'temp');
        tabTempBtn.setAttribute('aria-selected', invMode === 'temp' ? 'true' : 'false');
      }
      if (kohField) kohField.hidden = invMode !== 'rq';
      if (tempActionsField) tempActionsField.hidden = invMode !== 'temp';
      if (rqCard) rqCard.hidden = invMode !== 'rq';
      if (tempTableCard) tempTableCard.hidden = invMode !== 'temp';
      if (bannerTag) {
        bannerTag.innerHTML =
          invMode === 'temp'
            ? '&#127777; Investigate effect of temperature (15&ndash;45 &deg;C) with KOH, take repeats &amp; plot mean O<sub>2</sub> uptake rate'
            : '&#129514; Measure O<sub>2</sub> uptake rate (Run 1: with KOH) &amp; net change (Run 2: no KOH) to find RQ';
      }
      if (invMode === 'rq') setLeftView('apparatus');
      resetTrialView();
    }

    function renderOrganismVisual(orgKey) {
      if (!orgGraphicSvg) return;
      if (orgKey === 'peas') {
        orgGraphicSvg.innerHTML = `
          <g>
            <circle cx="194" cy="307" r="8.5" fill="#7fd1b0" stroke="#1f7a56" stroke-width="1.6" />
            <path d="M 198 300 Q 205 292 202 286" fill="none" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round" />
            <circle cx="214" cy="306" r="9" fill="#7fd1b0" stroke="#1f7a56" stroke-width="1.6" />
            <path d="M 216 298 Q 222 289 226 293" fill="none" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round" />
            <circle cx="234" cy="307" r="8.5" fill="#7fd1b0" stroke="#1f7a56" stroke-width="1.6" />
            <path d="M 231 299 Q 226 290 229 284" fill="none" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round" />
            <circle cx="252" cy="308" r="8" fill="#7fd1b0" stroke="#1f7a56" stroke-width="1.6" />
            <circle cx="204" cy="295" r="7.5" fill="#9de0c3" stroke="#1f7a56" stroke-width="1.5" />
            <circle cx="224" cy="295" r="8" fill="#9de0c3" stroke="#1f7a56" stroke-width="1.5" />
            <circle cx="243" cy="296" r="7.5" fill="#9de0c3" stroke="#1f7a56" stroke-width="1.5" />
          </g>`;
      } else if (orgKey === 'sunflower') {
        orgGraphicSvg.innerHTML = `
          <g>
            <ellipse cx="195" cy="308" rx="9" ry="5.5" transform="rotate(-18 195 308)" fill="#fde68a" stroke="#92400e" stroke-width="1.6" />
            <ellipse cx="215" cy="308" rx="9.5" ry="5.5" transform="rotate(12 215 308)" fill="#fde68a" stroke="#92400e" stroke-width="1.6" />
            <ellipse cx="235" cy="308" rx="9" ry="5.5" transform="rotate(-14 235 308)" fill="#fde68a" stroke="#92400e" stroke-width="1.6" />
            <ellipse cx="252" cy="309" rx="8.5" ry="5" transform="rotate(18 252 309)" fill="#fde68a" stroke="#92400e" stroke-width="1.6" />
            <ellipse cx="205" cy="297" rx="9" ry="5.2" transform="rotate(8 205 297)" fill="#fef08a" stroke="#92400e" stroke-width="1.5" />
            <ellipse cx="226" cy="297" rx="9" ry="5.2" transform="rotate(-10 226 297)" fill="#fef08a" stroke="#92400e" stroke-width="1.5" />
            <path d="M 208 293 Q 212 284 217 286 M 232 293 Q 237 284 241 287" fill="none" stroke="#1f7a56" stroke-width="2" stroke-linecap="round" />
          </g>`;
      } else {
        // Segmented terrestrial invertebrates (blowfly larvae) matching Fig 12.16
        orgGraphicSvg.innerHTML = `
          <g stroke="#7f1d1d" stroke-width="1.3" fill="#fde2e4">
            <path d="M 184 312 Q 194 300 206 312 Z" />
            <path d="M 204 312 Q 216 298 228 312 Z" />
            <path d="M 226 312 Q 238 300 250 312 Z" />
            <path d="M 194 303 Q 206 290 218 303 Z" />
            <path d="M 216 303 Q 228 290 240 303 Z" />
            <path d="M 236 305 Q 248 293 260 305 Z" />
            <path d="M 190 307 v5 M 196 305 v7 M 212 305 v7 M 218 305 v7 M 234 305 v7 M 240 306 v6" stroke="#9f1239" stroke-width="1" />
          </g>`;
      }
    }

    function setFluidShift(mmShift) {
      // Baseline 0 mm is at y = 282; 1.8 px per mm
      const px = Math.max(-24, Math.min(68, mmShift * 1.8));
      const yL = (282 - px).toFixed(1);
      const yR = (282 + px).toFixed(1);
      if (fluidPath) {
        fluidPath.setAttribute('d', `M 358 ${yL} L 358 354 A 42 42 0 0 0 442 354 L 442 ${yR}`);
      }
    }

    function setSyringePlunger(volCm3) {
      const dy = Math.max(0, Math.min(56, volCm3 * 54));
      if (syringePlunger) {
        syringePlunger.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
      }
    }

    function getDurationMin() {
      return durSel ? Number(durSel.value) || 2 : 2;
    }

    function renderTempTable() {
      if (!tempTableBody) return;
      const orgKey = orgSel.value;
      const curTemp = Number(tempSlider.value);
      const map = getOrgTempMap(orgKey);
      let measuredCount = 0;

      tempTableBody.innerHTML = TEMPS.map((t) => {
        const arr = map[t] || [];
        const mean = getMean(arr);
        if (arr.length > 0) measuredCount += 1;
        const c1 = arr[0] != null ? arr[0].toFixed(2) : '&mdash;';
        const c2 = arr[1] != null ? arr[1].toFixed(2) : '&mdash;';
        const c3 = arr[2] != null ? arr[2].toFixed(2) : '&mdash;';
        const cm = mean != null ? mean.toFixed(2) : '&mdash;';
        const activeCls = t === curTemp ? ' class="active-temp-row"' : '';
        return `<tr data-temp="${t}"${activeCls} title="Click to set water bath to ${t} \u00b0C">
          <td>${t}</td>
          <td>${c1}</td>
          <td>${c2}</td>
          <td>${c3}</td>
          <td class="mean-cell">${cm}</td>
        </tr>`;
      }).join('');

      if (graphCountBadge) graphCountBadge.textContent = `${measuredCount}/${TEMPS.length}`;
      if (tempHint) {
        if (measuredCount === 0) {
          tempHint.innerHTML = 'Click any temperature row to set the water bath, run up to 3 repeats per temperature, or click <strong>Run All Temps</strong>.';
        } else if (measuredCount < TEMPS.length) {
          tempHint.innerHTML = `<strong>${measuredCount} of ${TEMPS.length} temperatures recorded.</strong> Add more temperatures or click <strong>View Graph</strong> to inspect the curve.`;
        } else {
          tempHint.innerHTML = '<strong>All 7 temperatures recorded!</strong> Optimum rate occurs at <strong>35 &deg;C</strong>; enzyme denaturation reduces O<sub>2</sub> uptake above 35 &deg;C.';
        }
      }
    }

    function buildSmoothPath(pts) {
      if (pts.length < 2) return '';
      if (pts.length === 2) {
        return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
      }
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i === 0 ? i : i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      return d;
    }

    function renderTempGraph() {
      if (!graphSvg) return;
      const orgKey = orgSel.value;
      const org = ORGANISMS[orgKey] || ORGANISMS.peas;
      const curTemp = Number(tempSlider.value);
      const map = getOrgTempMap(orgKey);

      const x0 = 92;
      const x1 = 774;
      const y0 = 56;
      const y1 = 354;
      const yMax = org.yMax || 0.40;
      const tMin = 10;
      const tMax = 50;

      const xOf = (t) => x0 + ((t - tMin) / (tMax - tMin)) * (x1 - x0);
      const yOf = (val) => y1 - (Math.min(yMax, Math.max(0, val)) / yMax) * (y1 - y0);

      const ySteps = [];
      for (let v = 0; v <= yMax + 0.0001; v += 0.05) {
        ySteps.push(+v.toFixed(2));
      }

      const gridLines = ySteps
        .map((v) => {
          const yy = yOf(v).toFixed(1);
          return `<line x1="${x0}" y1="${yy}" x2="${x1}" y2="${yy}" stroke="${v === 0 ? '#335c75' : '#e2ecf3'}" stroke-width="${v === 0 ? '1.8' : '1'}" />
            <text x="${x0 - 10}" y="${(+yy + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#4a6375">${v.toFixed(2)}</text>`;
        })
        .join('');

      const xTicks = TEMPS.map((t) => {
        const xx = xOf(t).toFixed(1);
        return `<line x1="${xx}" y1="${y0}" x2="${xx}" y2="${y1}" stroke="#edf3f8" stroke-width="1" />
          <line x1="${xx}" y1="${y1}" x2="${xx}" y2="${y1 + 6}" stroke="#335c75" stroke-width="1.5" />
          <text x="${xx}" y="${y1 + 22}" text-anchor="middle" font-size="11.5" font-weight="${t === curTemp ? '800' : '700'}" fill="${t === curTemp ? '#b8296b' : '#4a6375'}">${t}</text>`;
      }).join('');

      const plottedPts = [];
      const repeatMarks = [];

      TEMPS.forEach((t) => {
        const arr = map[t] || [];
        if (!arr.length) return;
        const mean = getMean(arr);
        const xx = xOf(t);
        const yy = yOf(mean);
        plottedPts.push({ t, mean, x: xx, y: yy, n: arr.length });

        if (arr.length > 1) {
          const minY = yOf(Math.max(...arr));
          const maxY = yOf(Math.min(...arr));
          repeatMarks.push(`<line x1="${xx.toFixed(1)}" y1="${minY.toFixed(1)}" x2="${xx.toFixed(1)}" y2="${maxY.toFixed(1)}" stroke="#8ab4cf" stroke-width="2" />`);
        }
        arr.forEach((v, idx) => {
          const dx = arr.length > 1 ? (idx - (arr.length - 1) / 2) * 5.5 : 0;
          repeatMarks.push(
            `<circle cx="${(xx + dx).toFixed(1)}" cy="${yOf(v).toFixed(1)}" r="3.4" fill="#ffffff" stroke="#20719c" stroke-width="1.5" opacity="0.88" />`
          );
        });
      });

      let curveSvg = '';
      let areaSvg = '';
      if (plottedPts.length >= 2) {
        const pathD = buildSmoothPath(plottedPts);
        const firstX = plottedPts[0].x.toFixed(1);
        const lastX = plottedPts[plottedPts.length - 1].x.toFixed(1);
        areaSvg = `<path d="${pathD} L ${lastX} ${y1} L ${firstX} ${y1} Z" fill="#20719c" fill-opacity="0.09" />`;
        curveSvg = `<path d="${pathD}" fill="none" stroke="#20719c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`;
      }

      const meanDots = plottedPts
        .map((p) => {
          const isCur = p.t === curTemp;
          const fill = isCur ? '#b8296b' : '#20719c';
          const labelY = Math.max(y0 + 16, p.y - 12);
          return `<g>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isCur ? '6.6' : '5.6'}" fill="${fill}" stroke="#ffffff" stroke-width="2" />
            <text x="${p.x.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="10.8" font-weight="800" fill="${fill}">${p.mean.toFixed(2)}</text>
          </g>`;
        })
        .join('');

      let annotationSvg = '';
      const hasOpt = plottedPts.some((p) => p.t === 35);
      const hasDenat = plottedPts.some((p) => p.t >= 40);
      if (hasOpt && hasDenat) {
        const optPt = plottedPts.find((p) => p.t === 35);
        const optX = optPt.x.toFixed(1);
        annotationSvg = `
          <line x1="${optX}" y1="${y0 + 8}" x2="${optX}" y2="${y1}" stroke="#248a62" stroke-width="1.6" stroke-dasharray="5 4" />
          <rect x="${(optPt.x - 62).toFixed(1)}" y="${y0 + 4}" width="124" height="22" rx="4" fill="#e8f7f0" stroke="#248a62" stroke-width="1.2" />
          <text x="${optX}" y="${y0 + 18.5}" text-anchor="middle" font-size="10.2" font-weight="800" fill="#176445">Optimum (~35 &deg;C)</text>
          <rect x="112" y="100" width="194" height="36" rx="4" fill="#f0f7fc" stroke="#b8d4e6" stroke-width="1.1" />
          <text x="122" y="115" font-size="9.8" font-weight="800" fill="#0c354d">15&ndash;35 &deg;C: Rate rises</text>
          <text x="122" y="129" font-size="9.2" font-weight="600" fill="#335c75">More kinetic energy &rarr; more E&ndash;S collisions</text>
          <rect x="590" y="118" width="174" height="36" rx="4" fill="#fdf0f6" stroke="#e4b3ca" stroke-width="1.1" />
          <text x="600" y="133" font-size="9.8" font-weight="800" fill="#8b1b4e">&gt; 35 &deg;C: Rate falls sharply</text>
          <text x="600" y="147" font-size="9.2" font-weight="600" fill="#6b153b">Respiratory enzymes denature</text>
        `;
      }

      const emptyPrompt =
        plottedPts.length === 0
          ? `<rect x="206" y="176" width="448" height="62" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.3" />
             <text x="430" y="201" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0c354d">No temperature readings plotted yet</text>
             <text x="430" y="221" text-anchor="middle" font-size="11" font-weight="600" fill="#4a6375">Run trials at 15&ndash;45 &deg;C (with KOH) or click &ldquo;Run All Temps&rdquo; to plot the graph.</text>`
          : '';

      graphSvg.innerHTML = `
        <rect x="6" y="6" width="808" height="418" rx="10" fill="#ffffff" stroke="#c5d9e8" stroke-width="1.6" />
        <text x="92" y="34" font-size="13.5" font-weight="800" fill="#0c354d">Effect of Temperature on Mean Rate of O&#8322; Consumption (${org.shortName})</text>
        <g transform="translate(566, 20)">
          <circle cx="8" cy="9" r="5" fill="#20719c" />
          <text x="18" y="13" font-size="10.2" font-weight="700" fill="#0c354d">Mean rate</text>
          <circle cx="96" cy="9" r="3.6" fill="#ffffff" stroke="#20719c" stroke-width="1.6" />
          <text x="106" y="13" font-size="10.2" font-weight="700" fill="#4a6375">Repeat trials</text>
        </g>
        ${gridLines}
        ${xTicks}
        <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#335c75" stroke-width="1.8" />
        <text x="${(x0 + x1) / 2}" y="400" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0c354d">Temperature / &deg;C</text>
        <text x="28" y="${(y0 + y1) / 2}" text-anchor="middle" font-size="12.2" font-weight="800" fill="#0c354d" transform="rotate(-90 28 ${(y0 + y1) / 2})">Mean rate of O&#8322; consumption / cm&#179; min&#8315;&#185;</text>
        ${areaSvg}
        ${curveSvg}
        ${repeatMarks.join('')}
        ${meanDots}
        ${annotationSvg}
        ${emptyPrompt}
      `;

      if (graphNote) {
        if (hasOpt && hasDenat) {
          graphNote.innerHTML =
            '<strong>Interpretation (Practical 12.1):</strong> Between 15 &deg;C and 35 &deg;C, higher kinetic energy increases enzyme&ndash;substrate collisions in respiration, raising O<sub>2</sub> consumption. Above the optimum (~35 &deg;C), respiratory enzymes denature and the rate drops steeply.';
        } else if (plottedPts.length > 0) {
          graphNote.innerHTML = `<strong>${plottedPts.length} of ${TEMPS.length} temperatures plotted</strong> for ${org.name}. Measure across 15&ndash;45 &deg;C (with repeat trials at each temperature) to reveal the optimum temperature and denaturation drop.`;
        } else {
          graphNote.innerHTML =
            '<strong>Practical 12.1:</strong> Take repeat measurements with KOH at each water-bath temperature (15&ndash;45 &deg;C), calculate the mean O<sub>2</sub> uptake rate, and plot mean rate against temperature.';
        }
      }
    }

    function updateUiState() {
      const org = ORGANISMS[orgSel.value] || ORGANISMS.peas;
      const temp = Number(tempSlider.value);
      const durMin = getDurationMin();

      runBtn.innerHTML = invMode === 'temp' ? `&#9654; Run ${durMin}-Min Repeat` : `&#9654; Run ${durMin}-Min Trial`;
      if (runRepeatBtn) {
        const curRepeats = (getOrgTempMap(orgSel.value)[temp] || []).length;
        const nextNum = curRepeats < 3 ? curRepeats + 1 : 3;
        runRepeatBtn.textContent = `+ Record Trial ${nextNum} (${temp} \u00b0C)`;
      }

      if (tempValEl) tempValEl.textContent = `${temp} \u00b0C`;
      if (tempLabelSvg) {
        tempLabelSvg.textContent = `Thermostatic Water Bath: ${temp} \u00b0C (keeps temperature constant; equilibrate before closing clip)`;
      }
      if (thermCol) {
        const yTop = 290 - ((temp - 15) / 30) * 98;
        thermCol.setAttribute('y2', yTop.toFixed(1));
      }
      if (waterBathSvg) {
        const bg = temp >= 40 ? '#fde8d7' : temp <= 20 ? '#d2ecfa' : '#dcf0fa';
        waterBathSvg.setAttribute('fill', bg);
      }

      if (orgLabelSvg) orgLabelSvg.textContent = org.name;
      renderOrganismVisual(orgSel.value);

      kohBtn.classList.toggle('active', withKoh);
      noKohBtn.classList.toggle('active', !withKoh);

      if (kohTray && kohTitle && kohSub) {
        if (withKoh) {
          kohTray.setAttribute('fill', '#fce8f2');
          kohTray.setAttribute('stroke', '#b8296b');
          if (kohPellets) kohPellets.setAttribute('fill', '#e38ab3');
          kohTitle.setAttribute('fill', '#b8296b');
          kohTitle.textContent = 'soda-lime or KOH';
          kohSub.textContent = '(absorbs all CO\u2082)';
        } else {
          kohTray.setAttribute('fill', '#e2e8f0');
          kohTray.setAttribute('stroke', '#64748b');
          if (kohPellets) kohPellets.setAttribute('fill', '#94a3b8');
          kohTitle.setAttribute('fill', '#475569');
          kohTitle.textContent = 'inert beads (no KOH)';
          kohSub.textContent = '(CO\u2082 is NOT absorbed)';
        }
      }

      const rec = records[`${orgSel.value}_${temp}`] || {};
      valX.textContent = rec.xRate != null ? `${rec.xRate.toFixed(2)} cm\u00b3 min\u207b\u00b9` : '\u2014';
      valZ.textContent = rec.zRate != null ? `${rec.zRate.toFixed(2)} cm\u00b3 min\u207b\u00b9` : '\u2014';
      if (rec.xRate != null && rec.zRate != null) {
        const co2Rate = Math.max(0, rec.xRate - rec.zRate);
        const rq = rec.xRate > 0 ? co2Rate / rec.xRate : 0;
        valCo2.textContent = `${co2Rate.toFixed(2)} cm\u00b3 min\u207b\u00b9`;
        valRq.textContent = rq.toFixed(2);
        statusHint.innerHTML = `<strong>Complete!</strong> CO<sub>2</sub> rate = ${rec.xRate.toFixed(2)} &minus; ${rec.zRate.toFixed(2)} = ${co2Rate.toFixed(2)} cm<sup>3</sup> min<sup>&minus;1</sup> &rArr; <strong>RQ = ${rq.toFixed(2)}</strong>.`;
        statusHint.style.color = 'var(--green)';
      } else {
        valCo2.textContent = '\u2014';
        valRq.textContent = '\u2014';
        statusHint.innerHTML =
          rec.xRate != null
            ? 'Run 1 recorded! Now click <strong>Run 2: No KOH</strong> and run a trial.'
            : rec.zRate != null
            ? 'Run 2 recorded! Now click <strong>Run 1: With KOH</strong> and run a trial.'
            : 'Run both <strong>With KOH</strong> and <strong>No KOH</strong> at the same temperature to calculate RQ.';
        statusHint.style.color = 'var(--text-secondary)';
      }

      renderTempTable();
      if (leftView === 'graph') renderTempGraph();
    }

    function stopTrialAnim() {
      if (simAnimId) {
        cancelAnimationFrame(simAnimId);
        simAnimId = null;
      }
    }

    function stopSeriesAnim() {
      if (seriesTimerId) {
        clearTimeout(seriesTimerId);
        seriesTimerId = null;
      }
      if (runAllTempsBtn) runAllTempsBtn.disabled = false;
    }

    function stopAllAnims() {
      stopTrialAnim();
      stopSeriesAnim();
      runBtn.disabled = false;
      if (runRepeatBtn) runRepeatBtn.disabled = false;
    }

    function resetTrialView() {
      stopAllAnims();
      lastTrialVol = 0;
      lastTrialMm = 0;
      setFluidShift(0);
      setSyringePlunger(0);
      if (levelBtn) levelBtn.disabled = true;
      if (syringeLabel) syringeLabel.textContent = '(levels fluid & reads O\u2082)';
      if (clipLabel) clipLabel.textContent = 'screw-clip (closed)';
      const durMin = getDurationMin();
      if (liveReadout) liveReadout.textContent = `Ready (Equilibrated) \u2014 Click "Run ${durMin}-Min Trial"`;
      if (liveSub) liveSub.textContent = 'Manometer: 0.0 mm \u2022 Syringe: 0.00 cm\u00b3 \u2022 Rate: 0.00 cm\u00b3 min\u207b\u00b9';
      updateUiState();
    }

    function runTrial() {
      stopAllAnims();
      if (invMode === 'temp') withKoh = true;
      setSyringePlunger(0);
      if (levelBtn) levelBtn.disabled = true;

      const orgKey = orgSel.value;
      const org = ORGANISMS[orgKey] || ORGANISMS.peas;
      const temp = Number(tempSlider.value);
      const durMin = getDurationMin();
      const factor = TEMP_FACTOR[temp] || 1.0;

      const baseXRate = +(org.ratePerMin * factor).toFixed(3);
      const existingRepeats = (getOrgTempMap(orgKey)[temp] || []).length;
      const jitter = withKoh && invMode === 'temp' ? (REPEAT_JITTER[existingRepeats % 3] || 0) : 0;
      const xRate = +Math.max(0.01, baseXRate * (1 + jitter)).toFixed(3);
      const zRate = +(baseXRate * (1 - org.rq)).toFixed(3);

      const targetRate = withKoh ? xRate : zRate;
      const targetVol = +(targetRate * durMin).toFixed(2);
      const targetMm = +(targetVol * 32.0).toFixed(1);

      const startMs = performance.now();
      const durMs = leftView === 'graph' ? 700 : 2000;
      runBtn.disabled = true;
      if (runRepeatBtn) runRepeatBtn.disabled = true;

      function frame(now) {
        const p = Math.min(1, (now - startMs) / durMs);
        const curVol = targetVol * p;
        const curMm = targetMm * p;
        setFluidShift(curMm);

        const minElapsed = (p * durMin).toFixed(1);
        if (liveReadout) {
          liveReadout.textContent = `Running (${withKoh ? 'With KOH' : 'No KOH'}): ${minElapsed} / ${durMin.toFixed(1)} min`;
        }
        if (liveSub) {
          liveSub.textContent = `Manometer: +${curMm.toFixed(1)} mm (\u0394V = ${curVol.toFixed(2)} cm\u00b3 \u2022 Rate = ${targetRate.toFixed(2)} cm\u00b3 min\u207b\u00b9)`;
        }

        if (p < 1) {
          simAnimId = requestAnimationFrame(frame);
        } else {
          simAnimId = null;
          runBtn.disabled = false;
          if (runRepeatBtn) runRepeatBtn.disabled = false;
          lastTrialVol = targetVol;
          lastTrialMm = targetMm;
          if (levelBtn && targetVol > 0) levelBtn.disabled = false;

          const k = `${orgKey}_${temp}`;
          records[k] = records[k] || {};
          if (withKoh) {
            records[k].xRate = baseXRate;
            recordTempRepeat(orgKey, temp, baseXRate);
          } else {
            records[k].zRate = zRate;
          }

          if (liveReadout) {
            liveReadout.textContent = `${durMin}-Min Trial Complete! Rate = ${targetRate.toFixed(2)} cm\u00b3 min\u207b\u00b9`;
          }
          updateUiState();
        }
      }

      simAnimId = requestAnimationFrame(frame);
    }

    function runAllTemperatures() {
      stopAllAnims();
      invMode = 'temp';
      withKoh = true;
      if (tabRqBtn) tabRqBtn.classList.remove('active');
      if (tabTempBtn) tabTempBtn.classList.add('active');
      if (kohField) kohField.hidden = true;
      if (tempActionsField) tempActionsField.hidden = false;
      if (rqCard) rqCard.hidden = true;
      if (tempTableCard) tempTableCard.hidden = false;

      const orgKey = orgSel.value;
      const org = ORGANISMS[orgKey] || ORGANISMS.peas;
      tempTrials[orgKey] = {};
      setLeftView('graph');

      runBtn.disabled = true;
      if (runRepeatBtn) runRepeatBtn.disabled = true;
      if (runAllTempsBtn) runAllTempsBtn.disabled = true;

      let stepIdx = 0;
      function stepNextTemp() {
        if (stepIdx >= TEMPS.length) {
          seriesTimerId = null;
          runBtn.disabled = false;
          if (runRepeatBtn) runRepeatBtn.disabled = false;
          if (runAllTempsBtn) runAllTempsBtn.disabled = false;
          updateUiState();
          return;
        }
        const t = TEMPS[stepIdx];
        tempSlider.value = String(t);
        const baseXRate = +(org.ratePerMin * (TEMP_FACTOR[t] || 1.0)).toFixed(3);
        const durMin = getDurationMin();
        const vol = +(baseXRate * durMin).toFixed(2);
        setFluidShift(vol * 32.0);
        for (let r = 0; r < 3; r++) {
          recordTempRepeat(orgKey, t, baseXRate);
        }
        const k = `${orgKey}_${t}`;
        records[k] = records[k] || {};
        records[k].xRate = baseXRate;

        updateUiState();
        stepIdx += 1;
        seriesTimerId = setTimeout(stepNextTemp, 360);
      }

      stepNextTemp();
    }

    if (levelBtn) {
      levelBtn.addEventListener('click', () => {
        if (lastTrialVol <= 0) return;
        stopTrialAnim();
        levelBtn.disabled = true;
        const startMm = lastTrialMm;
        const targetSyr = lastTrialVol;
        const startMs = performance.now();
        const durMs = 1100;

        function animLevel(now) {
          const p = Math.min(1, (now - startMs) / durMs);
          setFluidShift(startMm * (1 - p));
          setSyringePlunger(targetSyr * p);
          if (syringeLabel) {
            syringeLabel.textContent = `Readout: ${(targetSyr * p).toFixed(2)} cm\u00b3`;
          }
          if (p < 1) {
            simAnimId = requestAnimationFrame(animLevel);
          } else {
            simAnimId = null;
            if (liveReadout) {
              liveReadout.textContent = `Manometer Re-levelled to 0 mm \u2014 Syringe Readout = ${targetSyr.toFixed(2)} cm\u00b3`;
            }
            if (liveSub) {
              liveSub.textContent = `Manometer: 0.0 mm \u2022 Syringe pushed: ${targetSyr.toFixed(2)} cm\u00b3 (${(targetSyr / getDurationMin()).toFixed(2)} cm\u00b3 min\u207b\u00b9)`;
            }
          }
        }
        simAnimId = requestAnimationFrame(animLevel);
      });
    }

    if (tabRqBtn) tabRqBtn.addEventListener('click', () => setInvMode('rq'));
    if (tabTempBtn) tabTempBtn.addEventListener('click', () => setInvMode('temp'));
    if (viewApparatusBtn) viewApparatusBtn.addEventListener('click', () => setLeftView('apparatus'));
    if (viewGraphBtn) viewGraphBtn.addEventListener('click', () => setLeftView('graph'));
    if (openGraphBtn) openGraphBtn.addEventListener('click', () => setLeftView('graph'));
    if (runRepeatBtn) runRepeatBtn.addEventListener('click', runTrial);
    if (runAllTempsBtn) runAllTempsBtn.addEventListener('click', runAllTemperatures);
    if (clearTempBtn) {
      clearTempBtn.addEventListener('click', () => {
        stopAllAnims();
        tempTrials[orgSel.value] = {};
        updateUiState();
      });
    }
    if (tempTableBody) {
      tempTableBody.addEventListener('click', (e) => {
        const row = e.target.closest('tr[data-temp]');
        if (!row) return;
        const t = row.getAttribute('data-temp');
        if (t) {
          tempSlider.value = t;
          resetTrialView();
        }
      });
    }

    kohBtn.addEventListener('click', () => { withKoh = true; resetTrialView(); });
    noKohBtn.addEventListener('click', () => { withKoh = false; resetTrialView(); });
    orgSel.addEventListener('change', resetTrialView);
    tempSlider.addEventListener('input', resetTrialView);
    if (durSel) durSel.addEventListener('change', resetTrialView);
    runBtn.addEventListener('click', runTrial);
    resetBtn.addEventListener('click', () => {
      stopAllAnims();
      Object.keys(records).forEach((k) => delete records[k]);
      Object.keys(tempTrials).forEach((k) => delete tempTrials[k]);
      resetTrialView();
    });

    resetTrialView();
  }

  function resolveChapterFromHash() {
    const rawHash = decodeURIComponent((window.location.hash || '').replace(/^#/, '').trim());
    if (!rawHash) return null;
    if (siteData.lessons && siteData.lessons[rawHash]) return rawHash;
    const directMatch = Object.values(siteData.lessons || {}).find((l) => l.slug === rawHash);
    if (directMatch) return directMatch.id;
    // Also support hierarchical hashes like #igcse-physics/waves/wave-properties
    const parts = rawHash.split('/').filter(Boolean);
    if (parts.length > 1) {
      const tail = parts[parts.length - 1];
      if (siteData.lessons && siteData.lessons[tail]) return tail;
      const tailMatch = Object.values(siteData.lessons || {}).find((l) => l.slug === tail);
      if (tailMatch) return tailMatch.id;
    }
    return null;
  }

  function getFirstMenuLessonId() {
    for (const subj of siteData.menuTree || []) {
      for (const topic of subj.topics || []) {
        for (const lid of collectTopicLessonIds(topic)) {
          if (siteData.lessons && siteData.lessons[lid] && siteData.lessons[lid].status !== 'draft') {
            return lid;
          }
        }
      }
    }
    return Object.keys(siteData.lessons || {})[0] || 'energy';
  }

  function refreshSiteFromData(keepPosition) {
    siteData = loadSiteData();
    applySiteTheme(siteData);
    syncSecurityState(siteData);
    syncDecksFromSiteData();

    const hashChapter = resolveChapterFromHash();
    if (keepPosition && !isHomeMode && siteData.lessons && siteData.lessons[currentChapter]) {
      renderSidebarMenu();
      goToChapter(currentChapter, currentSlide);
      return;
    }
    if (hashChapter) {
      const trail = findLessonTrail(hashChapter);
      const subj = trail.subjId ? (siteData.menuTree || []).find((s) => s.id === trail.subjId) : null;
      enterWorkspaceMode(
        subj ? inferBoard(subj) : 'all',
        subj ? inferQualification(subj) : 'all',
        subj ? subj.id : null
      );
      goToChapter(hashChapter, keepPosition ? currentSlide : 0);
      return;
    }
    if (window.MYIN_SCORM_MODE) {
      const cfg = window.MYIN_SCORM_CONFIG || {};
      const startCh =
        (cfg.startChapter && siteData.lessons && siteData.lessons[cfg.startChapter]
          ? cfg.startChapter
          : getFirstMenuLessonId());
      const startSlide = Number(cfg.startSlide) || 0;
      const trail = findLessonTrail(startCh);
      const subj = trail.subjId ? (siteData.menuTree || []).find((s) => s.id === trail.subjId) : null;
      enterWorkspaceMode(
        subj ? inferBoard(subj) : 'all',
        subj ? inferQualification(subj) : 'all',
        subj ? subj.id : null
      );
      goToChapter(startCh, startSlide);
      if (cfg.collapseSidebar) {
        appShell.classList.add('sidebar-collapsed');
        syncSidebarLogoState();
      }
      return;
    }
    openHomeView(false);
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      refreshSiteFromData(true);
    }
  });

  if (typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel('myin_cms_channel');
    bc.addEventListener('message', (ev) => {
      if (ev.data && ev.data.type === 'site-data-updated') {
        if (ev.data.payload) {
          siteData = ev.data.payload;
          applySiteTheme(siteData);
          syncSecurityState(siteData);
          syncDecksFromSiteData();
          if (isHomeMode) {
            renderHomeView();
          } else {
            renderSidebarMenu();
            const targetLesson =
              siteData.lessons && siteData.lessons[currentChapter] ? currentChapter : getFirstMenuLessonId();
            goToChapter(targetLesson, currentSlide);
          }
        } else {
          refreshSiteFromData(true);
        }
      }
    });
  }

  window.addEventListener('hashchange', () => {
    const raw = (window.location.hash || '').replace(/^#/, '').trim();
    if (!raw || raw === 'home') {
      if (window.MYIN_SCORM_MODE) {
      const cfg = window.MYIN_SCORM_CONFIG || {};
      const startCh =
        (cfg.startChapter && siteData.lessons && siteData.lessons[cfg.startChapter]
          ? cfg.startChapter
          : getFirstMenuLessonId());
      const startSlide = Number(cfg.startSlide) || 0;
      const trail = findLessonTrail(startCh);
      const subj = trail.subjId ? (siteData.menuTree || []).find((s) => s.id === trail.subjId) : null;
      enterWorkspaceMode(
        subj ? inferBoard(subj) : 'all',
        subj ? inferQualification(subj) : 'all',
        subj ? subj.id : null
      );
      goToChapter(startCh, startSlide);
      if (cfg.collapseSidebar) {
        appShell.classList.add('sidebar-collapsed');
        syncSidebarLogoState();
      }
      return;
    }
    openHomeView(false);
      return;
    }
    const hId = resolveChapterFromHash();
    if (hId && (isHomeMode || hId !== currentChapter)) {
      goToChapter(hId, 0);
    }
  });

  /* ================= CHEMISTRY 24.2: ELECTRODE POTENTIALS INTERACTIVES ================= */
  function initElectrochemistryInteractives() {
    // --- Slide 0: Redox Equilibria & Electrical Double Layer ---
    const s0Data = {
      cu: {
        rodFill: '#d97745',
        rodStroke: '#7c2d12',
        rodLabel: 'Cu(s)',
        solFill: '#d9eefb',
        solLabel: 'Cu\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3 at 298 K',
        ionText: 'Cu\u00b2\u207a',
        ionFill: '#20719c',
        eqText: 'Cu\u00b2\u207a(aq) + 2e\u207b \u21cc Cu(s)',
        val: '+0.34 V',
        valColor: '#248a62',
        valBg: '#e2f5ed',
        markerX: '672',
        markerColor: '#248a62',
        oxWidth: '2.0',
        redWidth: '3.2',
        eCount: 4,
        caption: 'Equilibrium lies right: Cu\u00b2\u207a is easy to reduce; Cu is unreactive.'
      },
      zn: {
        rodFill: '#94a3b8',
        rodStroke: '#334155',
        rodLabel: 'Zn(s)',
        solFill: '#eef2f6',
        solLabel: 'Zn\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3 at 298 K',
        ionText: 'Zn\u00b2\u207a',
        ionFill: '#475569',
        eqText: 'Zn\u00b2\u207a(aq) + 2e\u207b \u21cc Zn(s)',
        val: '\u22120.76 V',
        valColor: '#b8296b',
        valBg: '#fce8f2',
        markerX: '510',
        markerColor: '#b8296b',
        oxWidth: '3.2',
        redWidth: '2.0',
        eCount: 4,
        caption: 'Equilibrium lies left: Zn is reactive and a good reducing agent.'
      },
      v: {
        rodFill: '#64748b',
        rodStroke: '#1e293b',
        rodLabel: 'V(s)',
        solFill: '#ede9fe',
        solLabel: 'V\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3 at 298 K',
        ionText: 'V\u00b2\u207a',
        ionFill: '#6d28d9',
        eqText: 'V\u00b2\u207a(aq) + 2e\u207b \u21cc V(s)',
        val: '\u22121.20 V',
        valColor: '#b8296b',
        valBg: '#fce8f2',
        markerX: '464',
        markerColor: '#b8296b',
        oxWidth: '3.4',
        redWidth: '1.6',
        eCount: 4,
        caption: 'Equilibrium lies far left: V\u00b2\u207a is hard to reduce; V is very reactive.'
      }
    };

    const s0Btns = document.querySelectorAll('[data-ep-s0-metal]');
    s0Btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.epS0Metal;
        const d = s0Data[key];
        if (!d) return;
        s0Btns.forEach((b) => b.classList.toggle('active', b === btn));

        const rod = document.getElementById('ep-s0-rod');
        const rodLbl = document.getElementById('ep-s0-rod-label');
        const sol = document.getElementById('ep-s0-sol-fill');
        const solLbl = document.getElementById('ep-s0-sol-label');
        const eqTxt = document.getElementById('ep-s0-eq-text');
        const valBadge = document.getElementById('ep-s0-val-badge');
        const valBox = document.getElementById('ep-s0-val-box');
        const marker = document.getElementById('ep-s0-eq-pos-arrow');
        const caption = document.getElementById('ep-s0-eq-caption');
        const oxArr = document.getElementById('ep-s0-ox-arrow');
        const redArr = document.getElementById('ep-s0-red-arrow');
        const ionsGrp = document.getElementById('ep-s0-ions-group');

        if (rod) { rod.setAttribute('fill', d.rodFill); rod.setAttribute('stroke', d.rodStroke); }
        if (rodLbl) rodLbl.textContent = d.rodLabel;
        if (sol) sol.setAttribute('fill', d.solFill);
        if (solLbl) solLbl.textContent = d.solLabel;
        if (eqTxt) eqTxt.textContent = d.eqText;
        if (valBadge) { valBadge.textContent = d.val; valBadge.setAttribute('fill', d.valColor); }
        if (valBox) { valBox.setAttribute('fill', d.valBg); valBox.setAttribute('stroke', d.valColor); }
        if (marker) { marker.setAttribute('cx', d.markerX); marker.setAttribute('fill', d.markerColor); }
        if (caption) caption.textContent = d.caption;
        if (oxArr) oxArr.setAttribute('stroke-width', d.oxWidth);
        if (redArr) redArr.setAttribute('stroke-width', d.redWidth);
        if (ionsGrp) {
          ionsGrp.querySelectorAll('circle').forEach((c) => c.setAttribute('fill', d.ionFill));
          ionsGrp.querySelectorAll('text').forEach((t) => { t.textContent = d.ionText; });
        }
      });
    });

    // --- Slide 1: Standard Hydrogen Electrode (SHE) Mode ---
    const sheBtns = document.querySelectorAll('[data-ep-she-mode]');
    const sheModes = {
      eq: {
        cls: 'ep-wire-pulse ep-pulse-eq',
        upDisplay: 'none',
        downDisplay: 'none',
        badge: 'REFERENCE EQUILIBRIUM (E\u29b5 = 0.00 V)',
        eq: '2H\u207a(aq) + 2e\u207b \u21cc H\u2082(g)    E\u29b5 = 0.00 V',
        note: 'Dynamic equilibrium: rate of H\u2082 oxidation = rate of H\u207a reduction.'
      },
      ox: {
        cls: 'ep-wire-pulse ep-pulse-up',
        upDisplay: 'block',
        downDisplay: 'none',
        badge: 'NEGATIVE POLE (COUPLED TO e.g. Cu\u00b2\u207a/Cu, +0.34 V)',
        eq: 'H\u2082(g) \u2192 2H\u207a(aq) + 2e\u207b  (Oxidation at SHE)',
        note: 'H\u2082 loses electrons to the more positive half-cell; e\u207b leave up the Pt wire.'
      },
      red: {
        cls: 'ep-wire-pulse ep-pulse-down',
        upDisplay: 'none',
        downDisplay: 'block',
        badge: 'POSITIVE POLE (COUPLED TO e.g. Zn\u00b2\u207a/Zn, \u22120.76 V)',
        eq: '2H\u207a(aq) + 2e\u207b \u2192 H\u2082(g)  (Reduction at SHE)',
        note: 'H\u207a gains electrons arriving from the more negative half-cell; H\u2082 gas forms.'
      }
    };

    sheBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.epSheMode;
        const m = sheModes[mode];
        if (!m) return;
        sheBtns.forEach((b) => b.classList.toggle('active', b === btn));

        const flow = document.getElementById('ep-s1-e-flow-group');
        const up = document.getElementById('ep-s1-e-arrow-up');
        const down = document.getElementById('ep-s1-e-arrow-down');
        const badge = document.getElementById('ep-s1-mode-badge');
        const eq = document.getElementById('ep-s1-mode-eq');
        const note = document.getElementById('ep-s1-mode-note');

        if (flow) flow.setAttribute('class', m.cls);
        if (up) up.style.display = m.upDisplay;
        if (down) down.style.display = m.downDisplay;
        if (badge) {
          badge.innerHTML = escapeHtml(m.badge).replace(
            /E\u29b5/g,
            'E<tspan dy="-3.8" font-size="0.72em">\u29b5</tspan><tspan dy="3.8"></tspan>'
          );
        }
        if (eq) {
          eq.innerHTML = escapeHtml(m.eq).replace(
            /E\u29b5/g,
            'E<tspan dy="-4.2" font-size="0.72em">\u29b5</tspan><tspan dy="4.2"></tspan>'
          );
        }
        if (note) note.textContent = m.note;
      });
    });

    // --- Slide 2: Measuring E⦵ (Metals & Non-Metals) ---
    const s2Data = {
      cu: {
        app: 'metal',
        rodFill: '#d97745',
        rodStroke: '#7c2d12',
        rodLbl: 'Cu rod',
        solFill: '#bae6fd',
        leftTitle: 'Cu\u00b2\u207a(aq) / Cu(s) Half-Cell',
        leftConc: 'Cu\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3',
        vm: '+0.34 V',
        polLeft: '+',
        polLeftColor: '#248a62',
        polRight: '\u2212',
        polRightColor: '#b8296b',
        flowCls: 'ep-eflow-rtl',
        flowBanner: '\u2190 e\u207b flow from SHE to Cu\u00b2\u207a/Cu',
        eqLeft: 'Cu\u00b2\u207a(aq) + 2e\u207b \u21cc Cu(s)   E\u29b5 = +0.34 V',
        polHtml: '<strong>Polarity:</strong> Copper is the <strong>positive pole (+)</strong>; the SHE is the <strong>negative pole (\u2212)</strong>.',
        flowHtml: '<strong>Electron Flow:</strong> Cu<sup>2+</sup> ions are easier to reduce than H<sup>+</sup> ions, so electrons flow from the <strong>SHE &rarr; Cu rod</strong> (Cu<sup>2+</sup> reduced, H<sub>2</sub> oxidised).',
        methodHtml: '<strong>Electrode Setup:</strong> Pure copper rod immersed in 1.00 mol dm<sup>&minus;3</sup> CuSO<sub>4</sub>(aq) at 298 K.'
      },
      zn: {
        app: 'metal',
        rodFill: '#94a3b8',
        rodStroke: '#334155',
        rodLbl: 'Zn rod',
        solFill: '#eef2f6',
        leftTitle: 'Zn\u00b2\u207a(aq) / Zn(s) Half-Cell',
        leftConc: 'Zn\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3',
        vm: '\u22120.76 V',
        polLeft: '\u2212',
        polLeftColor: '#b8296b',
        polRight: '+',
        polRightColor: '#248a62',
        flowCls: 'ep-eflow-ltr',
        flowBanner: 'e\u207b flow from Zn\u00b2\u207a/Zn to SHE \u2192',
        eqLeft: 'Zn\u00b2\u207a(aq) + 2e\u207b \u21cc Zn(s)   E\u29b5 = \u22120.76 V',
        polHtml: '<strong>Polarity:</strong> Zinc is the <strong>negative pole (\u2212)</strong>; the SHE is the <strong>positive pole (+)</strong>.',
        flowHtml: '<strong>Electron Flow:</strong> Zn<sup>2+</sup> ions are harder to reduce than H<sup>+</sup> ions, so Zn loses electrons (oxidised) and electrons flow <strong>Zn rod &rarr; SHE</strong> (H<sup>+</sup> reduced).',
        methodHtml: '<strong>Electrode Setup:</strong> Pure zinc rod immersed in 1.00 mol dm<sup>&minus;3</sup> ZnSO<sub>4</sub>(aq) at 298 K.'
      },
      cl2: {
        app: 'gas',
        solFill: '#ecfccb',
        leftTitle: 'Cl\u2082(g) / Cl\u207b(aq) Half-Cell',
        leftConc: 'Cl\u207b(aq), 1.00 mol dm\u207b\u00b3',
        vm: '+1.36 V',
        polLeft: '+',
        polLeftColor: '#248a62',
        polRight: '\u2212',
        polRightColor: '#b8296b',
        flowCls: 'ep-eflow-rtl',
        flowBanner: '\u2190 e\u207b flow from SHE to Cl\u2082/Cl\u207b (Pt)',
        eqLeft: '\u00bdCl\u2082(g) + e\u207b \u21cc Cl\u207b(aq)   E\u29b5 = +1.36 V',
        polHtml: '<strong>Polarity:</strong> Cl<sub>2</sub>/Cl<sup>&minus;</sup> is the <strong>positive pole (+)</strong>; the SHE is the <strong>negative pole (&minus;)</strong>.',
        flowHtml: '<strong>Electron Flow:</strong> Cl<sub>2</sub> molecules are much easier to reduce than H<sup>+</sup> ions, so electrons flow <strong>SHE &rarr; Pt electrode</strong> (Cl<sub>2</sub> reduced to Cl<sup>&minus;</sup>).',
        methodHtml: '<strong>Non-Metal Gas Setup:</strong> Cl<sub>2</sub>(g) at 101 kPa (1 atm) bubbled over an <strong>inert platinum electrode</strong> in 1.00 mol dm<sup>&minus;3</sup> Cl<sup>&minus;</sup>(aq) at 298 K (use KNO<sub>3</sub> salt bridge, never AgNO<sub>3</sub>).'
      },
      i2: {
        app: 'solid',
        solFill: '#f3e8ff',
        leftTitle: 'I\u2082(s) / I\u207b(aq) Half-Cell',
        leftConc: 'I\u207b(aq), 1.00 mol dm\u207b\u00b3',
        vm: '+0.54 V',
        polLeft: '+',
        polLeftColor: '#248a62',
        polRight: '\u2212',
        polRightColor: '#b8296b',
        flowCls: 'ep-eflow-rtl',
        flowBanner: '\u2190 e\u207b flow from SHE to I\u2082/I\u207b (Pt)',
        eqLeft: '\u00bdI\u2082(s) + e\u207b \u21cc I\u207b(aq)   E\u29b5 = +0.54 V',
        polHtml: '<strong>Polarity:</strong> I<sub>2</sub>/I<sup>&minus;</sup> is the <strong>positive pole (+)</strong>; the SHE is the <strong>negative pole (&minus;)</strong>.',
        flowHtml: '<strong>Electron Flow:</strong> I<sub>2</sub> is easier to reduce than H<sup>+</sup>, so electrons flow <strong>SHE &rarr; Pt electrode</strong> (I<sub>2</sub> reduced to I<sup>&minus;</sup>, H<sub>2</sub> oxidised).',
        methodHtml: '<strong>Solid Non-Metal Setup:</strong> Inert <strong>platinum electrode</strong> in contact with solid iodine I<sub>2</sub>(s) and 1.00 mol dm<sup>&minus;3</sup> I<sup>&minus;</sup>(aq) at 298 K.'
      }
    };

    const s2Btns = document.querySelectorAll('[data-ep-s2-preset]');
    s2Btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = s2Data[btn.dataset.epS2Preset];
        if (!d) return;
        s2Btns.forEach((b) => b.classList.toggle('active', b === btn));

        const appMetal = document.getElementById('ep-s2-app-metal');
        const appGas = document.getElementById('ep-s2-app-gas');
        const appSolid = document.getElementById('ep-s2-app-solid');
        if (appMetal) appMetal.style.display = d.app === 'metal' ? 'block' : 'none';
        if (appGas) appGas.style.display = d.app === 'gas' ? 'block' : 'none';
        if (appSolid) appSolid.style.display = d.app === 'solid' ? 'block' : 'none';

        if (d.app === 'metal') {
          const rod = document.getElementById('ep-s2-metal-rod');
          const rodLbl = document.getElementById('ep-s2-metal-rod-lbl');
          if (rod) { rod.setAttribute('fill', d.rodFill); rod.setAttribute('stroke', d.rodStroke); }
          if (rodLbl) rodLbl.textContent = d.rodLbl;
        }

        const sol = document.getElementById('ep-s2-left-sol');
        const lTitle = document.getElementById('ep-s2-left-label');
        const lConc = document.getElementById('ep-s2-left-conc');
        const vm = document.getElementById('ep-s2-vm-val');
        const pL = document.getElementById('ep-s2-pol-left');
        const pLTxt = document.getElementById('ep-s2-pol-left-txt');
        const pR = document.getElementById('ep-s2-pol-right');
        const pRTxt = document.getElementById('ep-s2-pol-right-txt');
        const eflow = document.getElementById('ep-s2-eflow-path');
        const dirTxt = document.getElementById('ep-s2-eflow-dir-txt');

        if (sol) sol.setAttribute('fill', d.solFill);
        if (lTitle) lTitle.textContent = d.leftTitle;
        if (lConc) lConc.textContent = d.leftConc;
        if (vm) vm.textContent = d.vm;
        if (pL) pL.setAttribute('fill', d.polLeftColor);
        if (pLTxt) pLTxt.textContent = d.polLeft;
        if (pR) pR.setAttribute('fill', d.polRightColor);
        if (pRTxt) pRTxt.textContent = d.polRight;
        if (eflow) eflow.setAttribute('class', d.flowCls);
        if (dirTxt) dirTxt.textContent = d.flowBanner;

        const cTitle = document.getElementById('ep-s2-card-title');
        const hLeft = document.getElementById('ep-s2-half-left');
        const polSum = document.getElementById('ep-s2-pol-summary');
        const flowSum = document.getElementById('ep-s2-flow-summary');
        const methNote = document.getElementById('ep-s2-method-note');

        if (cTitle) cTitle.textContent = d.leftTitle;
        if (hLeft) hLeft.innerHTML = formatChemHtml(d.eqLeft);
        if (polSum) polSum.innerHTML = d.polHtml;
        if (flowSum) flowSum.innerHTML = d.flowHtml;
        if (methNote) methNote.innerHTML = d.methodHtml;
      });
    });

    // --- Slide 3: Measuring E⦵ (Ion / Ion Half-Cells) ---
    const s3Data = {
      fe: {
        solFill: '#fde68a',
        leftTitle: 'Fe\u00b3\u207a(aq) / Fe\u00b2\u207a(aq) Half-Cell',
        ion1: 'Fe\u00b3\u207a(aq), 1.00 mol dm\u207b\u00b3 \u2022 Fe\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3',
        ion2: '(No H\u207a needed in half-equation)',
        ion3: '',
        vm: '+0.77 V',
        e0Badge: 'E\u29b5 = +0.77 V',
        halfEq: 'Fe\u00b3\u207a(aq) + e\u207b \u21cc Fe\u00b2\u207a(aq)',
        explain: 'Both Fe<sup>3+</sup> and Fe<sup>2+</sup> remain in solution, so an <strong>inert platinum electrode</strong> provides the surface for electron transfer without taking part in the reaction.',
        species: '<strong>Required in beaker:</strong> 1.00 mol dm<sup>&minus;3</sup> Fe<sup>3+</sup>(aq) + 1.00 mol dm<sup>&minus;3</sup> Fe<sup>2+</sup>(aq) at 298 K.'
      },
      mno4: {
        solFill: '#e9d5ff',
        leftTitle: 'MnO\u2084\u207b(aq) / Mn\u00b2\u207a(aq) Half-Cell (Acidic)',
        ion1: 'MnO\u2084\u207b(aq), 1.00 mol dm\u207b\u00b3 \u2022 Mn\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3',
        ion2: 'H\u207a(aq), 1.00 mol dm\u207b\u00b3 (essential!)',
        ion3: '',
        vm: '+1.52 V',
        e0Badge: 'E\u29b5 = +1.52 V',
        halfEq: 'MnO\u2084\u207b(aq) + 8H\u207a(aq) + 5e\u207b \u21cc Mn\u00b2\u207a(aq) + 4H\u2082O(l)',
        explain: 'H<sup>+</sup> ions are essential to convert purple manganate(VII) (MnO<sub>4</sub><sup>&minus;</sup>) to Mn<sup>2+</sup>, so <strong>1.00 mol dm<sup>&minus;3</sup> H<sup>+</sup>(aq)</strong> must also be present alongside both manganese ions.',
        species: '<strong>Required in beaker:</strong> 1.00 mol dm<sup>&minus;3</sup> MnO<sub>4</sub><sup>&minus;</sup>(aq) + 1.00 mol dm<sup>&minus;3</sup> Mn<sup>2+</sup>(aq) + 1.00 mol dm<sup>&minus;3</sup> H<sup>+</sup>(aq) at 298 K.'
      },
      vo2: {
        solFill: '#ccfbf1',
        leftTitle: 'VO\u00b2\u207a(aq) / V\u00b3\u207a(aq) Half-Cell (Acidic)',
        ion1: 'VO\u00b2\u207a(aq), 1.00 mol dm\u207b\u00b3 \u2022 V\u00b3\u207a(aq), 1.00 mol dm\u207b\u00b3',
        ion2: 'H\u207a(aq), 1.00 mol dm\u207b\u00b3 (essential!)',
        ion3: '',
        vm: '+0.34 V',
        e0Badge: 'E\u29b5 = +0.34 V',
        halfEq: 'VO\u00b2\u207a(aq) + 2H\u207a(aq) + e\u207b \u21cc V\u00b3\u207a(aq) + H\u2082O(l)',
        explain: 'Vanadium(+4) in VO<sup>2+</sup> and vanadium(+3) in V<sup>3+</sup> are coupled via an <strong>inert platinum electrode</strong> in acidic solution (H<sup>+</sup> required on the LHS of the half-equation).',
        species: '<strong>Required in beaker:</strong> 1.00 mol dm<sup>&minus;3</sup> VO<sup>2+</sup>(aq) + 1.00 mol dm<sup>&minus;3</sup> V<sup>3+</sup>(aq) + 1.00 mol dm<sup>&minus;3</sup> H<sup>+</sup>(aq) at 298 K.'
      }
    };

    const s3Btns = document.querySelectorAll('[data-ep-s3-preset]');
    s3Btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = s3Data[btn.dataset.epS3Preset];
        if (!d) return;
        s3Btns.forEach((b) => b.classList.toggle('active', b === btn));

        const sol = document.getElementById('ep-s3-left-sol');
        const title = document.getElementById('ep-s3-left-title');
        const i1 = document.getElementById('ep-s3-ion1-lbl');
        const i2 = document.getElementById('ep-s3-ion2-lbl');
        const i3 = document.getElementById('ep-s3-ion3-lbl');
        const vm = document.getElementById('ep-s3-vm-val');

        if (sol) sol.setAttribute('fill', d.solFill);
        if (title) title.textContent = d.leftTitle;
        if (i1) i1.textContent = d.ion1;
        if (i2) i2.textContent = d.ion2;
        if (i3) i3.textContent = d.ion3;
        if (vm) vm.textContent = d.vm;

        const cTitle = document.getElementById('ep-s3-card-title');
        const badge = document.getElementById('ep-s3-e0-badge');
        const eq = document.getElementById('ep-s3-half-eq');
        const exp = document.getElementById('ep-s3-explain');
        const sp = document.getElementById('ep-s3-species-list');

        if (cTitle) cTitle.textContent = d.leftTitle;
        if (badge) badge.innerHTML = formatChemHtml(d.e0Badge);
        if (eq) eq.textContent = d.halfEq;
        if (exp) exp.innerHTML = d.explain;
        if (sp) sp.innerHTML = d.species;
      });
    });
  }

  /* ================= RESPIRATORY SUBSTRATES: STEP-BY-STEP RQ CALCULATOR ================= */
  function initRqStepCalculator() {
    const tabsEl = document.getElementById('rqEqTabs');
    const stepBtnsEl = document.getElementById('rqStepBtns');
    const stageEl = document.getElementById('rqCalcStage');
    const refEl = document.getElementById('rqRefRow');
    const walkBtn = document.getElementById('rqWalkBtn');
    if (!tabsEl || !stepBtnsEl || !stageEl || !refEl || !walkBtn) return;

    const RQ_EQUATIONS = [
      {
        id: 'glucose', tab: 'Glucose', substrate: 'Carbohydrate', ref: 'carb',
        reactants: [{ f: 'C6H12O6', n: 1, role: 'sub' }, { f: 'O2', n: 6, role: 'o2' }],
        products: [{ f: 'CO2', n: 6, role: 'co2' }, { f: 'H2O', n: 6, role: 'h2o' }],
        co2: 6, o2: 6,
        meaning: 'RQ = 1.0 &rarr; the substrate is a <strong>carbohydrate</strong> (equal numbers of O<sub>2</sub> and CO<sub>2</sub> molecules).'
      },
      {
        id: 'palmitic', tab: 'Palmitic acid', substrate: 'Lipid', ref: 'lipid',
        reactants: [{ f: 'C16H32O2', n: 1, role: 'sub' }, { f: 'O2', n: 23, role: 'o2' }],
        products: [{ f: 'CO2', n: 16, role: 'co2' }, { f: 'H2O', n: 16, role: 'h2o' }],
        co2: 16, o2: 23,
        meaning: 'RQ &asymp; 0.7 &rarr; the substrate is a <strong>lipid</strong>. Fatty acids have many H atoms and few O atoms, so much more O<sub>2</sub> is needed per CO<sub>2</sub> released.'
      },
      {
        id: 'oleic', tab: 'Oleic acid', substrate: 'Lipid', ref: 'lipid',
        reactants: [{ f: 'C18H34O2', n: 1, role: 'sub' }, { f: 'O2', n: 25.5, role: 'o2' }],
        products: [{ f: 'CO2', n: 18, role: 'co2' }, { f: 'H2O', n: 17, role: 'h2o' }],
        co2: 18, o2: 25.5,
        meaning: 'RQ &asymp; 0.7 &rarr; the substrate is a <strong>lipid</strong>. (A coefficient such as 25.5 is allowed; you can also double the whole equation.)'
      },
      {
        id: 'malic', tab: 'Malic acid', substrate: 'Organic acid', ref: 'anaerobic',
        reactants: [{ f: 'C4H6O5', n: 1, role: 'sub' }, { f: 'O2', n: 3, role: 'o2' }],
        products: [{ f: 'CO2', n: 4, role: 'co2' }, { f: 'H2O', n: 3, role: 'h2o' }],
        co2: 4, o2: 3,
        meaning: 'RQ &gt; 1.0 &rarr; the substrate is an <strong>organic acid</strong>: it already contains a lot of O, so less O<sub>2</sub> is needed per CO<sub>2</sub> released.'
      },
      {
        id: 'yeast', tab: 'Yeast (no O\u2082)', substrate: 'Anaerobic', ref: 'anaerobic',
        reactants: [{ f: 'C6H12O6', n: 1, role: 'sub' }],
        products: [{ f: 'C2H5OH', n: 2, role: 'eth' }, { f: 'CO2', n: 2, role: 'co2' }],
        co2: 2, o2: 0,
        meaning: 'No O<sub>2</sub> is taken in but CO<sub>2</sub> is released &rarr; RQ cannot be calculated (very high, <strong>&gt; 1.0</strong>): this is <strong>anaerobic respiration</strong>.'
      }
    ];

    const REF_CARDS = [
      { key: 'carb', val: '1.0', lbl: 'Carbohydrate' },
      { key: 'protein', val: '0.9', lbl: 'Protein' },
      { key: 'lipid', val: '0.7', lbl: 'Lipid' },
      { key: 'anaerobic', val: '> 1.0', lbl: 'Anaerobic / organic acid' }
    ];

    const sub = (f) => f.replace(/(\d+)/g, '<sub>$1</sub>');
    const fmtN = (n) => (n === 1 ? '' : String(n));

    function atomCount(side) {
      const tot = { C: 0, H: 0, O: 0 };
      side.forEach((t) => {
        const re = /([A-Z][a-z]?)(\d*)/g;
        let m;
        while ((m = re.exec(t.f)) !== null) {
          const el = m[1];
          const c = m[2] ? Number(m[2]) : 1;
          if (tot[el] !== undefined) tot[el] += c * t.n;
        }
      });
      return tot;
    }

    let eqIdx = 0;
    let stepSel = 1; // 1..5 or 'all'
    let walkTimer = null;

    function stopWalk() {
      if (walkTimer) clearInterval(walkTimer);
      walkTimer = null;
      walkBtn.classList.remove('playing');
      walkBtn.innerHTML = '&#9654; Step-by-Step Process';
    }

    function termHtml(t, hi) {
      const cls = ['rq-term'];
      if (t.role === 'co2') cls.push('role-co2');
      if (t.role === 'o2') cls.push('role-o2');
      if (hi === t.role) cls.push('is-hi');
      return `<span class="${cls.join(' ')}">${t.n === 1 ? '' : `<b class="rq-coef">${fmtN(t.n)}</b>`}${sub(t.f)}</span>`;
    }

    function render() {
      const eq = RQ_EQUATIONS[eqIdx];
      const showAll = stepSel === 'all';
      const cur = showAll ? 5 : stepSel;

      tabsEl.querySelectorAll('.rq-eq-tab').forEach((b, i) => b.classList.toggle('active', i === eqIdx));
      stepBtnsEl.querySelectorAll('[data-rq-step]').forEach((b) => b.classList.toggle('active', b.dataset.rqStep === String(stepSel)));

      const hi = !showAll && cur === 2 ? 'co2' : !showAll && cur === 3 ? 'o2' : '';
      const eqHtml =
        eq.reactants.map((t) => termHtml(t, hi)).join('<span class="rq-plus">+</span>') +
        '<span class="rq-arrow">&rarr;</span>' +
        eq.products.map((t) => termHtml(t, hi)).join('<span class="rq-plus">+</span>');

      const L = atomCount(eq.reactants);
      const R = atomCount(eq.products);
      const balanceHtml = ['C', 'H', 'O']
        .map((el) => `<span class="rq-bal-item">${el}: ${L[el]} = ${R[el]}</span>`)
        .join('');

      const ok = L.C === R.C && L.H === R.H && L.O === R.O;
      const rqVal = eq.o2 === 0 ? null : eq.co2 / eq.o2;
      const rqTxt = rqVal === null ? 'undefined' : rqVal.toFixed(2);

      const rows = [];
      rows.push({
        n: 1,
        html: `<strong>Write the balanced equation.</strong> Check the atoms on both sides: <span class="rq-bal">${balanceHtml}</span> ${ok ? '&#10003; balanced' : ''}`
      });
      rows.push({
        n: 2,
        html: `<strong>Find the CO<sub>2</sub> produced.</strong> Read the number in front of CO<sub>2</sub> in the products: <span class="rq-val rq-val-co2">${eq.co2} CO<sub>2</sub></span>`
      });
      rows.push({
        n: 3,
        html: eq.o2 === 0
          ? `<strong>Find the O<sub>2</sub> taken in.</strong> There is no O<sub>2</sub> in the reactants: <span class="rq-val rq-val-o2">0 O<sub>2</sub></span>`
          : `<strong>Find the O<sub>2</sub> taken in.</strong> Read the number in front of O<sub>2</sub> in the reactants: <span class="rq-val rq-val-o2">${fmtN(eq.o2) || 1} O<sub>2</sub></span>`
      });
      rows.push({
        n: 4,
        html: `<strong>Substitute into the formula.</strong> <span class="rq-calc-line">RQ = CO<sub>2</sub> &divide; O<sub>2</sub> = ${eq.co2} &divide; ${eq.o2}</span>`
      });
      rows.push({
        n: 5,
        html: rqVal === null
          ? `<strong>Calculate &amp; interpret.</strong> <span class="rq-calc-line">${eq.co2} &divide; 0 &rarr; undefined</span> ${eq.meaning}`
          : `<strong>Calculate &amp; interpret.</strong> <span class="rq-calc-line">RQ = ${rqTxt}</span> (2 d.p.) &nbsp;${eq.meaning}`
      });

      const rowsHtml = rows
        .filter((r) => showAll || r.n <= cur)
        .map((r) => `<div class="rq-step-row${!showAll && r.n === cur ? ' is-current' : ''}"><span class="rq-step-badge">${r.n}</span><div>${r.html}</div></div>`)
        .join('');

      stageEl.innerHTML = `
        <div class="rq-eq-line">${eqHtml}</div>
        <div class="rq-eq-name">${sub(eq.reactants[0].f)} &mdash; ${eq.tab.replace('\u2082', '<sub>2</sub>')}</div>
        <div class="rq-step-list">${rowsHtml}</div>`;

      const showRef = showAll || cur >= 5;
      refEl.innerHTML = REF_CARDS.map((c) => {
        const active = showRef && c.key === eq.ref;
        return `<div class="rq-ref-chip${active ? ' active' : ''}"><span class="rq-ref-val">${c.val}</span><span class="rq-ref-lbl">${c.lbl}</span></div>`;
      }).join('');
    }

    tabsEl.innerHTML = RQ_EQUATIONS.map((e, i) => `<button type="button" class="rq-eq-tab" data-rq-eq="${i}">${e.tab.replace('\u2082', '<sub>2</sub>')}</button>`).join('');
    stepBtnsEl.innerHTML =
      '<button type="button" class="ctrl-btn" data-rq-step="all">All</button>' +
      [1, 2, 3, 4, 5].map((n) => `<button type="button" class="ctrl-btn" data-rq-step="${n}">${n}</button>`).join('');

    tabsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rq-eq]');
      if (!b) return;
      stopWalk();
      eqIdx = Number(b.dataset.rqEq);
      stepSel = 1;
      render();
    });

    stepBtnsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rq-step]');
      if (!b) return;
      stopWalk();
      stepSel = b.dataset.rqStep === 'all' ? 'all' : Number(b.dataset.rqStep);
      render();
    });

    walkBtn.addEventListener('click', () => {
      if (walkTimer) {
        stopWalk();
        return;
      }
      stepSel = 1;
      render();
      walkBtn.classList.add('playing');
      walkBtn.innerHTML = '&#9646;&#9646; Auto-Stepping...';
      walkTimer = setInterval(() => {
        if (stepSel === 'all' || stepSel >= 5) {
          stopWalk();
          return;
        }
        stepSel += 1;
        render();
      }, 3200);
    });

    render();
  }

  /* ==========================================================================
     INHERITANCE — 16.1 REPRODUCTION INTERACTIVES & 3D FLASHCARDS
     ========================================================================== */
  function buildFlashcardDeck(cfg) {
    const container = document.getElementById(cfg.containerId);
    const masteryEl = document.getElementById(cfg.masteryId);
    const allCards = Array.isArray(cfg.cards) ? cfg.cards : [];
    if (!container || !allCards.length) return () => {};

    let order = allCards.map((_, i) => i);
    let statuses = {}; // idx -> 'mastered' | 'learning'
    let filterLearningOnly = false;
    let cursor = 0;
    let flipped = false;

    function getVisibleOrder() {
      if (!filterLearningOnly) return order;
      const filtered = order.filter((idx) => statuses[idx] !== 'mastered');
      return filtered.length ? filtered : order;
    }

    function updateMasteryPill() {
      const count = Object.values(statuses).filter((s) => s === 'mastered').length;
      if (masteryEl) masteryEl.textContent = `${count} / ${allCards.length} Mastered`;
    }

    function render() {
      const visible = getVisibleOrder();
      if (cursor >= visible.length) cursor = 0;
      if (cursor < 0) cursor = visible.length - 1;
      const cardIdx = visible[cursor];
      const card = allCards[cardIdx];
      const st = statuses[cardIdx] || '';
      const unmasteredCount = order.filter((i) => statuses[i] !== 'mastered').length;
      const catColor = card.color || 'blue';

      const statusTag =
        st === 'mastered'
          ? '<span class="flashcard-status-tag mastered">&#10003; Got It</span>'
          : st === 'learning'
            ? '<span class="flashcard-status-tag learning">&#8635; Still Learning</span>'
            : '<span class="flashcard-status-tag" style="color:var(--text-muted);">Unreviewed</span>';

      const dotsHtml = visible
        .map((origIdx, vIdx) => {
          const dSt = statuses[origIdx];
          const cls =
            'flashcard-dot' +
            (vIdx === cursor ? ' active' : '') +
            (dSt === 'mastered' ? ' is-mastered' : dSt === 'learning' ? ' is-learning' : '');
          return `<button type="button" class="${cls}" data-fc-dot="${vIdx}" title="${escapeHtml(allCards[origIdx].term)}" aria-label="Jump to card ${vIdx + 1}"></button>`;
        })
        .join('');

      container.innerHTML = `
        <div class="flashcard-toolbar">
          <span class="flashcard-progress-pill">Card ${cursor + 1} of ${visible.length}</span>
          <div class="flashcard-filter-group">
            <button type="button" class="ctrl-btn${filterLearningOnly ? ' accent-magenta active' : ''}" data-fc-act="filter">
              ${filterLearningOnly ? 'Showing Unmastered' : `Review Unmastered (${unmasteredCount})`}
            </button>
            <button type="button" class="ctrl-btn" data-fc-act="shuffle">&#128256; Shuffle</button>
          </div>
        </div>

        <div class="flashcard-scene" data-fc-act="flip" role="button" tabindex="0" aria-label="Flip flashcard for ${escapeHtml(card.term)}">
          <div class="flashcard-card${flipped ? ' is-flipped' : ''}">
            <div class="flashcard-face flashcard-front cat-${escapeHtml(catColor)}">
              <div class="flashcard-top-row">
                <span class="stage-pill ${escapeHtml(catColor)}">${escapeHtml(card.category || 'Key Term')}</span>
                ${statusTag}
              </div>
              <div class="flashcard-term">${escapeHtml(card.term)}</div>
              <div class="flashcard-tap-hint">&#128070; Click card to flip &amp; reveal definition</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="flashcard-top-row">
                <span class="stage-pill blue">${escapeHtml(card.term)}</span>
                ${statusTag}
              </div>
              <div class="flashcard-def">${escapeHtml(card.definition)}</div>
              ${card.example ? `<div class="flashcard-example"><strong>Example:</strong> ${escapeHtml(card.example)}</div>` : ''}
            </div>
          </div>
        </div>

        <div class="flashcard-actions">
          <div class="flashcard-nav-btns">
            <button type="button" class="ctrl-btn" data-fc-act="prev">&larr; Prev</button>
            <button type="button" class="ctrl-btn active" data-fc-act="flip">Flip</button>
            <button type="button" class="ctrl-btn" data-fc-act="next">Next &rarr;</button>
          </div>
          <div class="flashcard-rate-btns">
            <button type="button" class="ctrl-btn${st === 'learning' ? ' accent-magenta active' : ''}" data-fc-act="learning">Still Learning</button>
            <button type="button" class="ctrl-btn accent-green${st === 'mastered' ? ' active' : ''}" data-fc-act="mastered">&#10003; Got It</button>
          </div>
        </div>

        <div class="flashcard-dots">${dotsHtml}</div>`;

      updateMasteryPill();
    }

    container.onclick = (e) => {
      const dot = e.target.closest('[data-fc-dot]');
      if (dot) {
        cursor = Number(dot.dataset.fcDot);
        flipped = false;
        render();
        return;
      }
      const actEl = e.target.closest('[data-fc-act]');
      if (!actEl) return;
      const act = actEl.dataset.fcAct;
      const visible = getVisibleOrder();
      const cardIdx = visible[cursor];

      if (act === 'flip') {
        flipped = !flipped;
        const cardEl = container.querySelector('.flashcard-card');
        if (cardEl) cardEl.classList.toggle('is-flipped', flipped);
        return;
      }
      if (act === 'prev') {
        cursor = (cursor - 1 + visible.length) % visible.length;
        flipped = false;
        render();
        return;
      }
      if (act === 'next') {
        cursor = (cursor + 1) % visible.length;
        flipped = false;
        render();
        return;
      }
      if (act === 'shuffle') {
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        cursor = 0;
        flipped = false;
        render();
        return;
      }
      if (act === 'filter') {
        const unmastered = order.filter((i) => statuses[i] !== 'mastered');
        if (!filterLearningOnly && !unmastered.length) return;
        filterLearningOnly = !filterLearningOnly;
        cursor = 0;
        flipped = false;
        render();
        return;
      }
      if (act === 'mastered') {
        statuses[cardIdx] = 'mastered';
        flipped = false;
        const nextVis = getVisibleOrder();
        if (filterLearningOnly && nextVis.length && !nextVis.includes(cardIdx)) {
          cursor = cursor % nextVis.length;
        } else {
          cursor = (cursor + 1) % visible.length;
        }
        render();
        return;
      }
      if (act === 'learning') {
        statuses[cardIdx] = 'learning';
        flipped = false;
        cursor = (cursor + 1) % visible.length;
        render();
      }
    };

    container.onkeydown = (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('.flashcard-scene')) {
        e.preventDefault();
        flipped = !flipped;
        const cardEl = container.querySelector('.flashcard-card');
        if (cardEl) cardEl.classList.toggle('is-flipped', flipped);
      }
    };

    render();

    return function resetFlashcards() {
      order = allCards.map((_, i) => i);
      statuses = {};
      filterLearningOnly = false;
      cursor = 0;
      flipped = false;
      render();
    };
  }

  function initReproductionInteractives() {
    /* ----- SLIDE 0: Species Ploidy Switcher on Life Cycle Diagram ----- */
    const speciesBar = document.getElementById('reproSpeciesBar');
    if (speciesBar) {
      const SPECIES = {
        human: { name: 'Human', n: 23, twoN: 46 },
        mosquito: { name: 'Mosquito', n: 3, twoN: 6 },
        avocado: { name: 'Avocado Tree', n: 12, twoN: 24 }
      };
      const bannerEl = document.getElementById('reproSpeciesBanner');
      const adultEl = document.getElementById('repAdultPloidy');
      const maleEl = document.getElementById('repMaleGamete');
      const femaleEl = document.getElementById('repFemaleGamete');
      const zygoteEl = document.getElementById('repZygotePloidy');
      const mitosisEl = document.getElementById('repMitosisPloidy');
      const centerEl = document.getElementById('repCenterNote');

      function setSpecies(key) {
        const sp = SPECIES[key] || SPECIES.human;
        speciesBar.querySelectorAll('[data-species]').forEach((b) => {
          b.classList.toggle('active', b.dataset.species === key);
        });
        if (bannerEl) bannerEl.textContent = `Sexual Reproduction Life Cycle — ${sp.name}: Haploid (n = ${sp.n}) • Diploid (2n = ${sp.twoN})`;
        if (adultEl) adultEl.textContent = `Body cells: 2n = ${sp.twoN} chromosomes`;
        if (maleEl) maleEl.textContent = `n = ${sp.n}`;
        if (femaleEl) femaleEl.textContent = `n = ${sp.n}`;
        if (zygoteEl) zygoteEl.textContent = `Single cell: 2n = ${sp.twoN} chromosomes`;
        if (mitosisEl) mitosisEl.textContent = `all ${sp.twoN} chromosomes (2n)`;
        if (centerEl) centerEl.textContent = `${sp.twoN} → ${sp.n} + ${sp.n} → ${sp.twoN}`;
      }

      speciesBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-species]');
        if (btn) setSpecies(btn.dataset.species);
      });
      setSpecies('human');
    }

    /* ----- SLIDE 1: Interactive Real Human Karyogram Overlay ----- */
    const karyoSvg = document.getElementById('karyoOverlaySvg');
    const karyoModeControls = document.getElementById('karyoModeControls');
    const karyoDetailBar = document.getElementById('karyoDetailBar');
    if (karyoSvg && karyoModeControls) {
      // Exact bounding boxes measured on karyogram_human.png scaled to 600x470 viewBox
      const PAIRS = [
        // Row 1 (1..5)
        { id: '1', x0: 20, x1: 74, y0: 18, y1: 112, note: 'Largest human homologous pair. Both copies carry the same genes at the same positions — one maternal, one paternal.' },
        { id: '2', x0: 105, x1: 151, y0: 18, y1: 112, note: 'Second largest homologous pair; matching length, centromere position, and G-banding pattern.' },
        { id: '3', x0: 190, x1: 243, y0: 18, y1: 112, note: 'Homologous pair 3: two matching chromosomes carrying the same set of genes at identical loci.' },
        { id: '4', x0: 402, x1: 445, y0: 18, y1: 112, note: 'Homologous pair 4: one inherited from the mother, one from the father.' },
        { id: '5', x0: 489, x1: 529, y0: 18, y1: 112, note: 'Homologous pair 5: arranged in descending order of chromosome size.' },
        // Row 2 (6..12)
        { id: '6', x0: 26, x1: 65, y0: 142, y1: 211, note: 'Homologous pair 6: medium-sized autosomes carrying matching genes in matching positions.' },
        { id: '7', x0: 116, x1: 148, y0: 142, y1: 211, note: 'Homologous pair 7: both members have identical banding patterns and gene loci.' },
        { id: '8', x0: 194, x1: 238, y0: 142, y1: 211, note: 'Homologous pair 8: one chromosome belongs to the maternal set (n), one to the paternal set (n).' },
        { id: '9', x0: 277, x1: 315, y0: 142, y1: 211, note: 'Homologous pair 9: carries genes such as the ABO blood group locus.' },
        { id: '10', x0: 368, x1: 399, y0: 142, y1: 211, note: 'Homologous pair 10: part of the 22 pairs of autosomes in every human diploid cell.' },
        { id: '11', x0: 449, x1: 488, y0: 142, y1: 211, note: 'Homologous pair 11: carries important genes including the β-globin (HBB) and tyrosinase (TYR) genes.' },
        { id: '12', x0: 535, x1: 577, y0: 142, y1: 211, note: 'Homologous pair 12: matching pair with the same genes in the same positions.' },
        // Row 3 (13..18)
        { id: '13', x0: 22, x1: 71, y0: 277, y1: 322, note: 'Homologous pair 13: smaller autosomes arranged by length and centromere position.' },
        { id: '14', x0: 111, x1: 157, y0: 277, y1: 322, note: 'Homologous pair 14: two matching chromosomes in a diploid (2n = 46) nucleus.' },
        { id: '15', x0: 198, x1: 227, y0: 277, y1: 322, note: 'Homologous pair 15: one chromosome is passed into each haploid (n = 23) gamete.' },
        { id: '16', x0: 367, x1: 398, y0: 277, y1: 322, note: 'Homologous pair 16: same length, same centromere position, same gene loci.' },
        { id: '17', x0: 450, x1: 489, y0: 277, y1: 322, note: 'Homologous pair 17: carries matching genes on both maternal and paternal chromosomes.' },
        { id: '18', x0: 543, x1: 572, y0: 277, y1: 322, note: 'Homologous pair 18: part of the two complete sets of chromosomes in a diploid cell.' },
        // Row 4 (19..22, XY)
        { id: '19', x0: 117, x1: 144, y0: 378, y1: 432, note: 'Homologous pair 19: short chromosomes with matching gene positions.' },
        { id: '20', x0: 198, x1: 226, y0: 378, y1: 432, note: 'Homologous pair 20: arranged near the end because they are among the smallest chromosomes.' },
        { id: '21', x0: 367, x1: 397, y0: 378, y1: 432, note: 'Homologous pair 21: the smallest human autosome pair.' },
        { id: '22', x0: 456, x1: 485, y0: 378, y1: 432, note: 'Homologous pair 22: the 22nd pair of autosomes.' },
        { id: 'XY', x0: 538, x1: 575, y0: 376, y1: 434, isSex: true, note: 'Sex chromosomes (XY — human male). Unlike pairs 1–22, X is much longer than Y and carries many genes not present on Y. Females have XX.' }
      ];

      let activeMode = 'overview';
      let selectedId = null;

      function renderKaryogram() {
        const parts = [];
        PAIRS.forEach((p) => {
          const w = p.x1 - p.x0;
          const h = p.y1 - p.y0;
          const cx = (p.x0 + p.x1) / 2;
          const labelY = p.y1 + 15;

          let dimmed = false;
          let selected = selectedId === p.id;
          let haploidHl = false;

          if (activeMode === 'homologous') {
            if (!selectedId) selected = p.id === '1';
            dimmed = !selected;
          } else if (activeMode === 'sex') {
            selected = p.id === 'XY';
            dimmed = !selected;
          } else if (activeMode === 'haploid') {
            haploidHl = true;
          }

          const cls =
            'karyo-pair-group' +
            (dimmed ? ' is-dimmed' : '') +
            (selected ? ' is-selected' : '') +
            (haploidHl ? ' is-haploid-hl' : '');

          // In haploid mode, highlight ONLY the left chromosome of each pair in green (1 set = 23!)
          const haploidOverlay = haploidHl
            ? `<rect x="${p.x0 - 1}" y="${p.y0 - 1}" width="${(w / 2).toFixed(1)}" height="${h + 2}" rx="4" fill="rgba(36, 138, 98, 0.24)" stroke="#248a62" stroke-width="1.8" />`
            : '';

          const labelFill = selected ? '#b8296b' : haploidHl ? '#248a62' : p.isSex ? '#20719c' : '#0c354d';

          parts.push(`
            <g class="${cls}" data-karyo-id="${p.id}">
              <rect class="karyo-box" x="${p.x0 - 3}" y="${p.y0 - 3}" width="${w + 6}" height="${h + 6}" rx="6" fill="transparent" stroke="transparent" stroke-width="1.5" />
              ${haploidOverlay}
              <text x="${cx}" y="${labelY}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${labelFill}">${p.id}</text>
            </g>`);
        });

        // Add subtle legend callout in the empty space of Row 1 (between pair 3 and pair 4: x=255..392)
        if (activeMode === 'homologous') {
          parts.push(`
            <rect x="254" y="22" width="136" height="84" rx="10" fill="#fce8f2" stroke="#b8296b" stroke-width="1.6" />
            <text x="322" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b8296b">Homologous Pair</text>
            <text x="322" y="58" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0c354d">&bull; Same length &amp; bands</text>
            <text x="322" y="73" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0c354d">&bull; Same genes &amp; loci</text>
            <text x="322" y="88" text-anchor="middle" font-size="9.2" font-weight="700" fill="#248a62">&bull; 1 maternal + 1 paternal</text>`);
        } else if (activeMode === 'haploid') {
          parts.push(`
            <rect x="254" y="22" width="136" height="84" rx="10" fill="#e2f5ed" stroke="#248a62" stroke-width="1.6" />
            <text x="322" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#248a62">1 Complete Set (n)</text>
            <text x="322" y="59" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0c354d">Green = 1 from each</text>
            <text x="322" y="74" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0c354d">pair &rarr; 23 chromosomes</text>
            <text x="322" y="91" text-anchor="middle" font-size="9.2" font-weight="800" fill="#248a62">Haploid gamete (n = 23)</text>`);
        } else if (activeMode === 'sex') {
          parts.push(`
            <rect x="254" y="22" width="136" height="84" rx="10" fill="#e6f2f8" stroke="#20719c" stroke-width="1.6" />
            <text x="322" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#20719c">Sex Chromosomes</text>
            <text x="322" y="59" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0c354d">X = long, many genes</text>
            <text x="322" y="74" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0c354d">Y = short, few genes</text>
            <text x="322" y="91" text-anchor="middle" font-size="9.2" font-weight="800" fill="#b8296b">XY = Male &bull; XX = Female</text>`);
        } else {
          parts.push(`
            <rect x="254" y="26" width="136" height="74" rx="10" fill="#f4f8fb" stroke="#c5d9e8" stroke-width="1.4" />
            <text x="322" y="47" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0c354d">Diploid Cell (2n = 46)</text>
            <text x="322" y="64" text-anchor="middle" font-size="9.5" font-weight="700" fill="#20719c">22 autosome pairs</text>
            <text x="322" y="79" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b8296b">+ 1 sex pair (XY)</text>
            <text x="322" y="93" text-anchor="middle" font-size="8.8" font-weight="600" fill="#4a6375">Click any pair to inspect</text>`);
        }

        karyoSvg.innerHTML = parts.join('');
      }

      function updateDetailBar() {
        if (!karyoDetailBar) return;
        if (selectedId) {
          const p = PAIRS.find((x) => x.id === selectedId);
          if (p) {
            karyoDetailBar.innerHTML = `<span><strong>${p.isSex ? 'Sex Chromosomes (Pair 23: XY)' : 'Chromosome Pair ' + p.id}:</strong> ${escapeHtml(p.note)}</span>`;
            return;
          }
        }
        if (activeMode === 'homologous') {
          karyoDetailBar.innerHTML = '<span><strong>Homologous Pair Highlighted (Pair 1):</strong> Two chromosomes with the same length and structure that carry the <strong>same genes in the same positions</strong>. Click any other numbered pair to inspect it!</span>';
        } else if (activeMode === 'haploid') {
          karyoDetailBar.innerHTML = '<span><strong>Haploid Set (<em>n</em> = 23):</strong> Taking <strong>one chromosome from each of the 23 pairs</strong> (highlighted in green) gives one complete set of genes &mdash; exactly what a human gamete carries!</span>';
        } else if (activeMode === 'sex') {
          karyoDetailBar.innerHTML = '<span><strong>Sex Chromosomes (XY):</strong> This karyogram is from a human male. The X and Y chromosomes do not match in size, unlike the 22 homologous pairs of autosomes.</span>';
        } else {
          karyoDetailBar.innerHTML = '<span><strong>Human Male Karyogram (2<em>n</em> = 46):</strong> Click any numbered pair above to inspect it. Chromosomes 1&ndash;22 are arranged in descending order of size, followed by X and Y. <em>Image: NHGRI (Public Domain).</em></span>';
        }
      }

      karyoModeControls.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-karyo-mode]');
        if (!btn) return;
        activeMode = btn.dataset.karyoMode;
        selectedId = null;
        karyoModeControls.querySelectorAll('[data-karyo-mode]').forEach((b) => {
          b.classList.toggle('active', b.dataset.karyoMode === activeMode);
        });
        renderKaryogram();
        updateDetailBar();
      });

      karyoSvg.addEventListener('click', (e) => {
        const grp = e.target.closest('[data-karyo-id]');
        if (!grp) return;
        selectedId = grp.dataset.karyoId;
        renderKaryogram();
        updateDetailBar();
      });

      renderKaryogram();
      updateDetailBar();
    }

    /* ----- SLIDE 2: Interactive Reduction Division Generation Simulator ----- */
    const reductSvg = document.getElementById('reductSimSvg');
    const reductSpeciesControls = document.getElementById('reductSpeciesControls');
    const reductGenBar = document.getElementById('reductGenBar');
    const reductPlayBtn = document.getElementById('reductPlayBtn');
    const reductFootnote = document.getElementById('reductFootnote');
    if (reductSvg && reductSpeciesControls && reductGenBar) {
      const REDUCT_SP = {
        human: { name: 'Human', twoN: 46, n: 23 },
        drosophila: { name: 'Drosophila', twoN: 8, n: 4 },
        maize: { name: 'Maize Plant', twoN: 20, n: 10 }
      };

      let spKey = 'human';
      let genSel = '1'; // '1' | '2' | '3' | 'all'
      let stepTimer = null;

      function stopReductPlay() {
        if (stepTimer) {
          clearInterval(stepTimer);
          stepTimer = null;
        }
        if (reductPlayBtn) {
          reductPlayBtn.classList.remove('active');
          reductPlayBtn.innerHTML = '&#9654; Step-by-Step';
        }
      }

      function syncGenButtons() {
        reductGenBar.querySelectorAll('[data-reduct-gen]').forEach((b) => {
          b.classList.toggle('active', b.dataset.reductGen === genSel);
        });
      }

      function renderReductSim() {
        const sp = REDUCT_SP[spKey] || REDUCT_SP.human;
        const showUpTo = genSel === 'all' ? 3 : Number(genSel);
        const focusGen = genSel === 'all' ? 3 : Number(genSel);
        const maxChr = sp.twoN * 8; // 16n

        const xs = [156, 328, 500, 672];
        const stageNames = ['Grandparents', 'Gen 1: Parents', 'Gen 2: Children', 'Gen 3: Grandchildren'];
        const shortNames = ['Grandparents', 'Parents', 'Children', 'Grandchildren'];

        const withNodes = [
          { g: 0, nLbl: '2n', c: sp.twoN, tag: 'Start (2n)' },
          { g: 1, nLbl: '2n', c: sp.twoN, tag: '1× Constant' },
          { g: 2, nLbl: '2n', c: sp.twoN, tag: '1× Constant' },
          { g: 3, nLbl: '2n', c: sp.twoN, tag: '1× Constant' }
        ];

        const withoutNodes = [
          { g: 0, nLbl: '2n', c: sp.twoN, mult: 1, tag: 'Start (2n)', fill: '#20719c' },
          { g: 1, nLbl: '4n', c: sp.twoN * 2, mult: 2, tag: '2× Doubled!', fill: '#b8296b' },
          { g: 2, nLbl: '8n', c: sp.twoN * 4, mult: 4, tag: '4× Quadrupled!', fill: '#981b56' },
          { g: 3, nLbl: '16n', c: sp.twoN * 8, mult: 8, tag: '8× Unsustainable!', fill: '#781040' }
        ];

        // Vertical focus band + subtle column guide lines
        const focusBand =
          genSel !== 'all'
            ? `<rect x="${xs[focusGen] - 50}" y="42" width="100" height="352" rx="10" fill="rgba(255, 245, 191, 0.42)" stroke="#dfb228" stroke-width="1.2" stroke-dasharray="4 3" />`
            : '';

        const colHeaders = xs
          .map((x, i) => {
            const active = i <= showUpTo;
            const isFocus = genSel !== 'all' && i === focusGen;
            return `
              <line x1="${x}" y1="60" x2="${x}" y2="386" stroke="${isFocus ? '#dfb228' : '#d5e4ee'}" stroke-width="1.2" stroke-dasharray="3 3" opacity="${active ? 0.75 : 0.3}" />
              <text x="${x}" y="56" text-anchor="middle" font-size="10" font-weight="800" fill="${
                isFocus ? '#0c354d' : active ? '#20719c' : '#8aa2b5'
              }">${stageNames[i]}</text>`;
          })
          .join('');

        // Swimlane 1: WITH Reduction Division (Green)
        const withLaneHtml = withNodes
          .map((node, i) => {
            const x = xs[i];
            const visible = i <= showUpTo;
            const op = visible ? 1 : 0.16;
            const isStart = i === 0;
            const boxFill = isStart ? '#e6f2f8' : '#248a62';
            const boxStroke = isStart ? '#20719c' : '#1b6e4e';
            const topTxtFill = isStart ? '#20719c' : '#e2f5ed';
            const mainTxtFill = isStart ? '#0c354d' : '#fff5bf';

            const arrow =
              i > 0
                ? `<g opacity="${op}" style="transition:opacity 0.25s ease;">
                     <line x1="${xs[i - 1] + 45}" y1="99" x2="${x - 47}" y2="99" stroke="#248a62" stroke-width="2.2" marker-end="url(#rd-arr-grn)" />
                     <text x="${(xs[i - 1] + x) / 2}" y="91" text-anchor="middle" font-size="9.2" font-weight="800" fill="#248a62">${sp.n} + ${sp.n}</text>
                     <text x="${(xs[i - 1] + x) / 2}" y="113" text-anchor="middle" font-size="8.2" font-weight="700" fill="#4a6375">&divide;2 (n + n)</text>
                   </g>`
                : '';

            return `
              ${arrow}
              <g opacity="${op}" style="transition:opacity 0.25s ease;">
                <rect x="${x - 43}" y="76" width="86" height="46" rx="9" fill="${boxFill}" stroke="${boxStroke}" stroke-width="1.6" />
                <text x="${x}" y="92" text-anchor="middle" font-size="8.4" font-weight="700" fill="${topTxtFill}">${node.tag}</text>
                <text x="${x}" y="111" text-anchor="middle" font-size="12" font-weight="800" fill="${mainTxtFill}">${node.nLbl} = ${node.c}</text>
              </g>`;
          })
          .join('');

        // Swimlane 2: WITHOUT Reduction Division (Magenta)
        const withoutLaneHtml = withoutNodes
          .map((node, i) => {
            const x = xs[i];
            const visible = i <= showUpTo;
            const op = visible ? 1 : 0.16;
            const isStart = i === 0;
            const boxFill = isStart ? '#e6f2f8' : node.fill;
            const boxStroke = isStart ? '#20719c' : '#630c34';
            const topTxtFill = isStart ? '#20719c' : '#fce8f2';
            const mainTxtFill = isStart ? '#0c354d' : '#fff5bf';
            const prevC = i > 0 ? withoutNodes[i - 1].c : sp.twoN;

            const arrow =
              i > 0
                ? `<g opacity="${op}" style="transition:opacity 0.25s ease;">
                     <line x1="${xs[i - 1] + 45}" y1="173" x2="${x - 47}" y2="173" stroke="#b8296b" stroke-width="2.2" marker-end="url(#rd-arr-mag)" />
                     <text x="${(xs[i - 1] + x) / 2}" y="165" text-anchor="middle" font-size="9.2" font-weight="800" fill="#b8296b">${prevC} + ${prevC}</text>
                     <text x="${(xs[i - 1] + x) / 2}" y="187" text-anchor="middle" font-size="8.2" font-weight="700" fill="#8c2352">no &divide;2!</text>
                   </g>`
                : '';

            return `
              ${arrow}
              <g opacity="${op}" style="transition:opacity 0.25s ease;">
                <rect x="${x - 43}" y="150" width="86" height="46" rx="9" fill="${boxFill}" stroke="${boxStroke}" stroke-width="1.6" />
                <text x="${x}" y="166" text-anchor="middle" font-size="8.4" font-weight="700" fill="${topTxtFill}">${node.tag}</text>
                <text x="${x}" y="185" text-anchor="middle" font-size="12" font-weight="800" fill="${mainTxtFill}">${node.nLbl} = ${node.c}</text>
              </g>`;
          })
          .join('');

        // Lower Chart: Chromosome Number vs Generation Growth Curve
        const yTop = 270;
        const yBottom = 386;
        const plotH = yBottom - yTop;
        const yOf = (c) => Number((yBottom - (c / maxChr) * plotH).toFixed(1));

        const yTicks = [0, sp.twoN * 2, sp.twoN * 4, sp.twoN * 8];
        const yGridHtml = yTicks
          .map((val) => {
            const yy = yOf(val);
            return `
              <line x1="104" y1="${yy}" x2="718" y2="${yy}" stroke="${val === 0 ? '#7fa0b8' : '#e4eef5'}" stroke-width="${val === 0 ? 1.5 : 1}" />
              <text x="96" y="${yy + 3.5}" text-anchor="end" font-size="9.2" font-weight="700" fill="#4a6375">${val}</text>`;
          })
          .join('');

        const fullWithoutPts = withoutNodes.map((n, i) => `${xs[i]},${yOf(n.c)}`).join(' ');
        const visWithPts = withNodes.slice(0, showUpTo + 1).map((n, i) => `${xs[i]},${yOf(n.c)}`).join(' ');
        const visWithoutPts = withoutNodes.slice(0, showUpTo + 1).map((n, i) => `${xs[i]},${yOf(n.c)}`).join(' ');
        const areaPts = `${xs[0]},${yBottom} ${visWithoutPts} ${xs[showUpTo]},${yBottom}`;

        const dotsHtml = xs
          .map((x, i) => {
            const visible = i <= showUpTo;
            if (!visible) {
              return `
                <circle cx="${x}" cy="${yOf(withNodes[i].c)}" r="3.5" fill="#248a62" opacity="0.2" />
                <circle cx="${x}" cy="${yOf(withoutNodes[i].c)}" r="3.5" fill="#b8296b" opacity="0.2" />`;
            }
            const yG = yOf(withNodes[i].c);
            const yM = yOf(withoutNodes[i].c);
            if (i === 0) {
              return `
                <circle cx="${x}" cy="${yG}" r="5.5" fill="#20719c" stroke="#ffffff" stroke-width="1.8" />
                <text x="${x - 10}" y="${yG + 3.5}" text-anchor="end" font-size="9.5" font-weight="800" fill="#0c354d">2n=${sp.twoN}</text>`;
            }
            return `
              <circle cx="${x}" cy="${yG}" r="5" fill="#248a62" stroke="#ffffff" stroke-width="1.6" />
              <text x="${x}" y="${yG + 13.5}" text-anchor="middle" font-size="9.2" font-weight="800" fill="#248a62">${withNodes[i].c} (1&times;)</text>
              <circle cx="${x}" cy="${yM}" r="5.5" fill="${withoutNodes[i].fill}" stroke="#ffffff" stroke-width="1.6" />
              <rect x="${x - 34}" y="${yM - 24}" width="68" height="16" rx="8" fill="${withoutNodes[i].fill}" />
              <text x="${x}" y="${yM - 13}" text-anchor="middle" font-size="8.8" font-weight="800" fill="#fff5bf">${withoutNodes[i].c} (${withoutNodes[i].mult}&times;)</text>`;
          })
          .join('');

        const xAxisLabels = xs
          .map(
            (x, i) =>
              `<text x="${x}" y="403" text-anchor="middle" font-size="9.5" font-weight="${
                i <= showUpTo ? '800' : '600'
              }" fill="${i <= showUpTo ? '#0c354d' : '#8aa2b5'}">${shortNames[i]}</text>`
          )
          .join('');

        reductSvg.innerHTML = `
          <defs>
            <marker id="rd-arr-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#248a62" />
            </marker>
            <marker id="rd-arr-mag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#b8296b" />
            </marker>
          </defs>
          <rect x="6" y="6" width="748" height="418" rx="14" fill="#f7fbfe" stroke="#c5d9e8" stroke-width="1.8" />
          <rect x="18" y="12" width="724" height="26" rx="8" fill="#0c354d" />
          <text x="380" y="29" text-anchor="middle" font-size="11.4" font-weight="800" fill="#fff5bf">
            Family Lineage &amp; Growth Curve &mdash; ${sp.name}: Diploid (2n = ${sp.twoN}) &bull; Haploid Gamete (n = ${sp.n})
          </text>

          ${focusBand}
          ${colHeaders}

          <!-- Swimlane 1: WITH Reduction -->
          <rect x="18" y="66" width="724" height="66" rx="10" fill="#ffffff" fill-opacity="0.82" stroke="#7fd1b0" stroke-width="1.6" />
          <rect x="18" y="66" width="84" height="66" rx="10" fill="#248a62" />
          <rect x="92" y="66" width="10" height="66" fill="#248a62" />
          <text x="60" y="88" text-anchor="middle" font-size="10.2" font-weight="800" fill="#ffffff">WITH</text>
          <text x="60" y="102" text-anchor="middle" font-size="9.5" font-weight="700" fill="#e2f5ed">Reduction</text>
          <text x="60" y="117" text-anchor="middle" font-size="8.4" font-weight="800" fill="#fff5bf">(Meiosis &divide;2)</text>
          ${withLaneHtml}

          <!-- Swimlane 2: WITHOUT Reduction -->
          <rect x="18" y="140" width="724" height="66" rx="10" fill="#ffffff" fill-opacity="0.82" stroke="#e38ab3" stroke-width="1.6" />
          <rect x="18" y="140" width="84" height="66" rx="10" fill="#b8296b" />
          <rect x="92" y="140" width="10" height="66" fill="#b8296b" />
          <text x="60" y="162" text-anchor="middle" font-size="10.2" font-weight="800" fill="#ffffff">WITHOUT</text>
          <text x="60" y="176" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fce8f2">Reduction</text>
          <text x="60" y="191" text-anchor="middle" font-size="8.4" font-weight="800" fill="#fff5bf">(No halving!)</text>
          ${withoutLaneHtml}

          <!-- Lower Growth Curve Card -->
          <rect x="18" y="218" width="724" height="196" rx="12" fill="#ffffff" stroke="#c5d9e8" stroke-width="1.6" />
          <text x="32" y="238" font-size="10.8" font-weight="800" fill="#0c354d">Chromosome Count per Cell Across Generations</text>

          <!-- Legend -->
          <line x1="406" y1="234" x2="424" y2="234" stroke="#248a62" stroke-width="3" />
          <circle cx="415" cy="234" r="3.5" fill="#248a62" />
          <text x="430" y="238" font-size="9.4" font-weight="800" fill="#248a62">With Reduction (flat 2n)</text>

          <line x1="566" y1="234" x2="584" y2="234" stroke="#b8296b" stroke-width="3" />
          <circle cx="575" cy="234" r="3.5" fill="#b8296b" />
          <text x="590" y="238" font-size="9.4" font-weight="800" fill="#b8296b">Without Reduction (doubles!)</text>

          <!-- Axes & Grid -->
          <line x1="104" y1="${yTop - 6}" x2="104" y2="${yBottom}" stroke="#7fa0b8" stroke-width="1.5" />
          <text x="40" y="324" text-anchor="middle" transform="rotate(-90 40 324)" font-size="9.2" font-weight="800" fill="#4a6375">Chromosomes</text>
          ${yGridHtml}

          <!-- Faint future preview lines -->
          <line x1="${xs[0]}" y1="${yOf(sp.twoN)}" x2="${xs[3]}" y2="${yOf(sp.twoN)}" stroke="#248a62" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.22" />
          <polyline points="${fullWithoutPts}" fill="none" stroke="#b8296b" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.22" />

          <!-- Active shaded area + solid lines -->
          <polygon points="${areaPts}" fill="rgba(184, 41, 107, 0.09)" />
          <polyline points="${visWithPts}" fill="none" stroke="#248a62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <polyline points="${visWithoutPts}" fill="none" stroke="#b8296b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />

          ${dotsHtml}
          ${xAxisLabels}`;

        if (reductFootnote) {
          const w = withoutNodes[focusGen];
          if (genSel === 'all') {
            reductFootnote.innerHTML = `<span><strong>Full 3-Generation Lineage (${sp.name}):</strong> With reduction division, Grandparents &rarr; Parents &rarr; Children &rarr; Grandchildren stay flat at <strong>2<em>n</em> = ${sp.twoN}</strong>. Without it, each zygote becomes the next parent and doubles exponentially: <strong>${sp.twoN} &rarr; ${sp.twoN * 2} &rarr; ${sp.twoN * 4} &rarr; ${sp.twoN * 8}</strong> (16<em>n</em>)!</span>`;
          } else {
            reductFootnote.innerHTML = `<span><strong>${stageNames[focusGen]} (${sp.name}):</strong> With reduction division, halving gametes keeps cells constant at <strong>2<em>n</em> = ${sp.twoN}</strong> (flat green line). Without it, fusing unhalved gametes produces <strong>${w.nLbl} = ${w.c}</strong> chromosomes (<strong>${w.mult}&times;</strong> normal)!</span>`;
          }
        }
      }

      reductSpeciesControls.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-reduct-sp]');
        if (!btn) return;
        stopReductPlay();
        spKey = btn.dataset.reductSp;
        reductSpeciesControls.querySelectorAll('[data-reduct-sp]').forEach((b) => {
          b.classList.toggle('active', b.dataset.reductSp === spKey);
        });
        renderReductSim();
      });

      reductGenBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-reduct-gen]');
        if (!btn) return;
        stopReductPlay();
        genSel = btn.dataset.reductGen;
        syncGenButtons();
        renderReductSim();
      });

      if (reductPlayBtn) {
        reductPlayBtn.addEventListener('click', () => {
          if (stepTimer) {
            stopReductPlay();
            return;
          }
          const sequence = ['1', '2', '3', 'all'];
          let idx = 0;
          genSel = sequence[0];
          syncGenButtons();
          renderReductSim();
          reductPlayBtn.classList.add('active');
          reductPlayBtn.innerHTML = '&#9632; Stop Steps';

          stepTimer = setInterval(() => {
            if (animationsPaused) return;
            idx += 1;
            if (idx >= sequence.length) {
              stopReductPlay();
              return;
            }
            genSel = sequence[idx];
            syncGenButtons();
            renderReductSim();
          }, 2200);
        });
      }

      renderReductSim();
    }
  }

  /* ==========================================================================
     INHERITANCE — 16.1 & 16.2 MEIOSIS INTERACTIVES & LIVE 8-STAGE ANIMATION
     ========================================================================== */
  function buildMicrographIdentifier(cfg) {
    const container = document.getElementById(cfg.containerId);
    const scoreEl = document.getElementById(cfg.scoreId);
    const allItems = Array.isArray(cfg.items) ? cfg.items : [];
    if (!container || !allItems.length) return () => {};

    const STAGES_I = ['Prophase I', 'Metaphase I', 'Anaphase I', 'Telophase I'];
    const STAGES_II = ['Metaphase II', 'Anaphase II', 'Telophase II'];

    let order = allItems.map((_, i) => i);
    let answers = {}; // origIdx -> { picked, correct }
    let cursor = 0;
    let showClue = false;

    function updateScore() {
      const nCorrect = Object.values(answers).filter((a) => a && a.correct).length;
      if (scoreEl) scoreEl.textContent = `${nCorrect} / ${allItems.length}`;
    }

    function render() {
      const origIdx = order[cursor];
      const item = allItems[origIdx];
      const ans = answers[origIdx] || null;

      const mkBtn = (stageName) => {
        let cls = 'micro-stage-btn';
        if (ans) {
          if (stageName === item.stage) cls += ' is-correct';
          else if (stageName === ans.picked && !ans.correct) cls += ' is-wrong';
        }
        return `<button type="button" class="${cls}" data-micro-pick="${escapeHtml(stageName)}"${ans ? ' disabled' : ''}>${escapeHtml(stageName)}</button>`;
      };

      const dotsHtml = order
        .map((oIdx, vIdx) => {
          const a = answers[oIdx];
          const cls =
            'flashcard-dot' +
            (vIdx === cursor ? ' active' : '') +
            (a ? (a.correct ? ' is-mastered' : ' is-learning') : '');
          return `<button type="button" class="${cls}" data-micro-dot="${vIdx}" aria-label="Specimen ${vIdx + 1}"></button>`;
        })
        .join('');

      const fbHtml = ans
        ? `<div class="micro-fb ${ans.correct ? 'ok' : 'bad'}"><strong>${ans.correct ? '&#10003; Correct!' : '&#10007; Not quite (Answer: ' + escapeHtml(item.stage) + ').'}</strong> ${escapeHtml(item.explain)}</div>`
        : '<div class="micro-fb">Choose the correct stage of meiosis shown in this photomicrograph (or click <strong>Visual Clue</strong> for a hint).</div>';

      container.innerHTML = `
        <div class="figure-card micro-left-card">
          <div class="micro-toolbar">
            <span class="flashcard-progress-pill">Specimen ${cursor + 1} of ${order.length}</span>
            <div class="flashcard-filter-group">
              <button type="button" class="ctrl-btn${showClue ? ' active' : ''}" data-micro-act="clue">${showClue ? 'Hide Clue' : '&#128161; Visual Clue'}</button>
              <button type="button" class="ctrl-btn" data-micro-act="shuffle">&#128256; Shuffle</button>
            </div>
          </div>

          <div class="micro-viewport">
            <img src="${escapeHtml(cfg.resolveAsset ? cfg.resolveAsset(item.img) : item.img)}" alt="Light photomicrograph of Lilium pollen mother cell during meiosis" class="micro-img" />
          </div>

          <div class="micro-credit">Photomicrographs: <em>Lilium</em> pollen mother cells &mdash; Doc. RNDr. Josef Reischig (CC BY-SA 3.0)</div>
        </div>

        <div class="info-card highlight-green micro-right-card">
          <div>
            <h3 style="margin-bottom:4px;">Which Stage of Meiosis Is Shown?</h3>
            <p style="font-size:12px; color:var(--text-secondary);">First check if there is <strong>1 dividing cell</strong> (Meiosis I) or <strong>2 daughter cells</strong> (Meiosis II), then observe the chromosomes.</p>
          </div>

          ${showClue && !ans ? `<div class="micro-clue-box"><strong>Visual Clue:</strong> ${escapeHtml(item.clue)}</div>` : ''}

          <div>
            <div class="micro-section-lbl">Meiosis I (1 Dividing Cell)</div>
            <div class="micro-stage-grid">${STAGES_I.map(mkBtn).join('')}</div>
          </div>

          <div>
            <div class="micro-section-lbl">Meiosis II (2 Daughter Cells / Dyad)</div>
            <div class="micro-stage-grid cols-3">${STAGES_II.map(mkBtn).join('')}</div>
          </div>

          ${fbHtml}

          <div class="flashcard-actions" style="margin-top:auto;">
            <div class="flashcard-nav-btns">
              <button type="button" class="ctrl-btn" data-micro-act="prev">&larr; Prev</button>
              <button type="button" class="ctrl-btn accent-green" data-micro-act="next">Next Specimen &rarr;</button>
            </div>
            <div class="flashcard-dots">${dotsHtml}</div>
          </div>
        </div>`;

      updateScore();
    }

    container.onclick = (e) => {
      const dot = e.target.closest('[data-micro-dot]');
      if (dot) {
        cursor = Number(dot.dataset.microDot);
        showClue = false;
        render();
        return;
      }
      const pick = e.target.closest('[data-micro-pick]');
      if (pick) {
        const origIdx = order[cursor];
        if (answers[origIdx]) return;
        const chosen = pick.dataset.microPick;
        answers[origIdx] = { picked: chosen, correct: chosen === allItems[origIdx].stage };
        showClue = false;
        render();
        return;
      }
      const actEl = e.target.closest('[data-micro-act]');
      if (!actEl) return;
      const act = actEl.dataset.microAct;
      if (act === 'clue') {
        showClue = !showClue;
        render();
      } else if (act === 'prev') {
        cursor = (cursor - 1 + order.length) % order.length;
        showClue = false;
        render();
      } else if (act === 'next') {
        cursor = (cursor + 1) % order.length;
        showClue = false;
        render();
      } else if (act === 'shuffle') {
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        cursor = 0;
        showClue = false;
        render();
      }
    };

    render();

    return function resetMicrographs() {
      order = allItems.map((_, i) => i);
      answers = {};
      cursor = 0;
      showClue = false;
      render();
    };
  }

  function buildDiagramIdentifier(cfg) {
    const container = document.getElementById(cfg.containerId);
    const scoreEl = document.getElementById(cfg.scoreId);
    const allItems = Array.isArray(cfg.items) ? cfg.items : [];
    if (!container || !allItems.length) return () => {};

    const STAGES_I = ['Prophase I', 'Metaphase I', 'Anaphase I', 'Telophase I'];
    const STAGES_II = ['Prophase II', 'Metaphase II', 'Anaphase II', 'Telophase II'];
    const MAG = '#b8296b';
    const BLU = '#20719c';
    const GRN = '#248a62';
    const DRK = '#0c354d';

    function dChrX(x, y, halfLen, col, recCol, rotDeg) {
      const rot = rotDeg || 0;
      const dx = halfLen * 0.32;
      const tipY = halfLen * 0.48;
      const sw = Math.max(3.8, Math.min(5.4, halfLen * 0.2));
      const cR = Math.max(1.5, Math.min(2.3, halfLen * 0.085));
      const recSeg = recCol
        ? `<line x1="${(dx * 0.52).toFixed(1)}" y1="${tipY.toFixed(1)}" x2="${dx.toFixed(1)}" y2="${halfLen.toFixed(1)}" stroke="${recCol}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />`
        : '';
      return `
        <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)})">
          <path d="M ${(-dx).toFixed(1)} ${(-halfLen).toFixed(1)} Q ${(-dx * 0.12).toFixed(1)} 0 ${(-dx).toFixed(1)} ${halfLen.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />
          <path d="M ${dx.toFixed(1)} ${(-halfLen).toFixed(1)} Q ${(dx * 0.12).toFixed(1)} 0 ${dx.toFixed(1)} ${halfLen.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />
          ${recSeg}
          <circle cx="0" cy="0" r="${cR.toFixed(1)}" fill="${DRK}" stroke="#ffffff" stroke-width="0.9" />
        </g>`;
    }

    function dChrI(x, y, halfLen, col, recCol, rotDeg, bendDir) {
      const rot = rotDeg || 0;
      const b = (bendDir || 0) * 6;
      const sw = Math.max(3.6, Math.min(5.0, halfLen * 0.22));
      const cR = Math.max(1.3, Math.min(2.0, halfLen * 0.08));
      const recSeg = recCol
        ? `<line x1="${(b * 0.4).toFixed(1)}" y1="${(halfLen * 0.45).toFixed(1)}" x2="${b.toFixed(1)}" y2="${halfLen.toFixed(1)}" stroke="${recCol}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />`
        : '';
      return `
        <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)})">
          <path d="M ${b.toFixed(1)} ${(-halfLen).toFixed(1)} Q 0 0 ${b.toFixed(1)} ${halfLen.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />
          ${recSeg}
          <circle cx="0" cy="0" r="${cR.toFixed(1)}" fill="${DRK}" stroke="#ffffff" stroke-width="0.8" />
        </g>`;
    }

    function drawStageDiagram(stageKey) {
      let inner = '';
      if (stageKey === 'P1') {
        inner = `
          <ellipse cx="260" cy="170" rx="158" ry="126" fill="#fffdf5" stroke="${DRK}" stroke-width="2.6" />
          <circle cx="118" cy="170" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />
          <circle cx="402" cy="170" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />
          <line x1="118" y1="170" x2="215" y2="128" stroke="#9db9cc" stroke-width="1.5" stroke-dasharray="4 3" />
          <line x1="402" y1="170" x2="305" y2="128" stroke="#9db9cc" stroke-width="1.5" stroke-dasharray="4 3" />
          <ellipse cx="260" cy="170" rx="98" ry="82" fill="none" stroke="#6c8fa6" stroke-width="2.2" stroke-dasharray="7 5" />
          ${dChrX(244, 134, 28, MAG, BLU, -6)}
          ${dChrX(276, 134, 28, BLU, MAG, 6)}
          <circle cx="260" cy="154" r="9" fill="rgba(223,178,40,0.3)" stroke="#dfb228" stroke-width="1.6" />
          ${dChrX(244, 212, 20, BLU, null, 5)}
          ${dChrX(276, 212, 20, MAG, null, -5)}`;
      } else if (stageKey === 'M1') {
        inner = `
          <ellipse cx="260" cy="170" rx="168" ry="126" fill="#fffdf5" stroke="${DRK}" stroke-width="2.6" />
          <line x1="260" y1="54" x2="260" y2="286" stroke="#c5d9e8" stroke-width="1.5" stroke-dasharray="5 4" />
          <line x1="108" y1="170" x2="244" y2="132" stroke="#7eaac4" stroke-width="1.8" />
          <line x1="412" y1="170" x2="276" y2="132" stroke="#7eaac4" stroke-width="1.8" />
          <line x1="108" y1="170" x2="244" y2="210" stroke="#7eaac4" stroke-width="1.8" />
          <line x1="412" y1="170" x2="276" y2="210" stroke="#7eaac4" stroke-width="1.8" />
          <circle cx="108" cy="170" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />
          <circle cx="412" cy="170" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />
          ${dChrX(244, 132, 28, MAG, BLU, 0)}
          ${dChrX(276, 132, 28, BLU, MAG, 0)}
          ${dChrX(244, 210, 20, BLU, null, 0)}
          ${dChrX(276, 210, 20, MAG, null, 0)}`;
      } else if (stageKey === 'A1') {
        inner = `
          <ellipse cx="260" cy="170" rx="182" ry="122" fill="#fffdf5" stroke="${DRK}" stroke-width="2.6" />
          <line x1="96" y1="170" x2="168" y2="130" stroke="#7eaac4" stroke-width="1.9" />
          <line x1="96" y1="170" x2="168" y2="212" stroke="#7eaac4" stroke-width="1.9" />
          <line x1="424" y1="170" x2="352" y2="130" stroke="#7eaac4" stroke-width="1.9" />
          <line x1="424" y1="170" x2="352" y2="212" stroke="#7eaac4" stroke-width="1.9" />
          <circle cx="96" cy="170" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />
          <circle cx="424" cy="170" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />
          ${dChrX(168, 130, 28, MAG, BLU, 16)}
          ${dChrX(168, 212, 20, BLU, null, -16)}
          ${dChrX(352, 130, 28, BLU, MAG, -16)}
          ${dChrX(352, 212, 20, MAG, null, 16)}`;
      } else if (stageKey === 'T1') {
        inner = `
          <path d="M 260 118 C 206 54, 72 68, 72 170 C 72 272, 206 286, 260 222 C 314 286, 448 272, 448 170 C 448 68, 314 54, 260 118 Z" fill="#fffdf5" stroke="${DRK}" stroke-width="2.6" />
          <ellipse cx="164" cy="170" rx="64" ry="64" fill="none" stroke="${GRN}" stroke-width="2" stroke-dasharray="5 3" />
          <ellipse cx="356" cy="170" rx="64" ry="64" fill="none" stroke="${GRN}" stroke-width="2" stroke-dasharray="5 3" />
          ${dChrX(150, 150, 25, MAG, BLU, 0)}
          ${dChrX(182, 192, 18, BLU, null, 0)}
          ${dChrX(342, 150, 25, BLU, MAG, 0)}
          ${dChrX(374, 192, 18, MAG, null, 0)}`;
      } else if (stageKey === 'P2') {
        inner = [148, 372]
          .map(
            (cx, i) => `
          <circle cx="${cx}" cy="170" r="102" fill="#fffdf5" stroke="${DRK}" stroke-width="2.4" />
          <circle cx="${cx}" cy="170" r="66" fill="none" stroke="${MAG}" stroke-width="2" stroke-dasharray="6 4" />
          <circle cx="${cx}" cy="84" r="5.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />
          <circle cx="${cx}" cy="256" r="5.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />
          <line x1="${cx}" y1="84" x2="${cx - 26}" y2="170" stroke="#c98aaa" stroke-width="1.5" stroke-dasharray="4 3" />
          <line x1="${cx}" y1="256" x2="${cx + 26}" y2="170" stroke="#c98aaa" stroke-width="1.5" stroke-dasharray="4 3" />
          ${dChrX(cx - 26, 162, 23, i === 0 ? MAG : BLU, i === 0 ? BLU : MAG, 75)}
          ${dChrX(cx + 28, 178, 17, i === 0 ? BLU : MAG, null, 105)}`
          )
          .join('');
      } else if (stageKey === 'M2') {
        inner = [148, 372]
          .map(
            (cx, i) => `
          <circle cx="${cx}" cy="170" r="102" fill="#fffdf5" stroke="${DRK}" stroke-width="2.4" />
          <line x1="${cx - 88}" y1="170" x2="${cx + 88}" y2="170" stroke="#e3b6cb" stroke-width="1.5" stroke-dasharray="5 4" />
          <line x1="${cx}" y1="82" x2="${cx - 28}" y2="170" stroke="#c98aaa" stroke-width="1.7" />
          <line x1="${cx}" y1="258" x2="${cx - 28}" y2="170" stroke="#c98aaa" stroke-width="1.7" />
          <line x1="${cx}" y1="82" x2="${cx + 30}" y2="170" stroke="#c98aaa" stroke-width="1.7" />
          <line x1="${cx}" y1="258" x2="${cx + 30}" y2="170" stroke="#c98aaa" stroke-width="1.7" />
          <circle cx="${cx}" cy="82" r="5.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />
          <circle cx="${cx}" cy="258" r="5.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />
          ${dChrX(cx - 28, 170, 23, i === 0 ? MAG : BLU, i === 0 ? BLU : MAG, 90)}
          ${dChrX(cx + 30, 170, 17, i === 0 ? BLU : MAG, null, 90)}`
          )
          .join('');
      } else if (stageKey === 'A2') {
        inner = [148, 372]
          .map(
            (cx, i) => `
          <ellipse cx="${cx}" cy="170" rx="98" ry="114" fill="#fffdf5" stroke="${DRK}" stroke-width="2.4" />
          <line x1="${cx}" y1="74" x2="${cx - 28}" y2="118" stroke="#c98aaa" stroke-width="1.8" />
          <line x1="${cx}" y1="74" x2="${cx + 28}" y2="118" stroke="#c98aaa" stroke-width="1.8" />
          <line x1="${cx}" y1="266" x2="${cx - 28}" y2="222" stroke="#c98aaa" stroke-width="1.8" />
          <line x1="${cx}" y1="266" x2="${cx + 28}" y2="222" stroke="#c98aaa" stroke-width="1.8" />
          <circle cx="${cx}" cy="74" r="5.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />
          <circle cx="${cx}" cy="266" r="5.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />
          ${dChrI(cx - 28, 118, 21, i === 0 ? MAG : BLU, i === 0 ? null : MAG, 90, 1)}
          ${dChrI(cx - 28, 222, 21, i === 0 ? MAG : BLU, i === 0 ? BLU : null, 90, -1)}
          ${dChrI(cx + 28, 118, 15, i === 0 ? BLU : MAG, null, 90, 1)}
          ${dChrI(cx + 28, 222, 15, i === 0 ? BLU : MAG, null, 90, -1)}`
          )
          .join('');
      } else {
        // T2
        const cells = [
          { cx: 148, cy: 102, c1: MAG, r1: null, c2: BLU },
          { cx: 148, cy: 238, c1: MAG, r1: BLU, c2: BLU },
          { cx: 372, cy: 102, c1: BLU, r1: MAG, c2: MAG },
          { cx: 372, cy: 238, c1: BLU, r1: null, c2: MAG }
        ];
        inner = cells
          .map(
            (c) => `
          <ellipse cx="${c.cx}" cy="${c.cy}" rx="94" ry="56" fill="#fffdf5" stroke="${GRN}" stroke-width="2.4" />
          <ellipse cx="${c.cx}" cy="${c.cy}" rx="58" ry="38" fill="none" stroke="${GRN}" stroke-width="1.8" stroke-dasharray="4 3" />
          ${dChrI(c.cx - 18, c.cy, 20, c.c1, c.r1, 0, 0)}
          ${dChrI(c.cx + 18, c.cy, 14, c.c2, null, 0, 0)}`
          )
          .join('');
      }
      return `<svg viewBox="0 0 520 340" style="width:100%; height:100%; max-height:340px;" role="img" aria-label="Cell diagram showing an unidentified stage of meiosis">
        <rect x="4" y="4" width="512" height="332" rx="12" fill="#f4f8fb" stroke="#d8e5ee" stroke-width="1.5" />
        ${inner}
      </svg>`;
    }

    let order = allItems.map((_, i) => i);
    let answers = {};
    let cursor = 0;
    let showClue = false;

    function updateScore() {
      const nCorrect = Object.values(answers).filter((a) => a && a.correct).length;
      if (scoreEl) scoreEl.textContent = `${nCorrect} / ${allItems.length}`;
    }

    function render() {
      const origIdx = order[cursor];
      const item = allItems[origIdx];
      const ans = answers[origIdx] || null;

      const mkBtn = (stageName) => {
        let cls = 'micro-stage-btn';
        if (ans) {
          if (stageName === item.stage) cls += ' is-correct';
          else if (stageName === ans.picked && !ans.correct) cls += ' is-wrong';
        }
        return `<button type="button" class="${cls}" data-diag-pick="${escapeHtml(stageName)}"${ans ? ' disabled' : ''}>${escapeHtml(stageName)}</button>`;
      };

      const dotsHtml = order
        .map((oIdx, vIdx) => {
          const a = answers[oIdx];
          const cls =
            'flashcard-dot' +
            (vIdx === cursor ? ' active' : '') +
            (a ? (a.correct ? ' is-mastered' : ' is-learning') : '');
          return `<button type="button" class="${cls}" data-diag-dot="${vIdx}" aria-label="Diagram ${vIdx + 1}"></button>`;
        })
        .join('');

      const fbHtml = ans
        ? `<div class="micro-fb ${ans.correct ? 'ok' : 'bad'}"><strong>${ans.correct ? '&#10003; Correct!' : '&#10007; Not quite (Answer: ' + escapeHtml(item.stage) + ').'}</strong> ${escapeHtml(item.explain)}</div>`
        : '<div class="micro-fb">Examine the number of cells, chromosome pairing, spindle fibres, and nuclear envelope, then pick the stage!</div>';

      container.innerHTML = `
        <div class="figure-card micro-left-card">
          <div class="micro-toolbar">
            <span class="flashcard-progress-pill">Diagram ${cursor + 1} of ${order.length}</span>
            <div class="flashcard-filter-group">
              <button type="button" class="ctrl-btn${showClue ? ' active' : ''}" data-diag-act="clue">${showClue ? 'Hide Clue' : '&#128161; Visual Clue'}</button>
              <button type="button" class="ctrl-btn" data-diag-act="shuffle">&#128256; Shuffle</button>
            </div>
          </div>

          <div class="micro-viewport" style="background:#ffffff; padding:8px;">
            ${drawStageDiagram(item.stageKey)}
          </div>

          <div class="micro-credit">Parent cell: 2<em>n</em> = 4 (<span style="color:#b8296b; font-weight:700;">magenta</span> = maternal, <span style="color:#20719c; font-weight:700;">blue</span> = paternal)</div>
        </div>

        <div class="info-card highlight-blue micro-right-card">
          <div>
            <h3 style="margin-bottom:4px;">Identify the Stage from This Diagram</h3>
            <p style="font-size:12px; color:var(--text-secondary);">Choose from all <strong>8 main stages</strong> of Meiosis I and Meiosis II.</p>
          </div>

          ${showClue && !ans ? `<div class="micro-clue-box"><strong>Visual Clue:</strong> ${escapeHtml(item.clue)}</div>` : ''}

          <div>
            <div class="micro-section-lbl">Meiosis I (Reduction Division)</div>
            <div class="micro-stage-grid">${STAGES_I.map(mkBtn).join('')}</div>
          </div>

          <div>
            <div class="micro-section-lbl">Meiosis II (Chromatid Separation)</div>
            <div class="micro-stage-grid">${STAGES_II.map(mkBtn).join('')}</div>
          </div>

          ${fbHtml}

          <div class="flashcard-actions" style="margin-top:auto;">
            <div class="flashcard-nav-btns">
              <button type="button" class="ctrl-btn" data-diag-act="prev">&larr; Prev</button>
              <button type="button" class="ctrl-btn active" data-diag-act="next">Next Diagram &rarr;</button>
            </div>
            <div class="flashcard-dots">${dotsHtml}</div>
          </div>
        </div>`;

      updateScore();
    }

    container.onclick = (e) => {
      const dot = e.target.closest('[data-diag-dot]');
      if (dot) {
        cursor = Number(dot.dataset.diagDot);
        showClue = false;
        render();
        return;
      }
      const pick = e.target.closest('[data-diag-pick]');
      if (pick) {
        const origIdx = order[cursor];
        if (answers[origIdx]) return;
        const chosen = pick.dataset.diagPick;
        answers[origIdx] = { picked: chosen, correct: chosen === allItems[origIdx].stage };
        showClue = false;
        render();
        return;
      }
      const actEl = e.target.closest('[data-diag-act]');
      if (!actEl) return;
      const act = actEl.dataset.diagAct;
      if (act === 'clue') {
        showClue = !showClue;
        render();
      } else if (act === 'prev') {
        cursor = (cursor - 1 + order.length) % order.length;
        showClue = false;
        render();
      } else if (act === 'next') {
        cursor = (cursor + 1) % order.length;
        showClue = false;
        render();
      } else if (act === 'shuffle') {
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        cursor = 0;
        showClue = false;
        render();
      }
    };

    render();

    return function resetDiagrams() {
      order = allItems.map((_, i) => i);
      answers = {};
      cursor = 0;
      showClue = false;
      render();
    };
  }

  function initMeiosisInteractives() {
    const ovSvg = document.getElementById('meiosisOverviewSvg');
    const animStage = document.getElementById('meioAnimStage');
    const headerBg = document.getElementById('meioAnimHeaderBg');
    const headerText = document.getElementById('meioAnimHeaderText');
    const footerBg = document.getElementById('meioAnimFooterBg');
    const footerText = document.getElementById('meioAnimFooterText');
    const cellTypeControls = document.getElementById('meiosisCellTypeControls');
    const cellFootnote = document.getElementById('meiosisCellFootnote');

    let cellType = 'animal'; // 'animal' | 'plant'

    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const ease = (t) => {
      const c = clamp01(t);
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    };

    const MAG = '#b8296b';
    const BLU = '#20719c';
    const GRN = '#248a62';
    const DRK = '#0c354d';

    // Natural replicated chromosome (2 sister chromatids pinched at a subtle centromere waist)
    function chrX(x, y, halfLen, col, recCol, rotDeg, scale) {
      const sc = scale == null ? 1 : scale;
      const rot = rotDeg || 0;
      const dx = halfLen * 0.32;
      const tipY = halfLen * 0.48;
      const sw = Math.max(3.6, Math.min(5.2, halfLen * 0.2));
      const cR = Math.max(1.4, Math.min(2.3, halfLen * 0.085));
      const recSeg = recCol
        ? `<line x1="${(dx * 0.52).toFixed(1)}" y1="${tipY.toFixed(1)}" x2="${dx.toFixed(1)}" y2="${halfLen.toFixed(1)}" stroke="${recCol}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />`
        : '';
      return `
        <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(2)})">
          <path d="M ${(-dx).toFixed(1)} ${(-halfLen).toFixed(1)} Q ${(-dx * 0.12).toFixed(1)} 0 ${(-dx).toFixed(1)} ${halfLen.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />
          <path d="M ${dx.toFixed(1)} ${(-halfLen).toFixed(1)} Q ${(dx * 0.12).toFixed(1)} 0 ${dx.toFixed(1)} ${halfLen.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />
          ${recSeg}
          <circle cx="0" cy="0" r="${cR.toFixed(1)}" fill="${DRK}" stroke="#ffffff" stroke-width="0.9" />
        </g>`;
    }

    // Single separated chromatid (Anaphase II / Telophase II) with subtle centromere dot
    function chrI(x, y, halfLen, col, recCol, rotDeg, bendDir) {
      const rot = rotDeg || 0;
      const b = (bendDir || 0) * 6;
      const sw = Math.max(3.4, Math.min(4.8, halfLen * 0.22));
      const cR = Math.max(1.2, Math.min(2.0, halfLen * 0.08));
      const recSeg = recCol
        ? `<line x1="${(b * 0.4).toFixed(1)}" y1="${(halfLen * 0.45).toFixed(1)}" x2="${b.toFixed(1)}" y2="${halfLen.toFixed(1)}" stroke="${recCol}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />`
        : '';
      return `
        <g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)})">
          <path d="M ${b.toFixed(1)} ${(-halfLen).toFixed(1)} Q 0 0 ${b.toFixed(1)} ${halfLen.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" />
          ${recSeg}
          <circle cx="0" cy="0" r="${cR.toFixed(1)}" fill="${DRK}" stroke="#ffffff" stroke-width="0.8" />
        </g>`;
    }

    function cellOutline(cx, cy, rx, ry, isPlant, pinch) {
      if (isPlant) {
        const x = cx - rx;
        const y = cy - ry;
        return `
          <rect x="${(x - 6).toFixed(1)}" y="${(y - 6).toFixed(1)}" width="${(rx * 2 + 12).toFixed(1)}" height="${(ry * 2 + 12).toFixed(1)}" rx="18" fill="#e2f5ed" stroke="${GRN}" stroke-width="3.2" />
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(rx * 2).toFixed(1)}" height="${(ry * 2).toFixed(1)}" rx="12" fill="#fffdf5" stroke="#7fd1b0" stroke-width="1.8" />`;
      }
      if (pinch && pinch > 0.02) {
        const p = pinch * ry * 0.78;
        const topY = cy - ry;
        const botY = cy + ry;
        const leftX = cx - rx;
        const rightX = cx + rx;
        return `
          <path d="M ${cx} ${(topY + p).toFixed(1)}
                   C ${(cx - rx * 0.45).toFixed(1)} ${topY.toFixed(1)}, ${leftX.toFixed(1)} ${(cy - ry * 0.75).toFixed(1)}, ${leftX.toFixed(1)} ${cy.toFixed(1)}
                   C ${leftX.toFixed(1)} ${(cy + ry * 0.75).toFixed(1)}, ${(cx - rx * 0.45).toFixed(1)} ${botY.toFixed(1)}, ${cx} ${(botY - p).toFixed(1)}
                   C ${(cx + rx * 0.45).toFixed(1)} ${botY.toFixed(1)}, ${rightX.toFixed(1)} ${(cy + ry * 0.75).toFixed(1)}, ${rightX.toFixed(1)} ${cy.toFixed(1)}
                   C ${rightX.toFixed(1)} ${(cy - ry * 0.75).toFixed(1)}, ${(cx + rx * 0.45).toFixed(1)} ${topY.toFixed(1)}, ${cx} ${(topY + p).toFixed(1)} Z"
                fill="#fffdf5" stroke="${DRK}" stroke-width="2.4" />`;
      }
      return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#fffdf5" stroke="${DRK}" stroke-width="2.4" />`;
    }

    function renderOverviewStoryboard() {
      if (!ovSvg) return;
      const cards = [
        { step: 1, title: '1. Prophase I', sub: 'Bivalents & crossing over', row: 0, col: 0, accent: BLU },
        { step: 2, title: '2. Metaphase I', sub: 'Bivalents on equator', row: 0, col: 1, accent: BLU },
        { step: 3, title: '3. Anaphase I', sub: 'Homologues separate', row: 0, col: 2, accent: BLU },
        { step: 4, title: '4. Telophase I', sub: '2 haploid cells (n)', row: 0, col: 3, accent: GRN },
        { step: 5, title: '5. Prophase II', sub: 'New spindles form', row: 1, col: 0, accent: MAG },
        { step: 6, title: '6. Metaphase II', sub: 'Chromosomes line up', row: 1, col: 1, accent: MAG },
        { step: 7, title: '7. Anaphase II', sub: 'Chromatids separate', row: 1, col: 2, accent: MAG },
        { step: 8, title: '8. Telophase II', sub: '4 unique haploid cells', row: 1, col: 3, accent: GRN }
      ];

      const miniDiag = (step, cx, cy) => {
        if (step === 1) {
          return `
            <circle cx="${cx}" cy="${cy}" r="36" fill="#fffdf5" stroke="${DRK}" stroke-width="1.8" />
            <circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#8aa8bc" stroke-width="1.4" stroke-dasharray="4 3" />
            ${chrX(cx - 10, cy - 6, 13, MAG, BLU, -10, 0.75)}
            ${chrX(cx + 2, cy - 6, 13, BLU, MAG, 10, 0.75)}
            ${chrX(cx - 8, cy + 12, 9, MAG, null, 8, 0.75)}
            ${chrX(cx + 6, cy + 12, 9, BLU, null, -8, 0.75)}`;
        }
        if (step === 2) {
          return `
            <ellipse cx="${cx}" cy="${cy}" rx="42" ry="34" fill="#fffdf5" stroke="${DRK}" stroke-width="1.8" />
            <line x1="${cx}" y1="${cy - 30}" x2="${cx}" y2="${cy + 30}" stroke="#cbd8e2" stroke-dasharray="3 3" stroke-width="1.2" />
            <line x1="${cx - 34}" y1="${cy}" x2="${cx - 8}" y2="${cy - 11}" stroke="#9db9cc" stroke-width="1.2" />
            <line x1="${cx + 34}" y1="${cy}" x2="${cx + 8}" y2="${cy - 11}" stroke="#9db9cc" stroke-width="1.2" />
            <line x1="${cx - 34}" y1="${cy}" x2="${cx - 8}" y2="${cy + 12}" stroke="#9db9cc" stroke-width="1.2" />
            <line x1="${cx + 34}" y1="${cy}" x2="${cx + 8}" y2="${cy + 12}" stroke="#9db9cc" stroke-width="1.2" />
            ${chrX(cx - 9, cy - 11, 12, MAG, BLU, 0, 0.72)}
            ${chrX(cx + 9, cy - 11, 12, BLU, MAG, 0, 0.72)}
            ${chrX(cx - 9, cy + 12, 9, BLU, null, 0, 0.72)}
            ${chrX(cx + 9, cy + 12, 9, MAG, null, 0, 0.72)}`;
        }
        if (step === 3) {
          return `
            <ellipse cx="${cx}" cy="${cy}" rx="44" ry="34" fill="#fffdf5" stroke="${DRK}" stroke-width="1.8" />
            <line x1="${cx - 36}" y1="${cy}" x2="${cx - 21}" y2="${cy - 11}" stroke="#9db9cc" stroke-width="1.2" />
            <line x1="${cx + 36}" y1="${cy}" x2="${cx + 21}" y2="${cy - 11}" stroke="#9db9cc" stroke-width="1.2" />
            ${chrX(cx - 21, cy - 11, 12, MAG, BLU, 15, 0.7)}
            ${chrX(cx + 21, cy - 11, 12, BLU, MAG, -15, 0.7)}
            ${chrX(cx - 21, cy + 12, 9, BLU, null, -15, 0.7)}
            ${chrX(cx + 21, cy + 12, 9, MAG, null, 15, 0.7)}`;
        }
        if (step === 4) {
          return `
            <circle cx="${cx - 24}" cy="${cy}" r="25" fill="#fffdf5" stroke="${GRN}" stroke-width="2" />
            <circle cx="${cx + 24}" cy="${cy}" r="25" fill="#fffdf5" stroke="${GRN}" stroke-width="2" />
            ${chrX(cx - 28, cy - 5, 11, MAG, BLU, 0, 0.65)}
            ${chrX(cx - 18, cy + 8, 8, BLU, null, 0, 0.65)}
            ${chrX(cx + 19, cy - 5, 11, BLU, MAG, 0, 0.65)}
            ${chrX(cx + 30, cy + 8, 8, MAG, null, 0, 0.65)}`;
        }
        if (step === 5) {
          return `
            <circle cx="${cx - 24}" cy="${cy}" r="24" fill="#fffdf5" stroke="${MAG}" stroke-width="1.8" />
            <circle cx="${cx + 24}" cy="${cy}" r="24" fill="#fffdf5" stroke="${MAG}" stroke-width="1.8" />
            <circle cx="${cx - 24}" cy="${cy}" r="16" fill="none" stroke="#c09bb0" stroke-dasharray="3 2" stroke-width="1.2" />
            <circle cx="${cx + 24}" cy="${cy}" r="16" fill="none" stroke="#c09bb0" stroke-dasharray="3 2" stroke-width="1.2" />
            ${chrX(cx - 29, cy - 4, 10, MAG, BLU, 90, 0.6)}
            ${chrX(cx - 19, cy + 7, 8, BLU, null, 90, 0.6)}
            ${chrX(cx + 19, cy - 4, 10, BLU, MAG, 90, 0.6)}
            ${chrX(cx + 29, cy + 7, 8, MAG, null, 90, 0.6)}`;
        }
        if (step === 6) {
          return `
            <circle cx="${cx - 24}" cy="${cy}" r="24" fill="#fffdf5" stroke="${MAG}" stroke-width="1.8" />
            <circle cx="${cx + 24}" cy="${cy}" r="24" fill="#fffdf5" stroke="${MAG}" stroke-width="1.8" />
            <line x1="${cx - 44}" y1="${cy}" x2="${cx - 4}" y2="${cy}" stroke="#cbd8e2" stroke-dasharray="3 2" stroke-width="1.1" />
            <line x1="${cx + 4}" y1="${cy}" x2="${cx + 44}" y2="${cy}" stroke="#cbd8e2" stroke-dasharray="3 2" stroke-width="1.1" />
            ${chrX(cx - 31, cy, 10, MAG, BLU, 90, 0.6)}
            ${chrX(cx - 16, cy, 8, BLU, null, 90, 0.6)}
            ${chrX(cx + 17, cy, 10, BLU, MAG, 90, 0.6)}
            ${chrX(cx + 32, cy, 8, MAG, null, 90, 0.6)}`;
        }
        if (step === 7) {
          return `
            <ellipse cx="${cx - 24}" cy="${cy}" rx="22" ry="27" fill="#fffdf5" stroke="${MAG}" stroke-width="1.8" />
            <ellipse cx="${cx + 24}" cy="${cy}" rx="22" ry="27" fill="#fffdf5" stroke="${MAG}" stroke-width="1.8" />
            ${chrI(cx - 30, cy - 12, 8, MAG, null, 90, 0)}
            ${chrI(cx - 30, cy + 12, 8, MAG, BLU, 90, 0)}
            ${chrI(cx - 17, cy - 12, 6, BLU, null, 90, 0)}
            ${chrI(cx - 17, cy + 12, 6, BLU, null, 90, 0)}
            ${chrI(cx + 18, cy - 12, 8, BLU, MAG, 90, 0)}
            ${chrI(cx + 18, cy + 12, 8, BLU, null, 90, 0)}
            ${chrI(cx + 31, cy - 12, 6, MAG, null, 90, 0)}
            ${chrI(cx + 31, cy + 12, 6, MAG, null, 90, 0)}`;
        }
        return `
          <circle cx="${cx - 22}" cy="${cy - 17}" r="16" fill="#e2f5ed" stroke="${GRN}" stroke-width="1.8" />
          <circle cx="${cx - 22}" cy="${cy + 17}" r="16" fill="#e2f5ed" stroke="${GRN}" stroke-width="1.8" />
          <circle cx="${cx + 22}" cy="${cy - 17}" r="16" fill="#e2f5ed" stroke="${GRN}" stroke-width="1.8" />
          <circle cx="${cx + 22}" cy="${cy + 17}" r="16" fill="#e2f5ed" stroke="${GRN}" stroke-width="1.8" />
          ${chrI(cx - 26, cy - 17, 7, MAG, null, 0, 0)}${chrI(cx - 17, cy - 17, 5, BLU, null, 0, 0)}
          ${chrI(cx - 26, cy + 17, 7, MAG, BLU, 0, 0)}${chrI(cx - 17, cy + 17, 5, BLU, null, 0, 0)}
          ${chrI(cx + 18, cy - 17, 7, BLU, MAG, 0, 0)}${chrI(cx + 27, cy - 17, 5, MAG, null, 0, 0)}
          ${chrI(cx + 18, cy + 17, 7, BLU, null, 0, 0)}${chrI(cx + 27, cy + 17, 5, MAG, null, 0, 0)}`;
      };

      const cardsHtml = cards
        .map((c) => {
          const x = 18 + c.col * 172;
          const y = 46 + c.row * 182;
          return `
            <g class="meio-ov-card" data-stage-id="meiosis-all" data-step-idx="${c.step}">
              <rect class="meio-ov-bg" x="${x}" y="${y}" width="160" height="156" rx="12" fill="#ffffff" stroke="#c5d9e8" stroke-width="1.6" />
              <rect x="${x}" y="${y}" width="160" height="24" rx="12" fill="${c.accent}" />
              <rect x="${x}" y="${y + 12}" width="160" height="12" fill="${c.accent}" />
              <text x="${x + 80}" y="${y + 16}" text-anchor="middle" font-size="10.8" font-weight="800" fill="#ffffff">${c.title}</text>
              ${miniDiag(c.step, x + 80, y + 84)}
              <text x="${x + 80}" y="${y + 145}" text-anchor="middle" font-size="9.6" font-weight="700" fill="#4a6375">${c.sub}</text>
            </g>`;
        })
        .join('');

      ovSvg.innerHTML = `
        <rect x="6" y="6" width="708" height="398" rx="14" fill="#f7fbfe" stroke="#c5d9e8" stroke-width="1.8" />
        <text x="20" y="34" font-size="11.5" font-weight="800" letter-spacing="0.04em" fill="${BLU}">MEIOSIS I &mdash; REDUCTION DIVISION (2n = 4 &rarr; 2 haploid cells, n = 2)</text>
        <text x="20" y="216" font-size="11.5" font-weight="800" letter-spacing="0.04em" fill="${MAG}">MEIOSIS II &mdash; SISTER CHROMATIDS SEPARATE (2 cells &rarr; 4 genetically different haploid cells, n = 2)</text>
        ${cardsHtml}`;
    }

    function renderAnimatedFrame(step, u) {
      if (!animStage) return;
      const isPlant = cellType === 'plant';
      let svg = '';

      if (step === '1') {
        // PROPHASE I: Condense -> Pair into bivalents -> Chiasma & Crossing Over -> Nuclear envelope dissolves & spindle forms
        headerBg.setAttribute('fill', '#0c354d');
        headerText.textContent = '1. Prophase I — Bivalents Form, Crossing Over at Chiasmata & Nuclear Envelope Breaks Down';
        footerText.textContent = 'Homologous chromosomes pair up (bivalents); non-sister chromatids exchange alleles at chiasmata; spindle forms';

        const pairT = ease(clamp01(u / 0.42));
        const crossDone = u >= 0.56;
        const envOp = clamp01(1 - (u - 0.55) / 0.4);
        const spOp = clamp01((u - 0.35) / 0.45);
        const centSep = ease(clamp01((u - 0.15) / 0.6));

        svg += cellOutline(360, 202, 185, 130, isPlant, 0);

        // Spindle fibres forming from poles
        if (spOp > 0.02) {
          const lx = lerp(320, 198, centSep);
          const rx = lerp(400, 522, centSep);
          svg += `<g opacity="${spOp.toFixed(2)}">
            <line x1="${lx.toFixed(1)}" y1="202" x2="340" y2="162" stroke="#8fb8d0" stroke-width="1.6" stroke-dasharray="4 3" />
            <line x1="${lx.toFixed(1)}" y1="202" x2="340" y2="242" stroke="#8fb8d0" stroke-width="1.6" stroke-dasharray="4 3" />
            <line x1="${rx.toFixed(1)}" y1="202" x2="380" y2="162" stroke="#8fb8d0" stroke-width="1.6" stroke-dasharray="4 3" />
            <line x1="${rx.toFixed(1)}" y1="202" x2="380" y2="242" stroke="#8fb8d0" stroke-width="1.6" stroke-dasharray="4 3" />
            ${!isPlant ? `<circle cx="${lx.toFixed(1)}" cy="202" r="7" fill="#dfb228" stroke="${DRK}" stroke-width="1.6" />
            <circle cx="${rx.toFixed(1)}" cy="202" r="7" fill="#dfb228" stroke="${DRK}" stroke-width="1.6" />` : ''}
          </g>`;
        }

        // Nuclear envelope fading
        if (envOp > 0.02) {
          svg += `<ellipse cx="360" cy="202" rx="112" ry="86" fill="none" stroke="#5b849e" stroke-width="2.2" stroke-dasharray="${u > 0.4 ? '7 5' : 'none'}" opacity="${envOp.toFixed(2)}" />`;
        }

        // Long bivalent (top)
        const lmX = lerp(296, 344, pairT);
        const lbX = lerp(424, 376, pairT);
        svg += chrX(lmX, 162, 30, MAG, crossDone ? BLU : null, lerp(-18, -4, pairT), 1);
        svg += chrX(lbX, 162, 30, BLU, crossDone ? MAG : null, lerp(16, 4, pairT), 1);

        // Chiasma highlight glow right during crossing over
        if (u >= 0.42 && u <= 0.78) {
          const pulse = Math.sin(((u - 0.42) / 0.36) * Math.PI);
          svg += `<circle cx="360" cy="184" r="${(10 + pulse * 6).toFixed(1)}" fill="rgba(223,178,40,${(0.35 * pulse).toFixed(2)})" stroke="#dfb228" stroke-width="2" />`;
          svg += `<text x="454" y="142" font-size="11" font-weight="800" fill="#b8296b">Chiasma (crossing over!)</text>`;
        }

        // Short bivalent (bottom)
        const smX = lerp(418, 376, pairT);
        const sbX = lerp(302, 344, pairT);
        svg += chrX(sbX, 244, 21, BLU, null, lerp(14, 0, pairT), 1);
        svg += chrX(smX, 244, 21, MAG, null, lerp(-14, 0, pairT), 1);

        // Side callout badge
        svg += `<text x="58" y="88" font-size="10.5" font-weight="800" fill="${BLU}">Diploid (2n = 4)</text>`;
        svg += `<text x="58" y="104" font-size="9.5" font-weight="700" fill="#4a6375">2 bivalents formed</text>`;
      } else if (step === '2') {
        // METAPHASE I: Bivalents align randomly along the equator
        headerBg.setAttribute('fill', '#0c354d');
        headerText.textContent = '2. Metaphase I — Bivalents Line Up Randomly Along the Equator of the Spindle';
        footerText.textContent = 'Spindle fibres attach to centromeres and position pairs of homologous chromosomes across the equator';

        const alignT = ease(clamp01(u / 0.65));
        svg += cellOutline(360, 202, 195, 130, isPlant, 0);

        // Equator line
        svg += `<line x1="360" y1="78" x2="360" y2="326" stroke="#b8296b" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.65" />`;
        svg += `<text x="360" y="70" text-anchor="middle" font-size="10" font-weight="800" fill="${MAG}">EQUATOR</text>`;

        const lTopX = lerp(318, 344, alignT);
        const rTopX = lerp(398, 376, alignT);
        const lBotX = lerp(328, 344, alignT);
        const rBotX = lerp(406, 376, alignT);

        // Spindle fibres from poles (x=185, x=535) to centromeres
        svg += `<line x1="185" y1="202" x2="${lTopX.toFixed(1)}" y2="160" stroke="#7eaac4" stroke-width="1.8" />`;
        svg += `<line x1="535" y1="202" x2="${rTopX.toFixed(1)}" y2="160" stroke="#7eaac4" stroke-width="1.8" />`;
        svg += `<line x1="185" y1="202" x2="${lBotX.toFixed(1)}" y2="246" stroke="#7eaac4" stroke-width="1.8" />`;
        svg += `<line x1="535" y1="202" x2="${rBotX.toFixed(1)}" y2="246" stroke="#7eaac4" stroke-width="1.8" />`;
        if (!isPlant) {
          svg += `<circle cx="185" cy="202" r="7.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.6" />`;
          svg += `<circle cx="535" cy="202" r="7.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.6" />`;
        }

        svg += chrX(lTopX, 160, 30, MAG, BLU, 0, 1);
        svg += chrX(rTopX, 160, 30, BLU, MAG, 0, 1);
        svg += chrX(lBotX, 246, 21, BLU, null, 0, 1);
        svg += chrX(rBotX, 246, 21, MAG, null, 0, 1);

        svg += `<text x="58" y="88" font-size="10.5" font-weight="800" fill="${BLU}">Random Orientation</text>`;
        svg += `<text x="58" y="104" font-size="9.5" font-weight="700" fill="#4a6375">Independent assortment</text>`;
      } else if (step === '3') {
        // ANAPHASE I: Whole homologous chromosomes pulled to opposite poles; centromeres DO NOT divide!
        headerBg.setAttribute('fill', '#0c354d');
        headerText.textContent = '3. Anaphase I — Whole Homologous Chromosomes Pulled to Opposite Poles';
        footerText.textContent = 'Centromeres remain INTACT! Spindle fibres shorten and separate whole chromosomes (each still 2 chromatids)';

        const pullT = ease(clamp01(u / 0.8));
        svg += cellOutline(360, 202, 208, 128, isPlant, 0);

        const lx = lerp(342, 240, pullT);
        const rx = lerp(378, 480, pullT);

        // Shortening spindle fibres
        svg += `<line x1="172" y1="202" x2="${lx.toFixed(1)}" y2="160" stroke="#7eaac4" stroke-width="2" />`;
        svg += `<line x1="172" y1="202" x2="${lx.toFixed(1)}" y2="246" stroke="#7eaac4" stroke-width="2" />`;
        svg += `<line x1="548" y1="202" x2="${rx.toFixed(1)}" y2="160" stroke="#7eaac4" stroke-width="2" />`;
        svg += `<line x1="548" y1="202" x2="${rx.toFixed(1)}" y2="246" stroke="#7eaac4" stroke-width="2" />`;
        if (!isPlant) {
          svg += `<circle cx="172" cy="202" r="7.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.6" />`;
          svg += `<circle cx="548" cy="202" r="7.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.6" />`;
        }

        svg += chrX(lx, 160, 30, MAG, BLU, lerp(0, 14, pullT), 1);
        svg += chrX(rx, 160, 30, BLU, MAG, lerp(0, -14, pullT), 1);
        svg += chrX(lx, 246, 21, BLU, null, lerp(0, -14, pullT), 1);
        svg += chrX(rx, 246, 21, MAG, null, lerp(0, 14, pullT), 1);

        // Callout in center
        svg += `<rect x="294" y="186" width="132" height="32" rx="8" fill="#fffbeb" stroke="#dfb228" stroke-width="1.5" />`;
        svg += `<text x="360" y="206" text-anchor="middle" font-size="10" font-weight="800" fill="#6e5200">Centromeres stay intact</text>`;
      } else if (step === '4') {
        // TELOPHASE I & CYTOKINESIS: Reduction division complete -> 2 haploid (n=2) cells!
        headerBg.setAttribute('fill', '#196b4b');
        headerText.textContent = '4. Telophase I & Cytokinesis — Reduction Division Complete (2 Haploid Cells, n = 2)';
        footerText.textContent = isPlant
          ? 'Plant cell: cell plate forms (many plant cells pass directly into Meiosis II without reforming nuclear envelopes)'
          : 'Animal cell: nuclear envelopes reform & cell surface membrane pinches inward (cytokinesis) → 2 haploid (n = 2) cells';

        const pinchT = ease(clamp01(u / 0.78));
        const envOp = ease(clamp01((u - 0.35) / 0.5));

        svg += cellOutline(360, 202, 215, 126, isPlant, isPlant ? 0 : pinchT);
        if (isPlant) {
          // Growing cell plate down the center
          const plateH = lerp(10, 240, pinchT);
          svg += `<line x1="360" y1="${(202 - plateH / 2).toFixed(1)}" x2="360" y2="${(202 + plateH / 2).toFixed(1)}" stroke="${GRN}" stroke-width="5" stroke-dasharray="6 3" />`;
        }

        const lx = lerp(240, 232, pinchT);
        const rx = lerp(480, 488, pinchT);

        if (envOp > 0.02 && !isPlant) {
          svg += `<ellipse cx="${lx.toFixed(1)}" cy="202" rx="76" ry="74" fill="none" stroke="${GRN}" stroke-width="2" stroke-dasharray="5 3" opacity="${envOp.toFixed(2)}" />`;
          svg += `<ellipse cx="${rx.toFixed(1)}" cy="202" rx="76" ry="74" fill="none" stroke="${GRN}" stroke-width="2" stroke-dasharray="5 3" opacity="${envOp.toFixed(2)}" />`;
        }

        svg += chrX(lx - 14, 178, 26, MAG, BLU, 0, 0.92);
        svg += chrX(lx + 20, 224, 19, BLU, null, 0, 0.92);
        svg += chrX(rx - 14, 178, 26, BLU, MAG, 0, 0.92);
        svg += chrX(rx + 20, 224, 19, MAG, null, 0, 0.92);

        svg += `<rect x="172" y="310" width="120" height="24" rx="7" fill="#e2f5ed" stroke="${GRN}" stroke-width="1.4" />`;
        svg += `<text x="232" y="326" text-anchor="middle" font-size="10.5" font-weight="800" fill="${GRN}">Haploid (n = 2)</text>`;
        svg += `<rect x="428" y="310" width="120" height="24" rx="7" fill="#e2f5ed" stroke="${GRN}" stroke-width="1.4" />`;
        svg += `<text x="488" y="326" text-anchor="middle" font-size="10.5" font-weight="800" fill="${GRN}">Haploid (n = 2)</text>`;
      } else if (step === '5') {
        // PROPHASE II: Both haploid cells form new perpendicular spindles (vertical)
        headerBg.setAttribute('fill', '#8e1c51');
        headerText.textContent = '5. Prophase II — New Spindles Form at 90° in Both Haploid Cells';
        footerText.textContent = 'Nuclear envelopes break down again; centrosomes replicate and move to opposite poles in each haploid cell';

        const envOp = clamp01(1 - u / 0.55);
        const spOp = ease(clamp01((u - 0.25) / 0.6));
        const rot = lerp(0, 90, ease(clamp01(u / 0.7)));

        [210, 510].forEach((cx, ci) => {
          svg += cellOutline(cx, 202, 126, 118, isPlant, 0);
          if (envOp > 0.02) {
            svg += `<circle cx="${cx}" cy="202" r="76" fill="none" stroke="#b8296b" stroke-width="2" stroke-dasharray="6 4" opacity="${envOp.toFixed(2)}" />`;
          }
          if (spOp > 0.02) {
            const topY = lerp(160, 102, spOp);
            const botY = lerp(244, 302, spOp);
            svg += `<g opacity="${spOp.toFixed(2)}">
              <line x1="${cx}" y1="${topY.toFixed(1)}" x2="${cx - 32}" y2="202" stroke="#c98aaa" stroke-width="1.6" stroke-dasharray="4 3" />
              <line x1="${cx}" y1="${topY.toFixed(1)}" x2="${cx + 32}" y2="202" stroke="#c98aaa" stroke-width="1.6" stroke-dasharray="4 3" />
              <line x1="${cx}" y1="${botY.toFixed(1)}" x2="${cx - 32}" y2="202" stroke="#c98aaa" stroke-width="1.6" stroke-dasharray="4 3" />
              <line x1="${cx}" y1="${botY.toFixed(1)}" x2="${cx + 32}" y2="202" stroke="#c98aaa" stroke-width="1.6" stroke-dasharray="4 3" />
              ${!isPlant ? `<circle cx="${cx}" cy="${topY.toFixed(1)}" r="6" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />
              <circle cx="${cx}" cy="${botY.toFixed(1)}" r="6" fill="#dfb228" stroke="${DRK}" stroke-width="1.4" />` : ''}
            </g>`;
          }
          if (ci === 0) {
            svg += chrX(cx - 32, 194, 24, MAG, BLU, rot, 0.9);
            svg += chrX(cx + 32, 210, 18, BLU, null, rot, 0.9);
          } else {
            svg += chrX(cx - 32, 194, 24, BLU, MAG, rot, 0.9);
            svg += chrX(cx + 32, 210, 18, MAG, null, rot, 0.9);
          }
        });
      } else if (step === '6') {
        // METAPHASE II: Individual chromosomes line up separately along each cell's equator
        headerBg.setAttribute('fill', '#8e1c51');
        headerText.textContent = '6. Metaphase II — Individual Chromosomes Line Up Separately on Each Equator';
        footerText.textContent = 'Like mitosis, single chromosomes (each with 2 chromatids) align along the equator attached at centromeres';

        const alignT = ease(clamp01(u / 0.65));
        [210, 510].forEach((cx, ci) => {
          svg += cellOutline(cx, 202, 126, 118, isPlant, 0);
          svg += `<line x1="${cx - 108}" y1="202" x2="${cx + 108}" y2="202" stroke="#b8296b" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.6" />`;

          const y1 = lerp(180, 202, alignT);
          const y2 = lerp(224, 202, alignT);

          svg += `<line x1="${cx}" y1="100" x2="${cx - 34}" y2="${y1.toFixed(1)}" stroke="#c98aaa" stroke-width="1.7" />`;
          svg += `<line x1="${cx}" y1="304" x2="${cx - 34}" y2="${y1.toFixed(1)}" stroke="#c98aaa" stroke-width="1.7" />`;
          svg += `<line x1="${cx}" y1="100" x2="${cx + 36}" y2="${y2.toFixed(1)}" stroke="#c98aaa" stroke-width="1.7" />`;
          svg += `<line x1="${cx}" y1="304" x2="${cx + 36}" y2="${y2.toFixed(1)}" stroke="#c98aaa" stroke-width="1.7" />`;
          if (!isPlant) {
            svg += `<circle cx="${cx}" cy="100" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />`;
            svg += `<circle cx="${cx}" cy="304" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />`;
          }

          if (ci === 0) {
            svg += chrX(cx - 34, y1, 24, MAG, BLU, 90, 0.9);
            svg += chrX(cx + 36, y2, 18, BLU, null, 90, 0.9);
          } else {
            svg += chrX(cx - 34, y1, 24, BLU, MAG, 90, 0.9);
            svg += chrX(cx + 36, y2, 18, MAG, null, 90, 0.9);
          }
        });
      } else if (step === '7') {
        // ANAPHASE II: Centromeres DIVIDE! Sister chromatids pulled to opposite poles!
        headerBg.setAttribute('fill', '#8e1c51');
        headerText.textContent = '7. Anaphase II — Centromeres Divide & Sister Chromatids Separate to Opposite Poles';
        footerText.textContent = 'Centromeres split! Spindle microtubules shorten and pull genetically different sister chromatids apart';

        const pullT = ease(clamp01(u / 0.8));
        const topY = lerp(196, 138, pullT);
        const botY = lerp(208, 266, pullT);

        [210, 510].forEach((cx, ci) => {
          svg += cellOutline(cx, 202, 126, 124, isPlant, 0);
          svg += `<line x1="${cx}" y1="94" x2="${cx - 34}" y2="${topY.toFixed(1)}" stroke="#c98aaa" stroke-width="1.8" />`;
          svg += `<line x1="${cx}" y1="94" x2="${cx + 36}" y2="${topY.toFixed(1)}" stroke="#c98aaa" stroke-width="1.8" />`;
          svg += `<line x1="${cx}" y1="310" x2="${cx - 34}" y2="${botY.toFixed(1)}" stroke="#c98aaa" stroke-width="1.8" />`;
          svg += `<line x1="${cx}" y1="310" x2="${cx + 36}" y2="${botY.toFixed(1)}" stroke="#c98aaa" stroke-width="1.8" />`;
          if (!isPlant) {
            svg += `<circle cx="${cx}" cy="94" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />`;
            svg += `<circle cx="${cx}" cy="310" r="6.5" fill="#dfb228" stroke="${DRK}" stroke-width="1.5" />`;
          }

          if (ci === 0) {
            // Left cell: long chromosome splits into pure MAG (top) + recombinant MAG-with-BLU-tip (bottom)
            svg += chrI(cx - 34, topY, 22, MAG, null, 90, 1);
            svg += chrI(cx - 34, botY, 22, MAG, BLU, 90, -1);
            svg += chrI(cx + 36, topY, 16, BLU, null, 90, 1);
            svg += chrI(cx + 36, botY, 16, BLU, null, 90, -1);
          } else {
            // Right cell: long chromosome splits into recombinant BLU-with-MAG-tip (top) + pure BLU (bottom)
            svg += chrI(cx - 34, topY, 22, BLU, MAG, 90, 1);
            svg += chrI(cx - 34, botY, 22, BLU, null, 90, -1);
            svg += chrI(cx + 36, topY, 16, MAG, null, 90, 1);
            svg += chrI(cx + 36, botY, 16, MAG, null, 90, -1);
          }
        });

        svg += `<rect x="302" y="186" width="116" height="32" rx="8" fill="#fce8f2" stroke="${MAG}" stroke-width="1.6" />`;
        svg += `<text x="360" y="206" text-anchor="middle" font-size="10" font-weight="800" fill="${MAG}">Centromeres divide!</text>`;
      } else if (step === '8') {
        // TELOPHASE II & CYTOKINESIS: 4 genetically different haploid (n=2) daughter cells!
        headerBg.setAttribute('fill', '#196b4b');
        headerText.textContent = '8. Telophase II & Cytokinesis — 4 Genetically Different Haploid (n = 2) Gametes Formed!';
        footerText.textContent = 'Nuclear envelopes reform & cytoplasm divides → 4 genetically unique haploid cells (each with 1 complete set, n = 2)';

        const t = ease(clamp01(u / 0.72));
        const sep = lerp(52, 68, t);
        const cells = [
          { cx: 210, cy: 202 - sep, lbl: 'Gamete 1 (n=2)', c1: MAG, r1: null, c2: BLU },
          { cx: 210, cy: 202 + sep, lbl: 'Gamete 2 (n=2, rec.)', c1: MAG, r1: BLU, c2: BLU },
          { cx: 510, cy: 202 - sep, lbl: 'Gamete 3 (n=2, rec.)', c1: BLU, r1: MAG, c2: MAG },
          { cx: 510, cy: 202 + sep, lbl: 'Gamete 4 (n=2)', c1: BLU, r1: null, c2: MAG }
        ];

        cells.forEach((cell) => {
          svg += cellOutline(cell.cx, cell.cy, 114, 54, isPlant, 0);
          svg += `<ellipse cx="${cell.cx}" cy="${cell.cy}" rx="68" ry="36" fill="none" stroke="${GRN}" stroke-width="1.8" stroke-dasharray="4 3" opacity="${t.toFixed(2)}" />`;
          svg += chrI(cell.cx - 22, cell.cy, 18, cell.c1, cell.r1, 0, 0);
          svg += chrI(cell.cx + 18, cell.cy, 13, cell.c2, null, 0, 0);
          svg += `<text x="${cell.cx}" y="${(cell.cy + 47).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${GRN}">${cell.lbl}</text>`;
        });

        svg += `<rect x="304" y="182" width="112" height="40" rx="10" fill="#e2f5ed" stroke="${GRN}" stroke-width="1.8" />`;
        svg += `<text x="360" y="199" text-anchor="middle" font-size="10.5" font-weight="800" fill="${GRN}">4 Unique Cells</text>`;
        svg += `<text x="360" y="214" text-anchor="middle" font-size="9.5" font-weight="700" fill="${DRK}">All haploid (n)</text>`;
      }

      animStage.innerHTML = svg;
    }

    if (cellTypeControls) {
      cellTypeControls.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-meiosis-cell]');
        if (!btn) return;
        cellType = btn.dataset.meiosisCell;
        cellTypeControls.querySelectorAll('[data-meiosis-cell]').forEach((b) => {
          b.classList.toggle('active', b.dataset.meiosisCell === cellType);
        });
        if (cellFootnote) {
          cellFootnote.innerHTML =
            cellType === 'plant'
              ? '<span><strong>Plant Cell Mode:</strong> Rigid cellulose cell wall, <strong>no centrioles</strong>, and cytokinesis forms a central <strong>cell plate</strong> (many plant cells enter Meiosis II directly without reforming nuclear envelopes).</span>'
              : '<span><strong>Animal Cell Mode:</strong> <strong>Centrioles</strong> migrate to poles to form the spindle, nuclear envelopes reform at Telophase I, and the cell surface membrane pinches inward (cleavage furrow).</span>';
        }
        const cur = activeStageStep['meiosis-all'];
        if (cur !== 'all') renderAnimatedFrame(cur, (meioSimClock / 5.0) % 1);
      });
    }

    renderOverviewStoryboard();

    // 60fps requestAnimationFrame loop matching Respiration animations!
    let meioLastTs = performance.now();
    function tickMeiosis(now) {
      const dt = Math.min(0.05, (now - meioLastTs) / 1000);
      meioLastTs = now;
      const step = activeStageStep['meiosis-all'];
      if (!animationsPaused && currentChapter === 'meiosis' && currentSlide === 0 && step !== 'all') {
        meioSimClock += dt;
        const u = (meioSimClock / 5.0) % 1;
        renderAnimatedFrame(step, u);
      }
      requestAnimationFrame(tickMeiosis);
    }
    requestAnimationFrame(tickMeiosis);

    /* ----- SLIDE 1: Mitosis vs Meiosis Visual Species Comparator ----- */
    const compSvg = document.getElementById('meioCompSvg');
    const compBar = document.getElementById('meioCompSpeciesBar');
    if (compSvg && compBar) {
      const COMP_SP = {
        drosophila: { name: 'Drosophila (Fruit Fly)', twoN: 8, n: 4 },
        human: { name: 'Human', twoN: 46, n: 23 },
        maize: { name: 'Maize Plant', twoN: 20, n: 10 }
      };

      function renderComp(key) {
        const sp = COMP_SP[key] || COMP_SP.drosophila;
        compBar.querySelectorAll('[data-comp-sp]').forEach((b) => {
          b.classList.toggle('active', b.dataset.compSp === key);
        });

        compSvg.innerHTML = `
          <defs>
            <marker id="mc-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="${BLU}" />
            </marker>
            <marker id="mc-arr-mag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="${MAG}" />
            </marker>
            <marker id="mc-arr-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="${GRN}" />
            </marker>
          </defs>
          <rect x="6" y="6" width="748" height="398" rx="14" fill="#f7fbfe" stroke="#c5d9e8" stroke-width="1.8" />
          <rect x="20" y="16" width="720" height="30" rx="8" fill="${DRK}" />
          <text x="380" y="35" text-anchor="middle" font-size="12" font-weight="800" fill="#fff5bf">
            Outcome Comparison &mdash; ${sp.name}: Diploid (2n = ${sp.twoN}) vs Haploid (n = ${sp.n})
          </text>

          <!-- LEFT PANEL: MITOSIS -->
          <rect x="20" y="60" width="330" height="330" rx="12" fill="#ffffff" stroke="${BLU}" stroke-width="2" />
          <rect x="20" y="60" width="330" height="30" rx="12" fill="${BLU}" />
          <rect x="20" y="76" width="330" height="14" fill="${BLU}" />
          <text x="185" y="80" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">MITOSIS (1 Division Cycle)</text>

          <circle cx="185" cy="138" r="32" fill="#e6f2f8" stroke="${BLU}" stroke-width="2.2" />
          <text x="185" y="134" text-anchor="middle" font-size="11" font-weight="800" fill="${DRK}">Parent Cell</text>
          <text x="185" y="150" text-anchor="middle" font-size="12" font-weight="800" fill="${BLU}">2n = ${sp.twoN}</text>

          <line x1="168" y1="170" x2="112" y2="246" stroke="${BLU}" stroke-width="2.4" marker-end="url(#mc-arr-blue)" />
          <line x1="202" y1="170" x2="258" y2="246" stroke="${BLU}" stroke-width="2.4" marker-end="url(#mc-arr-blue)" />
          <rect x="115" y="192" width="140" height="24" rx="6" fill="#e6f2f8" />
          <text x="185" y="208" text-anchor="middle" font-size="10" font-weight="800" fill="${BLU}">Sister chromatids split</text>

          <circle cx="105" cy="284" r="32" fill="#e6f2f8" stroke="${BLU}" stroke-width="2.2" />
          <text x="105" y="280" text-anchor="middle" font-size="10.5" font-weight="800" fill="${DRK}">Daughter 1</text>
          <text x="105" y="296" text-anchor="middle" font-size="12" font-weight="800" fill="${BLU}">2n = ${sp.twoN}</text>

          <circle cx="265" cy="284" r="32" fill="#e6f2f8" stroke="${BLU}" stroke-width="2.2" />
          <text x="265" y="280" text-anchor="middle" font-size="10.5" font-weight="800" fill="${DRK}">Daughter 2</text>
          <text x="265" y="296" text-anchor="middle" font-size="12" font-weight="800" fill="${BLU}">2n = ${sp.twoN}</text>

          <rect x="38" y="336" width="294" height="40" rx="8" fill="#f4f8fb" stroke="#c5d9e8" stroke-width="1.2" />
          <text x="185" y="353" text-anchor="middle" font-size="10.5" font-weight="800" fill="${DRK}">Result: 2 genetically IDENTICAL diploid cells</text>
          <text x="185" y="368" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4a6375">Used for growth, repair &amp; asexual reproduction</text>

          <!-- RIGHT PANEL: MEIOSIS -->
          <rect x="370" y="60" width="370" height="330" rx="12" fill="#ffffff" stroke="${MAG}" stroke-width="2" />
          <rect x="370" y="60" width="370" height="30" rx="12" fill="${MAG}" />
          <rect x="370" y="76" width="370" height="14" fill="${MAG}" />
          <text x="555" y="80" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">MEIOSIS (2 Division Cycles: I &amp; II)</text>

          <circle cx="555" cy="130" r="28" fill="#fce8f2" stroke="${MAG}" stroke-width="2.2" />
          <text x="555" y="127" text-anchor="middle" font-size="10" font-weight="800" fill="${DRK}">Parent</text>
          <text x="555" y="142" text-anchor="middle" font-size="11.5" font-weight="800" fill="${MAG}">2n = ${sp.twoN}</text>

          <!-- Meiosis I arrows -->
          <line x1="534" y1="152" x2="474" y2="188" stroke="${GRN}" stroke-width="2.2" marker-end="url(#mc-arr-grn)" />
          <line x1="576" y1="152" x2="636" y2="188" stroke="${GRN}" stroke-width="2.2" marker-end="url(#mc-arr-grn)" />
          <rect x="490" y="159" width="130" height="20" rx="6" fill="#e2f5ed" />
          <text x="555" y="172.5" text-anchor="middle" font-size="9.2" font-weight="800" fill="${GRN}">Meiosis I (Reduction)</text>

          <circle cx="465" cy="216" r="25" fill="#e2f5ed" stroke="${GRN}" stroke-width="2" />
          <text x="465" y="220" text-anchor="middle" font-size="11" font-weight="800" fill="${GRN}">n = ${sp.n}</text>
          <circle cx="645" cy="216" r="25" fill="#e2f5ed" stroke="${GRN}" stroke-width="2" />
          <text x="645" y="220" text-anchor="middle" font-size="11" font-weight="800" fill="${GRN}">n = ${sp.n}</text>

          <!-- Meiosis II arrows -->
          <line x1="452" y1="239" x2="424" y2="274" stroke="${MAG}" stroke-width="2" marker-end="url(#mc-arr-mag)" />
          <line x1="478" y1="239" x2="506" y2="274" stroke="${MAG}" stroke-width="2" marker-end="url(#mc-arr-mag)" />
          <line x1="632" y1="239" x2="604" y2="274" stroke="${MAG}" stroke-width="2" marker-end="url(#mc-arr-mag)" />
          <line x1="658" y1="239" x2="686" y2="274" stroke="${MAG}" stroke-width="2" marker-end="url(#mc-arr-mag)" />
          <text x="555" y="256" text-anchor="middle" font-size="9.2" font-weight="800" fill="${MAG}">Meiosis II (chromatids split)</text>

          ${[418, 510, 600, 692]
            .map(
              (gx, idx) => `
            <circle cx="${gx}" cy="300" r="22" fill="#e2f5ed" stroke="${GRN}" stroke-width="2" />
            <text x="${gx}" y="297" text-anchor="middle" font-size="8.8" font-weight="800" fill="${DRK}">Cell ${idx + 1}</text>
            <text x="${gx}" y="310" text-anchor="middle" font-size="10.2" font-weight="800" fill="${GRN}">n = ${sp.n}</text>`
            )
            .join('')}

          <rect x="388" y="336" width="334" height="40" rx="8" fill="#fdf4f8" stroke="#e38ab3" stroke-width="1.2" />
          <text x="555" y="353" text-anchor="middle" font-size="10.5" font-weight="800" fill="${MAG}">Result: 4 genetically DIFFERENT haploid cells</text>
          <text x="555" y="368" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4a6375">Used for gamete production &amp; genetic variation</text>`;
      }

      compBar.addEventListener('click', (e) => {
        const b = e.target.closest('[data-comp-sp]');
        if (b) renderComp(b.dataset.compSp);
      });
      renderComp('drosophila');
    }

    /* ----- SLIDE 2: Interactive Sources of Genetic Variation Visualizer ----- */
    const varTabControls = document.getElementById('varTabControls');
    const varSubControls = document.getElementById('varSubControls');
    const varSimSvg = document.getElementById('varSimSvg');
    const varFootnote = document.getElementById('varFootnote');
    if (varTabControls && varSubControls && varSimSvg) {
      let varTab = 'crossover';
      let crossState = 'with'; // 'without' | 'with'
      let orientState = 'o1'; // 'o1' | 'o2'

      function renderVariation() {
        varTabControls.querySelectorAll('[data-var-tab]').forEach((b) => {
          b.classList.toggle('active', b.dataset.varTab === varTab);
        });

        if (varTab === 'crossover') {
          varSubControls.innerHTML = `
            <span class="repro-species-label">Prophase I Bivalent (Alleles E/e &amp; A/a):</span>
            <button type="button" class="ctrl-btn${crossState === 'without' ? ' active' : ''}" data-sub-cross="without">Without Crossing Over (2 Gamete Types)</button>
            <button type="button" class="ctrl-btn accent-magenta${crossState === 'with' ? ' active' : ''}" data-sub-cross="with">With Crossing Over (4 Gamete Types!)</button>`;

          const isWith = crossState === 'with';
          const gametes = isWith
            ? [
                { t: 'E', b: 'A', cT: MAG, cB: MAG, tag: 'Parental' },
                { t: 'E', b: 'a', cT: MAG, cB: BLU, tag: 'Recombinant!' },
                { t: 'e', b: 'A', cT: BLU, cB: MAG, tag: 'Recombinant!' },
                { t: 'e', b: 'a', cT: BLU, cB: BLU, tag: 'Parental' }
              ]
            : [
                { t: 'E', b: 'A', cT: MAG, cB: MAG, tag: 'Parental' },
                { t: 'E', b: 'A', cT: MAG, cB: MAG, tag: 'Parental' },
                { t: 'e', b: 'a', cT: BLU, cB: BLU, tag: 'Parental' },
                { t: 'e', b: 'a', cT: BLU, cB: BLU, tag: 'Parental' }
              ];

          varSimSvg.innerHTML = `
            <rect x="6" y="6" width="748" height="378" rx="14" fill="#f7fbfe" stroke="#c5d9e8" stroke-width="1.8" />
            <rect x="20" y="16" width="720" height="30" rx="8" fill="${DRK}" />
            <text x="380" y="35" text-anchor="middle" font-size="12" font-weight="800" fill="#fff5bf">
              Crossing Over in Prophase I &mdash; ${isWith ? 'Non-Sister Chromatids Exchange Alleles at a Chiasma' : 'No Chiasma Between Loci E and A'}
            </text>

            <!-- Bivalent Box -->
            <rect x="28" y="64" width="248" height="296" rx="12" fill="#ffffff" stroke="${MAG}" stroke-width="1.8" />
            <text x="152" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="${DRK}">Homologous Pair (Bivalent)</text>
            <text x="152" y="104" text-anchor="middle" font-size="10" font-weight="700" fill="#4a6375">E = long antennae, A = red eyes</text>

            <!-- Left chromosome (maternal, MAG) -->
            <line x1="104" y1="128" x2="104" y2="296" stroke="${MAG}" stroke-width="7" stroke-linecap="round" />
            <line x1="128" y1="128" x2="128" y2="${isWith ? '216' : '296'}" stroke="${MAG}" stroke-width="7" stroke-linecap="round" />
            ${isWith ? `<path d="M 128 216 Q 152 238 176 260 L 176 296" fill="none" stroke="${MAG}" stroke-width="7" stroke-linecap="round" />` : ''}

            <!-- Right chromosome (paternal, BLU) -->
            <line x1="200" y1="128" x2="200" y2="296" stroke="${BLU}" stroke-width="7" stroke-linecap="round" />
            <line x1="176" y1="128" x2="176" y2="${isWith ? '216' : '296'}" stroke="${BLU}" stroke-width="7" stroke-linecap="round" />
            ${isWith ? `<path d="M 176 216 Q 152 238 128 260 L 128 296" fill="none" stroke="${BLU}" stroke-width="7" stroke-linecap="round" />` : ''}

            <!-- Centromeres -->
            <circle cx="116" cy="186" r="3.8" fill="${DRK}" stroke="#ffffff" stroke-width="1.2" />
            <circle cx="188" cy="186" r="3.8" fill="${DRK}" stroke="#ffffff" stroke-width="1.2" />

            <!-- Allele labels -->
            <text x="86" y="152" font-size="12" font-weight="800" fill="${MAG}">E</text>
            <text x="136" y="152" font-size="12" font-weight="800" fill="${MAG}">E</text>
            <text x="160" y="152" font-size="12" font-weight="800" fill="${BLU}">e</text>
            <text x="212" y="152" font-size="12" font-weight="800" fill="${BLU}">e</text>

            <text x="86" y="286" font-size="12" font-weight="800" fill="${MAG}">A</text>
            <text x="136" y="286" font-size="12" font-weight="800" fill="${isWith ? BLU : MAG}">${isWith ? 'a' : 'A'}</text>
            <text x="160" y="286" font-size="12" font-weight="800" fill="${isWith ? MAG : BLU}">${isWith ? 'A' : 'a'}</text>
            <text x="212" y="286" font-size="12" font-weight="800" fill="${BLU}">a</text>

            ${isWith ? `<circle cx="152" cy="238" r="14" fill="rgba(223,178,40,0.28)" stroke="#dfb228" stroke-width="2" />
            <text x="152" y="332" text-anchor="middle" font-size="11" font-weight="800" fill="${MAG}">Chiasma swaps A and a!</text>` : `<text x="152" y="332" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4a6375">No swap: alleles stay linked</text>`}

            <!-- Arrow -->
            <text x="304" y="216" text-anchor="middle" font-size="24" font-weight="800" fill="${GRN}">&rarr;</text>

            <!-- 4 Resulting Gametes -->
            <rect x="334" y="64" width="398" height="296" rx="12" fill="#ffffff" stroke="${GRN}" stroke-width="1.8" />
            <text x="533" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="${DRK}">Resulting Haploid Gametes After Meiosis II</text>
            ${gametes
              .map((g, i) => {
                const gx = 386 + i * 98;
                const isRec = g.tag === 'Recombinant!';
                return `
                  <rect x="${gx - 38}" y="108" width="76" height="226" rx="10" fill="${isRec ? '#fce8f2' : '#f4f8fb'}" stroke="${isRec ? MAG : '#c5d9e8'}" stroke-width="1.6" />
                  <line x1="${gx}" y1="134" x2="${gx}" y2="210" stroke="${g.cT}" stroke-width="7" stroke-linecap="round" />
                  <line x1="${gx}" y1="210" x2="${gx}" y2="274" stroke="${g.cB}" stroke-width="7" stroke-linecap="round" />
                  <circle cx="${gx}" cy="184" r="3.2" fill="${DRK}" stroke="#ffffff" stroke-width="1.1" />
                  <text x="${gx + 16}" y="156" font-size="12" font-weight="800" fill="${g.cT}">${g.t}</text>
                  <text x="${gx + 16}" y="264" font-size="12" font-weight="800" fill="${g.cB}">${g.b}</text>
                  <text x="${gx}" y="302" text-anchor="middle" font-size="12" font-weight="800" fill="${DRK}">${g.t}${g.b}</text>
                  <text x="${gx}" y="320" text-anchor="middle" font-size="9.2" font-weight="800" fill="${isRec ? MAG : '#4a6375'}">${g.tag}</text>`;
              })
              .join('')}`;

          if (varFootnote) {
            varFootnote.innerHTML = isWith
              ? '<span><strong>With Crossing Over:</strong> Swapping non-sister chromatid segments at a chiasma creates <strong>4 different gamete combinations</strong> (EA, Ea, eA, ea) instead of 2!</span>'
              : '<span><strong>Without Crossing Over:</strong> Only parental combinations (<strong>EA</strong> and <strong>ea</strong>) are formed. Switch to <strong>With Crossing Over</strong> to see new allele combinations!</span>';
          }
        } else if (varTab === 'assortment') {
          varSubControls.innerHTML = `
            <span class="repro-species-label">Metaphase I Random Orientation (2 Bivalents: A/a &amp; D/d):</span>
            <button type="button" class="ctrl-btn${orientState === 'o1' ? ' active' : ''}" data-sub-orient="o1">Orientation 1 (A+D | a+d)</button>
            <button type="button" class="ctrl-btn accent-magenta${orientState === 'o2' ? ' active' : ''}" data-sub-orient="o2">Orientation 2 (A+d | a+D)</button>`;

          const isO1 = orientState === 'o1';
          const topL = { a: 'A', c: MAG };
          const topR = { a: 'a', c: BLU };
          const botL = isO1 ? { a: 'D', c: MAG } : { a: 'd', c: BLU };
          const botR = isO1 ? { a: 'd', c: BLU } : { a: 'D', c: MAG };

          varSimSvg.innerHTML = `
            <rect x="6" y="6" width="748" height="378" rx="14" fill="#f7fbfe" stroke="#c5d9e8" stroke-width="1.8" />
            <rect x="20" y="16" width="720" height="30" rx="8" fill="${DRK}" />
            <text x="380" y="35" text-anchor="middle" font-size="12" font-weight="800" fill="#fff5bf">
              Independent Assortment in Metaphase I &mdash; ${isO1 ? 'Orientation 1 Produces AD and ad Gametes' : 'Orientation 2 Produces Ad and aD Gametes'}
            </text>

            <!-- Metaphase I Cell -->
            <ellipse cx="195" cy="210" rx="150" ry="122" fill="#ffffff" stroke="${DRK}" stroke-width="2.2" />
            <line x1="195" y1="96" x2="195" y2="324" stroke="${MAG}" stroke-width="1.5" stroke-dasharray="5 4" />
            <text x="195" y="82" text-anchor="middle" font-size="11" font-weight="800" fill="${DRK}">Metaphase I Equator</text>

            ${chrX(174, 162, 26, topL.c, null, 0, 1)}
            <text x="142" y="166" font-size="14" font-weight="800" fill="${topL.c}">${topL.a}</text>
            ${chrX(216, 162, 26, topR.c, null, 0, 1)}
            <text x="242" y="166" font-size="14" font-weight="800" fill="${topR.c}">${topR.a}</text>

            ${chrX(174, 256, 19, botL.c, null, 0, 1)}
            <text x="142" y="260" font-size="14" font-weight="800" fill="${botL.c}">${botL.a}</text>
            ${chrX(216, 256, 19, botR.c, null, 0, 1)}
            <text x="242" y="260" font-size="14" font-weight="800" fill="${botR.c}">${botR.a}</text>

            <text x="382" y="216" text-anchor="middle" font-size="24" font-weight="800" fill="${BLU}">&rarr;</text>

            <!-- Resulting Gametes -->
            <rect x="416" y="72" width="314" height="276" rx="12" fill="#ffffff" stroke="${BLU}" stroke-width="1.8" />
            <text x="573" y="98" text-anchor="middle" font-size="12" font-weight="800" fill="${DRK}">Gametes Formed From This Orientation</text>

            <circle cx="496" cy="186" r="46" fill="#e2f5ed" stroke="${GRN}" stroke-width="2.2" />
            <text x="496" y="180" text-anchor="middle" font-size="20" font-weight="800" fill="${DRK}">${topL.a}${botL.a}</text>
            <text x="496" y="202" text-anchor="middle" font-size="10.5" font-weight="700" fill="${GRN}">50% of gametes</text>

            <circle cx="650" cy="186" r="46" fill="#fce8f2" stroke="${MAG}" stroke-width="2.2" />
            <text x="650" y="180" text-anchor="middle" font-size="20" font-weight="800" fill="${DRK}">${topR.a}${botR.a}</text>
            <text x="650" y="202" text-anchor="middle" font-size="10.5" font-weight="700" fill="${MAG}">50% of gametes</text>

            <rect x="436" y="256" width="274" height="72" rx="10" fill="#fffbeb" stroke="#dfb228" stroke-width="1.6" />
            <text x="573" y="278" text-anchor="middle" font-size="11.5" font-weight="800" fill="#6e5200">Formula: 2&#8319; Combinations</text>
            <text x="573" y="296" text-anchor="middle" font-size="10.5" font-weight="700" fill="${DRK}">For n = 2 pairs &rarr; 2&sup2; = 4 gamete types</text>
            <text x="573" y="314" text-anchor="middle" font-size="10.5" font-weight="800" fill="${BLU}">In Humans (n = 23) &rarr; 2&sup2;&sup3; = 8,388,608!</text>`;

          if (varFootnote) {
            varFootnote.innerHTML = '<span><strong>Independent Assortment (Metaphase I):</strong> The alignment of each bivalent on the equator is completely random and independent of every other pair, creating <strong>2<sup><em>n</em></sup></strong> chromosome combinations!</span>';
          }
        } else {
          varSubControls.innerHTML = `<span class="repro-species-label">Random Fusion of Gametes at Fertilisation (Humans, n = 23):</span>`;
          varSimSvg.innerHTML = `
            <rect x="6" y="6" width="748" height="378" rx="14" fill="#f7fbfe" stroke="#c5d9e8" stroke-width="1.8" />
            <rect x="20" y="16" width="720" height="30" rx="8" fill="#196b4b" />
            <text x="380" y="35" text-anchor="middle" font-size="12" font-weight="800" fill="#fff5bf">
              Random Fertilisation &mdash; Multiplying Variation Between Individuals
            </text>

            <rect x="34" y="84" width="210" height="150" rx="14" fill="#e6f2f8" stroke="${BLU}" stroke-width="2.2" />
            <text x="139" y="114" text-anchor="middle" font-size="13.5" font-weight="800" fill="${DRK}">Male Gametes (Sperm)</text>
            <text x="139" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="${BLU}">2&#178;&#179;</text>
            <text x="139" y="170" text-anchor="middle" font-size="11.5" font-weight="800" fill="${DRK}">~8.4 million combinations</text>
            <text x="139" y="192" text-anchor="middle" font-size="10" font-weight="600" fill="#4a6375">(before crossing over!)</text>

            <text x="278" y="168" text-anchor="middle" font-size="28" font-weight="800" fill="${MAG}">&times;</text>

            <rect x="312" y="84" width="210" height="150" rx="14" fill="#fce8f2" stroke="${MAG}" stroke-width="2.2" />
            <text x="417" y="114" text-anchor="middle" font-size="13.5" font-weight="800" fill="${DRK}">Female Gametes (Eggs)</text>
            <text x="417" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="${MAG}">2&#178;&#179;</text>
            <text x="417" y="170" text-anchor="middle" font-size="11.5" font-weight="800" fill="${DRK}">~8.4 million combinations</text>
            <text x="417" y="192" text-anchor="middle" font-size="10" font-weight="600" fill="#4a6375">(before crossing over!)</text>

            <text x="556" y="168" text-anchor="middle" font-size="28" font-weight="800" fill="${GRN}">=</text>

            <rect x="588" y="84" width="144" height="150" rx="14" fill="${GRN}" />
            <text x="660" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">Possible Zygotes</text>
            <text x="660" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#fff5bf">&gt; 7 &times; 10&#185;&#179;</text>
            <text x="660" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">70+ trillion</text>
            <text x="660" y="194" text-anchor="middle" font-size="9.5" font-weight="600" fill="#e2f5ed">unique offspring!</text>

            <rect x="34" y="264" width="698" height="86" rx="12" fill="#fffbeb" stroke="#dfb228" stroke-width="1.8" />
            <text x="383" y="292" text-anchor="middle" font-size="13" font-weight="800" fill="#6e5200">Why Every Sibling (Except Identical Twins) is Genetically Unique</text>
            <text x="383" y="315" text-anchor="middle" font-size="11.2" font-weight="700" fill="${DRK}">Any male gamete can fuse with any female gamete at random during fertilisation.</text>
            <text x="383" y="334" text-anchor="middle" font-size="10.5" font-weight="600" fill="#4a6375">Combined with crossing over in Prophase I, the possible allele combinations are virtually limitless!</text>`;

          if (varFootnote) {
            varFootnote.innerHTML = '<span><strong>Random Fertilisation:</strong> Random fusion of any genetically unique male gamete with any genetically unique female gamete generates genetic variation between <strong>individuals</strong>.</span>';
          }
        }
      }

      varTabControls.addEventListener('click', (e) => {
        const b = e.target.closest('[data-var-tab]');
        if (!b) return;
        varTab = b.dataset.varTab;
        renderVariation();
      });

      varSubControls.addEventListener('click', (e) => {
        const cb = e.target.closest('[data-sub-cross]');
        if (cb) {
          crossState = cb.dataset.subCross;
          renderVariation();
          return;
        }
        const ob = e.target.closest('[data-sub-orient]');
        if (ob) {
          orientState = ob.dataset.subOrient;
          renderVariation();
        }
      });

      renderVariation();
    }
  }

  /* ================= PUBLIC ENGINE API & SECURITY GUARDS ================= */
  window.MYIN_ENGINE = {
    registerLessonModule(lessonId, modDef) {
      if (!lessonId || !modDef) return;
      window.MYIN_LESSON_MODULES[lessonId] = modDef;
    },
    registerStageSteps(stageId, maxSteps) {
      if (!stageId || !maxSteps) return;
      STAGE_MAX_STEPS[stageId] = Number(maxSteps);
      activeStageStep[stageId] = 'all';
    },
    setStageStep,
    buildMcqQuiz,
    buildClassifier,
    buildDragSorter,
    buildFlashcardDeck,
    goToChapter,
    goToSlide,
    isAnimationsPaused: () => animationsPaused,
    formatChemHtml,
    escapeHtml
  };

  function syncSecurityState(data) {
    const sec = (data && data.security) || {};
    document.body.classList.toggle('security-protected', sec.protectMedia !== false);
    document.body.classList.toggle('block-print', sec.blockPrint !== false);
    const wmEl = document.getElementById('securityWatermark');
    if (wmEl) {
      const authEmail = window.MYIN_AUTH_USER || '';
      const wmText = authEmail
        ? `MyInspiraNotes \u2022 ${authEmail}`
        : String(sec.watermarkText || '').trim();
      wmEl.textContent = wmText;
      wmEl.style.display = wmText ? 'block' : 'none';
    }
  }

  function initSecurityGuards() {
    document.addEventListener('contextmenu', (e) => {
      const sec = (siteData && siteData.security) || {};
      if (sec.protectMedia === false) return;
      if (
        e.target.closest(
          '.slides-viewport img, .slides-viewport svg, .slides-viewport canvas, .slides-viewport .figure-card, .slides-viewport .iframe-deck-wrap, .landing-card-media'
        )
      ) {
        e.preventDefault();
      }
    });

    document.addEventListener('dragstart', (e) => {
      const sec = (siteData && siteData.security) || {};
      if (sec.protectMedia === false) return;
      // Never block interactive drag-and-drop learning tiles!
      if (e.target.closest('[draggable="true"]')) return;
      if (e.target.closest('.slides-viewport, .landing-view')) {
        e.preventDefault();
      }
    });

    document.addEventListener('keydown', (e) => {
      const sec = (siteData && siteData.security) || {};
      if (sec.protectShortcuts === false) return;
      if (e.ctrlKey || e.metaKey) {
        const k = String(e.key || '').toLowerCase();
        if (k === 's' || k === 'u') {
          e.preventDefault();
        }
      }
    });
  }

  initSecurityGuards();
  syncSecurityState(siteData);
  refreshSiteFromData(false);
})();
