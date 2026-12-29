#!/usr/bin/env python3
"""Fetch, trim and encode the card artwork, then generate src/core/artwork.ts.

    python3 scripts/artwork.py build <deck> <cache-dir>   # deck listed in artwork-decks.json
    python3 scripts/artwork.py small <deck> <cache-dir>   # only the 320px grid size; leaves the others alone
    python3 scripts/artwork.py ts                         # regenerate src/core/artwork.ts

Originals are taken from upload.wikimedia.org one at a time (they are CDN cached),
and metadata is read from the Commons API in batches. Needs Pillow.
"""
import filecmp, hashlib, html, json, os, re, shutil, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DECKS = os.path.join(ROOT, 'scripts', 'artwork-decks.json')
MANIFEST = os.path.join(ROOT, 'scripts', 'artwork-manifest.json')
UA = 'arcana-build/1.0 (educational tarot site; asset sourcing)'


def request(url):
    for attempt in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=120) as r:
                data = r.read()
            time.sleep(1.2)
            return data
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get('retry-after') or 30)
            if e.code != 429 or wait > 60 or attempt == 4:
                raise
            print('429, waiting', wait, flush=True)
            time.sleep(wait + 2)


def original_url(title):
    name = title.replace('File:', '').replace(' ', '_')
    digest = hashlib.md5(name.encode()).hexdigest()
    return f'https://upload.wikimedia.org/wikipedia/commons/{digest[0]}/{digest[:2]}/{urllib.parse.quote(name)}'


def metadata(titles):
    out = {}
    for i in range(0, len(titles), 40):
        query = {'action': 'query', 'titles': '|'.join(titles[i:i + 40]), 'prop': 'imageinfo',
                 'iiprop': 'url|size|extmetadata', 'format': 'json', 'formatversion': '2'}
        cont = {}
        while True:
            d = json.loads(request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({**query, **cont})))
            for page in d['query']['pages']:
                if 'imageinfo' in page:
                    out[page['title']] = page['imageinfo'][0]
            if 'continue' not in d:
                break
            cont = d['continue']
    return out


def plain(value):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', str(value))).split())


def trim_box(im, threshold):
    """Bounding box of the card, ignoring the near-white scanner bed."""
    mask = im.convert('L').point(lambda v: 255 if v < threshold else 0)
    w, h = mask.size
    cols = [v > 64 for v in mask.resize((w, 1), Image.BOX).tobytes()]
    rows = [v > 64 for v in mask.resize((1, h), Image.BOX).tobytes()]
    return (cols.index(True), rows.index(True), w - cols[::-1].index(True), h - rows[::-1].index(True))


def publish(data_path, dest):
    """Put a finished file in place in one step, so readers never see a partial image."""
    if os.path.exists(dest) and filecmp.cmp(data_path, dest, shallow=False):
        return
    shutil.copyfile(data_path, dest + '.part')
    os.replace(dest + '.part', dest)


def encode(src, dest, width, quality, radius, work):
    w = min(width, src.width)
    im = src.resize((w, round(src.height * w / src.width)), Image.LANCZOS)
    if radius:
        big = Image.new('L', (im.width * 4, im.height * 4), 0)
        ImageDraw.Draw(big).rounded_rectangle((0, 0, big.width - 1, big.height - 1), radius=int(big.width * radius), fill=255)
        im = im.convert('RGBA')
        im.putalpha(big.resize(im.size, Image.LANCZOS))
    staged = os.path.join(work, 'staged-' + os.path.basename(dest))
    im.save(staged, 'WEBP', quality=quality, method=6)
    publish(staged, dest)
    return im.size


def prepare(card, cfg, raw):
    """The cropped and trimmed picture that every size is scaled from."""
    im = Image.open(raw).convert('RGB')
    if card.get('crop'):
        im = im.crop(tuple(card['crop']))
    if cfg.get('trim'):
        im = im.crop(trim_box(im, cfg['trim']))
    return im


def encode_small(im, deck, card, cfg, cache):
    """The grid size: tiles are about 154-184 CSS px wide. Returns the fields for the record."""
    dest = os.path.join(ROOT, 'public', 'cards', deck, card['id'] + '@s.webp')
    width, _ = encode(im, dest, cfg.get('widthSmall', 320), cfg.get('qualitySmall', 55), cfg.get('radius', 0), cache)
    return {'fileSmall': f'/cards/{deck}/{card["id"]}@s.webp', 'widthSmall': width}


def small(deck, cache):
    cfg = json.load(open(DECKS))[deck]
    manifest = json.load(open(MANIFEST))
    records = {r['id']: r for r in manifest[deck]['assets']}
    for card in cfg['cards']:
        raw = os.path.join(cache, card['id'] + os.path.splitext(card['title'])[1].lower())
        records[card['id']].update(encode_small(prepare(card, cfg, raw), deck, card, cfg, cache))
    json.dump(manifest, open(MANIFEST, 'w'), indent=1, ensure_ascii=False)
    print(deck, len(cfg['cards']), 'grid sizes built')


