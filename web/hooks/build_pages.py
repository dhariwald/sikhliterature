'''Builds every reading page and index from contents.yml.

Only readings that actually exist as .md files under docs/ become pages. A
reading listed in contents.yml but not yet written is counted, so each text
still says how far along it is, but it gets no page, no link and no line in
the sidebar -- nothing empty to click into.

Nothing in here needs editing to add readings; edit contents.yml instead.
'''

import hashlib
import html as _html
import os
import re
import struct
import yaml
from mkdocs.structure.files import File

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _contents():
    with open(os.path.join(_ROOT, 'contents.yml'), encoding='utf8') as fh:
        return yaml.safe_load(fh)


def _questions():
    '''questions.yml: what the Sikh asks in a reading, by book/part and number.'''
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'questions.yml')
    if not os.path.exists(path):
        return {}
    with open(path, encoding='utf-8') as f:
        return yaml.safe_load(f) or {}


def _plans():
    '''plans.yml: the class plan of each grade.'''
    path = os.path.join(_ROOT, 'plans.yml')
    if not os.path.exists(path):
        return {}
    with open(path, encoding='utf-8') as f:
        return yaml.safe_load(f) or {}


def _load():
    return _contents()['texts']


def _grades(texts):
    '''[(title, [(text, its divisions for this grade, whole text?)], other pages)] from `grades:`.
    A name that matches nothing stops the build, so a typo can't quietly drop
    a book from a class.'''
    by_slug = {t['slug']: t for t in texts}
    out = []
    for grade in _contents().get('grades') or []:
        books = []
        for book in grade['books']:
            text = by_slug.get(book['text'])
            if text is None:
                raise ValueError('contents.yml, ' + grade['title'] + ': no text called ' + book['text'])
            parts = book.get('parts')
            unknown = set(parts or []) - {d['slug'] for d in text['divisions']}
            if unknown:
                raise ValueError('contents.yml, ' + grade['title'] + ': ' + book['text'] +
                                 ' has no ' + ', '.join(sorted(unknown)))
            divs = [d for d in text['divisions'] if not parts or d['slug'] in parts]
            books.append((text, divs, not parts))
        out.append((grade['title'], books, grade.get('pages') or []))
    return out


def _unit(text, div):
    return div.get('unit', text['unit'])


def _uri(text, div, n):
    unit = _unit(text, div).lower()
    return text['slug'] + '/' + div['slug'] + '/' + unit + '-' + str(n).zfill(2) + '.md'


# Audio readings live under docs/audio/, mirroring the reading's own path:
#   docs/suraj-prakash/ras-2/ansu-24.md  ->  docs/audio/suraj-prakash/ras-2/ansu-24.m4a
# Any of these formats will do; the first one found is used.
AUDIO_DIR = 'audio'
AUDIO_EXTS = ('.m4a', '.mp3', '.aac', '.ogg', '.opus', '.wav', '.flac', '.webm')
_AUDIO_TYPES = {'.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.aac': 'audio/aac',
                '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav',
                '.flac': 'audio/flac', '.webm': 'audio/webm'}


def _audio_for(src_uri):
    '''Candidate audio paths (relative to docs/) for a reading's .md path.'''
    stem = src_uri[:-3] if src_uri.endswith('.md') else src_uri
    return [AUDIO_DIR + '/' + stem + ext for ext in AUDIO_EXTS]


_H2 = re.compile(r'^##\s+(.*?)\s*#*\s*$')


def _header(path):
    '''The short descriptive header of a reading: its first "## " line,
    without footnote markers or markdown emphasis. '' if there is none.'''
    try:
        with open(path, encoding='utf8') as fh:
            in_fence = False
            for line in fh:
                if _FENCE.match(line):
                    in_fence = not in_fence
                    continue
                m = None if in_fence else _H2.match(line.rstrip('\n'))
                if m:
                    t = re.sub(r'\[\^[^\]]*\]', '', m.group(1))
                    t = re.sub(r'[*_`]', '', t).strip()
                    return t
    except OSError:
        pass
    return ''


def _is_blank(path):
    with open(path, encoding='utf8') as fh:
        return not fh.read().strip()


