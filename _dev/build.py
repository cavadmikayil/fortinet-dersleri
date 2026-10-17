#!/usr/bin/env python3
"""Fortinet Dərsləri — statik sayt build skripti.

İstifadə:
    python3 _dev/build.py          # bütün səhifələri qurur və yoxlayır

Mənbələr:
    _dev/pages/*.html     — kök səhifələr (index, quiz, cli)
    _dev/lessons/*.html   — dərslər (<!--PAGE ...--> markeri + bölmələr + <!--END-->)
    assets/catalog.js     — kateqoriyalar və dərslərin sırası
    assets/questions.js   — quiz sualları
Nəticə: kökdəki *.html, lessons/*.html, sitemap.xml, robots.txt, assets/tailwind.css
"""
import hashlib
import html
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEV = ROOT / '_dev'
SITE_URL = 'https://cavadmikayil.github.io/fortinet-dersleri/'
SITE_NAME = 'Fortinet Dərsləri'
PORTAL_URL = 'https://portal.cavadmikayil.com/'
AUTHOR = 'Cavad Mikayil'
SPRITE = ROOT / 'assets' / 'icons.svg'
TAILWIND = DEV / 'node_modules' / '.bin' / 'tailwindcss'

NAV = [
    ('home', 'Ana Səhifə', 'index.html', 'house'),
    ('quiz', 'Quiz', 'quiz.html', 'notebook-pen'),
    ('cli', 'CLI Arayışı', 'cli.html', 'square-terminal'),
]

CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'")

EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-➿️]')


# ---------------------------------------------------------------------------
# Köməkçilər
# ---------------------------------------------------------------------------
def sprite_version():
    return hashlib.md5(SPRITE.read_bytes()).hexdigest()[:8]


SPRITE_V = sprite_version()
SYMBOLS = set(re.findall(r'<symbol id="([a-z0-9-]+)"', SPRITE.read_text()))


def icon(prefix, name, extra=''):
    if name not in SYMBOLS:
        raise SystemExit(f'ikon tapılmadı: {name} (assets/icons.svg)')
    cls = f'icon {extra}'.strip()
    return f'<svg class="{cls}" aria-hidden="true"><use href="{prefix}assets/icons.svg?v={SPRITE_V}#{name}"></use></svg>'


def expand_icons(text, prefix):
    return re.sub(r'\{\{i:([a-z0-9-]+)\}\}', lambda m: icon(prefix, m.group(1)), text)


def node_json(script):
    out = subprocess.run(['node', '-e', script], capture_output=True, text=True, check=True, cwd=ROOT).stdout
    return json.loads(out)


def load_data():
    return node_json("global.window={};require('./assets/catalog.js');require('./assets/questions.js');require('./assets/videos.js');"
                     "console.log(JSON.stringify({c:window.CATALOG,q:window.QUESTIONS,v:window.VIDEOS}))")


def write_if_changed(path, text):
    if not path.exists() or path.read_text() != text:
        path.write_text(text)
        return True
    return False


def year():
    return 2026   # sabit — CI-da build nəticəsi tarixdən asılı olmasın


# ---------------------------------------------------------------------------
# Ümumi hissələr: head, header, footer
# ---------------------------------------------------------------------------
SOCIAL = [
    ('https://youtube.com/@cavadmikayil', 'YouTube kanalı', 'brand-youtube'),
    ('https://az.linkedin.com/in/cavad-mikayil-0a8153212', 'LinkedIn', 'brand-linkedin-in'),
    ('https://instagram.com/cavadmikayil.com_', 'Instagram', 'brand-instagram'),
    ('https://t.me/cavadmikayil', 'Telegram', 'brand-telegram'),
    ('https://tiktok.com/@cavadmikayil', 'TikTok', 'brand-tiktok'),
    ('https://cavadmikayil.com', 'Blog sayt', 'globe'),
    ('mailto:info@cavadmikayil.com', 'Email', 'mail'),
]


