"""Writes assets/chapter-cam.json, the fixed drawing of the chapter's cam that the Experiment turns under the follower.

The outline is not computed here. It is copied from the reference values of Translating cam profiles (fixture C03-F40,
written by that topic's reference script), in the cam's own frame, one point for every whole degree. No application model
is used, and C02 takes no runtime edge to C03: only this file of numbers.

Run from the topic folder:  py -3.11 -B reference/make_chapter_cam.py
"""
import json
import math
from pathlib import Path

TOPIC = Path(__file__).resolve().parents[1]
SOURCE = TOPIC.parent / 'C03-translating-cam-profiles' / 'draft' / 'fixtures.json'


def main():
    case = next(f for f in json.loads(SOURCE.read_text(encoding='utf-8'))['fixtures'] if f['id'] == 'C03-F40')
    program, given = case['inputs']['program'], case['inputs']
    mm = lambda metres: round(1000 * metres, 4)
    deg = lambda rad: round(math.degrees(rad), 6)
    assert given['follower'] == 'roller' and given['offset'] == 0
    out = {
        'source': 'Translating cam profiles, fixture C03-F40 (its reference script), cam frame, millimetres, one point per whole degree',
        'program': {'liftMm': mm(program['lift']), 'riseDeg': deg(program['riseAngle']), 'topDeg': deg(program['topDwell']),
                    'returnDeg': deg(program['returnAngle']), 'riseLaw': program['riseLaw'], 'returnLaw': program['returnLaw']},
        'baseMm': mm(given['baseRadius']),
        'rollerMm': mm(given['rollerRadius']),
        'outlineMm': [[mm(x), mm(y)] for x, y in case['expected']['points']],
    }
    (TOPIC / 'assets' / 'chapter-cam.json').write_text(json.dumps(out, separators=(',', ':')) + '\n', encoding='utf-8')
    print('points', len(out['outlineMm']), out['program'])


if __name__ == '__main__':
    main()