# The next posted reading after each one, filled in by on_files:
#   'panth-prakash/volume-1/episode-15.md' -> ('panth-prakash/volume-1/episode-16.md', 'Episode 16', 'header')
_NEXT = {}

# Gurmukhi fonts dropped into docs/assets/fonts/ are offered in the Reader
# panel automatically. The list is written to a small script at build time.
FONT_DIR = 'assets/fonts'
FONT_EXTS = ('.woff2', '.woff', '.ttf', '.otf')


def _has_gurmukhi(path):
    '''Does this font hold Unicode Gurmukhi? Older fonts (Gurbani Akhar layout)
    keep their letters on the English keys instead, and the page's text has to be
    rewritten for them (gurmukhi.js). Reads the font's character map; anything
    it can't read (.woff, .woff2) is taken to be Unicode.'''
    with open(path, 'rb') as fh:
        d = fh.read()
    if d[:4] not in (b'\0\1\0\0', b'OTTO', b'true'):
        return True
    u16 = lambda at: struct.unpack_from('>H', d, at)[0]
    u32 = lambda at: struct.unpack_from('>L', d, at)[0]
    tables = {d[12 + 16 * i:16 + 16 * i]: u32(20 + 16 * i) for i in range(u16(4))}
    cmap = tables.get(b'cmap')
    if cmap is None:
        return True
    ka = 0x0A15
    for i in range(u16(cmap + 2)):
        sub = cmap + u32(cmap + 8 + 8 * i)
        kind = u16(sub)
        if kind == 4:
            n = u16(sub + 6)                # bytes in each of the parallel lists
            for j in range(0, n, 2):
                if u16(sub + 14 + j) >= ka:
                    if u16(sub + 16 + n + j) <= ka:
                        return True
                    break
        elif kind == 12:
            for j in range(u32(sub + 12)):
                if u32(sub + 16 + 12 * j) <= ka <= u32(sub + 20 + 12 * j):
                    return True
    return False


def _font_list(docs_dir):
    folder = os.path.join(docs_dir, FONT_DIR)
    fams = {}
    if not os.path.isdir(folder):
        return []
    kinds = {}                      # the same font in more than one format
    for name in sorted(os.listdir(folder)):
        stem, ext = os.path.splitext(name)
        if ext.lower() in FONT_EXTS:
            kinds.setdefault(stem, {})[ext.lower()] = name
    for stem, found in kinds.items():
        # Send the smallest file; look inside the .ttf or .otf to see which layout it has.
        name = next(found[e] for e in FONT_EXTS if e in found)
        look = found.get('.ttf') or found.get('.otf') or name
        low = stem.lower()
        weight = 700 if 'bold' in low else 400
        style = 'italic' if 'italic' in low else 'normal'
        fam = re.sub(r'[-_ ]?(regular|bold|italic|book|normal|medium)\b', '', stem, flags=re.I)
        fam = re.sub(r'[-_]+', ' ', fam).strip() or stem
        fam = re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', fam)
        fam = ' '.join(w[:1].upper() + w[1:] for w in fam.split())
        entry = fams.setdefault(fam, {'id': 'local-' + re.sub(r'[^a-z0-9]+', '-', fam.lower()).strip('-'),
                                      'name': fam, 'family': fam, 'faces': [],
                                      'ascii': not _has_gurmukhi(os.path.join(folder, look))})
        entry['faces'].append({'url': 'fonts/' + name, 'weight': weight, 'style': style})
    return list(fams.values())


# The Gurmukhi for the names the English uses, for texts that have a `gm:` title.
_UNIT_GM = {'Savaiya': 'ਸਵੈਯਾ', 'Ansu': 'ਅੰਸੂ', 'Episode': 'ਸਾਖੀ', 'Sakhi': 'ਸਾਖੀ', 'Chapter': 'ਅਧਿਆਇ', 'Vaar': 'ਵਾਰ',
            'Charitar': 'ਚਰਿਤ੍ਰ', 'Avatar': 'ਅਵਤਾਰ', 'Part': 'ਭਾਗ', 'Section': 'ਪ੍ਰਸੰਗ', 'Translation': 'ਅਨੁਵਾਦ'}
