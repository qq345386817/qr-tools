import BezierEasing from 'bezier-easing';
import { animate, spring } from 'motion';
import 'number-flow';

// #8 Bézier Easing — shared tuned curves (matches CSS --ease-snap / --ease-sheet / --ease-settle)
export const CURVE_SNAP = [0.22, 1, 0.36, 1];
export const CURVE_SHEET = [0.32, 0.72, 0, 1];
export const CURVE_SETTLE = [0.25, 1, 0.5, 1];
export const easeSnap = BezierEasing(...CURVE_SNAP);
export const easeSheet = BezierEasing(...CURVE_SHEET);
export const easeSettle = BezierEasing(...CURVE_SETTLE);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// #1 Liquid Glass (rdev/liquid-glass-react optical displacement + cursor-elastic specular rim)
export function initLiquidGlass() {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('qr-liquid-refract')) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'liquid-glass-defs');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.innerHTML = `<defs><filter id="qr-liquid-refract" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise"/><feGaussianBlur in="noise" stdDeviation="3" result="softNoise"/><feDisplacementMap in="SourceGraphic" in2="softNoise" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
    document.body.prepend(svg);
  }

  const targets = document.querySelectorAll('.site-header, .ext-popover, .phone-companion');
  for (const el of targets) {
    el.classList.add('liquid-glass');
    if (prefersReducedMotion()) continue;
    let curX = 50, curY = 50, targetX = 50, targetY = 50, raf = 0;
    const step = () => {
      curX += (targetX - curX) * 0.15;
      curY += (targetY - curY) * 0.15;
      el.style.setProperty('--lg-x', `${curX.toFixed(1)}%`);
      el.style.setProperty('--lg-y', `${curY.toFixed(1)}%`);
      if (Math.abs(targetX - curX) > 0.15 || Math.abs(targetY - curY) > 0.15) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
      }
    };
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
      targetY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      targetX = 50;
      targetY = 20;
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
  }
}

// #2 Motion — shared-layout spring sliding pill indicator
export function createSlidingPill(container, itemSelector, activeAttr = 'aria-selected') {
  if (!container) return () => {};
  container.classList.add('has-motion-pill');
  const pill = document.createElement('span');
  pill.className = 'motion-pill';
  pill.setAttribute('aria-hidden', 'true');
  container.prepend(pill);

  let initialized = false;
  const sync = (instant = false) => {
    const active = container.querySelector(`${itemSelector}[${activeAttr}="true"]`);
    if (!active) {
      pill.style.opacity = '0';
      return;
    }
    const cRect = container.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    if (!aRect.width || !aRect.height) return;
    const x = aRect.left - cRect.left + container.scrollLeft;
    const y = aRect.top - cRect.top + container.scrollTop;
    pill.style.opacity = '1';
    if (instant || !initialized || prefersReducedMotion()) {
      pill.style.width = `${aRect.width}px`;
      pill.style.height = `${aRect.height}px`;
      pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      initialized = true;
      return;
    }
    animate(
      pill,
      {
        width: `${aRect.width}px`,
        height: `${aRect.height}px`,
        transform: `translate3d(${x}px, ${y}px, 0)`,
      },
      { type: spring, stiffness: 430, damping: 33, mass: 0.85 },
    );
  };

  requestAnimationFrame(() => sync(true));
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => sync(true));
    ro.observe(container);
  }
  return () => sync(false);
}

// #2 Motion — FLIP height transition so neighboring sections shift smoothly
export function animateHeightTransition(container, mutate) {
  if (!container || prefersReducedMotion()) {
    mutate();
    return;
  }
  const startHeight = container.getBoundingClientRect().height;
  mutate();
  const endHeight = container.getBoundingClientRect().height;
  if (Math.abs(endHeight - startHeight) < 2) return;
  container.style.overflow = 'hidden';
  container.style.height = `${startHeight}px`;
  const ctrl = animate(
    container,
    { height: [`${startHeight}px`, `${endHeight}px`] },
    { duration: 0.34, ease: CURVE_SHEET },
  );
  ctrl.finished.finally(() => {
    container.style.height = '';
    container.style.overflow = '';
  });
}

// #2 Motion — Smooth <details> accordion expand/collapse
export function enhanceDetailsAccordions(root = document) {
  const detailsList = root.querySelectorAll('details.customization, .qr-questions details');
  for (const details of detailsList) {
    const summary = details.querySelector(':scope > summary');
    if (!summary || details.dataset.motionAccordion) continue;
    details.dataset.motionAccordion = '1';
    summary.addEventListener('click', (event) => {
      if (prefersReducedMotion()) return;
      event.preventDefault();
      const isOpen = details.open;
      const startHeight = details.getBoundingClientRect().height;
      if (isOpen) {
        const endHeight = summary.getBoundingClientRect().height +
          parseFloat(getComputedStyle(details).paddingTop) +
          parseFloat(getComputedStyle(details).paddingBottom);
        details.style.overflow = 'hidden';
        const ctrl = animate(
          details,
          { height: [`${startHeight}px`, `${endHeight}px`] },
          { duration: 0.28, ease: CURVE_SHEET },
        );
        ctrl.finished.finally(() => {
          details.open = false;
          details.style.height = '';
          details.style.overflow = '';
        });
      } else {
        details.open = true;
        const endHeight = details.getBoundingClientRect().height;
        details.style.overflow = 'hidden';
        details.style.height = `${startHeight}px`;
        const ctrl = animate(
          details,
          { height: [`${startHeight}px`, `${endHeight}px`] },
          { duration: 0.34, ease: CURVE_SHEET },
        );
        ctrl.finished.finally(() => {
          details.style.height = '';
          details.style.overflow = '';
        });
      }
    });
  }
}

// #3 NumberFlow — progressive per-digit rolling counter with steady unit alignment
export function mountNumberFlow(element, { prefix = '', suffix = '', initial = 0 } = {}) {
  if (!element) return () => {};
  const supportsFlow = typeof customElements !== 'undefined' && Boolean(customElements.get('number-flow'));
  let flowEl = null;
  if (supportsFlow) {
    flowEl = document.createElement('number-flow');
    flowEl.className = 'qr-number-flow';
    flowEl.format = { useGrouping: false };
    if (prefix) flowEl.numberPrefix = prefix;
    if (suffix) flowEl.numberSuffix = suffix;
    flowEl.animated = !prefersReducedMotion();
    element.replaceChildren(flowEl);
    flowEl.update(initial);
  } else {
    element.textContent = `${prefix}${initial}${suffix}`;
  }
  return (nextValue) => {
    const num = Number(nextValue);
    if (!Number.isFinite(num)) return;
    if (flowEl && typeof flowEl.update === 'function') {
      flowEl.update(num);
    } else {
      element.textContent = `${prefix}${num}${suffix}`;
    }
  };
}

// #4 dnd kit — sortable batch rows with proactive neighbor yielding before drop
export function makeSortableBatchTable(tbody, onReorder) {
  if (!tbody) return;
  const rows = () => [...tbody.querySelectorAll('tr[data-batch-id]')];

  const moveItem = (fromIndex, toIndex) => {
    const list = rows();
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || toIndex >= list.length) return;
    const moving = list[fromIndex];
    const target = list[toIndex];
    if (fromIndex < toIndex) target.after(moving);
    else target.before(moving);
    onReorder(fromIndex, toIndex);
  };

  tbody.addEventListener('keydown', (event) => {
    const handle = event.target.closest('.drag-handle');
    if (!handle || !event.altKey) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const row = handle.closest('tr[data-batch-id]');
    const list = rows();
    const from = list.indexOf(row);
    const to = event.key === 'ArrowUp' ? from - 1 : from + 1;
    if (to >= 0 && to < list.length) {
      moveItem(from, to);
      handle.focus();
    }
  });

  tbody.addEventListener('pointerdown', (event) => {
    const handle = event.target.closest('.drag-handle');
    if (!handle) return;
    const draggedRow = handle.closest('tr[data-batch-id]');
    const list = rows();
    const startIndex = list.indexOf(draggedRow);
    if (startIndex < 0 || list.length < 2) return;

    event.preventDefault();
    handle.setPointerCapture?.(event.pointerId);

    const startY = event.clientY;
    const rects = list.map((tr) => tr.getBoundingClientRect());
    const rowHeight = rects[startIndex].height;
    let targetIndex = startIndex;

    draggedRow.classList.add('is-dragging');
    tbody.classList.add('is-sorting');

    const updateDisplacement = (clientY) => {
      const deltaY = clientY - startY;
      draggedRow.style.transform = `translate3d(0, ${deltaY}px, 0) scale(1.015)`;
      const draggedMid = rects[startIndex].top + rowHeight / 2 + deltaY;

      let nextIndex = startIndex;
      for (let i = 0; i < rects.length; i++) {
        const mid = rects[i].top + rects[i].height / 2;
        if (i < startIndex && draggedMid < mid) {
          nextIndex = i;
          break;
        }
        if (i > startIndex && draggedMid > mid) {
          nextIndex = i;
        }
      }
      targetIndex = nextIndex;

      list.forEach((tr, i) => {
        if (i === startIndex) return;
        let shift = 0;
        if (startIndex < targetIndex && i > startIndex && i <= targetIndex) shift = -rowHeight;
        else if (startIndex > targetIndex && i >= targetIndex && i < startIndex) shift = rowHeight;
        tr.style.transform = shift ? `translate3d(0, ${shift}px, 0)` : '';
      });
    };

    const onMove = (moveEvent) => updateDisplacement(moveEvent.clientY);
    const finish = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      draggedRow.classList.remove('is-dragging');
      tbody.classList.remove('is-sorting');
      for (const tr of list) tr.style.transform = '';
      if (targetIndex !== startIndex) {
        moveItem(startIndex, targetIndex);
        if (!prefersReducedMotion()) {
          animate(draggedRow, { scale: [1.015, 1] }, { type: spring, stiffness: 460, damping: 32 });
        }
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', finish, { once: true });
    window.addEventListener('pointercancel', finish, { once: true });
  });
}

// #5 Animate UI — stateful pending -> done centered icon morph button
export function setButtonMotionState(button, state, resetMs = 1350) {
  if (!button) return;
  clearTimeout(Number(button.dataset.motionTimer || 0));
  button.dataset.motionState = state;
  if (state === 'done' && !prefersReducedMotion()) {
    animate(button, { scale: [0.96, 1.03, 1] }, { duration: 0.34, ease: CURVE_SNAP });
  }
  if (state === 'done' && resetMs > 0) {
    const id = window.setTimeout(() => {
      if (button.dataset.motionState === 'done') delete button.dataset.motionState;
    }, resetMs);
    button.dataset.motionTimer = String(id);
  }
}

// #6 React Bits — staggered split-text hero headline entrance (Intl.Segmenter CJK-safe)
export function initSplitTextHero(localeCode = 'en') {
  if (typeof document === 'undefined' || prefersReducedMotion()) return;
  const headings = document.querySelectorAll('.hero-scene .display-title, .app-pitch h1');
  const Segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? Intl.Segmenter : null;

  for (const heading of headings) {
    if (heading.dataset.splitDone) continue;
    heading.dataset.splitDone = '1';
    const rawLabel = heading.textContent.replace(/\s+/g, ' ').trim();
    if (!rawLabel) continue;
    heading.setAttribute('aria-label', rawLabel);

    let tokenIndex = 0;
    const processNode = (parent) => {
      for (const child of [...parent.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) {
          const text = child.textContent;
          if (!text.trim()) continue;
          const frag = document.createDocumentFragment();
          const segments = Segmenter
            ? [...new Segmenter(localeCode, { granularity: 'word' }).segment(text)].map((s) => s.segment)
            : text.split(/(\s+)/);
          for (const seg of segments) {
            if (!seg) continue;
            if (/^\s+$/.test(seg)) {
              frag.append(document.createTextNode(seg));
            } else {
              const span = document.createElement('span');
              span.className = 'split-unit';
              span.setAttribute('aria-hidden', 'true');
              span.textContent = seg;
              span.style.setProperty('--split-i', String(tokenIndex++));
              frag.append(span);
            }
          }
          parent.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          processNode(child);
        }
      }
    };

    processNode(heading);
    const units = [...heading.querySelectorAll('.split-unit')];
    units.forEach((unit, idx) => {
      const delay = Math.min(idx * 0.032, 0.42);
      animate(
        unit,
        { opacity: [0, 1], transform: ['translate3d(0, 18px, 0)', 'translate3d(0, 0, 0)'] },
        { duration: 0.52, delay, ease: CURVE_SNAP },
      );
    });
  }
}

// #7 Magic UI — copy button micro-interaction + fresh QR border beam pulse
export function triggerCopyFeedback(button, durationMs = 1500) {
  if (!button) return;
  clearTimeout(Number(button.dataset.copyTimer || 0));
  button.dataset.copied = 'true';
  if (!prefersReducedMotion()) {
    animate(button, { scale: [0.94, 1.06, 1] }, { duration: 0.34, ease: CURVE_SNAP });
  }
  const id = window.setTimeout(() => {
    delete button.dataset.copied;
  }, durationMs);
  button.dataset.copyTimer = String(id);
}

export function pulseQrStage(stage) {
  if (!stage || prefersReducedMotion()) return;
  stage.classList.remove('is-fresh');
  void stage.offsetWidth;
  stage.classList.add('is-fresh');
}
