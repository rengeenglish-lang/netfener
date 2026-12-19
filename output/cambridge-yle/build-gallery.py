"""Build the local review gallery from the final PNG files."""
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parents[2]
cards = []
for level in ("starters", "movers", "flyers"):
    for path in sorted((root / "public/images/cambridge" / level).glob("*.png")):
        label = path.stem.replace("-", " ").title()
        source = "../../" + path.relative_to(root).as_posix()
        cards.append(f'<article data-level="{level}"><a href="{source}" target="_blank"><img loading="lazy" src="{source}" alt="{escape(level.title() + ": " + label)}"></a><div><span>{level.title()}</span><h2>{escape(label)}</h2><a href="{source}" target="_blank">Open full picture ↗</a></div></article>')

html = '''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Netfener · YLE illustration review</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f4f6f3;color:#1e3029;font:16px/1.5 system-ui,sans-serif}header,main{max-width:1400px;margin:auto;padding:32px}header{padding-bottom:20px}h1{font-size:clamp(28px,4vw,44px);line-height:1.15;margin:8px 0 16px}p{max-width:720px;color:#52635b}nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:24px}button{border:1px solid #c4d1c8;border-radius:24px;background:#fff;padding:10px 20px;color:inherit;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#255b43;color:#fff;border-color:#255b43}#count{font-size:14px}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding-top:8px}article{background:white;border:1px solid #dce4dd;border-radius:16px;overflow:hidden;align-self:start}article img{width:100%;height:auto;display:block}article div{padding:16px 20px}article span{font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:#4b705b}h2{font-size:19px;margin:3px 0 8px}a{color:#255b43}article[hidden]{display:none}@media(max-width:700px){header,main{padding:20px}main{grid-template-columns:1fr}}</style>
<header><small>NETFENER · ARTWORK REVIEW</small><h1>Cambridge YLE-style illustrations</h1><p>Clear outlines, simple colours and readable exam scenes. Select a level, then open a picture to inspect its details.</p><nav aria-label="Filter pictures"><button data-filter="all" aria-pressed="true">All levels</button><button data-filter="starters" aria-pressed="false">Starters</button><button data-filter="movers" aria-pressed="false">Movers</button><button data-filter="flyers" aria-pressed="false">Flyers</button></nav><p id="count">105 image files</p></header><main>''' + "\n".join(cards) + '''</main><script>const cards=[...document.querySelectorAll('article')];document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;cards.forEach(card=>{card.hidden=button.dataset.filter!=='all'&&card.dataset.level!==button.dataset.filter;if(!card.hidden)count++});document.getElementById('count').textContent=count+' image files'}));</script></html>'''
(Path(__file__).parent / "index.html").write_text(html)
print(f"Gallery contains {len(cards)} image files")