def head(prefix, title, desc, path, og_type='website', extra=''):
    url = SITE_URL + ('' if path == 'index.html' else path)
    t = html.escape(title, quote=True)
    d = html.escape(desc, quote=True)
    return f'''<!DOCTYPE html>
<html lang="az">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="{CSP}">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <title>{t}</title>
    <meta name="description" content="{d}">
    <link rel="canonical" href="{url}">
    <meta name="theme-color" content="#0a0a0a">
    <meta name="author" content="{AUTHOR}">
    <link rel="icon" href="{prefix}assets/favicon.svg" type="image/svg+xml">
    <link rel="icon" href="{prefix}assets/favicon-32.png" type="image/png" sizes="32x32">
    <link rel="apple-touch-icon" href="{prefix}assets/apple-touch-icon.png">
    <meta property="og:type" content="{og_type}">
    <meta property="og:site_name" content="{SITE_NAME}">
    <meta property="og:locale" content="az_AZ">
    <meta property="og:title" content="{t}">
    <meta property="og:description" content="{d}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{SITE_URL}assets/og.jpg">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="stylesheet" href="{prefix}assets/fonts.css">
    <link rel="stylesheet" href="{prefix}assets/theme.css">
    <link rel="stylesheet" href="{prefix}assets/lesson.css">
    <link rel="stylesheet" href="{prefix}assets/site.css">{extra}
    <link rel="stylesheet" href="{prefix}assets/tailwind.css">
</head>
<body class="antialiased">
'''


def site_nav(prefix, active):
    act = ' class="active" aria-current="page"'
    links = [f'<a href="{prefix}{href}" data-nav="{nid}"{act if nid == active else ""}>{icon(prefix, ic)} {label}</a>'
             for nid, label, href, ic in NAV]
    links.append(f'<a href="{PORTAL_URL}" target="_blank" rel="noopener">{icon(prefix, "graduation-cap")} Təlim Portalı</a>')
    return '\n                '.join(links)


def brand(prefix):
    return (f'<a href="{prefix}index.html" class="site-brand">'
            f'<span class="site-logo">{icon(prefix, "shield-check")}</span> {SITE_NAME}</a>')


def page_header(prefix, active):
    return f'''
    <header class="site-header" data-site-header>
        <div class="site-header-inner">
            {brand(prefix)}
            <nav class="site-nav" aria-label="Sayt menyusu">
                {site_nav(prefix, active)}
            </nav>
            <button class="theme-toggle-btn" aria-label="Tema dəyiş">{icon(prefix, "moon")}</button>
        </div>
    </header>
'''


def footer(prefix):
    ext = ' target="_blank" rel="noopener noreferrer"'
    social = '\n'.join(
        f'                    <a href="{u}"{"" if u.startswith("mailto:") else ext} title="{t}" aria-label="{t}">{icon(prefix, ic)}</a>'
        for u, t, ic in SOCIAL)
    return f'''
    <footer class="brand-footer">
        <div class="brand-footer-inner">
            <div class="brand-footer-top">
                <div>
                    <a href="{prefix}index.html" class="brand-footer-name">{icon(prefix, "shield-check")} {SITE_NAME}</a>
                    <p class="brand-footer-tagline">{AUTHOR} — IT Director, IT Instructor, Network Security Engineer · PCNSA · FCP · Security+ · 2xCCNA</p>
                </div>
                <nav class="brand-footer-links" aria-label="Footer keçidləri">
                    <a href="{prefix}index.html">Ana Səhifə</a>
                    <a href="{prefix}quiz.html">Quiz</a>
                    <a href="{prefix}cli.html">CLI Arayışı</a>
                    <a href="{PORTAL_URL}" target="_blank" rel="noopener">Təlim Portalı</a>
                </nav>
            </div>
            <div class="brand-footer-social-wrap">
                <div class="brand-footer-social" aria-label="Sosial şəbəkələr">
{social}
                </div>
            </div>
            <p class="brand-footer-disclaimer">Fortinet, FortiGate, FortiManager, FortiAnalyzer və digər məhsul adları Fortinet, Inc. şirkətinin ticarət nişanlarıdır. Bu sayt müstəqil təhsil resursudur və Fortinet ilə rəsmi əlaqəsi yoxdur.</p>
            <p class="brand-footer-copy">&copy; {year()} <strong>{AUTHOR}</strong>. Bütün hüquqlar qorunur.</p>
        </div>
    </footer>
'''