_GURU_GM = {'Sri Guru Nanak Dev Ji': 'ਸ੍ਰੀ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ',
            'Sri Guru Ram Das Ji': 'ਸ੍ਰੀ ਗੁਰੂ ਰਾਮਦਾਸ ਜੀ',
            'Sri Guru Arjan Dev Ji': 'ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ',
            'Sri Guru Hargobind Sahib Ji': 'ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ',
            'Sri Guru Gobind Singh Ji': 'ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ'}
_DIGITS = str.maketrans('0123456789', '੦੧੨੩੪੫੬੭੮੯')


def _gm_span(gm):
    return '<span class="idx-gm" lang="pa">' + _html.escape(gm) + '</span> ' if gm else ''


def _titled(entry):
    '''A text's or division's title, Gurmukhi first. An English-only title takes the
    Gurmukhi's place, and what follows its first comma or colon goes under it.'''
    if entry.get('gm'):
        return _gm_span(entry['gm']) + '<span class="idx-en">' + _html.escape(entry['title']) + '</span>'
    lead, cut, rest = re.match(r'([^:,]+)([:,]\s+)?(.*)$', entry['title']).groups()
    return ('<span class="idx-lead">' + _html.escape(lead) + '</span>' +
            ('<span class="idx-cut">' + cut + '</span><span class="idx-en">' + _html.escape(rest) + '</span>' if rest else ''))


def _unit_name(text, div, n):
    '''ਅੰਸੂ ੨੨ Ansu 22, or just Chapter 3 in a book written in English.'''
    unit = _unit(text, div)
    gm = _UNIT_GM.get(unit) if text.get('gm') else None
    return ('<span class="idx-gm" lang="pa">' + gm + ' ' + str(n).translate(_DIGITS) + '</span> ' if gm else '') + unit + ' ' + str(n)


def _guru(text, div):
    if not div.get('guru'):
        return ''
    names = div['guru']
    if text.get('gm'):
        gm = [_GURU_GM.get(g.strip()) for g in names.split(',')]
        if all(gm):
            names = ', '.join(gm) + ' (' + names + ')'
    return ' <span class="div-guru"><span class="div-sep">&mdash; </span>' + _html.escape(names) + '</span>'


_GM_LAST = re.compile(r'^(.*?)\s*\(([\u0a00-\u0a7f\u0964\u0965\s,]+)\)$')


def _gm_first(head):
    '''"The Battle (ਜੁੱਧ)" -> ਜੁੱਧ, The Battle'''
    m = _GM_LAST.match(head)
    return _gm_span(m.group(2)) + _html.escape(m.group(1)) if m else _html.escape(head)


def _posted(done, total):
    '''How much of something is on the site, as a percentage.'''
    if not done:
        return 'Not posted yet'
    p = 100 * done / total
    if p < 1:
        return 'Less than 1% posted'
    return str(100 if done == total else min(99, round(p))) + '% posted'


def _total(text):
    return sum(d['to'] - d['from'] + 1 for d in text['divisions'])


_H1 = re.compile(r'^#\s+(.+)$', re.M)


def _reading_name(path):
    '''(where it is, what it is called), from a reading's own first lines:
    "Ras 3, Ansu 28" and "A Talk with a Hypocrite Brahmin".'''
    with open(path, encoding='utf8') as fh:
        m = _H1.search(fh.read())
    top = _GM_LAST.sub(r'\1', m.group(1).strip()) if m else ''
    place, _, rest = top.partition(': ')
    head = _header(path)
    m = _GM_LAST.match(head)
    head = m.group(1) if m else head
    return place, (rest or '' if re.search('[\u0a00-\u0a7f]', head) else head)


