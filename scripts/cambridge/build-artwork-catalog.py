"""Regenerate the typed artwork catalog from reviewed PNG assets and saved prompts."""
from pathlib import Path
import json, struct
root = Path(__file__).resolve().parents[2]
assets = root / 'public/images/cambridge/starters'
spec = json.loads((root / 'scripts/cambridge/illustration-prompts.json').read_text())
generic = json.loads((root / 'scripts/cambridge/reused-artwork.json').read_text())
def art(name, alt, columns=1, rows=1, index=0):
    data = (assets / (name + '.png')).read_bytes()
    width, height = struct.unpack('>II', data[16:24])
    result = dict(src='/images/cambridge/starters/' + name + '.png', alt=alt, width=width, height=height)
    if rows > 1 or columns > 1: result['frame'] = dict(columns=columns, rows=rows, index=index)
    return result
for i, item in enumerate(spec['extras']):
    generic[item['key']] = art(f'shared-atlas-{i//30+1}', item['subject'], 5, 6, i%30)
generic['🥾'] = art('boots-pair', 'A pair of boots')
words = {w:art(f'bank-atlas-{i//30+1}', w, 5, 6, i%30) for i,w in enumerate(spec['bankWords'])}
descriptions = json.loads((root/'scripts/cambridge/scene-descriptions.json').read_text())
words['fly'] = art('bird-flying', 'A bird flying')
scenes = {str(n): [art(f'test{n}-scenes', descriptions[str(n)][i], 1, 2, i) for i in range(2)] for n in range(5,26)}
result = 'import type { Artwork } from "./types";\n'
for name,value,type_ in [('pictures',generic,'Record<string, Artwork>'),('words',words,'Record<string, Artwork>'),('scenes',scenes,'Record<string, Artwork[]>')]:
    result += 'const '+name+': '+type_+' = '+json.dumps(value,ensure_ascii=False,indent=2)+';\n'
result += '''
export function startersPicture(key: string): Artwork {
  const picture = pictures[key];
  if (!picture) throw new Error(`Missing Starters picture: ${key}`);
  return picture;
}
export function startersWord(word: string): Artwork {
  const picture = words[word];
  if (!picture) throw new Error(`Missing Starters word: ${word}`);
  return picture;
}
export function startersScene(test: number, panel: number): Artwork {
  const scene = scenes[test]?.[panel];
  if (!scene) throw new Error(`Missing Starters scene: ${test}/${panel}`);
  return scene;
}
'''
(root/'content/cambridge-tests/starters-complete-artwork.ts').write_text(result)
