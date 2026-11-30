import { useCallback, useEffect, useRef, useState } from 'react';
import { hero } from '../../data/portfolio';
import { randomQuote } from '../../data/quotes';
import { useGame } from '../../game/GameContext';
import { sessionFlag, setSessionFlag } from '../../game/storage';

const SESSION_KEY = 'arcadeStarted';
const DARKEN_MS = 480; // everything but the name fades to black
const GLIDE_MS = 950; // the name glides into the page heading while the page fades in
const ENTER_MS = 2600; // rails and hero details settle

// Plays the page entrance (rails slide in, name rises letter by letter).
function playEntrance() {
  const b = document.body;
  b.classList.remove('pre-enter');
  b.classList.add('entering');
  setTimeout(() => b.classList.remove('entering'), ENTER_MS);
}

// "Insert coin" title screen, shown once per browser session.
export default function StartScreen() {
  const { actions } = useGame();
  const [phase, setPhase] = useState(() => (sessionFlag(SESSION_KEY) ? 'done' : 'idle'));
  const startedRef = useRef(false);
  const [quote] = useState(randomQuote);
  const buttonRef = useRef(null);
  const nameRef = useRef(null);

  // The name is the anchor: it never disappears. Everything else goes dark,
  // then the name glides into the page heading as the page fades in.
  const begin = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    setSessionFlag(SESSION_KEY);
    actions.start();
    window.scrollTo(0, 0);
    document.body.classList.add('hide-hero-name');
    setPhase('darken');
    setTimeout(() => {
      const name = nameRef.current;
      const target = document.querySelector('.sectionMainHeader .hero-letters');
      if (name && target) {
        const a = name.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const scale = b.width / a.width;
        name.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${scale})`;
      }
      setPhase('reveal');
      playEntrance();
    }, DARKEN_MS);
    setTimeout(() => {
      document.body.classList.remove('hide-hero-name');
      setPhase('done');
    }, DARKEN_MS + GLIDE_MS);
  }, [actions]);

  // Skipped this visit (already started earlier): still play the entrance.
  useEffect(() => {
    if (phase === 'done' && !startedRef.current) playEntrance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== 'idle') return undefined;
    document.body.classList.add('no-scroll', 'pre-enter');
    buttonRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      begin();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
    };
  }, [phase, begin]);

  if (phase === 'done') return null;

  return (
    <div
      className={`start-screen ${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="Start screen"
      onClick={begin}
    >
      <div className="start-inner">
        <p className="start-kicker">Portfolio · Stage select</p>
        <h2 className="start-name" ref={nameRef}>{hero.name}</h2>
        <p className="start-sub">{hero.subtitle}</p>
        <button
          ref={buttonRef}
          type="button"
          className="start-button"
          onClick={(e) => {
            e.stopPropagation();
            begin();
          }}
        >
          ► Press start
        </button>
        <p className="start-coin">
          Insert coin <span aria-hidden="true">·</span> Credit {phase === 'idle' ? '00' : '01'}
        </p>
        <p className="start-hint">Click or press any key</p>
        <p className="start-quote">“{quote.text}”</p>
      </div>
    </div>
  );
}