def _plan_page(plan, days, texts, posted, asked, docs_dir):
    '''One grade's page: a row for each class, with its two dates and its readings.'''
    where = 'plans.yml, ' + plan['title']
    classes = plan['classes']
    wanted = sum(1 for d in days if not d.get('text'))
    if len(classes) != wanted:
        raise ValueError(where + ': ' + str(len(classes)) + ' classes for ' + str(wanted) + ' dates')
    by_slug = {t['slug']: t for t in texts}
    esc = _html.escape

    def reading(item):
        ref = item['read']
        try:
            book, part, n = ref.split('/')
            text = by_slug[book]
            div = {d['slug']: d for d in text['divisions']}[part]
            n = int(n)
        except (KeyError, ValueError):
            raise ValueError(where + ': no reading at ' + str(ref)) from None
        uri = _uri(text, div, n)
        live = posted(uri)
        place, name = _reading_name(os.path.join(docs_dir, uri)) if live else ('', '')
        if book == 'bhagat-mala' or not place:       # these open with the sakhi's own name
            place = text.get('short', text['title']) + ' ' + part.split('-')[-1] + '.' + str(n) if book == 'bhagat-mala' \
                else div['title'] + ', ' + _unit(text, div) + ' ' + str(n)
        elif book == 'guru-kian-sakhian':
            place = text['title'] + ', ' + place
        name = item.get('title') or (asked.get(book + '/' + part) or {}).get(n) or name
        if live:
            place = '<a href="../' + uri[:-3] + '/' + ('#' + esc(item['at']) if item.get('at') else '') + '">' + esc(place) + '</a>'
        else:
            place = esc(place)
        return ('<span class="plan-ref">' + place + '</span>' +
                (' <span class="plan-name">' + esc(name) + '</span>' if name else '') +
                (' <span class="plan-part">' + esc(item['part']) + '</span>' if item.get('part') else ''))

    def day(d):
        return d.strftime('%a ') + str(d.day) + d.strftime(' %b')

    out = ['# ' + esc(plan['title']), '', '<p class="plan-about">' + esc(plan['about']) + '. The plan for each class, January to June 2027.</p>', '',
           '<div class="idx idx-plan">',
           '<table class="plan"><thead><tr><th scope="col">Class</th><th scope="col">Day 1</th><th scope="col">Day 2</th>'
           '<th scope="col">Reading</th></tr></thead><tbody>']
    before = plan.get('before')
    if before:      # read before the first class, and still to be tested
        out.append('<tr><th scope="row"></th><td class="plan-when" colspan="2">' + esc(before['when']) + '</td><td><ul>' +
                   ''.join('<li>' + (esc(i['text']) if 'text' in i else reading(i)) + '</li>' for i in before['readings']) + '</ul></td></tr>')
    n = 0
    for d in days:
        if d.get('text'):
            items, label = [{'text': d['text'], 'test': d.get('test')}] + ([{'text': d['covers']}] if d.get('covers') else []), ''
        else:
            items, label = classes[n], str(n + 1)
            n += 1
        lines = []
        for item in items:
            body = esc(item['text']) if 'text' in item else reading(item)
            lines.append('<li>' + ('<strong>' + body + '</strong>' if item.get('test') else body) + '</li>')
        dates = [d.get('day1'), d.get('day2')]
        out.append('<tr' + (' id="class-' + label + '" data-last="' + max(filter(None, dates)).isoformat() + '"' if label else '') +
                   '><th scope="row">' + label + '</th>' +
                   ''.join('<td class="plan-day" data-day="' + name + '">' + ('<time datetime="' + x.isoformat() + '">' + day(x) + '</time>' if x else '') + '</td>'
                           for name, x in zip(('Day 1', 'Day 2'), dates)) +
                   '<td><ul>' + ''.join(lines) + '</ul></td></tr>')
    out += ['</tbody></table>', '</div>', '']
    return out


