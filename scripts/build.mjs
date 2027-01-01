import { build } from 'esbuild';
import QRCode from 'qrcode';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { locales, pages, types } from '../src/locales.mjs';
import { seo, notFound } from '../src/seo.mjs';
import { updateLegacySeo } from './legacy-seo.mjs';
import { workflowPanels } from '../src/workflow-markup.mjs';
import { interfaceLocales } from '../src/interface-locales.mjs';
import { buildDesignTokens } from './design-tokens.mjs';
import { appLocales, androidLocales } from '../src/app-locales.mjs';
import { showcaseLocales } from '../src/showcase-locales.mjs';
import { buildAppPages, appSlug, androidApkURL } from './app-pages.mjs';
import { pageAppStoreUrl } from '../src/cpp-links.mjs';
import { buildLocalizedGuides, localizedGuideLinks } from './localized-guides.mjs';

const root = resolve(import.meta.dirname, '..');
const origin = 'https://qrtools.luopeike.com';
const appStoreURL = 'https://apps.apple.com/app/id6526476285';
const chromeStoreURL = 'https://chromewebstore.google.com/detail/qr-tools-customizable/pmilkclbidnbagfonjnbdnegneifogpl';
const androidApkQrSvg = await QRCode.toString(androidApkURL, { type: 'svg', margin: 1, color: { dark: '#141b26', light: '#ffffff' } });
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const icon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const command = (id, name, text, className = '') => `<button id="${id}" class="${className}" type="button" title="${escape(text)}" aria-label="${escape(text)}">${icon(name)}${className.includes('icon-button') ? '' : `<span>${escape(text)}</span>`}</button>`;
const version = async (file) => createHash('sha256').update(await readFile(resolve(root, file))).digest('hex').slice(0, 12);
const scriptVersion = await buildAssets();
await buildDesignTokens(root);
const stylesheetVersion = await version('style/tool.css');
const tokenVersion = await version('style/tokens.css');
const baseVersion = await version('style/base.css');

function nativePromo(app, page) {
  return ({
    reader: app.readerPromo,
    inspect: app.readerPromo,
    batch: app.batchPromo,
    wifi: app.wifiSignPromo,
    sign: app.wifiSignPromo,
    calendar: app.calendarContactPromo,
    contact: app.calendarContactPromo,
  })[page.seoKey] ?? app.description;
}

function brandMark(prefix) {
  return `<span class="brand-mark" aria-hidden="true"><img src="${prefix}favicon/apple-touch-icon.png" width="36" height="36" alt=""><i class="bm-c bm-tl"></i><i class="bm-c bm-tr"></i><i class="bm-c bm-bl"></i><i class="bm-c bm-br"></i></span>`;
}

