import QRCode from 'qrcode';
import { cleanLink } from './content.mjs';
import {
  animateHeightTransition,
  createSlidingPill,
  mountNumberFlow,
  setButtonMotionState,
  triggerCopyFeedback,
} from './motion-primitives.mjs';

const DEMO_SCENARIOS = {
  tracking: {
    rawUrl: 'https://qrtools.luopeike.com/guide?utm_source=newsletter&fbclid=IwAR29x',
    rawHost: 'qrtools.luopeike.com/guide?utm_source=…',
    cleanHost: 'qrtools.luopeike.com/guide',
    rawPayload: 'https://qrtools.luopeike.com/guide?utm_source=newsletter&fbclid=IwAR29x',
    actionable: true,
    transform() {
      return cleanLink(this.rawPayload).value;
    },
  },
  localhost: {
    rawUrl: 'http://localhost:5173/checkout/preview',
    rawHost: 'localhost:5173/checkout/preview',
    cleanHost: '192.168.1.24:5173/checkout/preview',
    rawPayload: 'http://localhost:5173/checkout/preview',
    actionable: true,
    transform() {
      return 'http://192.168.1.24:5173/checkout/preview';
    },
  },
  wifi: {
    rawUrl: 'WIFI:T:WPA;S:Studio-5G;P:coffee2026;;',
    rawHost: 'Studio-5G · WPA2',
    cleanHost: 'Studio-5G · WPA2',
    rawPayload: 'WIFI:T:WPA;S:Studio-5G;P:coffee2026;;',
    actionable: false,
    transform() {
      return this.rawPayload;
    },
  },
};