def on_files(files, config):
    docs_dir = config['docs_dir']
    existing = set(f.src_uri for f in files)
    add = []

    def generate(src_uri, lines):
        if src_uri in existing:
            return
        add.append(File.generated(config, src_uri, content='\n'.join(lines)))

    # A blank .md file holds a reading's place until its text is pasted in.
    # Until then it counts as not posted, like a file that isn't there.
    blank = [f for f in files if f.src_uri.endswith('.md') and f.abs_src_path and _is_blank(f.abs_src_path)]
    for f in blank:
        files.remove(f)

    def posted(src_uri):
        path = os.path.join(docs_dir, src_uri)
        return os.path.exists(path) and not _is_blank(path)

    def voiced(src_uri):
        return any(os.path.exists(os.path.join(docs_dir, a)) for a in _audio_for(src_uri))

    def numbers(text, div):
        '''The readings of this division that have actually been written.'''
        return [n for n in range(div['from'], div['to'] + 1) if posted(_uri(text, div, n))]

    texts = _load()

    # ---- the reading order, for the "next" link on each page --------------
    _NEXT.clear()
    for text in texts:
        order = []
        for div in text['divisions']:
            for n in numbers(text, div):
                order.append((_uri(text, div, n), _unit(text, div) + ' ' + str(n), div['title']))
        for a, b in zip(order, order[1:]):
            name = b[1] if a[2] == b[2] else b[2] + ', ' + b[1]   # say so when it crosses a Ras / volume
            _NEXT[a[0]] = (b[0], name, _header(os.path.join(docs_dir, b[0])))

    # ---- the Gurmukhi fonts on offer -------------------------------------
    import json
    fonts = _font_list(docs_dir)
    add.append(File.generated(config, 'assets/gurmukhi-fonts.js', content=(
        '/* Generated at build time from docs/assets/fonts/. Do not edit. */\n'
        'window.SIKHLIT_FONTS = (function () {\n'
        '  var base = (document.currentScript && document.currentScript.src) || location.href;\n'
        '  var list = ' + json.dumps(fonts, ensure_ascii=False) + ';\n'
        '  list.forEach(function (f) { f.faces.forEach(function (x) { x.url = new URL(x.url, base).href; }); });\n'
        '  return list;\n'
        '})();\n')))

    # ---- home ------------------------------------------------------------
    # Every book first, for any reader, then the same books by grade.
    # index.js puts the zoom above these, and keeps
    # the sidebars closed until the button at the bottom right is pressed.
    grades = []
    for title, books, pages in _grades(texts):
        books = [(t, [d for d in divs if numbers(t, d)], whole) for t, divs, whole in books]
        books = [b for b in books if b[1]]
        if books:
            grades.append((title, 'grade-' + re.sub(r'[^a-z0-9]+', '-', title.lower().replace('grade', '')).strip('-'), books, pages))

    # ---- the class plan of each grade, linked from its section below ------
    plans = _plans()
    planned = {}
    for plan in plans.get('grades') or []:
        planned[plan['title']] = plan
        generate(plan['slug'] + '/index.md',
                 _plan_page(plan, plans['days'], texts, posted, _questions(), docs_dir))

    top = _contents().get('home') or {}
    esc = lambda key: _html.escape(str(top.get(key, '')), quote=True)
    home = [
            '<div class="home-top" markdown="1">', '', '<div class="home-words" markdown="1">', '',
            '# Sikh Literature', '']
    if top.get('title'):
        home += ['<p class="home-sub">' +
                 ('<span class="home-gm" lang="pa">' + esc('gm') + '</span>' if top.get('gm') else '') +
                 '<span class="home-name">' + esc('title') + '</span>' +
                 '<span class="home-en">' + esc('english') + '</span></p>', '']
    if grades:
        home += ['<nav class="idx-jump" aria-label="Readings by grade"><span>For class</span>' +
                 ''.join('<a href="#' + at + '">' + _html.escape(title) + '</a>' for title, at, _, _ in grades) + '</nav>', '']
    home += ['</div>', '']
    if top.get('picture'):
        home += ['<figure class="home-pic"><img src="' + esc('picture') + '" alt="' + esc('picture_alt') + '">' +
                 '<figcaption>' + esc('caption') +
                 (' <a href="' + esc('source') + '">Source</a>' if top.get('source') else '') + '</figcaption></figure>', '']
    home += ['</div>', '']
    home += ['<div class="idx idx-home" markdown="1">', '', '## All books {#all-books .idx-band}', '']
    for text in texts:
        live = sum(len(numbers(text, d)) for d in text['divisions'])
        if live:
            home += ['<div class="idx-item" markdown="1">', '',
                     '### [' + _titled(text) + '](' + text['slug'] + '/index.md)', '']
        else:
            home += ['<div class="idx-item idx-empty" markdown="1">', '', '### ' + _titled(text), '']
        if text.get('subtitle'):
            home += [text['subtitle'], '']
        home += ['<span class="idx-done">' + _posted(live, _total(text)) + '</span>', '', '</div>', '']

    for title, at, books, pages in grades:
        home += ['## ' + title + ' {#' + at + ' .idx-band}', '']
        if title in planned:
            home += ['<div class="idx-item" markdown="1">', '',
                     '### [' + _titled({'title': 'Class plan'}) + '](' + planned[title]['slug'] + '/index.md)', '',
                     'What each class reads, January to June 2027', '', '</div>', '']
        for page in pages:
            # A page of its own, such as the timeline: a folder in docs/ with an index.html.
            if not os.path.exists(os.path.join(docs_dir, page['folder'], 'index.html')):
                raise ValueError('contents.yml, ' + title + ': no page at docs/' + page['folder'] + '/index.html')
            home += ['<div class="idx-item" markdown="1">', '',
                     '### [' + _titled(page) + '](' + page['folder'] + '/index.html)', '', page['about'], '', '</div>', '']
        for text, divs, whole in books:
            # A grade that reads only part of a text goes straight to that part.
            to = text['slug'] + '/index.md' + ('' if whole else '#' + divs[0]['slug'])
            home += ['<div class="idx-item" markdown="1">', '', '### [' + _titled(text) + '](' + to + ')', '']
            if len(divs) > 1 or not whole:
                home += ['<div class="idx-parts" markdown="1">', '',
                         ' '.join('[' + _titled(d) + '](' + text['slug'] + '/' + d['slug'] + '/index.md)' for d in divs),
                         '', '</div>', '']
            home += ['</div>', '']
    home.append('</div>')
    generate('index.md', home)

    # ---- one index per text, one per division ----------------------------
    asked = _questions()
    for text in texts:
        index = ['# ' + _titled(text), '']
        if text.get('subtitle'):
            index += [text['subtitle'], '']
        index += ['<div class="idx idx-text" markdown="1">', '']

        any_live = False
        for div in text['divisions']:
            live = numbers(text, div)
            if not live:
                continue          # an empty Ras / volume / chapter is left out entirely
            any_live = True
            unit = _unit(text, div)
            slug = unit.lower()

            span = _posted(len(live), div['to'] - div['from'] + 1)
            guru = _guru(text, div)
            index += ['## ' + _titled(div) + guru + ' {#' + div['slug'] + '}', '', '<span class="idx-done">' + span + '</span>', '']
            division = ['# ' + _titled(div) + guru, '',
                        '[' + _html.escape(text['title']) + '](../index.md)', '',
                        '<span class="idx-done">' + span + '</span>', '',
                        '<div class="idx idx-text" markdown="1">', '']

            for n in live:
                name = _unit_name(text, div, n)
                leaf = slug + '-' + str(n).zfill(2) + '.md'
                tag = ' &middot; *audio*' if voiced(_uri(text, div, n)) else ''
                head = _header(os.path.join(docs_dir, _uri(text, div, n)))
                ask = (asked.get(text['slug'] + '/' + div['slug']) or {}).get(n)
                desc = (' <span class="idx-what">' +
                        ('<span class="idx-ask">' + _html.escape(ask) + '</span> ' if ask else '') +
                        ('<span class="idx-head">' + _gm_first(head) + '</span>' if head else '') + tag + '</span>')
                index.append('- [' + name + '](' + div['slug'] + '/' + leaf + ')' + desc)
                division.append('- [' + name + '](' + leaf + ')' + desc)

            index.append('')
            division += ['', '</div>', '', '[All of ' + text['title'] + '](../index.md)']
            generate(text['slug'] + '/' + div['slug'] + '/index.md', division)

        if not any_live:
            continue
        index.append('</div>')
        generate(text['slug'] + '/index.md', index)

    for f in add:
        files.append(f)
    return files


