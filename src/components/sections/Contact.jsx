import { useRef, useState } from 'react';
import { contact, hero } from '../../data/portfolio';
import { useGame } from '../../game/GameContext';
import { playSound } from '../../game/sound';
import Icon from '../Icon';

const EMAIL = contact.lines.find((l) => l.icon === 'mail')?.text ?? '';

// Contact as a physical calling card: it tilts towards the cursor and flips
// to show the details. The email is the one big, obvious action.
export default function Contact() {
  const { actions } = useGame();
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef(null);

  const flip = () => {
    setFlipped((f) => !f);
    playSound('click');
    actions.contactClick();
  };

  const tilt = (e) => {
    const card = cardRef.current;
    if (!card || e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    card.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
    card.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const untilt = () => {
    cardRef.current?.style.setProperty('--rx', '0deg');
    cardRef.current?.style.setProperty('--ry', '0deg');
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      actions.contactClick();
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };

  const stop = (e) => e.stopPropagation();

  return (
    <section id="contact" className="pixel-border calling" data-tab="B6 · Summon">
      <span className="panel-tab">B6 · Summon</span>

      <div className="calling-copy">
        <h2>
          Have a quest?
          <br />
          <em>Let&apos;s talk.</em>
        </h2>
        <p className="calling-lede">The fastest way to reach me is email. I usually reply within a day.</p>
        <a className="calling-mail" href={`mailto:${EMAIL}`} onClick={actions.contactClick}>
          {EMAIL}
        </a>
        <div className="calling-actions">
          <button type="button" className="pixel-button" onClick={copyEmail}>
            {copied ? '✓ Copied' : 'Copy email'}
          </button>
          <button type="button" className="calling-flip-hint" onClick={flip}>
            {flipped ? '↺ Turn the card back' : '↻ Turn the card over'}
          </button>
        </div>
      </div>

      <div className="calling-stage" onPointerMove={tilt} onPointerLeave={untilt}>
        <div
          ref={cardRef}
          className={flipped ? 'calling-card flipped' : 'calling-card'}
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={flipped ? 'Calling card, back. Activate to turn over.' : 'Calling card, front. Activate to turn over.'}
          onClick={flip}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip())}
        >
          <div className="card-face card-front">
            <span className="card-mono" aria-hidden="true">
              A.
            </span>
            <div className="card-name">
              <strong>{hero.name}</strong>
              <span>{hero.subtitle}</span>
            </div>
            <span className="card-city">Chennai · India</span>
            <span className="card-shine" aria-hidden="true" />
          </div>
          <div className="card-face card-back">
            <ul>
              {contact.lines.map((line) => (
                <li key={line.text}>
                  <Icon name={line.icon} size={12} className="contact-icon" />
                  {line.href ? (
                    <a href={line.href} onClick={stop}>
                      {line.text}
                    </a>
                  ) : (
                    <span>{line.text}</span>
                  )}
                </li>
              ))}
              {contact.socials.map((s) => (
                <li key={s.label}>
                  <Icon name="arrow" size={11} className="contact-icon" />
                  <a
                    href={s.href}
                    onClick={stop}
                    {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <span className="card-sign" aria-hidden="true">
              Alfred
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
