import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'parse5';
import { locales } from '../src/locales.mjs';
import { appLocales } from '../src/app-locales.mjs';
import { CPP_IDS, PAGE_TO_CPP } from '../src/cpp-links.mjs';
import { localizedGuideSlugs } from '../scripts/localized-guides.mjs';
import { sitemapURLs } from '../scripts/submit-indexnow.mjs';

function find(node, predicate) {
  return [node, ...(node.childNodes ?? []).flatMap((child) => find(child, predicate))].filter(predicate);
}
const attr = (node, key) => node?.attrs?.find((item) => item.name === key)?.value;
const text = (node) => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('');

test('native App pages, visible copy and agent documents agree in every language', async () => {
  const sitemap = sitemapURLs(await readFile('sitemap.xml', 'utf8'), 'qrtools.luopeike.com');
  const headers = await readFile('_headers', 'utf8');
  for (const [code, locale] of Object.entries(locales)) {
    const app = appLocales[code], file = `${locale.path}qr-tools-app`;
    const canonical = `https://qrtools.luopeike.com/${file}`;
    const source = await readFile(`${file}.html`, 'utf8'), html = parse(source);
    const markdown = await readFile(`${file}.md`, 'utf8');
    assert.equal(text(find(html, (node) => node.tagName === 'h1')[0]), app.name);
    assert.ok(sitemap.includes(canonical));
    assert.ok(headers.includes(`/${file}.md\n  Content-Type: text/markdown`));
    assert.equal(attr(find(html, (node) => node.tagName === 'link' && attr(node, 'rel') === 'canonical')[0], 'href'), canonical);
    for (const copy of [app.name, app.subtitle, app.description, app.compare, ...app.safariSteps, ...app.features.flat(), ...app.questions.flat()]) {
      assert.ok(text(html).includes(copy), `${code}: visible content`);
      assert.ok(markdown.includes(copy), `${code}: agent content`);
    }
    const schema = JSON.parse(text(find(html, (node) => node.tagName === 'script')[0]))['@graph'];
    const entity = schema.find((item) => item['@type'] === 'SoftwareApplication');
    assert.equal(entity.name, app.name);
    assert.equal(entity.installUrl, 'https://apps.apple.com/app/id6526476285');
    assert.equal(entity.aggregateRating, undefined);
    assert.equal(entity.operatingSystem, 'iOS, iPadOS, macOS, Android');
    assert.equal(entity.featureList.length, 6);
    assert.ok(source.includes('https://dl.qrtools.luopeike.com/QRTools-1.6.2.apk'), `${code}: Android APK link on app page`);
    assert.ok(markdown.includes('https://dl.qrtools.luopeike.com/QRTools-1.6.2.apk'), `${code}: Android APK link in app markdown`);
    for (const [cppKey, ppid] of Object.entries(CPP_IDS)) {
      assert.ok(source.includes(`ppid=${ppid}`), `${code}: app page links CPP ${cppKey}`);
    }
    for (const [slug, seoKey] of [['qr-code-reader', 'reader'], ['bulk-qr-code-generator', 'batch'], ['wifi-qr-code-generator', 'wifi'], ['printable-qr-code-sign', 'sign'], ['calendar-event-qr-code-generator', 'calendar'], ['contact-qr-code-generator', 'contact']]) {
      const expectedPpid = CPP_IDS[PAGE_TO_CPP[seoKey]];
      const toolHtml = await readFile(`${locale.path}${slug}.html`, 'utf8');
      assert.ok(toolHtml.includes(`ppid=${expectedPpid}`), `${code}/${slug}: binds approved CPP ${PAGE_TO_CPP[seoKey]}`);
    }
    assert.ok(entity.description.includes('1.6.1'));
    assert.ok(entity.featureList.some((feature) => feature.includes('Avery 5160')));
    assert.ok(markdown.includes('localhost') && markdown.includes('29') && markdown.includes('30'));
    for (const [slug, copy] of [['qr-code-reader', app.readerPromo], ['bulk-qr-code-generator', app.batchPromo]]) {
      const tool = await readFile(`${locale.path}${slug}.html`, 'utf8');
      const agent = await readFile(`${locale.path}${slug}.md`, 'utf8');
      assert.ok(text(parse(tool)).includes(copy) && agent.includes(copy));
      assert.ok(!tool.match(/<meta name="description"[^>]*>/)[0].includes('5160'));
    }
    const screenshot = attr(find(html, (node) => attr(node, 'class') === 'app-screenshot')[0], 'src');
    assert.ok((await readFile(`.${screenshot}`)).length > 1000, `${code}: real App screenshot`);
    assert.ok((await readFile(`${locale.path}index.html`, 'utf8')).includes(`href="/${file}"`));
    assert.ok((await readFile('llms.txt', 'utf8')).includes(`${canonical}.md`));
  }
});

test('IndexNow is limited to this website and its canonical HTML sitemap', async () => {
  const config = JSON.parse(await readFile('indexnow.json', 'utf8'));
  assert.equal(config.host, 'qrtools.luopeike.com');
  assert.equal((await readFile(`${config.key}.txt`, 'utf8')).trim(), config.key);
  assert.equal(config.keyLocation, `https://${config.host}/${config.key}.txt`);
  for (const bad of ['https://example.com/', 'http://qrtools.luopeike.com/', 'https://qrtools.luopeike.com/index.md', 'https://qrtools.luopeike.com/?a=1']) assert.throws(() => sitemapURLs(`<urlset><url><loc>${bad}</loc></url></urlset>`, config.host));
  assert.throws(() => sitemapURLs('<urlset/>', config.host));
  assert.deepEqual(sitemapURLs('<urlset><url><loc>https://qrtools.luopeike.com/</loc></url></urlset>', config.host), ['https://qrtools.luopeike.com/']);
});

test('localized JP and DE Safari handoff guides exist, are in sitemap, and bind cleanHandoff CPP', async () => {
  const sitemap = sitemapURLs(await readFile('sitemap.xml', 'utf8'), 'qrtools.luopeike.com');
  for (const dir of ['ja/', 'de-DE/']) {
    for (const slug of localizedGuideSlugs) {
      const canonical = `https://qrtools.luopeike.com/${dir}${slug}`;
      assert.ok(sitemap.includes(canonical), `sitemap includes ${canonical}`);
      const html = await readFile(`${dir}${slug}.html`, 'utf8');
      assert.ok(html.includes(`ppid=${CPP_IDS.cleanHandoff}`), `${dir}${slug} binds cleanHandoff CPP`);
      assert.ok(html.includes('hreflang="ja"') && html.includes('hreflang="de"'), `${dir}${slug} has hreflang alternates`);
    }
  }
});