def build(deck, cache):
    cfg = json.load(open(DECKS))[deck]
    os.makedirs(cache, exist_ok=True)
    out_dir = os.path.join(ROOT, 'public', 'cards', deck)
    os.makedirs(out_dir, exist_ok=True)
    manifest = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    meta_path = os.path.join(cache, f'{deck}-metadata.json')
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    missing = [c['title'] for c in cfg['cards'] if c['title'] not in meta]
    if missing:
        meta.update(metadata(missing))
        json.dump(meta, open(meta_path, 'w'))
    records, failed = [], []
    for card in cfg['cards']:
        title = card['title']
        raw = os.path.join(cache, card['id'] + os.path.splitext(title)[1].lower())
        if not os.path.exists(raw):
            try:
                data = request(original_url(title))
            except urllib.error.HTTPError as e:
                failed.append((card['id'], e.code))
                continue
            open(raw, 'wb').write(data)
        im = prepare(card, cfg, raw)
        size = encode(im, os.path.join(out_dir, card['id'] + '.webp'), cfg.get('width', 420), cfg.get('quality', 72), cfg.get('radius', 0), cache)
        size2x = encode(im, os.path.join(out_dir, card['id'] + '@2x.webp'), cfg.get('width2x', 800), cfg.get('quality2x', 68), cfg.get('radius', 0), cache)
        info = meta[title]
        ext = info['extmetadata']
        get = lambda key: plain(ext.get(key, {}).get('value', ''))
        tags = [t for t in get('Categories').split('|')
                if re.match(r'(PD[- ](old|US|Art|scan)|CC-PD|CC-Zero|CC-BY)', t) and 'SDC' not in t]
        licence = get('LicenseShortName')
        record = {'id': card['id'], 'deck': deck, 'cardName': card['name'],
                  'file': f'/cards/{deck}/{card["id"]}.webp', 'file2x': f'/cards/{deck}/{card["id"]}@2x.webp',
                  'width': size[0], 'height': size[1], 'width2x': size2x[0], 'height2x': size2x[1],
                  'creator': card.get('creator') or cfg.get('creator') or get('Artist') or 'Unknown',
                  'year': card.get('year') or cfg.get('year') or get('DateTimeOriginal'),
                  'sourceUrl': info['descriptionurl'], 'sourceTitle': title,
                  'licence': licence + (f' ({", ".join(tags)})' if tags else '')}
        if get('AttributionRequired') == 'true':
            record['attribution'] = get('Attribution') or f'{record["creator"]}, {licence}, via Wikimedia Commons'
        record.update(encode_small(im, deck, card, cfg, cache))
        records.append(record)
    manifest[deck] = {'provenance': cfg['provenance'], 'assets': records}
    json.dump(manifest, open(MANIFEST, 'w'), indent=1, ensure_ascii=False)
    print(deck, len(records), 'built; failed', failed)


def ts():
    manifest = json.load(open(MANIFEST))
    j = lambda v: json.dumps(v, ensure_ascii=False)
    obj = lambda d: '{ ' + ', '.join(f'{k}: {j(v)}' for k, v in d.items()) + ' }'
    order = [d for d in json.load(open(DECKS)) if d in manifest]
    lines = ['// Generated by scripts/artwork.py from scripts/artwork-manifest.json. Do not edit by hand.', '',
             "export type ArtDeckId = 'rws' | 'marseille' | 'lenormand' | 'history';", '',
             'export interface ArtRecord {',
             '  id: string;', '  deck: ArtDeckId;', '  cardName: string;',
             '  /** Public URL of the grid-size image. */', '  file: string;',
             '  /** Public URL of the detail-size image. */', '  file2x: string;',
             '  width: number;', '  height: number;', '  width2x: number;', '  height2x: number;',
             '  /** Public URL of the smallest size, for grids of many cards. */', '  fileSmall: string;', '  widthSmall: number;',
             '  creator: string;', '  year: string;', '  sourceUrl: string;', '  sourceTitle: string;',
             '  licence: string;', '  attribution?: string;', '}', '',
             'export interface DeckProvenance {',
             '  name: string;', '  creator: string;', '  year: string;', '  edition: string;',
             '  sourceUrl: string;', '  licence: string;', '  licenceBasis: string;', '  notes: string;', '}', '',
             'export const deckProvenance: Partial<Record<ArtDeckId, DeckProvenance>> = {']
    lines += [f'  {d}: {obj(manifest[d]["provenance"])},' for d in order]
    lines += ['};', '', 'export const artwork: Record<ArtDeckId, readonly ArtRecord[]> = {']
    for d in ['rws', 'marseille', 'lenormand', 'history']:
        assets = manifest.get(d, {}).get('assets', [])
        lines.append(f'  {d}: [')
        lines += [f'    {obj(a)},' for a in assets]
        lines.append('  ],')
    lines += ['};', '',
              '/** The picture for one card, or undefined when that deck has no artwork for it. */',
              'export function artFor(deck: ArtDeckId, id: string): ArtRecord | undefined {',
              '  return artwork[deck].find((a) => a.id === id);', '}', '']
    open(os.path.join(ROOT, 'src', 'core', 'artwork.ts'), 'w').write('\n'.join(lines))


if __name__ == '__main__':
    if sys.argv[1] == 'build':
        build(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == 'small':
        small(sys.argv[2], sys.argv[3])
    ts()