# --------------------------------------------------------------------------
# The contents sidebar is worth the space only when a page really has
# subsections. A reading is a title, one chapter heading and its notes; a
# table of contents for that is just the page's own name repeated back.
# --------------------------------------------------------------------------

_FENCE = re.compile(r'^\s*(```|~~~)')
_HEAD = re.compile(r'^(#{2,6})\s+(.*?)\s*#*\s*$')
_SKIP = {'notes', 'note'}


def _has_subsections(markdown):
    in_fence = False
    h2 = h3 = 0
    for line in markdown.splitlines():
        if _FENCE.match(line):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        m = _HEAD.match(line)
        if not m:
            continue
        title = re.sub(r'[*_`\[\]]', '', m.group(2)).strip().lower()
        if title in _SKIP:
            continue
        level = len(m.group(1))
        if level == 2:
            h2 += 1
        elif level == 3:
            h3 += 1
    return h2 > 1 or h3 > 1


def _find_audio(page, files):
    '''(url, mime) of this reading's audio, or None.

    An `audio:` line in the page's front matter wins (a full URL, for audio
    hosted somewhere else); otherwise docs/audio/<same path>.<ext> is used.'''
    given = page.meta.get('audio')
    if given:
        ext = os.path.splitext(str(given).split('?')[0])[1].lower()
        return str(given), _AUDIO_TYPES.get(ext, '')
    for path in _audio_for(page.file.src_uri):
        f = files.get_file_from_path(path)
        if f is not None:
            ext = os.path.splitext(path)[1].lower()
            return f.url_relative_to(page.file), _AUDIO_TYPES.get(ext, '')
    return None


