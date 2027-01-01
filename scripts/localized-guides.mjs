import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { cppAppStoreUrl } from '../src/cpp-links.mjs';
import { androidApkURL } from './app-pages.mjs';

const origin = 'https://qrtools.luopeike.com';
const chromeStoreURL = 'https://chromewebstore.google.com/detail/qr-tools-customizable/pmilkclbidnbagfonjnbdnegneifogpl';

export const localizedGuideSlugs = [
  'current-safari-tab-qr-code',
  'send-desktop-link-to-iphone',
  'clean-tracking-links-before-sharing',
  'safari-extension-qr-code-generator',
];

export const localizedGuideLinks = {
  ja: [
    ['current-safari-tab-qr-code', 'Safariの現在のタブをQR化'],
    ['send-desktop-link-to-iphone', 'PC・MacのURLをiPhoneへ送る'],
    ['clean-tracking-links-before-sharing', '追跡パラメータを削除して共有'],
    ['safari-extension-qr-code-generator', 'Safari拡張のQR作成ガイド'],
  ],
  de: [
    ['current-safari-tab-qr-code', 'Aktuellen Safari-Tab als QR'],
    ['send-desktop-link-to-iphone', 'Desktop-Link ans iPhone senden'],
    ['clean-tracking-links-before-sharing', 'Tracking-Links vor dem Teilen bereinigen'],
    ['safari-extension-qr-code-generator', 'QR Tools in Safari nutzen'],
  ],
};

