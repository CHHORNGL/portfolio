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
    </div>
  );
}
