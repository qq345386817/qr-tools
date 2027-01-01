import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { appLocales, androidLocales } from '../src/app-locales.mjs';
import { showcaseLocales } from '../src/showcase-locales.mjs';
import { cppAppStoreUrl, FEATURE_INDEX_TO_CPP } from '../src/cpp-links.mjs';

export const appSlug = 'qr-tools-app';
export const appStoreURL = 'https://apps.apple.com/app/id6526476285';
export const androidApkURL = 'https://dl.qrtools.luopeike.com/QRTools-1.6.1.apk';
const chromeStoreURL = 'https://chromewebstore.google.com/detail/qr-tools-customizable/pmilkclbidnbagfonjnbdnegneifogpl';

export async function buildAppPages(root, locales, escape, versions) {
  const origin = 'https://qrtools.luopeike.com';
  for (const [code, locale] of Object.entries(locales)) {
    const app = appLocales[code];
    const android = androidLocales[code];
    const meta = showcaseLocales[code].appPage;
    const eco = showcaseLocales[code].ecosystem;
    const canonical = `${origin}/${locale.path}${appSlug}`;
    const markdownURL = `${canonical}.md`;
    const screenshot = `/images/app/${code}.png`;
    const graph = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', '@id': `${origin}/#website`, name: 'QR Tools', url: `${origin}/` },
      { '@type': 'WebPage', '@id': `${canonical}#page`, url: canonical, name: app.name, description: app.description, inLanguage: code, isPartOf: { '@id': `${origin}/#website` }, mainEntity: { '@id': `${canonical}#app` } },
      { '@type': 'SoftwareApplication', '@id': `${canonical}#app`, name: app.name, description: app.description, url: canonical, downloadUrl: appStoreURL, installUrl: appStoreURL, operatingSystem: 'iOS, iPadOS, macOS, Android', applicationCategory: 'UtilitiesApplication', inLanguage: code, image: `${origin}${screenshot}`, featureList: app.features.map(([heading, copy]) => `${heading}: ${copy}`) }
    ] };
    const languages = Object.entries(locales).map(([language, item]) => `<a href="/${item.path}${appSlug}" hreflang="${language}" ${language === code ? 'aria-current="page"' : ''}>${escape(item.name)}</a>`).join('');
    const heroStoreURL = cppAppStoreUrl('offlineStudio', `web_app_hero_${code}`);
    const safariStoreURL = cppAppStoreUrl('cleanHandoff', `web_app_safari_${code}`);
    const html = `<!DOCTYPE html>
<html lang="${code}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escape(app.name)} | iPhone, iPad &amp; Mac</title>
<meta name="description" content="${escape(app.description)}"><meta name="robots" content="index,follow">
<link rel="canonical" href="${canonical}"><link rel="alternate" type="text/markdown" href="${markdownURL}"><link rel="describedby" type="text/plain" href="${origin}/llms.txt">
${Object.entries(locales).map(([language, item]) => `<link rel="alternate" hreflang="${language}" href="${origin}/${item.path}${appSlug}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${origin}/${appSlug}">
<meta property="og:title" content="${escape(app.name)}"><meta property="og:description" content="${escape(app.description)}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:image" content="${origin}/images/social-preview.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${origin}/images/social-preview.png">
<link rel="icon" href="/favicon/favicon-32x32.png"><link rel="apple-touch-icon" href="/favicon/apple-touch-icon.png">
<link rel="stylesheet" href="/style/tool.css?v=${versions.stylesheetVersion}"><link rel="stylesheet" href="/style/tokens.css?v=${versions.tokenVersion}">
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
</head><body class="page-app">
<header class="site-header"><div class="container header-inner"><a class="brand" href="/${locale.path}"><span class="brand-mark" aria-hidden="true"><img src="/favicon/apple-touch-icon.png" width="36" height="36" alt=""><i class="bm-c bm-tl"></i><i class="bm-c bm-tr"></i><i class="bm-c bm-bl"></i><i class="bm-c bm-br"></i></span><span>QR Tools</span></a><nav aria-label="QR Tools"><a href="/${locale.path}">${escape(locale.ui.create)}</a><a href="/${locale.path}help">${escape(locale.ui.help)}</a><a class="store-link" href="${appStoreURL}"><img src="/images/app-store-icon.svg" alt="" width="17" height="17">App Store</a></nav></div></header>
<main class="app-page">
<section class="app-hero-band"><div class="container app-intro">
  <div class="app-pitch">
    <p class="eyebrow-pill"><span class="eyebrow-dot" aria-hidden="true"></span>${escape(meta.eyebrow)}</p>
    <h1>${escape(app.name)}</h1>
    <p class="app-subtitle">${escape(app.subtitle)}</p>
    <p class="app-lead">${escape(app.description)}</p>
    <div class="hero-actions">
      <a class="primary-button hero-cta" href="${heroStoreURL}"><img src="/images/app-store-icon.svg" width="20" height="20" alt=""><span>${escape(app.download)}</span></a>
      <span class="android-cta-wrap"><a class="store-pill store-pill--android" href="${androidApkURL}" download="QRTools-1.6.1.apk"><img src="/images/android-icon.svg" width="18" height="18" alt=""><span>${escape(android.download)}</span></a><span class="cta-qr-popover" aria-hidden="true">${versions.androidApkQrSvg || ''}<span class="cta-qr-caption">${escape(android.qrCaption)}</span></span></span>
      <a class="store-pill" href="${chromeStoreURL}"><img src="/images/chrome-web-store-icon.svg" width="18" height="18" alt=""><span>${escape(eco.chromeCta)}</span></a>
    </div>
    <p class="app-free-meta">${escape(meta.freeBadge)} · iPhone · iPad · Mac · Android</p>
  </div>
  <div class="app-device-stage">
    <div class="app-device-glow" aria-hidden="true"></div>
    <div class="bezel-frame bezel-frame--light"><img class="app-screenshot" src="${screenshot}" width="660" height="1434" alt="${escape(app.imageAlt)}" fetchpriority="high"></div>
  </div>
  <div class="app-safari">
    <p class="section-eyebrow">${escape(meta.safariEyebrow)}</p>
    <h2>${escape(app.safariTitle)}</h2>
    <ol class="app-safari-steps">${app.safariSteps.map((step, idx) => `<li><span class="duo-step-n">0${idx + 1}</span><span>${escape(step)}</span></li>`).join('')}</ol>
    <p style="margin-top:14px"><a class="text-button" href="${safariStoreURL}">${escape(app.download)} →</a></p>
  </div>