const guideContent = {
  ja: {
    path: 'ja/',
    lang: 'ja',
    kicker: 'Safari 拡張・クロスデバイス共有ガイド',
    nav: { home: 'ホーム', help: 'ヘルプ', support: 'サポート', privacy: 'プライバシー', lang: '言語' },
    ctaTitle: 'QR Tools を入手',
    ctaLead: 'QR生成・URL整理はすべて端末内で完結。アカウント登録やクラウド送信は不要です。',
    appStoreCta: 'App Store でダウンロード',
    androidCta: 'Android APK をダウンロード',
    chromeCta: 'Chrome ウェブストア',
    toolsHeading: '関連オンラインツール',
    tools: [
      ['./', 'QRコード作成'],
      ['qr-code-reader', 'QRコード読み取り'],
      ['wifi-qr-code-generator', 'Wi-Fi QRコード作成'],
      ['bulk-qr-code-generator', 'CSV一括ラベル作成'],
    ],
    guides: {
      'current-safari-tab-qr-code': {
        title: 'Safariの現在のタブをQRコードにする方法｜Mac・iPhone・iPad対応',
        description: 'Mac・iPhone・iPadのSafariで開いているページをワンタップでQRコード化。アカウント同期やメッセージ送信なしで別端末へ即座に共有できます。',
        h1: 'Safariの現在のタブをQRコードにする',
        lead: 'QR Tools の Safari 拡張機能を使うと、Mac・iPhone・iPad で閲覧中のページをその場でQRコードに変換し、別のスマートフォンやタブレットで即座に開けます。',
        whyTitle: 'なぜ Safari タブの共有に QR コードが速いのか',
        whyBody: 'URLをコピーしてメールやチャットで自分に送る手間も、ブラウザ同期の遅延も不要です。ツールバーから拡張機能を開いてカメラで読み取るだけで、同じページを別端末で続けられます。',
        stepsTitle: '使い方（5ステップ）',
        steps: [
          'App Store から QR Tools（iPhone・iPad・Mac 対応）をインストールします。',
          'Safari の設定画面で QR Tools 拡張機能を有効にします。',
          '共有したい Web ページを Safari で開きます。',
          'ツールバーの QR Tools アイコンをクリックすると現在のURLが即座にQR化されます。',
          '必要に応じて追跡パラメータを削除し、別端末でスキャンまたは PNG/SVG 保存します。',
        ],
        cardsTitle: 'よくある活用シーン',
        cards: [
          ['Mac から iPhone への即座の引き継ぎ', '長い記事、地図、予約ページ、検証用URLを手入力せずにスマホへ移動できます。'],
          ['会議室・商談での画面共有', '開いている資料URLをそのままQR表示すれば、同席者全員が自分の端末で開けます。'],
        ],
      },
      'send-desktop-link-to-iphone': {
        title: 'PC・Macで開いているURLをiPhoneへQRコードで即座に送る方法',
        description: 'MacやPCで見ているWebページや開発中のlocalhostリンクをQRコードでiPhoneへ瞬時に送信。LANアドレスへの置換にも対応しています。',
        h1: 'PC・MacのリンクをiPhoneへ一発送信',
        lead: 'デスクトップの Safari や Chrome で開いているページを QR Tools でQRコード化すれば、iPhone の標準カメラをかざすだけで同じページを開けます。',
        whyTitle: '開発中の localhost も LAN アドレスへ変換可能',
        whyBody: 'スマホでは localhost が端末自身を指すため接続できません。QR Tools 拡張機能ではポートとパスを保持したままホスト名だけをローカルIPへ差し替えて実機検証できます。',
        stepsTitle: 'Mac / PC からスマホへ送る手順',
        steps: [
          'Mac の Safari 拡張機能またはデスクトップ Chrome 拡張機能を開きます。',
          '現在のタブのURLが自動で読み込まれ、オフラインでQRコードが生成されます。',
          '必要なら「追跡パラメータを削除」または localhost の LAN 置換を行います。',
          'iPhone のカメラでスキャンすると、ログイン不要で同じページがすぐ開きます。',
        ],
        cardsTitle: 'デスクトップ作業が快適になる理由',
        cards: [
          ['アカウント・同期不要', '職場のPCと私用スマホなど、Apple ID や Google アカウントが異なる端末間でも使えます。'],
          ['100% ローカル処理', '社内ポータルや検証環境のURLが外部の短縮URLサーバーへ送信されることはありません。'],
        ],
      },
      'clean-tracking-links-before-sharing': {
        title: 'URLの追跡パラメータ（utm等）を削除してきれいなQRコードを作成',
        description: 'utm_source・fbclid・gclid などの追跡パラメータをワンクリックで除去し、読み取りやすくシンプルな静的QRコードを作成できます。',
        h1: '共有前にリンクの追跡パラメータを整理',
        lead: '長いトラッキング付きURLはQRコードの密度が高くなり、印刷時や暗い場所での読み取り精度が落ちます。QR Tools なら送信前に不要なパラメータだけを安全に削除できます。',
        whyTitle: 'リンクを整理する2つのメリット',
        whyBody: '1つは余計な追跡IDを含めずにプライバシーを守れること。もう1つは文字数が減ることでQRのモジュールが粗くなり、名刺やポスターでも素早くスキャンできるようになることです。',
        stepsTitle: '追跡リンクのクリーンアップ手順',
        steps: [
          'Safari 拡張機能、ネイティブ App、またはオンライン工作台にURLを入力します。',
          '「リンクを整理」ボタンをタップすると既知の追跡パラメータのみを削除します。',
          'ページ表示に必要なパスや通常パラメータは保持されたままQRコードが再描画されます。',
          'PNG またはベクター SVG で保存、あるいはそのままコピーして共有します。',
        ],
        cardsTitle: '対応している主なシーン',
        cards: [
          ['ニュースレター・SNSリンクの共有', 'utm やクリックIDを外した本来のページURLだけをスッキリ共有できます。'],
          ['印刷物・チラシ向けQRの最適化', 'URLを短く保つことで小さな印刷面積でも高い読み取り安定性を確保します。'],
        ],
      },
      'safari-extension-qr-code-generator': {
        title: 'Safari拡張機能のQRコード作成ツール｜Mac・iPhone・iPad オフライン対応',
        description: 'iPhone・iPad・Mac の Safari ツールバーから現在のページを即座にQRコード生成。PNG/SVG保存、画像コピー、追跡URL削除まで完全ローカル動作。',
        h1: 'Safari 拡張機能でQRコードを即作成',
        lead: 'QR Tools はネイティブ App に Safari 機能拡張を同梱しています。Web ページを離れることなく、閲覧中のURLを1クリックで高品質な静的QRコードに変換できます。',
        whyTitle: 'Webサイト版と Safari 拡張の違い',
        whyBody: '通常のWebサイトはセキュリティ上、他のブラウザタブのURLを読み取れません。Safari 拡張機能を使えば現在のタブURLを直接取得し、編集・整理・PNG/SVG書き出しまでシームレスに行えます。',
        stepsTitle: 'Safari 拡張機能のセットアップ',
        steps: [
          'App Store から QR Tools を入手します（1つのAppで iPhone・iPad・Mac に対応）。',
          'Mac は「Safari ＞ 設定 ＞ 機能拡張」、iPhone/iPad は「設定 ＞ アプリ ＞ Safari ＞ 機能拡張」で有効化します。',
          '共有したいページで QR Tools を開き、スキャン・画像コピー・PNG/SVG 保存を行います。',
        ],
        cardsTitle: 'アプリ本体でさらに広がる機能',
        cards: [
          ['PDF 複数QRの番号選択リーダー', '案内状やチラシのPDFに複数QRがあっても、ページを開いて番号で選んで読み取れます。'],
          ['CSV一括100枚・印刷前PDF照合', 'ラベル印刷前に完成したPDFを自動読み取りし、元のCSV行と1つずつ照合できます。'],
        ],
      },
    },
  },
  de: {
    path: 'de-DE/',
    lang: 'de',
    kicker: 'Safari-Erweiterung & Geräte-Übergabe',
    nav: { home: 'Startseite', help: 'Hilfe', support: 'Support', privacy: 'Datenschutz', lang: 'Sprache' },
    ctaTitle: 'QR Tools laden',
    ctaLead: 'QR-Erzeugung und URL-Bereinigung laufen vollständig lokal auf dem Gerät – ohne Konto und ohne Cloud.',
    appStoreCta: 'Im App Store laden',
    androidCta: 'Android-APK laden',
    chromeCta: 'Chrome Web Store',
    toolsHeading: 'Weitere Online-Tools',
    tools: [
      ['./', 'QR-Code-Generator'],
      ['qr-code-reader', 'QR-Code-Leser'],
      ['wifi-qr-code-generator', 'WLAN-QR-Code-Generator'],
      ['bulk-qr-code-generator', 'CSV-Stapeletiketten'],
    ],
    guides: {
      'current-safari-tab-qr-code': {
        title: 'Aktuellen Safari-Tab als QR-Code teilen – Mac, iPhone & iPad',
        description: 'Erstelle auf Mac, iPhone oder iPad mit einem Klick einen QR-Code für den aktuellen Safari-Tab – ohne Link-Versand und ohne Cloud-Synchronisierung.',
        h1: 'Aktuellen Safari-Tab als QR-Code teilen',
        lead: 'Mit der QR Tools Safari-Erweiterung verwandelst du die gerade geöffnete Webseite auf Mac, iPhone oder iPad sofort in einen scannbaren QR-Code für jedes andere Gerät.',
        whyTitle: 'Warum ein QR-Code schneller ist als Kopieren & Senden',
        whyBody: 'Kein Kopieren in Messenger, keine E-Mail an dich selbst und kein Warten auf Browser-Sync: Erweiterung in der Safari-Symbolleiste öffnen, scannen und direkt weiterlesen.',
        stepsTitle: 'So funktioniert es',
        steps: [
          'QR Tools im App Store laden (ein Download für iPhone, iPad und Mac).',
          'Die QR Tools Erweiterung in den Safari-Einstellungen aktivieren.',
          'Die gewünschte Webseite in Safari öffnen.',
          'QR Tools in der Symbolleiste anklicken – der QR-Code erscheint sofort lokal.',
          'Optional Tracking-Parameter entfernen und direkt scannen oder als PNG/SVG speichern.',
        ],
        cardsTitle: 'Ideal für den Alltag in Büro & Homeoffice',
        cards: [
          ['Mac-Tab sofort aufs iPhone holen', 'Lange Artikel, Karten, Tickets oder Formulare ohne Abtippen auf dem Smartphone öffnen.'],
          ['Schnelles Teilen im Meeting', 'Geöffnete Seiten als QR-Code anzeigen, damit alle Teilnehmenden denselben Link sofort öffnen können.'],
        ],
      },
      'send-desktop-link-to-iphone': {
        title: 'Link vom Mac oder PC per QR-Code sofort aufs iPhone senden',
        description: 'Sende jede geöffnete Desktop-URL aus Safari oder Chrome per QR-Code ans iPhone – inklusive Localhost-zu-LAN-Ersetzung für Webentwickler.',
        h1: 'Desktop-Link per QR-Code ans iPhone senden',
        lead: 'Ob Arbeitsrechner, MacBook oder Testumgebung: Erzeuge direkt aus Safari oder Chrome einen lokalen QR-Code und öffne dieselbe Seite in einer Sekunde auf dem Handy.',
        whyTitle: 'Inklusive Localhost → LAN für Entwickler',
        whyBody: 'Auf dem Smartphone verweist localhost immer auf das Handy selbst. In der QR Tools Erweiterung ersetzt du den Host mit einem Klick durch deine erreichbare LAN-IP, während Port und Pfad unverändert bleiben.',
        stepsTitle: 'In 4 Schritten vom Desktop aufs Handy',
        steps: [
          'QR Tools in Safari (macOS) oder als Chrome-Erweiterung auf dem aktuellen Tab öffnen.',
          'Die aktuelle Adresse wird lokal ohne Server-Upload in einen QR-Code umgewandelt.',
          'Optional Tracking-Parameter entfernen oder localhost auf die lokale LAN-Adresse umstellen.',
          'Mit der Kamera von iPhone oder Android scannen – fertig.',
        ],
        cardsTitle: 'Vorteile gegenüber Cloud-Sync',
        cards: [
          ['Funktioniert auch zwischen verschiedenen Konten', 'Ideal zwischen Firmen-PC und privatem Smartphone ohne gemeinsame Apple-ID oder Browser-Anmeldung.'],
          ['Keine externen Kurz-URLs', 'Interne Intranet- oder Staging-Adressen verlassen niemals dein eigenes Gerät.'],
        ],
      },
      'clean-tracking-links-before-sharing': {
        title: 'Tracking-Parameter (UTM) aus Links entfernen vor dem QR-Teilen',
        description: 'Entferne utm_source, fbclid & gclid mit einem Klick und erstelle kompakte, sauber scannbare statische QR-Codes ohne Tracking-Ballast.',
        h1: 'Tracking-Links vor dem Teilen bereinigen',
        lead: 'Lange URLs mit Marketing-Parametern machen QR-Codes unnötig dicht und schwerer lesbar. QR Tools entfernt bekannte Tracking-Parameter lokal und behält das eigentliche Ziel unverändert bei.',
        whyTitle: 'Saubere URLs scannen schneller und zuverlässiger',
        whyBody: 'Weniger Zeichen bedeuten größere QR-Module und höhere Lesesicherheit auf Ausdrucken, Visitenkarten und Displays – bei gleichzeitig besserem Datenschutz.',
        stepsTitle: 'So bereinigst du Links vor dem Export',
        steps: [
          'Link in der Safari-Erweiterung, in der App oder im Online-Studio einfügen.',
          'Auf „Link bereinigen“ klicken, um bekannte Tracking-Parameter sofort zu entfernen.',
          'Der QR-Code wird live mit der sauberen Ziel-URL neu erzeugt.',
          'Als PNG oder Vektor-SVG speichern oder direkt in die Zwischenablage kopieren.',
        ],
        cardsTitle: 'Typische Einsatzbereiche',
        cards: [
          ['Newsletter- & Shop-Links teilen', 'Nur die eigentliche Zielseite weitergeben – ohne unnötige Kampagnen-IDs.'],
          ['Drucksachen & Etiketten', 'Kompaktere QR-Codes bleiben auch bei kleinen Etiketten zuverlässig scannbar.'],
        ],
      },
      'safari-extension-qr-code-generator': {
        title: 'Safari-Erweiterung QR-Code-Generator – Offline für Mac, iPhone & iPad',
        description: 'QR-Codes direkt aus Safari erstellen, Tracking-Parameter entfernen, PNG/SVG exportieren und per App auch mehrseitige PDFs & CSV-Etiketten prüfen.',
        h1: 'QR Tools als Safari-Erweiterung nutzen',
        lead: 'Die native App enthält eine integrierte Safari-Erweiterung für macOS, iOS und iPadOS. Erzeuge statische QR-Codes direkt auf der aktuellen Seite – 100 % offline und ohne Konto.',
        whyTitle: 'Was die Erweiterung zusätzlich zur Website kann',
        whyBody: 'Eine Website darf aus Sicherheitsgründen keine anderen Browser-Tabs auslesen. Die Safari-Erweiterung liest den aktiven Tab direkt, bereinigt URLs und exportiert PNG oder SVG mit einem Klick.',
        stepsTitle: 'Erweiterung einrichten',
        steps: [
          'QR Tools im App Store für iPhone, iPad oder Mac laden.',
          'In Safari unter Einstellungen → Erweiterungen (bzw. iOS Einstellungen → Apps → Safari → Erweiterungen) aktivieren.',
          'Auf jeder beliebigen Seite öffnen, scannen lassen, Bild kopieren oder PNG/SVG sichern.',
        ],
        cardsTitle: 'Weitere Profi-Funktionen in der App',
        cards: [
          ['PDF-Mehrfach-QR-Leser', 'Mehrere QR-Codes auf einer PDF-Seite direkt anhand ihrer Nummer auswählen und Ziel-URL vorab prüfen.'],
          ['CSV-Etiketten & Druckprüfung', 'Bis zu 100 Etiketten erzeugen, auf 30er-Bögen ab jedem freien Feld starten und das fertige PDF vor dem Druck gegen die CSV prüfen.'],
        ],
      },
    },
  },
};

