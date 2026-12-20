import heroIllustration from '../assets/hero-developer.webp';
import responsiveHeroIllustration from '../assets/hero-developer-900.webp';
import compactHeroIllustration from '../assets/hero-developer-560.webp';
import { personalInfo } from '../data/personal';

const artwork = {
  src: heroIllustration,
  srcSet: `${compactHeroIllustration} 560w, ${responsiveHeroIllustration} 900w, ${heroIllustration} 1448w`,
  sizes: '(max-width: 600px) min(82vw, 360px), (max-width: 1199px) 45vw, 530px',
  width: 1448,
  height: 1086,
  decoding: 'async'
};

// The three masks share the source image's pixel coordinates. The steam
// pivots at the rim, and the terminal includes its original orange marks.
const terminal = 'M285 260H666V589H285Z';
const steam = 'M58 756H119L137 803L146 919H58Z';
const normalize = 'scale(0.000690607735 0.000920810313)';
const flightPath = 'M18 87 C49 103 107 94 101 65 C94 40 65 55 80 70 S160 74 231 22 C264 -3 195 4 138 25 S-12 72 18 87 Z';

export default function HeroArtwork() {
  return (
    <div className="hero-artwork">
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="hero-portrait" clipPathUnits="objectBoundingBox">
            <path transform={normalize} clipRule="evenodd" d={`M0 0H1448V1086H0Z ${terminal} ${steam}`} />
          </clipPath>
          <clipPath id="hero-terminal" clipPathUnits="objectBoundingBox">
            <path transform={normalize} d={terminal} />
          </clipPath>
          <clipPath id="hero-steam" clipPathUnits="objectBoundingBox">
            <path transform={normalize} d={steam} />
          </clipPath>
        </defs>
      </svg>
      <div className="hero-art-shadow">
        <img {...artwork} className="hero-art" fetchPriority="high"
          alt={`Original comic-style illustration of ${personalInfo.displayName} working at a laptop in an electric blue hoodie`} />
      </div>
      <img {...artwork} className="hero-art-layer terminal-layer" alt="" aria-hidden="true" />
      <img {...artwork} className="hero-art-layer steam-layer" alt="" aria-hidden="true" />
      <svg className="art-airspace" viewBox="0 0 560 420" aria-hidden="true" focusable="false">
        <path className="flight-trace" d={flightPath} />
        <g className="paper-plane" style={{ offsetPath: `path('${flightPath}')` }}>
          <path fill="#a0e5da" stroke="#334c57" strokeWidth="1.4" strokeLinejoin="round" d="M-12 -8 L15 0 L-11 8 L-5 1 Z" />
          <path fill="#e6fff2" d="M-12 -8 L15 0 L-5 1 Z" />
          <path fill="#65a6a6" d="M-5 1 L15 0 L-8 5 Z" />
        </g>
        <g className="air-symbols" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
          <path d="M48 150 l-5 5 5 5 m12 -10 5 5 -5 5 m-4 -12 -4 14" />
          <path d="M483 49 h-3 v5 l-3 3 3 3 v5 h3 m5 -16 h3 v5 l3 3 -3 3 v5 h-3" />
        </g>
      </svg>
      <svg className="terminal-code" viewBox="0 0 560 420" aria-hidden="true" focusable="false">
        <g transform="rotate(2 157 169)" fill="#92ecd7">
          <path className="terminal-command" d="M157 166h8v2h-8z m10 0h5v2h-5z m9 0h10v2h-10z" />
          <path className="terminal-caret" d="M157 164h2v5h-2z" />
        </g>
      </svg>
    </div>
  );
}
