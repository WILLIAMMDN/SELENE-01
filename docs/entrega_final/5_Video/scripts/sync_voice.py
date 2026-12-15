import json
from pathlib import Path
from make_voice import LINES, tc

p = Path(__file__).resolve().parent / 'voice' / 'timeline.json'
a = json.loads(p.read_text(encoding='utf-8'))
for item, line in zip(a, LINES):
    item['start'] = line[0]
    item['end'] = item['start'] + item['duration']
p.write_text(json.dumps(a, ensure_ascii=False, indent=2), encoding='utf-8')
(p.parent / 'English.srt').write_text(
    ''.join(f"{i+1}\n{tc(x['start'])} --> {tc(min(x['end']+.2,180))}\n{x['en']}\n\n" for i, x in enumerate(a)),
    encoding='utf-8',
)