export function initShowcase(showcase) {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');

  // 1. Sticky header scroll state
  if (header) {
    const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 14);
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // 2. Scroll reveal choreography
  const revealNodes = [...document.querySelectorAll('[data-reveal]')];
  if (revealNodes.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      for (const el of revealNodes) el.dataset.revealed = 'true';
    } else {
      root.classList.add('has-reveal');
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.dataset.revealed = 'true';
            observer.unobserve(entry.target);
          }
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      for (const el of revealNodes) observer.observe(el);
    }
  }

  // Smooth jump to studio & optional focus
  for (const link of document.querySelectorAll('[data-focus-studio]')) {
    link.addEventListener('click', (event) => {
      const target = document.getElementById('studio');
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => document.getElementById('field-url')?.focus({ preventScroll: true }), 420);
    });
  }

  // Only continue full homepage showcase setup when duo shell exists
  const duo = document.querySelector('.duo-shell');
  if (!duo || !showcase) return;

  const { demo } = showcase.duo;
  const canvas = document.getElementById('demo-qr-canvas');
  const scanWrap = document.getElementById('demo-qr-wrap');
  const urlBar = document.getElementById('demo-url-text');
  const inputField = document.getElementById('demo-popover-input');
  const actionBtn = document.getElementById('demo-action-btn');
  const statusPill = document.getElementById('demo-status-pill');
  const copyBtn = document.getElementById('demo-copy-btn');
  const phoneState = document.getElementById('demo-phone-state');
  const phoneUrl = document.getElementById('demo-phone-url');
  const phoneCard = document.getElementById('demo-phone-card');
  const scenarioButtons = [...document.querySelectorAll('[data-demo-scenario]')];
  const syncScenarioPill = createSlidingPill(document.querySelector('.demo-scenarios'), '.scenario-pill', 'aria-pressed');
  const stepItems = [...document.querySelectorAll('.duo-step')];

  let activeScenario = 'tracking';
  let transformed = false;
  let userPinnedStep = false;
  let demoRevision = 0;

  async function renderDemoQR(payload, pulse = true) {
    if (!canvas) return;
    const rev = ++demoRevision;
    try {
      const offscreen = document.createElement('canvas');
      await QRCode.toCanvas(offscreen, payload, {
        width: 240,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: { dark: '#0b1c17', light: '#ffffff' },
      });
      if (rev !== demoRevision) return;
      canvas.width = 240;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 240, 240);
      ctx.drawImage(offscreen, Math.floor((240 - offscreen.width) / 2), Math.floor((240 - offscreen.height) / 2));
      if (pulse && scanWrap && !reducedMotion) {
        scanWrap.classList.remove('is-scanning');
        void scanWrap.offsetWidth;
        scanWrap.classList.add('is-scanning');
      }
    } catch {
      // Keep previous rendered frame if canvas fails
    }
  }

  function updateDemoUI(pulse = true) {
    const spec = DEMO_SCENARIOS[activeScenario];
    const payload = transformed && spec.actionable ? spec.transform() : spec.rawPayload;
    const hostText = transformed && spec.actionable ? spec.cleanHost : spec.rawHost;

    for (const btn of scenarioButtons) {
      const on = btn.dataset.demoScenario === activeScenario;
      btn.setAttribute('aria-pressed', String(on));
    }
    syncScenarioPill();

    if (urlBar) urlBar.textContent = hostText;
    if (inputField) inputField.textContent = payload;

    if (actionBtn) {
      if (!spec.actionable) {
        actionBtn.hidden = true;
      } else {
        actionBtn.hidden = false;
        actionBtn.dataset.applied = String(transformed);
        const label = transformed
          ? demo.resetAction
          : (activeScenario === 'tracking' ? demo.cleanAction : demo.lanAction);
        const span = actionBtn.querySelector('span');
        if (span) span.textContent = label;
      }
    }

    if (statusPill) {
      if (activeScenario === 'wifi') {
        statusPill.textContent = demo.wifiBadge;
        statusPill.dataset.tone = 'ok';
      } else if (transformed) {
        statusPill.textContent = activeScenario === 'tracking' ? demo.cleanedBadge : demo.lanBadge;
        statusPill.dataset.tone = 'ok';
      } else {
        statusPill.textContent = activeScenario === 'tracking' ? demo.phoneTracking : demo.phoneLocalBlocked;
        statusPill.dataset.tone = 'warn';
      }
    }

    if (phoneState && phoneUrl && phoneCard) {
      phoneUrl.textContent = hostText;
      if (activeScenario === 'wifi') {
        phoneState.textContent = demo.phoneWifiReady;
        phoneCard.dataset.tone = 'ok';
      } else if (transformed) {
        phoneState.textContent = activeScenario === 'tracking' ? demo.phoneReady : demo.phoneLanReady;
        phoneCard.dataset.tone = 'ok';
      } else {
        phoneState.textContent = activeScenario === 'tracking' ? demo.phoneTracking : demo.phoneLocalBlocked;
        phoneCard.dataset.tone = 'warn';
      }
    }

    renderDemoQR(payload, pulse);
  }

  function setActiveStep(index, syncDemo = false) {
    stepItems.forEach((item, idx) => {
      if (idx === index) item.dataset.active = 'true';
      else delete item.dataset.active;
    });
    if (!syncDemo) return;
    if (index === 0) {
      transformed = false;
      updateDemoUI(true);
    } else if (index === 1) {
      if (activeScenario === 'wifi') activeScenario = 'tracking';
      transformed = true;
      updateDemoUI(true);
    } else if (index === 2) {
      transformed = true;
      updateDemoUI(false);
      if (phoneCard && !reducedMotion) {
        phoneCard.classList.remove('is-pulsing');
        void phoneCard.offsetWidth;
        phoneCard.classList.add('is-pulsing');
      }
    }
  }

  for (const btn of scenarioButtons) {
    btn.addEventListener('click', () => {
      userPinnedStep = true;
      activeScenario = btn.dataset.demoScenario;
      transformed = activeScenario === 'wifi';
      setActiveStep(transformed ? 2 : 0, false);
      updateDemoUI(true);
    });
  }

  actionBtn?.addEventListener('click', () => {
    userPinnedStep = true;
    transformed = !transformed;
    setActiveStep(transformed ? 1 : 0, false);
    updateDemoUI(true);
    setButtonMotionState(actionBtn, 'done', 900);
  });

  copyBtn?.addEventListener('click', async () => {
    const label = copyBtn.querySelector('span');
    if (!canvas || !label) return;
    const original = demo.copyAction;
    try {
      if (navigator.clipboard?.write && window.ClipboardItem) {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (blob) await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      }
      label.textContent = demo.copiedBadge;
      triggerCopyFeedback(copyBtn, 1500);
    } catch {
      label.textContent = demo.copiedBadge;
      triggerCopyFeedback(copyBtn, 1500);
    }
    setTimeout(() => {
      label.textContent = original;
    }, 1500);
  });

  stepItems.forEach((item, index) => {
    item.addEventListener('click', () => {
      userPinnedStep = true;
      setActiveStep(index, true);
    });
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        userPinnedStep = true;
        setActiveStep(index, true);
      }
    });
  });

  // Initial render
  setActiveStep(0, false);
  updateDemoUI(false);

  // 3. FluidFriction-inspired Sticky Duo Scroll Progress (--duo-p 0..1)
  const trySection = document.getElementById('try-it');
  let rafId = 0;
  let lastAutoStep = -1;

  function updateScrollChoreography() {
    rafId = 0;
    const vh = Math.max(window.innerHeight, 1);

    if (duo && trySection && !reducedMotion && window.innerWidth >= 960 && vh < 1300) {
      duo.classList.remove('duo-static');
      const duoTop = duo.getBoundingClientRect().top;
      const scrolled = Math.max(0, -duoTop);
      const span = Math.max(320, trySection.offsetTop - 40);
      const p = Math.max(0, Math.min(1, scrolled / span));
      duo.style.setProperty('--duo-p', p.toFixed(4));

      // Gently guide active step during scroll unless user manually clicked
      if (!userPinnedStep && activeScenario !== 'wifi') {
        const nextStep = p < 0.35 ? 0 : p < 0.78 ? 1 : 2;
        if (nextStep !== lastAutoStep) {
          lastAutoStep = nextStep;
          setActiveStep(nextStep, nextStep > 0 && !transformed ? true : nextStep === 0 && transformed);
        }
      }
    } else if (duo) {
      duo.classList.add('duo-static');
      duo.style.setProperty('--duo-p', '0');
    }
  }

  function scheduleScroll() {
    if (!rafId) rafId = requestAnimationFrame(updateScrollChoreography);
  }

  updateScrollChoreography();
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });

  // 4. Interactive 3-Chapter Workflow Showcase
  initWorkflowStory(showcase.story, reducedMotion);
}

