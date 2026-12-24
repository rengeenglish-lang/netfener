import { pictureImage, pictureTokens } from "@/lib/cambridge-images";

/** Exact clock diagrams: listening choices must show the time encoded by the content key. */
function ClockPicture({ value }: { value: string }) {
  const code = value.codePointAt(0)! - 0x1f550;
  const hour = code % 12 + 1;
  const minute = code >= 12 ? 30 : 0;
  return (
    <svg viewBox="0 0 100 100" className="size-[1em] shrink-0" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#fdf9ed" stroke="#9b6d36" strokeWidth="5" />
      <circle cx="50" cy="50" r="41" fill="#fffdf6" stroke="#d8ba87" />
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i + 1) * Math.PI / 6;
        return <text key={i} x={50 + Math.sin(angle) * 32} y={50 - Math.cos(angle) * 32} dy=".35em" textAnchor="middle" fill="#293241" fontSize="9" fontFamily="Arial, sans-serif">{i + 1}</text>;
      })}
      <line x1="50" y1="50" x2="50" y2="27" stroke="#293241" strokeWidth="4" strokeLinecap="round" transform={`rotate(${hour * 30 + minute / 2} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="16" stroke="#293241" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${minute * 6} 50 50)`} />
      <circle cx="50" cy="50" r="3" fill="#b77731" />
    </svg>
  );
}

/** Painted local image assets shared by cards, stories, word banks and positioned scenes.
 * Exact crop bounds avoid neighbouring artwork. Answer words are never accessible image names.
 */
export function Illustration({ value, className = "" }: { value: string; className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center align-middle ${className}`} aria-hidden="true">
      {pictureTokens(value).map((token, index) => {
        const code = token.codePointAt(0)!;
        if (code >= 0x1f550 && code <= 0x1f567) return <ClockPicture key={index} value={token} />;
        const image = pictureImage(token);
        if (!image) return null;
        const rect = image.rect;
        const width = rect?.w ?? 156.75;
        const height = rect?.h ?? 156.75;
        const edge = Math.max(width, height);
        return (
          <span key={index} className="inline-flex size-[1em] shrink-0 items-center justify-center">
            <span className="inline-block bg-no-repeat" style={{
              width: `${width / edge * 100}%`, height: `${height / edge * 100}%`,
              backgroundImage: `url(/images/cambridge/sheet-${image.sheet}.webp)`,
              backgroundSize: rect ? `${rect.sheetWidth / width * 100}% ${rect.sheetHeight / height * 100}%` : "800% 800%",
              backgroundPosition: rect ? `${rect.x / (rect.sheetWidth - width) * 100}% ${rect.y / (rect.sheetHeight - height) * 100}%` : `${(image.cell % 8) * 100 / 7}% ${Math.floor(image.cell / 8) * 100 / 7}%`,
              mixBlendMode: "multiply",
            }} />
          </span>
        );
      })}
    </span>
  );
}