def scripts(prefix, names):
    return ''.join(f'\n    <script src="{prefix}assets/{n}"></script>' for n in names) + '\n</body>\n</html>\n'


# ---------------------------------------------------------------------------
# Dərslər
# ---------------------------------------------------------------------------
PAGE_RE = re.compile(r'<!--PAGE (.*?)-->\n(.*?)<!--END-->', re.S)


def parse_lesson(path):
    m = PAGE_RE.search(path.read_text())
    if not m:
        raise SystemExit(f'{path}: <!--PAGE ...--> ... <!--END--> tapılmadı')
    attrs = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
    return attrs, m.group(2)


def video_section(prefix, ids, videos):
    if not ids:
        return ''
    items = '\n'.join(
        f'                <a class="video-link" href="https://www.youtube.com/watch?v={v}" target="_blank" rel="noopener">'
        f'{icon(prefix, "circle-play")}<span>{html.escape(videos[v])}</span>{icon(prefix, "external-link")}</a>'
        for v in ids)
    return f'''
        <section id="videos" class="section-card">
            <h2 class="section-title">{icon(prefix, "brand-youtube")} Video Dərslər</h2>
            <p class="lead">Mövzunu praktikada görmək üçün müəllifin YouTube kanalındakı video dərslər (yeni pəncərədə açılır).</p>
            <div class="video-list">
{items}
            </div>
        </section>
'''