function initWorkflowStory(story, reducedMotion) {
  const section = document.getElementById('workflows');
  if (!section || !story) return;

  const tabs = [...section.querySelectorAll('[data-story-tab]')];
  const syncStoryPill = createSlidingPill(section.querySelector('.story-tabs'), '[data-story-tab]');
  const panels = [...section.querySelectorAll('[data-story-panel]')];
  const stage = section.querySelector('.story-stage');

  function activateChapter(id) {
    section.dataset.activeChapter = id;
    animateHeightTransition(stage, () => {
      tabs.forEach((btn, idx) => {
        const active = btn.dataset.storyTab === id;
        btn.setAttribute('aria-selected', String(active));
        btn.tabIndex = active ? 0 : -1;
        if (stage) stage.style.setProperty(`--g${idx}`, active ? '1' : '0');
      });
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.storyPanel !== id;
      });
    });
    syncStoryPill();
  }

  for (const btn of tabs) {
    btn.addEventListener('click', () => activateChapter(btn.dataset.storyTab));
  }
  activateChapter('pdf');

  // Chapter 1: Multi-QR PDF picker
  const pdfChapter = story.chapters[0];
  const pdfTargets = [...section.querySelectorAll('[data-pdf-target]')];
  const pdfKind = document.getElementById('story-pdf-kind');
  const pdfHost = document.getElementById('story-pdf-host');
  const pdfNote = document.getElementById('story-pdf-note');
  const pdfReadout = document.getElementById('story-pdf-readout');

  function selectPdfItem(idx) {
    const item = pdfChapter.items[idx] ?? pdfChapter.items[0];
    pdfTargets.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)));
    if (pdfKind) pdfKind.textContent = `#${item.n} · ${item.kind}`;
    if (pdfHost) pdfHost.textContent = item.host;
    if (pdfNote) pdfNote.textContent = item.note;
    if (pdfReadout) pdfReadout.dataset.warn = String(Boolean(item.warn));
  }

  pdfTargets.forEach((btn, idx) => btn.addEventListener('click', () => selectPdfItem(idx)));
  selectPdfItem(0);

  // Chapter 2: Avery 5160 Resume & Preflight
  const grid1 = document.getElementById('avery-sheet-1');
  const grid2 = document.getElementById('avery-sheet-2');
  const slotValue = document.getElementById('avery-slot-value');
  const updateSlotFlow = mountNumberFlow(slotValue, { prefix: '#', initial: 29 });
  const slotRange = document.getElementById('avery-slot-range');
  const presetBtns = [...section.querySelectorAll('[data-slot-preset]')];
  const ROW_COUNT = 3;

  function renderAvery(startSlot) {
    const slot = Math.max(1, Math.min(30, Number(startSlot) || 29));
    updateSlotFlow(slot);
    if (slotRange) slotRange.value = String(slot);
    presetBtns.forEach((btn) => btn.setAttribute('aria-pressed', String(Number(btn.dataset.slotPreset) === slot)));

    if (grid1) {
      grid1.replaceChildren();
      for (let i = 1; i <= 30; i++) {
        const cell = document.createElement('span');
        cell.className = 'avery-cell';
        cell.textContent = String(i);
        if (i < slot) cell.dataset.state = 'used';
        else if (i < slot + ROW_COUNT) cell.dataset.state = 'active';
        else cell.dataset.state = 'empty';
        cell.addEventListener('click', () => renderAvery(i));
        grid1.append(cell);
      }
    }

    if (grid2) {
      const overflow = Math.max(0, slot + ROW_COUNT - 31);
      grid2.replaceChildren();
      for (let i = 1; i <= 3; i++) {
        const cell = document.createElement('span');
        cell.className = 'avery-cell';
        cell.textContent = String(i);
        cell.dataset.state = i <= overflow ? 'active' : 'empty';
        grid2.append(cell);
      }
      grid2.parentElement.dataset.overflow = String(overflow > 0);
    }
  }

  slotRange?.addEventListener('input', (event) => renderAvery(event.target.value));
  for (const btn of presetBtns) {
    btn.addEventListener('click', () => renderAvery(btn.dataset.slotPreset));
  }
  renderAvery(29);

  // Keyboard navigation on chapter tabs
  const tabList = section.querySelector('.story-tabs');
  tabList?.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const current = tabs.indexOf(event.target);
    if (current < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].click();
    tabs[next].focus();
  });

  if (reducedMotion) return;
}
