import { hero } from '../../data/portfolio';
import { scrollToFloor } from '../../hooks/useDescent';

export default function Hero() {
  return (
    <div className="sectionMainHeader">
      <p className="hero-kicker">{hero.kicker}</p>
      {/* Letters are separate spans so the wanderer can step on them. */}
      <h1>
        <span className="visually-hidden">{hero.name}</span>
        <span className="hero-letters" aria-hidden="true">
          {hero.name.split(' ').map((word, w, words) => (
            <span className="hero-word" key={w}>
              {[...word].map((ch, i) => (
                <span
                  className="hero-letter"
                  key={i}
                  style={{ '--i': words.slice(0, w).join('').length + i }}
                >
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </span>
      </h1>
      <p className="h1_sub">
        {hero.subtitle}
        <span className="caret" aria-hidden="true">_</span>
      </p>
      <button type="button" className="pixel-button descend-btn" onClick={() => scrollToFloor('wanderer')}>
        ▼ Begin descent
      </button>
    </div>
  );
}