</div></section>
<div class="container">
<section class="app-features"><p class="section-eyebrow">${escape(meta.featuresEyebrow)}</p><h2>${escape(app.featuresTitle)}</h2><div>${app.features.map(([heading, copy], idx) => `<article><span class="feature-idx">0${idx + 1}</span><h3>${escape(heading)}</h3><p>${escape(copy)}</p><p class="feature-cpp-link"><a href="${cppAppStoreUrl(FEATURE_INDEX_TO_CPP[idx], `web_app_feat${idx + 1}_${code}`)}">App Store →</a></p></article>`).join('')}</div></section>
<section class="app-comparison"><p class="section-eyebrow">${escape(meta.compareEyebrow)}</p><h2>${escape(app.compareTitle)}</h2><p>${escape(app.compare)}</p><div class="result-actions"><a class="secondary-button" href="/${locale.path}">${escape(locale.title)}</a><a class="secondary-button" href="/${locale.path}qr-code-reader">${escape(locale.ui.readerTitle)}</a><a class="secondary-button" href="/${locale.path}bulk-qr-code-generator">${escape(locale.ui.batchTitle)}</a></div></section>
<section class="qr-questions"><h2>${escape(app.faqHeading)}</h2>${app.questions.map(([question, answer]) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}</section>
</div>
</main><footer class="container site-footer"><div class="footer-links"><a href="/${locale.path}help">${escape(locale.ui.help)}</a><a href="/${locale.path}support">${escape(locale.ui.support)}</a><a href="/${locale.path}privacy-policy">${escape(locale.ui.privacy)}</a><a href="${appStoreURL}">App Store</a></div><nav class="locale-links" aria-label="${escape(locale.ui.language)}">${languages}</nav></footer>
</body></html>\n`;
    await writeFile(resolve(root, `${locale.path}${appSlug}.html`), html);
    const markdown = `# ${app.name}\n\n${app.subtitle}\n\n${app.description}\n\n[${app.download}](${appStoreURL})\n[${android.download}](${androidApkURL})\n\n## ${app.safariTitle}\n\n${app.safariSteps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n## ${app.featuresTitle}\n\n${app.features.map(([heading, copy]) => `### ${heading}\n\n${copy}`).join('\n\n')}\n\n## ${app.compareTitle}\n\n${app.compare}\n\n${app.questions.map(([question, answer]) => `## ${question}\n\n${answer}`).join('\n\n')}\n\nCanonical page: ${canonical}\nLanguage: ${code}\n`;
    await writeFile(resolve(root, `${locale.path}${appSlug}.md`), markdown);
  }
}
