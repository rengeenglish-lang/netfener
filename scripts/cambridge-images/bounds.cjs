/* eslint-disable @typescript-eslint/no-require-imports -- a plain Node (CommonJS) helper script for generating images */
const sharp = require('sharp');
const fs = require('fs');
// Locate the whitespace between painted rows/columns. Generated sheets use visual spacing,
// so equal numerical eighths can include part of a neighbouring subject.
function cuts(projection, count = 8) {
  const n = projection.length;
  const out = [0];
  for (let i = 1; i < count; i++) {
    const expected = n * i / count;
    const lo = Math.max(out.at(-1) + Math.floor(n * 0.055), Math.floor(expected - n * 0.065));
    const hi = Math.min(n - Math.floor(n * 0.055) * (count - i), Math.ceil(expected + n * 0.065));
    let best = lo, cost = Infinity;
    for (let at = lo; at <= hi; at++) {
      // Prefer real whitespace, using distance only to break similarly clean gaps.
      const ink = projection.slice(Math.max(0, at - 1), Math.min(n, at + 2)).reduce((a,b) => a+b, 0) / 3;
      const score = ink + Math.abs(at - expected) * 0.015;
      if (score < cost) { best = at; cost = score; }
    }
    out.push(best);
  }
  out.push(n);
  return out;
}
// Trim empty margins and tiny disconnected fragments at a cell edge (e.g. a neighbour's foot).
function subjectBounds(x0,y0,x1,y1,ink) {
  const w=x1-x0,h=y1-y0,seen=new Uint8Array(w*h), components=[];
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const start=y*w+x;
    if(seen[start] || !ink(x0+x,y0+y)) continue;
    const queue=[start];seen[start]=1;
    let minX=x,maxX=x,minY=y,maxY=y;
    for(let at=0;at<queue.length;at++) {
      const k=queue[at],cx=k%w,cy=Math.floor(k/w);
      minX=Math.min(minX,cx);maxX=Math.max(maxX,cx);minY=Math.min(minY,cy);maxY=Math.max(maxY,cy);
      for(const [nx,ny] of [[cx-1,cy],[cx+1,cy],[cx,cy-1],[cx,cy+1]]) {
        if(nx<0||nx>=w||ny<0||ny>=h) continue;
        const next=ny*w+nx;
        if(!seen[next] && ink(x0+nx,y0+ny)) { seen[next]=1;queue.push(next); }
      }
    }
    components.push({area:queue.length,minX,maxX,minY,maxY});
  }
  const largest=Math.max(0,...components.map(c=>c.area));
  const keep=components.filter(c=>c.area>=Math.max(12,largest*0.035));
  if(!keep.length) return {x:x0,y:y0,w,h};
  const left=Math.max(0,Math.min(...keep.map(c=>c.minX))-2);
  const right=Math.min(w,Math.max(...keep.map(c=>c.maxX))+3);
  const top=Math.max(0,Math.min(...keep.map(c=>c.minY))-2);
  const bottom=Math.min(h,Math.max(...keep.map(c=>c.maxY))+3);
  return {x:x0+left,y:y0+top,w:right-left,h:bottom-top};
}
(async () => {
  const path = 'public/images/cambridge/catalog.json';
  const catalog = JSON.parse(fs.readFileSync(path, 'utf8'));
  for (const sheet of [...new Set(catalog.map(e=>e.sheet))]) {
    const file = `public/images/cambridge/sheet-${sheet}.webp`;
    if (!fs.existsSync(file)) continue;
    const {data, info} = await sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const {width:w,height:h,channels:c} = info;
    const ink = (x,y) => {
      const k=(y*w+x)*c;
      return Math.min(data[k],data[k+1],data[k+2]) < 225 ? 1 : 0;
    };
    const rows=Array.from({length:h},(_,y)=>{let n=0;for(let x=0;x<w;x++) n+=ink(x,y);return n;});
    const rowCount = sheet === 8 ? 7 : 8;
    const ys=sheet === 11 ? [0,187,385,578,740,900,1060,1220,h] : cuts(rows, rowCount);
    const rectangles=[];
    for(let row=0;row<rowCount;row++) {
      const y0=ys[row],y1=ys[row+1];
      const cols=Array.from({length:w},(_,x)=>{let n=0;for(let y=y0;y<y1;y++) n+=ink(x,y);return n;});
      const xs=cuts(cols);
      for(let col=0;col<8;col++) {
        const x0=xs[col],x1=xs[col+1];
        rectangles.push({...subjectBounds(x0+1,y0+1,x1-1,y1-1,ink),sheetWidth:w,sheetHeight:h});
      }
    }
    for(const entry of catalog.filter(e=>e.sheet===sheet)) entry.rect=rectangles[entry.cell];
    console.log(sheet,ys);
  }
  fs.writeFileSync(path,JSON.stringify(catalog,null,2)+'\n');
})();
