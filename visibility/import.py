"""Build a compact, reproducible panel from High Salience's CC BY 4.0 CSVs."""
import csv
import hashlib
import io
import json
import sys
from pathlib import Path
from urllib.request import urlopen

SOURCE = 'https://huggingface.co/datasets/highsalience/chatgpt-software-recommendations'
REV = '06f9755d9916ec7c9a12ca902c1d0bb6fd1882ba'
CHECKS = {
    'brands': '6f8b86f710c87b0a352c7baee47c34d20867804c8b92f8b01d6c0228c6e2781c',
    'citations': '867662e4f4658a8a3475fa1b8dfdcbba02bd9288c5628b182c1e30488b3ea660',
    'mentions': '690f189a9e646aaec2df89c1225c9661c47aa77e025893c72da41a24844310fd',
    'queries': '7ca34ffc86595e51a03117945366aa815fd13965a6f90403257359030a06180c',
    'teardowns': '4ec8d65b052ecae0a0b944cff059199e64664e0bb46717414def2072f4ece373',
}


def rows(name):
    if len(sys.argv) > 1:
        raw = (Path(sys.argv[1]) / (name + '.csv')).read_bytes()
    else:
        with urlopen(f'{SOURCE}/resolve/{REV}/{name}.csv', timeout=45) as response:
            raw = response.read()
    if hashlib.sha256(raw).hexdigest() != CHECKS[name]:
        raise ValueError(f'Unexpected snapshot: {name}')
    return csv.DictReader(io.StringIO(raw.decode('utf-8-sig')))


def index(row):
    return (int(row['teardown']) - 1) * 100 + int(row['id'][1:]) - 1


def build():
    groups = [{'name': t['category'], 'date': t['collected'], 'page': t['page']}
              for t in rows('teardowns')]
    questions = [None] * (100 * len(groups))
    for q in rows('queries'):
        questions[index(q)] = q['query']
    assert all(questions)
    brands = {}
    for b in rows('brands'):
        group = int(b['teardown']) - 1
        brands[group, b['brand']] = dict(group=group, name=b['brand'],
            aliases=b['aliases'].split(';'), domains=b['domain'].split(';'),
            mentions=[], recommendations=[], passing=[])
    for r in rows('mentions'):
        b = brands[int(r['teardown']) - 1, r['brand']]
        kind = r['mention_type']
        if kind in ('recommended', 'listed'):
            b['mentions'].append(index(r))
            if kind == 'recommended':
                b['recommendations'].append(index(r))
        elif kind == 'passing':
            b['passing'].append(index(r))
    citations = {}
    for c in rows('citations'):
        citations.setdefault(c['domain'], set()).add(index(c))
    for group, g in enumerate(groups):
        g['brands'] = sorted((b for b in brands.values() if b['group'] == group),
                             key=lambda b: (-len(b['mentions']), b['name']))
    return dict(source=f'{SOURCE}/tree/{REV}', groups=groups, questions=questions,
                citations={k: sorted(v) for k, v in sorted(citations.items())})


if __name__ == '__main__':
    data = json.dumps(build(), ensure_ascii=False, separators=(',', ':'))
    Path(__file__).with_name('panel.json').write_text(data + '\n')
