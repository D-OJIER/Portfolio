import { logo } from '../../data/portfolio';
import { useGame } from '../../game/GameContext';
import ThemePicker from '../ThemePicker';
import DepthMap from './DepthMap';

// Left side of the frame (top bar on phones): logo, depth map, theme.
export default function LeftRail({ appearance, applyTheme }) {
  const { actions } = useGame();
  return (
    <header id="mainHeader" className="rail rail-left">
      <a
        href="#"
        className="logo"
        onClick={(e) => {
          e.preventDefault();
          actions.logoClick();
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        }}
      >
        <span className="logo-full">{logo}</span>
        <span className="logo-short" aria-hidden="true">
          A.
        </span>
        <span className="logo-tag" aria-hidden="true">
          P1
        </span>
      </a>
      <nav className="main-nav" aria-label="Floors">
        <DepthMap />
      </nav>
      <ThemePicker appearance={appearance} applyTheme={applyTheme} />
    </header>
  );
}