def build_lessons(catalog, questions, videos):
    lessons = catalog['lessons']
    cats = {c['id']: c for c in catalog['categories']}
    qcount = {}
    for q in questions:
        qcount[q['t']] = qcount.get(q['t'], 0) + 1
    order = [l for c in catalog['categories'] for l in lessons if l['cat'] == c['id']]
    sections = {}
    for i, l in enumerate(order):
        slug = l['href'][8:-5]
        attrs, body = parse_lesson(DEV / 'lessons' / f'{slug}.html')
        prefix = '../'
        cat = cats[l['cat']]
        nav_items = [x.split(':', 1) for x in attrs.get('nav', '').split('|') if x]
        sections[slug] = list(nav_items)
        if l.get('videos'):
            nav_items.append(['videos', 'Video'])
        nav = '\n'.join(f'                <a href="#{sid}" class="nav-link">{lbl}</a>' for sid, lbl in nav_items)
        step = [x for x in order if x['cat'] == l['cat']].index(l) + 1
        prev_l = order[i - 1] if i > 0 else None
        next_l = order[i + 1] if i + 1 < len(order) else None
        pn = ''
        if prev_l:
            pn += f'<a class="pager-link" href="{prev_l["href"][8:]}">{icon(prefix, "arrow-left")} <span><small>Əvvəlki dərs</small>{prev_l["title"]}</span></a>'
        else:
            pn += '<span></span>'
        if next_l:
            pn += f'<a class="pager-link next" href="{next_l["href"][8:]}"><span><small>Növbəti dərs</small>{next_l["title"]}</span> {icon(prefix, "arrow-right")}</a>'
        page = head(prefix, f'{l["title"]} — {SITE_NAME}', l['desc'], l['href'], 'article')
        page += f'''
    <header class="lesson-header" data-site-header>
        <div class="lesson-header-inner">
            <div class="lesson-head-title">
                <a href="../index.html#{l["cat"]}" class="lesson-back" title="Bütün dərslər">{icon(prefix, "arrow-left")}</a>
                <h1>{icon(prefix, l["icon"], "text-amber-600")} {l["title"]}</h1>
                <span class="lesson-badge">{cat["short"]} · {step}-ci dərs</span>
            </div>
            <nav class="lesson-nav" aria-label="Dərsin bölmələri">
{nav}
                <a href="../quiz.html?t={l["quiz"]}" class="nav-link nav-quiz">{icon(prefix, "notebook-pen")} Quiz</a>
                <button class="theme-toggle-btn" aria-label="Tema dəyiş">{icon(prefix, "moon")}</button>
            </nav>
        </div>
    </header>

    <main class="container mx-auto px-4 sm:px-6 py-8 max-w-6xl">
{expand_icons(body, prefix).rstrip()}
{video_section(prefix, l.get('videos', []), videos).rstrip()}

        <section class="section-card lesson-end" data-lesson="{l["href"]}">
            <h2 class="section-title">{icon(prefix, "flag")} Dərsi bitirdiniz?</h2>
            <p class="lead">Dərsi oxumusunuzsa qeyd edin — irəliləyişiniz Ana Səhifədə görünür. Sonra {qcount.get(l["quiz"], 0)} sualdan ibarət testlə özünüzü yoxlayın.</p>
            <div class="lesson-end-actions">
                <button type="button" class="done-btn" data-href="{l["href"]}" aria-pressed="false">{icon(prefix, "circle-dot")} <span>Oxudum</span></button>
                <a class="btn-primary" href="../quiz.html?t={l["quiz"]}">{icon(prefix, "notebook-pen")} Mövzu testi</a>
            </div>
            <nav class="pager" aria-label="Dərslər arasında keçid">{pn}</nav>
        </section>
    </main>
'''
        page += footer(prefix) + scripts(prefix, ['lesson.js', 'theme.js'])
        write_if_changed(ROOT / l['href'], page)
    write_if_changed(ROOT / 'assets' / 'lesson-sections.js',
                     '// Hər dərsin bölmələri (axtarış üçün) — build.py yaradır\n'
                     'window.LESSON_SECTIONS = ' + json.dumps(sections, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'{len(order)} dərs quruldu')


# ---------------------------------------------------------------------------
# Kök səhifələr
# ---------------------------------------------------------------------------
ROOT_PAGES = {
    # fayl: (aktiv menyu, başlıq, təsvir, skriptlər)
    'index.html': ('home', f'{SITE_NAME} — FortiGate, FortiManager və FortiAnalyzer Azərbaycan dilində',
                   'FortiGate, FortiManager, FortiAnalyzer, FortiClient EMS və digər Fortinet məhsulları üzrə Azərbaycan dilində pulsuz dərslər, CLI nümunələri və quiz.',
                   ['catalog.js', 'questions.js', 'lesson-sections.js', 'store.js', 'home.js', 'theme.js']),
    'quiz.html': ('quiz', f'Quiz — {SITE_NAME}',
                  'Fortinet dərsləri üzrə izahlı test sualları: dərs və ya kateqoriya seçin, nəticənizi yoxlayın.',
                  ['catalog.js', 'questions.js', 'store.js', 'quiz.js', 'theme.js']),
    'cli.html': ('cli', f'FortiOS CLI Arayışı — {SITE_NAME}',
                 'FortiGate (FortiOS) üçün ən çox istifadə olunan CLI əmrləri: konfiqurasiya, routing, VPN, HA və diaqnostika — axtarışla.',
                 ['cli-data.js', 'cli.js', 'theme.js']),
    '404.html': ('', f'Səhifə tapılmadı — {SITE_NAME}', 'Axtardığınız səhifə tapılmadı.', ['theme.js']),
}


def build_root_pages():
    for name, (active, title, desc, js) in ROOT_PAGES.items():
        src = DEV / 'pages' / name
        if not src.exists():
            continue
        body = expand_icons(src.read_text(), '')
        page = head('', title, desc, name) + page_header('', active) + body.rstrip() + '\n' + footer('') + scripts('', js)
        write_if_changed(ROOT / name, page)


def build_sitemap(catalog):
    urls = [SITE_URL, SITE_URL + 'quiz.html', SITE_URL + 'cli.html'] + [SITE_URL + l['href'] for l in catalog['lessons']]
    body = '\n'.join(f'  <url><loc>{u}</loc></url>' for u in urls)
    write_if_changed(ROOT / 'sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}\n</urlset>\n')
    write_if_changed(ROOT / 'robots.txt', f'User-agent: *\nAllow: /\nDisallow: /_dev/\nSitemap: {SITE_URL}sitemap.xml\n')


def build_tailwind():
    if not TAILWIND.exists():
        print('Qeyd: Tailwind CLI yoxdur (cd _dev && npm ci) — assets/tailwind.css yenilənmədi')
        return
    out = ROOT / 'assets' / 'tailwind.css'
    subprocess.run([str(TAILWIND), '-c', str(DEV / 'tailwind.config.js'), '-i', str(DEV / 'tailwind.input.css'),
                    '-o', str(out), '--minify'], check=True, capture_output=True)
    print(f'tailwind.css: {out.stat().st_size // 1024} KB')


# ---------------------------------------------------------------------------
# Yoxlama
# ---------------------------------------------------------------------------
def all_pages():
    return sorted(ROOT.glob('*.html')) + sorted((ROOT / 'lessons').glob('*.html'))


def check(catalog, questions):
    problems = []
    cats = {c['id'] for c in catalog['categories']}
    keys = set()
    hrefs = set()
    for l in catalog['lessons']:
        if l['cat'] not in cats:
            problems.append(f'naməlum kateqoriya: {l["cat"]} ({l["title"]})')
        if l['quiz'] in keys:
            problems.append(f'təkrarlanan quiz açarı: {l["quiz"]}')
        keys.add(l['quiz'])
        hrefs.add(l['href'])
        if not (DEV / 'lessons' / (l['href'][8:])).exists():
            problems.append(f'mənbə yoxdur: _dev/lessons/{l["href"][8:]}')
        if l['icon'] not in SYMBOLS:
            problems.append(f'ikon yoxdur: {l["icon"]} ({l["title"]})')
    for src in (DEV / 'lessons').glob('*.html'):
        if f'lessons/{src.name}' not in hrefs:
            problems.append(f'kataloqda olmayan dərs mənbəyi: {src.name}')
    counts = {}
    seen = set()
    for q in questions:
        counts[q['t']] = counts.get(q['t'], 0) + 1
        if q['t'] not in keys:
            problems.append(f'sual naməlum mövzuya aiddir: {q["t"]} — {q["q"][:50]}')
        if len(q['a']) != 4 or len(set(q['a'])) != 4:
            problems.append(f'sualda 4 fərqli cavab olmalıdır: {q["q"][:50]}')
        if q['q'] in seen:
            problems.append(f'təkrarlanan sual: {q["q"][:60]}')
        seen.add(q['q'])
    for k in keys:
        if counts.get(k, 0) < 6:
            problems.append(f'mövzuda 6-dan az sual var: {k} ({counts.get(k, 0)})')
    # linklər, ikonlar, bölmələr, emoji
    for page in all_pages():
        text = page.read_text()
        rel = page.relative_to(ROOT)
        if EMOJI.search(re.sub(r'<script.*?</script>', '', text, flags=re.S)):
            problems.append(f'{rel}: emoji var')
        for ref in re.findall(r'\s(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"', text):
            if re.match(r'(https?:|mailto:|tel:|data:|//)', ref):
                continue
            if not (page.parent / ref).resolve().exists():
                problems.append(f'{rel}: link tapılmadı → {ref}')
        ids = set(re.findall(r'\bid="([^"]+)"', text))
        for anchor in re.findall(r'href="#([^"]+)"', text):
            if anchor not in ids:
                problems.append(f'{rel}: #{anchor} bölməsi yoxdur')
        if '<script>' in text or re.search(r'\son[a-z]+="', text) or 'style="' in text:
            problems.append(f'{rel}: inline script/style CSP ilə bloklanır')
    for js in (ROOT / 'assets').glob('*.js'):
        for name in re.findall(r"icon\('([a-z0-9-]+)'\)", js.read_text()):
            if name not in SYMBOLS:
                problems.append(f'{js.name}: ikon yoxdur — {name}')
    if problems:
        print('\nPROBLEMLƏR:')
        for p in problems:
            print('  - ' + p)
        sys.exit(1)
    print('yoxlama: problem yoxdur')


def check_videos(catalog, videos):
    bad = [f'{l["href"]}: {v}' for l in catalog['lessons'] for v in l.get('videos', []) if v not in videos]
    if bad:
        raise SystemExit('assets/videos.js-də olmayan video: ' + ', '.join(bad))


def main():
    data = load_data()
    catalog, questions = data['c'], data['q']
    check_videos(catalog, data['v'])
    build_lessons(catalog, questions, data['v'])
    build_root_pages()
    build_sitemap(catalog)
    build_tailwind()
    print(f'kataloq: {len(catalog["categories"])} kateqoriya, {len(catalog["lessons"])} dərs, {len(questions)} sual')
    check(catalog, questions)


if __name__ == '__main__':
    main()