# "70. ਸਾਖੀ ..." on a line of its own is a sakhi's number and name. Markdown
# would make it a list and start it at 1.
_GM_NUMBERED = re.compile(r'(?m)(?<=\n\n)(\d+)\.(?= [\u0a00-\u0a7f][^\n]*\n\n(?!\d+\. ))')


def on_page_markdown(markdown, page, config, files):
    markdown = _GM_NUMBERED.sub(r'\1\\.', markdown)
    if getattr(page, 'sikhlit_title', None):
        page.meta.setdefault('title', page.sikhlit_title)
    page.meta['_audio'] = _find_audio(page, files)
    if _has_subsections(markdown):
        return markdown
    hide = list(page.meta.get('hide') or [])
    if 'toc' not in hide:
        hide.append('toc')
    page.meta['hide'] = hide
    return markdown


def _next_link(page, files):
    nxt = _NEXT.get(page.file.src_uri)
    if not nxt:
        return ''
    f = files.get_file_from_path(nxt[0])
    if f is None:
        return ''
    head = ('<span class="rdr-next__head">' + _html.escape(nxt[2]) + '</span>') if nxt[2] else ''
    return ('<a class="rdr-next" href="' + _html.escape(f.url_relative_to(page.file), quote=True) + '">'
            '<span class="rdr-next__label">Next</span>'
            '<span class="rdr-next__name">' + _html.escape(nxt[1]) + ' &rarr;</span>' + head + '</a>\n')


# Where the notes begin: a "Notes" heading (with the rule above it), or
# failing that the footnote list itself.
_NOTES = re.compile(r'(?:<hr\s*/?>\s*)?<h[1-6][^>]*\bid="notes?"|<div class="footnote">', re.I)


_QUOTE = re.compile(r'<blockquote>.*?</blockquote>', re.S)
_ITALIC_P = re.compile(r'<p><em>.*?</p>\s*', re.S)
_SOURCE = re.compile(r"\bAngs?\b|\bPanna\b|Granth|^Vaaran|Nand Lal")
_GURMUKHI_LINE = re.compile(r'(?:<p>|<br ?/?>)\s*[\u0a00-\u0a7f]')


def _source_last(html):
    '''In a quotation from Gurbani, put the line that names its source (Sri Guru
    Granth Sahib, the raag and the Ang) after the shabad instead of before it.
    The .md files keep it at the top.'''
    def fix(m):
        quote = m.group(0)
        if not _GURMUKHI_LINE.search(quote):
            return quote
        for p in _ITALIC_P.finditer(quote):
            if '<br' in p.group(0) or not _SOURCE.search(re.sub(r'<[^>]+>', '', p.group(0))):
                continue
            src = p.group(0).strip().replace('<p>', '<p class="quote-src">', 1)
            rest = quote[:p.start()] + quote[p.end():]
            if '\u0a2e\u0a41\u0a16\u0a35\u0a3e\u0a15' in rest:      # the shabad already opens "Sri Mukhvaak"
                src = src.replace('<em>Sri Mukhvaak. ', '<em>', 1)
            return rest[:-len('</blockquote>')].rstrip() + '\n' + src + '\n</blockquote>'
        return quote
    return _QUOTE.sub(fix, html)


