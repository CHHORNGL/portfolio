import { Folder } from 'lucide-react';

// Original cover illustrations. The printed sheet, tab and pocket can move
// independently without moving a link's focus or pointer target.
function Shoe() {
  return (
    <g transform="rotate(-9 140 80)">
      <path className="drawing-shadow" d="M46 122h184l-18 8H59z" />
      <path className="drawing-light" d="M47 89l9-28 13 4 13 12 19-2 17-13-4-16 11-4 32 26 27 13 29 9q18 5 21 17l-6 9H61q-19 0-19-12z" />
      <path className="drawing-mid" d="M47 91l10-26 11 4 10 16 37-4-17 13-36 5zM138 64l14 9-36 26-16-1z" />
      <path className="drawing-paper" d="M43 101q24 9 52 5l38-4q40 8 99 0l2 9q-10 9-34 9H66q-22 0-24-10z" />
      <path d="M48 111q21 7 53 3m30-4q51 8 96-1M119 60l13-5m-7 10 15-5m-7 12 15-6m-7 12 16-6m-5 11 15-7M171 86l23 8m6 1 8 2" />
      <path className="drawing-mid" d="M55 61l-1-13 6-3 8 20z" />
    </g>
  );
}

function Servers() {
  return (
    <g>
      <path className="drawing-track" d="M30 118h39l19-12h29m65-13h19l19-16h38M58 61h21l30 18m67 32 17 15h33" />
      {[0, 1, 2].map((n) => (
        <g key={n} transform={`translate(0 ${-n * 20})`}>
          <path className="drawing-mid" d="M83 97l56-22 61 20v13l-58 25-59-22z" />
          <path className="drawing-light" d="M83 97l56-23 61 21-58 24z" />
          <path d="M142 119v14m-48-27 18 6m48 6 6-2m6-2 6-2" />
        </g>
      ))}
      <path d="M116 56l23-9 26 9-23 9z" />
      <path className="drawing-light" d="M25 118l5-3 5 3-5 3zM252 78l5-3 5 3-5 3zM223 126l5-3 5 3-5 3z" />
    </g>
  );
}

function Sprout() {
  return (
    <g>
      <path className="drawing-mid" d="M74 106l62-28 65 25v8l-64 29-63-26z" />
      <path className="drawing-light" d="M74 106l62-29 65 26-65 30z" />
      <path d="M136 111V77q-6-16-24-25m24 33q9-22 29-34" />
      <path className="drawing-mid" d="M135 78q-37 1-45-43 40 0 45 43z" />
      <path className="drawing-light" d="M137 81q2-49 51-56-4 43-51 56z" />
      <path d="M104 48l31 30m7-3 33-37m-49 79 11-5 11 4" />
      <path className="drawing-track" d="M52 69h23l15 15h16m77-4h25l16-17h18M76 122H48" />
      <circle cx="48" cy="69" r="3" /><circle cx="246" cy="63" r="3" /><circle cx="44" cy="122" r="3" />
    </g>
  );
}

function Register() {
  return (
    <g>
      <g transform="rotate(11 174 75)">
        <path className="drawing-light" d="M148 27l5 3 5-3 5 3 5-3 5 3 5-3 5 3 5-3 5 3 5-3v92l-5-3-5 3-5-3-5 3-5-3-5 3-5-3-5 3-5-3-5 3z" />
        <path d="M157 43h32m-32 10h22m-22 10h14m8 0h10m-32 9h12m10 0h10m-32 14h32m-26 9h20" />
      </g>
      <path className="drawing-paper" d="M56 108q42-20 88 0v4q-8 10-42 10t-46-10z" />
      <path className="drawing-mid" d="M128 76q18-6 19 7 1 14-23 17v-7q14-1 15-10 0-4-10-1z" />
      <path className="drawing-light" d="M68 73h63l-5 26q-5 12-26 12T73 99z" />
      <ellipse className="drawing-mid" cx="99.5" cy="73" rx="31.5" ry="7" />
      <path d="M80 74q19-8 39 0m-30-17q9-7 1-16m13 15q10-9 4-21" />
    </g>
  );
}

const drawings = { mobile: Shoe, backend: Servers, ai: Sprout, web: Register };

export default function ProjectVisual({ project }) {
  const Drawing = drawings[project.categoryTag];
  return (
    <div className="folder-visual">
      <span className="folder-tab"><Folder size={13} aria-hidden="true" />{project.category}</span>
      <div className="folder-back" />
      <div className="folder-sheet" aria-hidden="true">
        <span className="print-index">{project.number}</span>
        <svg viewBox="0 0 280 155" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
          <Drawing />
        </svg>
        <span className="print-bars" />
      </div>
    </div>
  );
}
