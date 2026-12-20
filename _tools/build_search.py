"""Regenerate assets/search-index.json from the published page list and translations.
Requires Python 3, Playwright and Chromium. Run python _tools/build_search.py.
"""
import json
import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
LANGS = ['fa', 'en', 'ar', 'ku', 'ru']
# Section IDs on the site. Also discover addressable articles, plans, FAQs and models.
SECTIONS = {
    '': 'company-media contact',
    'auto/': 'categories brands rates rate-source consult',
    'auto/catalogue/': 'finder brands',
    'fields/': 'scope',
    'guides/': 'import trade choice',
    'forms/': 'request calculator investment agency services message',
    'trade/': 'import-plans services order freezone biz-view',
    'partnerships/': 'invest merchants agency projects biz-view',
    'company/': 'about reasons company news',
    'auto/guide/': 'documents clearance posters intro services',
    'auto/plates/': 'compare conditions travel choose',
}
TITLES = {
    '': ['صفحه اصلی', 'Home', 'الرئيسية', 'سەرەکی', 'Главная'],
    'auto/': ['واردات خودرو', 'Vehicle imports', 'استيراد السيارات', 'هاوردەی ئۆتۆمبێل', 'Импорт автомобилей'],
    'trade/#services': ['خدمات بازرگانی', 'Trade services', 'الخدمات التجارية', 'خزمەتگوزارییە بازرگانییەکان', 'Торговые услуги'],
}
ALIASES = {
    '': 'TGR شرکت تجارت گستر روژمان مریوان Rozhman Marivan',
    '#contact': 'تلفن واتساپ آدرس ایمیل نشانی ارتباط تماس شماره phone whatsapp address email contact',
    'media/': 'گالری عکس تصاویر پوسترها رسانه photos media',
    'forms/': 'فرم ها درخواست ثبت سفارش',
    'forms/#request': 'ثبت سفارش خرید ماشین درخواست خودرو سفارش خودرو order car',
    'forms/#calculator': 'قیمت ماشین حساب خودرو برآورد هزینه عوارض calculator cost',
    'auto/': 'خرید ماشین واردات اتومبیل نمایشگاه خودرو منطقه آزاد بانه مریوان car imports cars',
    'auto/#rates': 'قیمت دلار ارز دینار یورو exchange rates USD EUR IQD',
    'auto/catalogue/': 'لیست ماشین مدل خودرو مشخصات فنی کاتالوگ خودروها cars catalog models',
    'auto/catalogue/#crown': 'کرون تویوتا کرون كراون تويوتا Краун',
    'auto/catalogue/#g63': 'مرسدس بنز جی ۶۳ mercedes benz g63',
    'auto/plates/': 'پلاک منطقه آزاد پلاک ملی قیمت پلاک شماره گذاری',
    'trade/': 'تامین کالا تجارت بازرگانی',
    'trade/#customs': 'گمرک ترخیص کالا حق العمل کاری customs clearance',
    'trade/#plan-traveller': 'کالای مسافر کالای همراه مسافر مسافری passenger goods',
    'help/': 'سوالات متداول پرسش های رایج faq help',
    'company/': 'شرکت تجارت گستر روژمان TGR Rozhman',
    'company/#company': 'شماره ثبت شناسه ملی مشخصات شرکت company registration',
    'auto/guide/#clearance': 'قبض انبار EPL مراحل ترخیص خودرو',
    'auto/catalogue/#lc79-double': 'تویوتا لندکروزر ۷۹ دو کابین',
    'auto/catalogue/#lc79-single': 'تویوتا لندکروزر ۷۹ تک کابین',
}
READ = r"""ids => {
  const clean = s => s.replace(/\s+/g,' ').trim();
  const extra = document.querySelectorAll('main article[id], .biz-plans li[id], .reading-topic[id]');
  const targets = new Set([document.querySelector('main'), ...ids.map(id => document.getElementById(id)), ...extra]);
  // Use text nodes so closed details, table cells, options, and hidden slides are included.
  // Never read user-entered values. Ignore controls with volatile data and repeated navigation.
  function collect(root) {
    if (!root) return '';
    const chunks = [];
    function walk(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const part = clean(node.data);
        if (part && part !== chunks.at(-1)) chunks.push(part);
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE || (node !== root && targets.has(node))) return;
      if (node.matches('script,style,svg,noscript,nav,output,time,#gal-grid,#gal-count,#news-empty[style*="none"],#resultCount,#rateStatus,#site-search')) return;
      for (const attr of ['alt', 'placeholder', 'title', 'aria-label', 'data-measure']) {
        const value = node.getAttribute(attr);
        if (value && clean(value) !== chunks.at(-1)) chunks.push(clean(value));
      }
      if (node.matches('a[href^="tel:"],a[href^="mailto:"]')) chunks.push(node.getAttribute('href').split(':')[1]);
      for (const child of node.childNodes) walk(child);
    }
    walk(root);
    return chunks.join(' ');
  }
  const rows = [...targets].map((node, i) => {
    const car = node.matches('.car');
    const selector = !i ? 'h1' : car ? '.variant' : node.matches('li') ? 'strong' : 'summary,h2,h3';
    const title = node.querySelector(selector);
    const name = clean(car ? title.firstChild.textContent : title.textContent);
    let words = collect(node);
    if (car) words += ' ' + [node.dataset.brand, autoText(node.dataset.fuel), autoText(node.dataset.body), node.id].join(' ');
    if (node.id === 'contact') words += ' ' + collect(document.querySelector('.phone-directory'));
    if (node.id === 'company') words += ' ' + collect(document.querySelector('footer'));
    if (!i && document.querySelector('#home')) {
      for (const selector of ['.market-flags', '.trade-header .identity-stack', '.trade-header .lang-picker']) {
        words += ' ' + collect(document.querySelector(selector));
      }
    }
    return {hash:i ? '#' + node.id : '', name, words, model:car ? node.querySelector('h3').textContent : ''};
  });
  const gallery = document.getElementById('gal-grid');
  if (gallery) {
    document.querySelector('#gal-filters button').click();
    for (let i=0; i<window.TGR_GALLERY.length; i++) {
      const name = gallery.querySelector('figcaption')?.textContent || gallery.querySelector('img').alt;
      rows.push({hash:'#photo-' + (i+1), name, words:collect(gallery.querySelector('figure'))});
      document.getElementById('gallery-next').click();
    }
  }
  const links = [...document.querySelectorAll('header a, .trade-header a, nav a, footer a')]
    .filter(a => a.origin === location.origin)
    .map(a => [a.pathname.replace(/^\//, '').replace(/index\.html$/, '') + a.hash, clean(a.textContent)]);
  return {rows, links};
}"""


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def build(browser, base):
    page = browser.new_page()
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base)
               and route.request.resource_type in ('document', 'script', 'stylesheet') else route.abort())
    entries, links = {}, {}
    for url in (ROOT / 'sitemap.txt').read_text().splitlines():
        path = urlparse(url).path.lstrip('/')
        assert page.goto(base + path, wait_until='domcontentloaded').ok
        for lang in LANGS:
            page.locator(f'[data-lang="{lang}"]').first.evaluate('el => el.click()')
            assert page.locator('html').get_attribute('lang') == ('ckb' if lang == 'ku' else lang)
            snapshot = page.evaluate(READ, SECTIONS.get(path, '').split())
            for dest, label in snapshot['links']:
                if label:
                    links.setdefault(dest, {})[label] = None
            for row in snapshot['rows']:
                key = path + row['hash']
                entry = entries.setdefault(key, dict(url=key, titles=[], content=[]))
                entry['titles'].append(row['name'])
                if row.get('model'):
                    entry['model'] = row['model']
                entry['content'].append(row['words'])
    for key, entry in entries.items():
        assert len(entry['titles']) == len(LANGS) and all(entry['titles']), key
        entry['titles'] = TITLES.get(key, entry['titles'])
        alternatives = [label for label in links.get(key, {}) if label not in entry['titles']]
        aliases = ' '.join([ALIASES.get(key, ''), *alternatives]).strip()
        if aliases:
            entry['aliases'] = aliases
    assert set(TITLES) | set(ALIASES) <= entries.keys()
    return list(entries.values())


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=ROOT)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        data = build(browser, f'http://127.0.0.1:{server.server_port}/')
        browser.close()
        server.shutdown()
    output = ROOT / 'assets/search-index.json'
    output.write_text('[\n' + ',\n'.join(json.dumps(row, ensure_ascii=False) for row in data) + '\n]\n')
    print(f'{len(data)} entries, {output.stat().st_size} bytes')