export async function buildLocalizedGuides(root, escape, { tokenVersion, baseVersion }) {
  const generatedUrls = [];
  for (const [code, spec] of Object.entries(guideContent)) {
    const dir = resolve(root, spec.path);
    await mkdir(dir, { recursive: true });
    for (const slug of localizedGuideSlugs) {
      const g = spec.guides[slug];
      const canonical = `${origin}/${spec.path}${slug}`;
      const cppUrl = cppAppStoreUrl('cleanHandoff', `web_guide_${slug.replace(/-/g, '_')}_${code}`);
      const html = `<!DOCTYPE html>
<html lang="${spec.lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escape(g.description)}">
  <meta name="robots" content="index,follow">
  <meta property="og:title" content="${escape(g.title)}">
  <meta property="og:description" content="${escape(g.description)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin}/images/social-preview.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${origin}/images/social-preview.png">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en" href="${origin}/${slug}">
  <link rel="alternate" hreflang="ja" href="${origin}/ja/${slug}">
  <link rel="alternate" hreflang="de" href="${origin}/de-DE/${slug}">
  <link rel="alternate" hreflang="x-default" href="${origin}/${slug}">
  <link rel="apple-touch-icon" sizes="180x180" href="../favicon/apple-touch-icon.png">
  <link rel="icon" type="image/png" sizes="32x32" href="../favicon/favicon-32x32.png">
  <link rel="manifest" href="../favicon/site.webmanifest">
  <meta name="theme-color" content="#007665">
  <link rel="stylesheet" href="../style/base.css?v=${baseVersion}">
  <link rel="stylesheet" href="../style/tokens.css?v=${tokenVersion}">
  <title>${escape(g.title)} | QR Tools</title>
</head>
<body>
  <div class="page">
    <div class="container narrow">
      <header class="topbar">
        <a class="brand" href="./" aria-label="QR Tools">
          <img src="../favicon/apple-touch-icon.png" alt="">
          <span>QR Tools</span>
        </a>
        <nav class="nav" aria-label="Primary"><a href="./">${escape(spec.nav.home)}</a><a href="help">${escape(spec.nav.help)}</a><a href="support">${escape(spec.nav.support)}</a><a href="privacy-policy">${escape(spec.nav.privacy)}</a><label class="language-switch"><span>${escape(spec.nav.lang)}</span><select aria-label="${escape(spec.nav.lang)}" onchange="if (this.value) window.location.href=this.value"><option value="/${slug}">English</option><option value="/ja/${slug}"${code === 'ja' ? ' selected' : ''}>日本語</option><option value="/de-DE/${slug}"${code === 'de' ? ' selected' : ''}>Deutsch</option></select></label></nav>
      </header>

      <main class="article">
        <p class="kicker">${escape(spec.kicker)}</p>
        <h1>${escape(g.h1)}</h1>
        <p class="lead">${escape(g.lead)}</p>

        <section>
          <h2>${escape(g.whyTitle)}</h2>
          <p>${escape(g.whyBody)}</p>
        </section>

        <section>
          <h2>${escape(g.stepsTitle)}</h2>
          <ol class="steps">
            ${g.steps.map((s) => `<li>${escape(s)}</li>`).join('\n            ')}
          </ol>
        </section>

        <section>
          <h2>${escape(g.cardsTitle)}</h2>
          <div class="feature-grid two">
            ${g.cards.map(([h, body]) => `<article class="feature"><strong>${escape(h)}</strong><p>${escape(body)}</p></article>`).join('\n            ')}
          </div>
        </section>

        <section class="split">
          <div>
            <h2>${escape(spec.ctaTitle)}</h2>
            <p>${escape(spec.ctaLead)}</p>
          </div>
          <div class="actions inline">
            <a class="button primary compact" href="${cppUrl}"><img class="store-icon" src="../images/app-store-icon.svg" alt="">${escape(spec.appStoreCta)}</a>
            <a class="button compact" href="${androidApkURL}" download="QRTools-1.6.1.apk"><img class="store-icon" src="../images/android-icon.svg" alt="">${escape(spec.androidCta)}</a>
            <a class="button compact" href="${chromeStoreURL}"><img class="store-icon" src="../images/chrome-web-store-icon.svg" alt="">${escape(spec.chromeCta)}</a>
          </div>
        </section>

        <section>
          <h2>${escape(spec.toolsHeading)}</h2>
          <ul>
            ${spec.tools.map(([href, label]) => `<li><a href="${href}">${escape(label)}</a></li>`).join('\n            ')}
          </ul>
        </section>
      </main>
    </div>
  </div>
</body>
</html>
`;
      await writeFile(resolve(dir, `${slug}.html`), html);
      generatedUrls.push(canonical);
    }
  }
  return generatedUrls;
}