function renderHomeShowcase(code, locale, showcase, prefix, pageStoreURL) {
  const { hero, duo, story } = showcase;
  const pdfChapter = story.chapters[0];
  const batchChapter = story.chapters[1];
  const privacyChapter = story.chapters[2];
  return `
    <section class="duo-shell" aria-label="QR Tools Overview">
      <div class="duo-bg" aria-hidden="true">
        <div class="duo-bg-pin">
          <div class="duo-glow duo-glow--hero"></div>
          <div class="duo-glow duo-glow--try"></div>
          <div class="duo-grid-mesh"></div>
        </div>
      </div>
      <div class="duo-grid container">
        <div class="hero-scene">
          <p class="eyebrow-pill"><span class="eyebrow-dot" aria-hidden="true"></span>${escape(hero.eyebrow)}</p>
          <h1 class="display-title">${escape(hero.title)} <em>${escape(hero.titleAccent)}</em></h1>
          <p class="hero-tagline">${escape(hero.tagline)}</p>
          <p class="hero-sub">${escape(hero.sub)}</p>
          <div class="hero-actions">
            <a class="primary-button hero-cta" href="#studio" data-focus-studio>${icon('qr-code')}<span>${escape(hero.primaryCta)}</span>${icon('arrow-right')}</a>
            <a class="store-pill" href="${pageStoreURL}"><img src="${prefix}images/app-store-icon.svg" alt="" width="20" height="20"><span>${escape(hero.secondaryCta)}</span></a>
            <span class="android-cta-wrap"><a class="store-pill store-pill--android" href="${androidApkURL}" download="QRTools-1.6.2.apk"><img src="${prefix}images/android-icon.svg" alt="" width="18" height="18"><span>${escape(androidLocales[code].cta)}</span></a><span class="cta-qr-popover" aria-hidden="true">${androidApkQrSvg}<span class="cta-qr-caption">${escape(androidLocales[code].qrCaption)}</span></span></span>
            <a class="ghost-link" href="${chromeStoreURL}"><img src="${prefix}images/chrome-web-store-icon.svg" alt="" width="18" height="18"><span>${escape(hero.chromeCta)}</span>${icon('arrow-up-right')}</a>
          </div>
          <ul class="trust-strip" aria-label="Highlights">
            ${hero.badges.map((badge, idx) => `<li>${icon(['shield-check', 'zap', 'file-check'][idx])}<span>${escape(badge)}</span></li>`).join('')}
          </ul>
          <a class="scroll-cue" href="#try-it"><span>${escape(hero.scrollCue)}</span>${icon('arrow-down')}</a>
        </div>

        <div class="try-scene" id="try-it">
          <p class="section-eyebrow">${escape(duo.eyebrow)}</p>
          <h2 class="section-display">${escape(duo.title)} <em>${escape(duo.titleAccent)}</em></h2>
          <p class="try-lead">${escape(duo.lead)}</p>
          <ol class="duo-steps">
            ${duo.steps.map(([heading, body], idx) => `<li class="duo-step" role="button" tabindex="0" data-step="${idx}"${idx === 0 ? ' data-active="true"' : ''}><span class="duo-step-n">0${idx + 1}</span><span><strong>${escape(heading)}</strong><span class="duo-step-body">${escape(body)}</span></span></li>`).join('')}
          </ol>
        </div>

        <div class="duo-stage">
          <div class="duo-pin">
            <div class="demo-stack">
              <div class="demo-scenarios" role="group" aria-label="${escape(duo.eyebrow)}">
                <button type="button" class="scenario-pill" data-demo-scenario="tracking" aria-pressed="true">${icon('wand-sparkles')}<span>${escape(duo.scenarios.tracking)}</span></button>
                <button type="button" class="scenario-pill" data-demo-scenario="localhost" aria-pressed="false">${icon('cpu')}<span>${escape(duo.scenarios.localhost)}</span></button>
                <button type="button" class="scenario-pill" data-demo-scenario="wifi" aria-pressed="false">${icon('wifi')}<span>${escape(duo.scenarios.wifi)}</span></button>
              </div>
              <div class="mac-window" aria-label="Safari live preview">
                <div class="mac-chrome">
                  <span class="mac-lights" aria-hidden="true"><i></i><i></i><i></i></span>
                  <div class="mac-address">${icon('lock')}<span id="demo-url-text">qrtools.luopeike.com/guide?utm_source=…</span></div>
                  <span class="mac-ext-chip" aria-hidden="true"><img src="${prefix}favicon/favicon-32x32.png" width="16" height="16" alt=""></span>
                </div>
                <div class="mac-body" aria-hidden="true">
                  <div class="mac-skel-kicker"></div>
                  <div class="mac-skel-h1"></div>
                  <div class="mac-skel-line"></div>
                  <div class="mac-skel-line short"></div>
                  <div class="mac-skel-card"></div>
                </div>
                <div class="ext-popover">
                  <div class="ext-head">
                    <img src="${prefix}favicon/favicon-32x32.png" width="22" height="22" alt="">
                    <div>
                      <strong>${escape(duo.demo.popoverTitle)}</strong>
                      <span>${escape(duo.demo.popoverSub)}</span>
                    </div>
                  </div>
                  <div class="ext-input" id="demo-popover-input">https://qrtools.luopeike.com/guide?utm_source=newsletter&amp;fbclid=IwAR29x</div>
                  <div class="ext-status" id="demo-status-pill" data-tone="warn">${escape(duo.demo.phoneTracking)}</div>
                  <div class="ext-qr-wrap" id="demo-qr-wrap">
                    <span class="vf-corner vf-tl" aria-hidden="true"></span>
                    <span class="vf-corner vf-tr" aria-hidden="true"></span>
                    <span class="vf-corner vf-bl" aria-hidden="true"></span>
                    <span class="vf-corner vf-br" aria-hidden="true"></span>
                    <span class="scan-beam" aria-hidden="true"></span>
                    <canvas id="demo-qr-canvas" width="240" height="240" role="img" aria-label="Interactive QR Tools preview"></canvas>
                  </div>
                  <div class="ext-actions">
                    <button type="button" id="demo-action-btn" class="ext-btn-primary">${icon('wand-sparkles')}<span>${escape(duo.demo.cleanAction)}</span></button>
                    <button type="button" id="demo-copy-btn" class="ext-btn-ghost">${icon('copy')}<span>${escape(duo.demo.copyAction)}</span></button>
                  </div>
                </div>
              </div>
              <div class="phone-companion" id="demo-phone-card" data-tone="warn">
                <div class="phone-badge">${icon('smartphone')}</div>
                <div class="phone-copy">
                  <span class="phone-kicker">${escape(duo.demo.phoneTitle)}</span>
                  <strong id="demo-phone-state">${escape(duo.demo.phoneTracking)}</strong>
                  <code id="demo-phone-url">qrtools.luopeike.com/guide?utm_source=…</code>
                </div>
                <span class="phone-dot" aria-hidden="true"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="story-section" id="workflows" data-active-chapter="pdf" data-reveal>
      <div class="container">
        <div class="section-head centered">
          <p class="section-eyebrow">${escape(story.eyebrow)}</p>
          <h2 class="section-display">${escape(story.title)} <em>${escape(story.titleAccent)}</em></h2>
          <p class="section-lead">${escape(story.lead)}</p>
        </div>
        <div class="story-tabs" role="tablist" aria-label="${escape(story.eyebrow)}">
          ${story.chapters.map((chapter, idx) => `<button type="button" role="tab" class="story-tab" data-story-tab="${chapter.id}" aria-selected="${idx === 0}" tabindex="${idx === 0 ? '0' : '-1'}">${icon(['file-text', 'grid-3x3', 'shield-check'][idx])}<span>${escape(chapter.tag)}</span></button>`).join('')}
        </div>
        <div class="story-stage">
          <div class="story-glow story-glow--0" aria-hidden="true"></div>
          <div class="story-glow story-glow--1" aria-hidden="true"></div>
          <div class="story-glow story-glow--2" aria-hidden="true"></div>

          <div class="story-panel" data-story-panel="pdf">
            <div class="story-copy">
              <span class="story-tag">${escape(pdfChapter.tag)}</span>
              <h3>${escape(pdfChapter.title)}</h3>
              <p>${escape(pdfChapter.body)}</p>
              <p class="story-hint">${icon('sparkles')}<span>${escape(pdfChapter.hint)}</span></p>
              <div class="inspector-card" id="story-pdf-readout" data-warn="false">
                <div class="inspector-head">
                  <span id="story-pdf-kind">#1 · ${escape(pdfChapter.items[0].kind)}</span>
                  ${icon('shield-check')}
                </div>
                <code id="story-pdf-host">${escape(pdfChapter.items[0].host)}</code>
                <p id="story-pdf-note">${escape(pdfChapter.items[0].note)}</p>
              </div>
            </div>
            <div class="story-visual">
              <div class="pdf-sheet" aria-label="PDF multi-QR picker demo">
                <div class="pdf-sheet-bar"><span>Brochure_2026.pdf · Page 2</span><span>3 QR detected</span></div>
                <div class="pdf-sheet-grid">
                  ${pdfChapter.items.map((item, idx) => `<button type="button" class="pdf-qr-tile" data-pdf-target="${idx}" aria-pressed="${idx === 0}"><span class="pdf-qr-num">${item.n}</span><span class="mini-qr" aria-hidden="true"></span><strong>${escape(item.label)}</strong><small>${escape(item.kind)}</small></button>`).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="story-panel" data-story-panel="batch" hidden>
            <div class="story-copy">
              <span class="story-tag">${escape(batchChapter.tag)}</span>
              <h3>${escape(batchChapter.title)}</h3>
              <p>${escape(batchChapter.body)}</p>
              <div class="avery-controls">
                <div class="avery-label-row">
                  <label for="avery-slot-range">${escape(batchChapter.slotLabel)}</label>
                  <output id="avery-slot-value">#29</output>
                </div>
                <input id="avery-slot-range" type="range" min="1" max="30" value="29">
                <div class="avery-presets">
                  <button type="button" data-slot-preset="1" aria-pressed="false">#1</button>
                  <button type="button" data-slot-preset="14" aria-pressed="false">#14</button>
                  <button type="button" data-slot-preset="29" aria-pressed="true">#29</button>
                </div>
              </div>
              <p class="preflight-pill">${icon('circle-check')}<span>${escape(batchChapter.preflight)}</span></p>
            </div>
            <div class="story-visual">
              <div class="avery-sheets">
                <div class="avery-paper">
                  <span class="avery-paper-title">${escape(batchChapter.sheet1)}</span>
                  <div class="avery-grid" id="avery-sheet-1"></div>
                </div>
                <div class="avery-paper avery-paper--next" data-overflow="true">
                  <span class="avery-paper-title">${escape(batchChapter.sheet2)}</span>
                  <div class="avery-grid avery-grid--mini" id="avery-sheet-2"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="story-panel" data-story-panel="privacy" hidden>
            <div class="story-copy">
              <span class="story-tag">${escape(privacyChapter.tag)}</span>
              <h3>${escape(privacyChapter.title)}</h3>
              <p>${escape(privacyChapter.body)}</p>
              <div class="privacy-metric">${icon('lock')}<span>${escape(privacyChapter.metric)}</span></div>
            </div>
            <div class="story-visual">
              <div class="privacy-flow">
                ${privacyChapter.nodes.map(([title, sub], idx) => `<div class="flow-node"><span class="flow-icon">${icon(['smartphone', 'cpu', 'file-check'][idx])}</span><div><strong>${escape(title)}</strong><span>${escape(sub)}</span></div></div>`).join('<span class="flow-arrow" aria-hidden="true"></span>')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderBento(locale, showcase) {
  const { bento } = showcase;
  const icons = ['wifi', 'contact', 'scan-line', 'layers', 'printer', 'calendar-days'];
  return `
    <section class="bento-section" data-reveal>
      <div class="container">
        <div class="section-head">
          <p class="section-eyebrow">${escape(bento.eyebrow)}</p>
          <h2 class="section-display">${escape(bento.title)}</h2>
        </div>
        <div class="bento-grid">
          ${bento.cards.map(([title, copy, slug], idx) => `<a class="bento-card" href="${slug}" style="--delay:${idx * 55}ms"><span class="bento-icon">${icon(icons[idx])}</span><h3>${escape(title)}</h3><p>${escape(copy)}</p><span class="bento-arrow" aria-hidden="true">${icon('arrow-up-right')}</span></a>`).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderPage(code, locale, page) {
  const { ui, fields, extra } = locale;
  const labels = interfaceLocales[code];
  const app = appLocales[code];
  const showcase = showcaseLocales[code];
  const isHome = page.slug === '';
  const prefix = locale.path ? '../' : '';
  const url = `${origin}/${locale.path}${page.slug}`;
  const title = page.titleKey ? ui[page.titleKey] : locale.title;
  const content = seo[code][page.seoKey];
  const copy = page.copyKey ? ui[page.copyKey] : content.summary;
  const field = (name, type = 'text', options = {}) => {
    const label = `${escape(fields[name])}${options.required ? ' <span aria-hidden="true">*</span>' : ''}`;
    const attributes = `name="${name}" id="field-${options.id ?? name}" ${options.required ? 'required' : ''} ${options.value ? `value="${escape(options.value)}"` : ''} ${options.autocomplete ? `autocomplete="${options.autocomplete}"` : ''}`;
    const input = type === 'textarea' ? `<textarea ${attributes} rows="${options.rows ?? 4}" ${name === 'url' ? 'inputmode="url" spellcheck="false"' : ''}>${escape(options.value ?? '')}</textarea>` : `<input ${attributes} type="${type}" ${name === 'url' || name === 'website' ? 'inputmode="url"' : ''}>`;
    return `<label class="field ${options.wide ? 'wide' : ''}" for="field-${options.id ?? name}"><span>${label}</span>${input}</label>`;
  };
  const forms = {
    link: field('url', 'url', { value: origin + '/', required: true }) + command('clean-link', 'brush-cleaning', ui.clean, 'text-button'),
    text: field('text', 'textarea', { required: true, rows: 6 }),
    wifi: `<div class="field-grid">${field('ssid', 'text', { required: true, wide: true, autocomplete: 'off' })}${field('password', 'password', { autocomplete: 'off' })}<label class="field"><span>${escape(fields.encryption)}</span><select name="encryption" id="encryption"><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">${escape(ui.openNetwork)}</option></select></label></div><div class="checkbox-row"><label><input type="checkbox" id="show-password">${escape(ui.showPassword)}</label><label><input type="checkbox" name="hidden">${escape(fields.hidden)}</label></div>`,
    email: `<div class="field-grid">${field('email', 'email', { required: true, wide: true, autocomplete: 'email' })}${field('subject', 'text', { wide: true })}${field('body', 'textarea', { wide: true })}</div>`,
    sms: field('phone', 'tel', { required: true, autocomplete: 'tel' }) + field('message', 'textarea'),
    contact: `<div class="field-grid">${field('firstName', 'text', { required: true, autocomplete: 'given-name' })}${field('lastName', 'text', { autocomplete: 'family-name' })}${field('phone', 'tel', { id: 'contact-phone', autocomplete: 'tel' })}${field('email', 'email', { id: 'contact-email', autocomplete: 'email' })}${field('company', 'text', { autocomplete: 'organization' })}${field('website', 'url')}</div>`,
  };
  const staticGuideLinks = code === 'en'
    ? [
        ['current-safari-tab-qr-code', 'Current Safari tab to QR'], ['send-desktop-link-to-iphone', 'Send a desktop link to iPhone'],
        ['clean-tracking-links-before-sharing', 'Clean tracking links'], ['safari-extension-qr-code-generator', 'QR Tools in Safari'],
      ]
    : (localizedGuideLinks[code] ?? []);
  const pageStoreURL = pageAppStoreUrl(page.seoKey, code);
  const selected = page.type;
  const links = pages.filter((entry) => entry.slug && entry.slug !== page.slug).map((entry) => `<a href="${entry.slug}"><span>${escape(ui[entry.titleKey])}</span>${icon('arrow-up-right')}</a>`).join('');
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${origin}/#website`, name: 'QR Tools', url: `${origin}/`, inLanguage: Object.keys(locales) },
    { '@type': 'WebPage', '@id': `${url}#page`, name: content.title, url, description: content.description, inLanguage: code, isPartOf: { '@id': `${origin}/#website` }, mainEntity: { '@id': `${url}#tool` } },
    { '@type': 'WebApplication', '@id': `${url}#tool`, name: `QR Tools: ${title}`, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', inLanguage: code, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: content.description },
  ] };
  const pageData = JSON.stringify({
    code, ui, fields, extra,
    contentTypes: Object.fromEntries(types.map((type, index) => [type, locale.types[index]])),
    messages: locale.messages,
    defaultType: selected,
    defaultMode: page.mode,
    ...(isHome ? { showcase: { duo: showcase.duo, story: showcase.story } } : {}),
  }).replace(/</g, '\\u003c');
  const headerNav = isHome
    ? `<a class="nav-anchor" href="#try-it">${escape(showcase.nav.tryIt)}</a><a class="nav-anchor" href="#workflows">${escape(showcase.nav.workflows)}</a><a class="nav-anchor" href="#studio">${escape(showcase.nav.studio)}</a><a href="/${locale.path}${appSlug}">${escape(showcase.nav.app)}</a><a href="help">${escape(ui.help)}</a><a class="store-link" href="${pageStoreURL}"><img src="${prefix}images/app-store-icon.svg" alt="" width="17" height="17">App Store</a>`
    : `<a href="/${locale.path}${appSlug}">${escape(showcase.nav.app)}</a><a href="help">${escape(ui.help)}</a><a class="store-link" href="${pageStoreURL}"><img src="${prefix}images/app-store-icon.svg" alt="" width="17" height="17">App Store</a>`;
  return `<!DOCTYPE html>
<html lang="${code}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(content.title)} | QR Tools</title>
  <meta name="description" content="${escape(content.description)}">
  <meta name="robots" content="index,follow">
  <meta property="og:title" content="${escape(content.title)} | QR Tools">
  <meta property="og:description" content="${escape(content.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin}/images/social-preview.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${origin}/images/social-preview.png">
  <link rel="canonical" href="${url}">
  <link rel="alternate" type="text/markdown" href="${origin}/${locale.path}${page.slug || 'index'}.md">
  <link rel="describedby" type="text/plain" href="${origin}/llms.txt">
${Object.entries(locales).map(([language, entry]) => `  <link rel="alternate" hreflang="${language}" href="${origin}/${entry.path}${page.slug}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${origin}/${page.slug}">
  <link rel="apple-touch-icon" sizes="180x180" href="${prefix}favicon/apple-touch-icon.png">
  <link rel="icon" type="image/png" sizes="32x32" href="${prefix}favicon/favicon-32x32.png">
  <link rel="manifest" href="${prefix}favicon/site.webmanifest">
  <meta name="theme-color" content="#007665">
  <link rel="stylesheet" href="${prefix}style/tool.css?v=${stylesheetVersion}">
  <link rel="stylesheet" href="${prefix}style/tokens.css?v=${tokenVersion}">
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
  <script id="page-data" type="application/json">${pageData}</script>
  <script type="module" src="${prefix}script/tool.js?v=${scriptVersion}"></script>
</head>
<body class="${isHome ? 'page-home' : 'page-tool'}">
  <header class="site-header"><div class="container header-inner">
    <a class="brand" href="./">${brandMark(prefix)}<span>QR Tools</span></a>
    <nav aria-label="QR Tools">${headerNav}
    <label class="language-control"><span class="sr-only">${escape(ui.language)}</span>${icon('globe')}<select id="language" aria-label="${escape(ui.language)}">${Object.entries(locales).map(([language, entry]) => `<option value="/${entry.path}${page.slug}" ${language === code ? 'selected' : ''}>${entry.name}</option>`).join('')}</select></label></nav>
  </div></header>
  <main id="main-content">
    ${isHome ? renderHomeShowcase(code, locale, showcase, prefix, pageStoreURL) : ''}
    <section class="studio-section${isHome ? ' studio-section--home' : ''}" id="studio"${isHome ? ' data-reveal' : ''}>
      <div class="container">
        ${isHome
          ? `<div class="section-head"><p class="section-eyebrow">${escape(showcase.studio.eyebrow)}</p><h2 class="section-display">${escape(showcase.studio.title)}</h2><p class="section-lead">${escape(showcase.studio.lead)}</p></div>`
          : `<div class="subpage-hero"><div class="title-row"><h1>${escape(title)}</h1><a class="home-link" href="./">${escape(locale.title)}${icon('arrow-up-right')}</a></div>${copy ? `<p class="page-summary">${escape(copy)}</p>` : ''}</div>`}
        <div class="studio-shell">
          <div class="mode-switch" role="tablist" aria-label="QR Tools">
            <button id="mode-create" role="tab" aria-selected="${page.mode === 'create'}" aria-controls="create-panel" tabindex="${page.mode === 'create' ? '0' : '-1'}" type="button">${icon('qr-code')}<span>${escape(ui.create)}</span></button>
            <button id="mode-read" role="tab" aria-selected="${page.mode === 'read'}" aria-controls="read-panel" tabindex="${page.mode === 'read' ? '0' : '-1'}" type="button">${icon('scan-line')}<span>${escape(ui.read)}</span></button>
            ${[['batch', 'layers'], ['sign', 'printer'], ['calendar', 'calendar-days']].map(([mode, name]) => `<button id="mode-${mode}" role="tab" aria-selected="${page.mode === mode}" aria-controls="${mode}-panel" tabindex="${page.mode === mode ? '0' : '-1'}" type="button">${icon(name)}<span>${escape(extra[mode])}</span></button>`).join('')}
          </div>
          <section id="create-panel" role="tabpanel" aria-labelledby="mode-create" ${page.mode !== 'create' ? 'hidden' : ''}>
            <div class="workspace">
              <div class="editor">
                <h2 class="workspace-label"><span class="step-number" aria-hidden="true">01</span>${escape(labels.content)}</h2>
                <div class="content-tabs" role="tablist" aria-label="${escape(ui.create)}">${types.map((type, index) => `<button type="button" role="tab" id="tab-${type}" data-type="${type}" aria-selected="${type === selected}" aria-controls="form-${type}" tabindex="${type === selected ? '0' : '-1'}">${icon(['link', 'type', 'wifi', 'mail', 'message-square', 'contact'][index])}<span>${escape(locale.types[index])}</span></button>`).join('')}</div>
                ${types.map((type) => `<form id="form-${type}" data-form="${type}" role="tabpanel" aria-labelledby="tab-${type}" ${type !== selected ? 'hidden' : ''} autocomplete="off">${forms[type]}</form>`).join('\n')}
                <details class="customization"><summary><span>${icon('sliders-horizontal')}${escape(ui.customize)}</span>${icon('chevron-down')}</summary><div class="customization-body">
                <div class="customize-header">${command('reset', 'rotate-ccw', ui.reset, 'icon-button')}</div>
                <div class="settings-grid">
                  <label class="field"><span>${escape(ui.foreground)}</span><div class="color-control"><input id="foreground" type="color" value="#000000" aria-label="${escape(ui.foreground)}"><output id="foreground-value">#000000</output></div></label>
                  <label class="field"><span>${escape(ui.background)}</span><div class="color-control"><input id="background" type="color" value="#ffffff" aria-label="${escape(ui.background)}"><output id="background-value">#FFFFFF</output></div></label>
                  <label class="field"><span>${escape(ui.correction)}</span><select id="correction"><option value="H">${escape(ui.high)} (H)</option><option value="Q">Q (25%)</option><option value="M">${escape(ui.medium)} (M)</option><option value="L">${escape(ui.low)} (L)</option></select></label>
                </div>
                </div></details>
              </div>
              <aside class="preview-panel" aria-label="QR Code">
                <h2 class="workspace-label"><span class="step-number" aria-hidden="true">02</span>${escape(labels.preview)}<span class="format-label">PNG / SVG</span></h2>
                <div class="qr-stage"><span class="vf-corner vf-tl" aria-hidden="true"></span><span class="vf-corner vf-tr" aria-hidden="true"></span><span class="vf-corner vf-bl" aria-hidden="true"></span><span class="vf-corner vf-br" aria-hidden="true"></span><canvas id="qr-preview" width="1024" height="1024" role="img" aria-label="QR Code"></canvas><p id="empty-preview" hidden>${escape(ui.empty)}</p></div>
                <h3 class="export-label">${escape(labels.export)}</h3>
                <label class="field size-control"><span>${escape(ui.size)}</span><select id="png-size"><option value="256">256 px</option><option value="512">512 px</option><option value="1024" selected>1024 px</option><option value="2048">2048 px</option></select></label>
                <div class="export-actions">${command('download-png', 'download', ui.png, 'primary-button export')}${command('copy-image', 'copy', ui.copy, 'icon-button export')}${command('share-image', 'share-2', ui.share, 'icon-button export')}</div>
                ${command('download-svg', 'download', ui.svg, 'text-button export')}
                <p id="generate-status" class="status" role="status" aria-live="polite"><span class="status-dot"></span><span id="generate-status-text">${escape(ui.ready)}</span></p>
              </aside>
            </div>
          </section>
          <section id="read-panel" role="tabpanel" aria-labelledby="mode-read" ${page.mode !== 'read' ? 'hidden' : ''}>
            <div class="reader-layout">
              <div class="reader-source"><div id="drop-zone" class="drop-zone">${icon('image-up')}<p>${escape(ui.dropImage)}</p><label class="primary-button file-picker">${icon('upload')}<span>${escape(ui.chooseImage)}</span><input id="qr-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/bmp"></label></div>
                <div class="camera-actions">${command('start-camera', 'camera', ui.camera, 'secondary-button')}${command('stop-camera', 'camera-off', ui.stopCamera, 'secondary-button')}</div>
                <video id="camera-video" playsinline muted hidden></video><p id="reader-status" class="status" role="status" aria-live="polite"></p>
              </div>
              <div class="reader-result"><details id="raw-details" open><summary>${escape(extra.raw)}</summary><label class="field"><span>${escape(ui.result)}</span><textarea id="decoded-content" rows="6" spellcheck="false" maxlength="16000"></textarea></label></details>
                ${command('inspect-content', 'scan-line', extra.check, 'secondary-button')}<section id="inspection" hidden><h2>${escape(extra.details)}</h2><dl id="inspection-fields"></dl><ul id="inspection-warnings"></ul><p class="inspection-note">${escape(extra.localCheck)}</p><div class="checkbox-row"><label id="confirm-link-label" hidden><input id="confirm-link" type="checkbox">${escape(extra.confirmLink)}</label></div></section>
                <div class="result-actions">${command('copy-content', 'copy', ui.copyContent, 'secondary-button')}<a id="open-link" class="secondary-button" href="#" target="_blank" rel="noopener noreferrer" hidden>${icon('external-link')}${escape(ui.openLink)}</a>${command('use-content', 'qr-code', ui.useContent, 'secondary-button')}</div>
              </div>
            </div>
          </section>
          ${workflowPanels(locale, extra, page.mode, { escape, icon, command })}
          <p class="privacy-note">${icon('shield-check')}<span>${escape(ui.localPrivacy)}</span></p>
        </div>
      </div>
    </section>

    ${isHome ? renderBento(locale, showcase) : ''}

    <div class="container">
      ${isHome
        ? `<section class="app-band app-band--showcase" data-reveal>
            <div class="app-band-copy">
              <p class="ecosystem-eyebrow">${escape(showcase.ecosystem.eyebrow)}</p>
              <div class="app-band-head"><img src="${prefix}favicon/apple-touch-icon.png" width="52" height="52" alt=""><div><h2>${escape(app.name)}</h2><p class="app-band-sub">${escape(app.subtitle)}</p></div></div>
              <p class="app-band-desc">${escape(nativePromo(app, page))}</p>
              <div class="ecosystem-chips"><span>${icon('check')}${escape(showcase.ecosystem.safariBadge)}</span><span>${icon('check')}${escape(androidLocales[code].badge)}</span><span>${icon('check')}${escape(showcase.ecosystem.chromeBadge)}</span></div>
              <div class="app-band-actions">
                <a class="ecosystem-btn-primary" href="${pageStoreURL}"><img src="${prefix}images/app-store-icon.svg" width="19" height="19" alt=""><span>${escape(app.download)}</span></a>
                <a class="ecosystem-btn-secondary" href="${androidApkURL}" download="QRTools-1.6.2.apk"><img src="${prefix}images/android-icon.svg" width="18" height="18" alt=""><span>${escape(androidLocales[code].download)}</span></a>
                <a class="ecosystem-btn-secondary" href="${chromeStoreURL}"><img src="${prefix}images/chrome-web-store-icon.svg" width="18" height="18" alt=""><span>${escape(showcase.ecosystem.chromeCta)}</span></a>
                <a class="ecosystem-link" href="/${locale.path}${appSlug}"><span>${escape(app.learnMore)}</span>${icon('arrow-up-right')}</a>
              </div>
            </div>
            <div class="app-band-visual">
              <div class="bezel-frame"><img src="${prefix}images/app/${code}.png" width="330" height="717" alt="${escape(app.imageAlt)}" loading="lazy"></div>
            </div>
          </section>`
        : `<section class="app-band" data-reveal><img src="${prefix}favicon/apple-touch-icon.png" width="56" height="56" alt=""><div><h2>${escape(app.name)}</h2><p>${escape(nativePromo(app, page))}</p><a href="/${locale.path}${appSlug}">${escape(app.learnMore)}${icon('arrow-up-right')}</a></div><div class="app-band-sub-actions"><a class="secondary-button" href="${pageStoreURL}"><img src="${prefix}images/app-store-icon.svg" width="20" height="20" alt="">App Store${icon('arrow-up-right')}</a><a class="secondary-button" href="${androidApkURL}" download="QRTools-1.6.2.apk"><img src="${prefix}images/android-icon.svg" width="18" height="18" alt="">${escape(androidLocales[code].cta)}</a></div></section>`}
      <section class="qr-questions" aria-labelledby="questions-heading"><h2 id="questions-heading">${escape(seo[code].faqHeading)}</h2>${content.questions.map(([question, answer]) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}</section>
      <section class="tool-links"><h2>${escape(ui.guides)}</h2><div>${links}<a href="${chromeStoreURL}"><span>${escape(ui.chrome)}</span>${icon('arrow-up-right')}</a>${staticGuideLinks.map(([slug, text]) => `<a href="${slug}"><span>${escape(text)}</span>${icon('arrow-up-right')}</a>`).join('')}</div></section>
      <noscript><p>${escape(ui.notSupported)}</p><a href="${pageStoreURL}">App Store</a></noscript>
    </div>
  </main>
  <footer class="container site-footer"><div class="footer-links"><a href="help">${escape(ui.help)}</a><a href="support">${escape(ui.support)}</a><a href="privacy-policy">${escape(ui.privacy)}</a><a href="/${locale.path}${appSlug}">${escape(showcase.nav.app)}</a><span>QR Tools</span></div><nav class="locale-links" aria-label="${escape(ui.language)}">${Object.entries(locales).map(([language, entry]) => `<a href="/${entry.path}${page.slug}" hreflang="${language}" ${language === code ? 'aria-current="page"' : ''}>${entry.name}</a>`).join('')}</nav></footer>
</body>
</html>
`;
}

for (const [code, locale] of Object.entries(locales)) {
  for (const page of pages) {
    const filename = `${locale.path}${page.slug || 'index'}.html`;
    await mkdir(resolve(root, locale.path), { recursive: true });
    await writeFile(resolve(root, filename), renderPage(code, locale, page));
    const content = seo[code][page.seoKey];
    const canonical = `${origin}/${locale.path}${page.slug}`;
    const related = pages.filter((entry) => entry.slug && entry.slug !== page.slug).map((entry) => `- [${locale.ui[entry.titleKey]}](${origin}/${locale.path}${entry.slug}.md)`).join('\n');
    const app = appLocales[code];
    const pageStoreURL = pageAppStoreUrl(page.seoKey, code);
    const markdown = `# ${content.title}\n\n${content.description}\n\n[${page.titleKey ? locale.ui[page.titleKey] : locale.title}](${canonical})\n\n${content.questions.map(([question, answer]) => `## ${question}\n\n${answer}`).join('\n\n')}\n\n## ${app.name}\n\n${nativePromo(app, page)}\n\n[${app.download}](${pageStoreURL})\n[${app.learnMore}](${origin}/${locale.path}${appSlug}.md)\n\n## ${locale.ui.guides}\n\n${related}\n\n---\n\nQR Tools: ${origin}/\nCanonical page: ${canonical}\nLanguage: ${code}\n`;
    await writeFile(resolve(root, `${locale.path}${page.slug || 'index'}.md`), markdown);
  }
  const [heading, message] = notFound[code];
  const recoveryLinks = pages.map((page) => `<a class="secondary-button" href="/${locale.path}${page.slug}">${escape(page.titleKey ? locale.ui[page.titleKey] : locale.title)}</a>`).join('');
  await writeFile(resolve(root, `${locale.path}404.html`), `<!DOCTYPE html>
<html lang="${code}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="robots" content="noindex,follow"><title>${escape(heading)} | QR Tools</title><link rel="icon" href="/favicon/favicon-32x32.png"><link rel="stylesheet" href="/style/tool.css?v=${stylesheetVersion}"><link rel="stylesheet" href="/style/tokens.css?v=${tokenVersion}"></head>
<body><header class="site-header"><div class="container header-inner"><a class="brand" href="/${locale.path}">${brandMark('/')}<span>QR Tools</span></a></div></header><main class="container not-found"><p>404</p><h1>${escape(heading)}</h1><p>${escape(message)}</p><div class="result-actions">${recoveryLinks}</div></main></body></html>\n`);
}

await updateLegacySeo(root, locales, pages, escape, { tokenVersion, baseVersion });
const localizedGuideUrls = await buildLocalizedGuides(root, escape, { tokenVersion, baseVersion });
await buildAppPages(root, locales, escape, { stylesheetVersion, tokenVersion, androidApkQrSvg });

const markdownPaths = Object.values(locales).flatMap((locale) => pages.map((page) => `/${locale.path}${page.slug || 'index'}.md`));
for (const locale of Object.values(locales)) markdownPaths.push(`/${locale.path}${appSlug}.md`);
await writeFile(resolve(root, '_headers'), markdownPaths.map((path) => `${path}\n  Content-Type: text/markdown; charset=utf-8\n  X-Robots-Tag: noindex, follow\n`).join('\n'));
const llms = `# QR Tools

> Free browser tools for static QR code generation and local QR image reading. Optional Safari and Chrome extensions provide current-tab QR codes.

The website generates QR codes for URLs, text, Wi-Fi credentials, email, SMS and vCard 3.0 contacts. Users can change colors and error correction, export PNG or SVG, and read images or use a permitted camera. CSV batches support up to 100 static QR labels, PNG/SVG ZIP downloads and eight-label A4/Letter printing. Printable Wi-Fi, event and menu-link signs support PNG and browser print-to-PDF. Local content inspection explains URL structure without a reputation or safety guarantee. Single events provide a Google Calendar template-link QR and a separate ICS download, with explicit time zones. QR content, passwords, CSV files and images are processed in the browser, without server upload, website accounts or saved history.

Codes are static: encoded content does not update after distribution. This is not a hosted dynamic QR redirect or editable digital-profile service. Wi-Fi passwords and contact details can be read by anyone with the QR image. The website cannot inspect other browser tabs; that is an extension feature.

## Tools

${pages.map((page) => `- [${seo.en[page.seoKey].title}](${origin}/${page.slug || 'index'}.md): ${seo.en[page.seoKey].description}`).join('\n')}

## Languages

${Object.entries(locales).filter(([code]) => code !== 'en').map(([, locale]) => `- [${locale.name}](${origin}/${locale.path}index.md): Localized tool information and links to its canonical HTML page.`).join('\n')}

## Support and Privacy

- [Help](${origin}/help): Safari extension setup and QR workflows.
- [Support](${origin}/support): Contact and support links.
- [Privacy policy](${origin}/privacy-policy): Local processing and data handling.

## Native App and Safari Extension

In the native App 1.6.1, select a numbered code on a PDF page or in an image. The browser reader finds one code at a time and does not import PDFs. The native App can resume a 30-label US Letter Avery 5160 sheet at any slot: starting at 29 places three labels at 29, 30 and then 1 on the next sheet. Preflight decodes the final PDF and compares each occupied cell with its CSV row; only a physical proof checks printer alignment. The website prints eight labels per sheet. For localhost links the extension can replace the hostname with a reachable LAN host while keeping port and path; it does not publish a local server.

QR Tools: QR Code Reader is also a native iPhone, iPad and Mac app. It reads QR images or an available camera, generates six content types, imports up to 100 CSV labels, exports PNG/SVG/ZIP/PDF, makes printable signs and creates calendar-link QR codes with separate ICS files. Only explicitly saved content enters local App history. QR generation, decoding and CSV processing are local; opening a website or online calendar link uses that service. Local URL checks are not a website safety guarantee.

Enable QR Tools in Safari extension settings, open it on the current page, then scan the QR with another device to open the same address. Users can edit text or URLs and optionally remove tracking parameters, copy the image or save PNG/SVG. This shares an address, not a browser session. The native App includes the Safari extension; the desktop Chrome extension is a separate install. The website cannot read other tabs and does not save history.

${Object.entries(locales).map(([code, locale]) => `- [${appLocales[code].name}](${origin}/${locale.path}${appSlug}.md): ${appLocales[code].description}`).join('\n')}

## Optional

- [QR Tools on the App Store](${appStoreURL}): The iPhone, iPad and Mac app with the Safari extension.
- [QR Tools for Android (APK 1.6.2)](${androidApkURL}): The offline Android app (zero internet permission) with PDF multi-QR reader, Avery 5160 preflight and browser share target.
- [QR Tools on the Chrome Web Store](${chromeStoreURL}): The desktop Chrome extension.
`;
await writeFile(resolve(root, 'llms.txt'), llms);

// Preserve the existing canonical guide/help/privacy entries while adding real tool pages.
const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
const urls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]));
for (const locale of Object.values(locales)) for (const page of pages) urls.add(`${origin}/${locale.path}${page.slug}`);
for (const locale of Object.values(locales)) urls.add(`${origin}/${locale.path}${appSlug}`);
for (const guideUrl of localizedGuideUrls) urls.add(guideUrl);
await writeFile(resolve(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls].map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);

