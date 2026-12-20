import { useRef } from 'react';
import { Folder } from 'lucide-react';
import Clawd from './Clawd';
import { segment } from '../utils/sceneClock';

export default function WorkshopLink({ onNavigate }) {
  const rider = useRef(null);
  function pose(seconds) {
    const t = seconds % 16;
    const travel = segment(t, 3, 5) - segment(t, 9, 11);
    const jump = Math.sin(Math.PI * segment(t, 12, 12.8));
    rider.current.style.transform = 'translateY(' + (-5 * travel - 6 * jump).toFixed(1) + 'px)';
    if ((t >= 3 && t < 5) || (t >= 9 && t < 11)) return { action: 'climb' };
    if (t >= 12 && t < 12.8) return { action: 'jump' };
    return { action: t >= 5.8 && t < 7.3 ? 'wave' : 'idle' };
  }
  return <a className="workshop-link" href="#projects" onClick={onNavigate} aria-label="Open the project workshop">
    <span className="workshop-link-rider" ref={rider}><Clawd variant="side" pose={pose} /></span>
    <Folder aria-hidden="true" />
    <span className="workshop-link-tip" aria-hidden="true">Project workshop</span>
  </a>;
}
