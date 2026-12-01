import { Icon, type IconName } from '../components/Icon';

/** Mote: a small salvage robot with a glowing lure, like the plankton the app is named for. It marks where you are in the Works. */
export function Mote({ size = 30, lit = true }: { size?: number; lit?: boolean }) {
  return (
    <svg className={`mote${lit ? ' lit' : ''}`} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M22 14c0-6 4-9 10-9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle className="lure" cx="32" cy="5" r="2.6" />
      <rect x="11" y="14" width="22" height="16" rx="6" fill="var(--void)" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="19" cy="22" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.3" /><circle className="eye" cx="19" cy="22" r="1.2" />
      <path d="M16 30v5M28 30v5M13 35h6M25 35h6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Machinarium never wrote its story, it drew thoughts. Each part has one: a pictogram in a thought bubble and a few words. */
export function Bubble({ icon, text }: { icon: IconName; text: string }) {
  return (
    <div className="mc-bubble" role="note">
      <span className="mc-pic"><Icon name={icon} size={22} /></span>
      <span className="mc-say">{text}</span>
    </div>
  );
}