def on_page_content(html, page, config, files):
    '''Add the link to the next reading just above the notes (or at the end
    if there are none), then attach the audio reading, if there is one.
    audio.js turns the plain <audio> element into the floating player;
    without JavaScript it still works as the browser's own player.'''
    html = _source_last(html)
    link = _next_link(page, files)
    if link:
        m = _NOTES.search(html)
        html = html[:m.start()] + link + html[m.start():] if m else html + '\n' + link
    found = page.meta.get('_audio')
    if not found:
        return html
    url, mime = found
    kind = ' type="' + mime + '"' if mime else ''
    return (html + '\n<audio class="aud-src" controls preload="metadata">'
            '<source src="' + _html.escape(url, quote=True) + '"' + kind + '></audio>\n')


def on_config(config):
    js = config['extra_javascript']
    names = [str(x) for x in js]
    if 'assets/gurmukhi-fonts.js' not in names:
        at = names.index('assets/reader.js') if 'assets/reader.js' in names else 0
        js.insert(at, 'assets/gurmukhi-fonts.js')
    return config


def on_nav(nav, config, files):
    '''Name each section from contents.yml rather than from its folder name,
    so the sidebar reads 'Bhagat Mala', not 'Bhagat mala'.'''
    texts = {}
    for text in _load():
        texts[text['slug']] = text

    def name_page(item, text, div):
        '''ਅੰਸੂ ੨੨ Ansu 22 for a chapter; the sections above it say the rest.
        The browser tab and the header keep the page's own full title.'''
        unit = _unit(text, div)
        m = re.search(r'/' + unit.lower() + r'-(\d+)\.md$', item.file.src_uri)
        if m and text.get('gm') and unit in _UNIT_GM:
            with open(item.file.abs_src_path, encoding='utf-8') as f:
                h1 = re.search(r'^# (.+)$', f.read(), re.M)
            if h1:
                item.sikhlit_title = h1.group(1).strip()
            n = str(int(m.group(1)))
            item.title = _UNIT_GM[unit] + ' ' + n.translate(_DIGITS) + ' ' + unit + ' ' + n

    def walk(items, text=None, section=None):
        for item in items:
            children = getattr(item, 'children', None)
            if not children:
                if section and getattr(item, 'file', None):
                    name_page(item, text, section)
                continue
            key = str(item.title).lower().replace(' ', '-')
            if text is None and key in texts:
                found = texts[key]
                item.title = ' '.join(x for x in (found.get('gm'), found.get('short', found['title'])) if x)
                walk(children, found)
                continue
            here = section
            if text is not None:
                for div in text['divisions']:      # "Volume 1" belongs to more than one text
                    if div['slug'] == key:
                        item.title = ' '.join(x for x in (div.get('gm'), div['title']) if x)
                        here = div
            walk(children, text, here)

    walk(nav.items)
    return nav


_OWN = re.compile(r'((?:href|src)="[^"]*?)(assets/[\w-]+\.(?:css|js))"')
_STAMP = {}


def on_post_page(output, page, config):
    '''Put a mark of its contents on the address of each of the site's own style
    and script files. A browser keeps those for a while, so after a change it could
    show a new page with the old styling; a new mark makes it fetch the new file.'''
    def stamp(m):
        name = m.group(2)
        if name not in _STAMP:
            path = os.path.join(config['docs_dir'], name)
            if os.path.exists(path):
                with open(path, 'rb') as fh:
                    data = fh.read()
            else:                                  # gurmukhi-fonts.js, made by the build
                data = repr(_font_list(config['docs_dir'])).encode()
            _STAMP[name] = hashlib.sha256(data).hexdigest()[:8]
        return m.group(1) + name + '?v=' + _STAMP[name] + '"'
    return _OWN.sub(stamp, output)
