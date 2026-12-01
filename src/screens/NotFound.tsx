import { Icon } from '../components/Icon';
import { ArtDefs, MachineArt, type PartMark } from '../machine/art';
import { Bubble } from '../machine/Pieces';

const ALL_ON: PartMark[] = ['done', 'done', 'done', 'done', 'done'];

/** Shown for any address that is not a page. The art is the last machine of the game, The Core, with every part running:
 *  the one place in the app where something is awake and nothing is here. */
export function NotFoundScreen({ path }: { path: string }) {
  return (
    <div className="machine notfound">
      <ArtDefs />
      <div className="page-title">
        <div className="eyebrow">Error 404</div>
        <h1>Nothing runs here.</h1>
        <p>The Core is awake, but this address leads to no machine.</p>
      </div>
      <div className="card mc-stage awake nf-stage">
        <MachineArt id="core" marks={ALL_ON} label="The Core, every part running" />
        <div className="mc-stage-foot"><span>SIGNAL LOST</span><span className="nf-path">{path.length > 28 ? `${path.slice(0, 27)}…` : path}</span></div>
      </div>
      <Bubble icon="search" text="Wrong tunnel." />
      <div className="stack nf-actions">
        <a className="btn primary" href="/">Back to your descent <Icon name="arrow" size={17} /></a>
        <a className="btn ghost" href="/machine"><Icon name="gear" size={16} /> The Sunken Works</a>
      </div>
    </div>
  );
}
