"""Validate the public files offline. Run with Python 3.9 or later."""
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parent

def read(file):
    with (root / file).open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))

def sha(data):
    return hashlib.sha256(data).hexdigest()

def main():
    if not __debug__:
        raise SystemExit("Run without optimization to enable checks.")
    for line in (root / 'SHA256SUMS.txt').read_text().splitlines():
        digest, name = line.split('  ', 1)
        assert sha((root / name).read_bytes()) == digest, name
    rows = read('notices.csv')
    with (root / 'notices.jsonl').open(encoding='utf-8') as f:
        assert rows == [json.loads(line) for line in f]
    db = {r['id']:r for r in rows}
    assert len(rows) == len(db) == len({r['text_sha256'] for r in rows}) == 3067
    assert all(r['source_url'].startswith('https://') for r in rows)
    assert len({r['source'] for r in rows}) == 57
    assert len({r['year'] for r in rows}) == 73
    assert sum(int(r['known_bundle']) for r in rows) == 497
    assert sum(int(r['public_edit']) for r in rows) == 135
    for r in rows:
        assert r['year'] == r['date'][:4]
        assert sha(r['text'].encode()) == r['text_sha256'], r['id']
        assert ' '.join(r['field_evidence'].split()) in ' '.join(r['text'].split())
    assert Counter(r['scope'] for r in rows) == {'Focus':584, 'Allied':209, 'Option':181, '':2093}
    coverage = read('coverage.csv')
    assert [int(c['year']) for c in coverage] == list(range(1879,2027))
    for c in coverage:
        g = [r for r in rows if r['year']==c['year']]
        assert len(g) == int(c['notices'])
        assert len({r['source'] for r in g}) == int(c['sources'])
        assert sum(int(r['known_bundle']) for r in g) == int(c['known_bundles'])
        assert sum(bool(r['scope']) for r in g) == int(c['field_coded'])
        assert sum(r['scope']=='Focus' for r in g) == int(c['focus'])
    sample = read('publication.csv')
    assert {r['id'] for r in sample} == {r['id'] for r in rows if r['source']=='MLA' and
        r['field']=='English education' and r['scope']=='Focus' and r['known_bundle']=='0'
        and '1966' <= r['year'] <= '1970'}
    assert Counter(r['publication_wording'] for r in sample) == {'desired':38,'required':4,'neither phrase':18}
    assert sum(int(r['rank_limited']) for r in sample)==1
    notes = read('passages.csv')
    assert len(notes)==27
    for r in notes+sample:
        text = db[r['id']]['text']
        if 'text' in r:
            assert r['text']==text
        if r['excerpt']:
            i = int(r.get('excerpt_start',r.get('offset_in_collapsed_text')))
            assert ' '.join(text.split())[i:i+len(r['excerpt'])]==r['excerpt']
    print('Verified 3,067 notices, 148 calendar years, 60 comparison rows and 27 passages.')

if __name__=='__main__':
    main()