async function buildAssets() {
  const bundle = await build({ entryPoints: { tool: resolve(root, 'src/tool.mjs') }, outdir: resolve(root, 'script'), bundle: true, splitting: true, format: 'esm', platform: 'browser', target: ['safari15', 'chrome100'], minify: true, legalComments: 'linked', entryNames: '[name]', chunkNames: '[name]-[hash]', metafile: true });
  const currentOutputs = new Set(Object.keys(bundle.metafile.outputs).map((file) => resolve(file)));
  for (const file of await readdir(resolve(root, 'script'))) {
    if (/^[a-z-]+-[A-Z0-9]+\.js(?:\.LEGAL\.txt)?$/.test(file) && !currentOutputs.has(resolve(root, 'script', file))) {
      await rm(resolve(root, 'script', file));
    }
  }
  const notices = [];
  for (const [dependency, filename] of [['qrcode', 'license'], ['dijkstrajs', 'LICENSE.md'], ['jsqr', 'LICENSE'], ['lucide', 'LICENSE'], ['papaparse', 'LICENSE'], ['fflate', 'LICENSE'], ['luxon', 'LICENSE.md'], ['ics', 'LICENSE'], ['nanoid', 'LICENSE'], ['yup', 'LICENSE.md'], ['property-expr', 'LICENSE.txt'], ['runes2', 'LICENSE'], ['toposort', 'License'], ['bezier-easing', 'LICENSE'], ['number-flow', 'LICENSE.md'], ['motion', 'LICENSE.md'], ['motion-dom', 'LICENSE.md'], ['motion-utils', 'LICENSE.md']]) {
    notices.push(`${dependency}\n${await readFile(resolve(root, 'node_modules', dependency, filename), 'utf8')}`);
  }
  // tiny-case omits its license file, but declares MIT and its author in package.json.
  const tinyCase = JSON.parse(await readFile(resolve(root, 'node_modules/tiny-case/package.json'), 'utf8'));
  const mitText = await readFile(resolve(root, 'node_modules/yup/LICENSE.md'), 'utf8');
  notices.push(`${tinyCase.name}\n${tinyCase.repository.url}\nLicense: ${tinyCase.license}\nCopyright (c) ${tinyCase.author}\n\n${mitText.slice(mitText.indexOf('Permission is hereby granted'))}`);
  await writeFile(resolve(root, 'script/THIRD_PARTY_LICENSES.txt'), notices.join('\n\n'));
  return version('script/tool.js');
}
console.log(`Built ${Object.keys(locales).length * pages.length} localized tools; ${urls.size} sitemap URLs.`);
