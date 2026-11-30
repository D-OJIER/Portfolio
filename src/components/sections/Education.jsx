import { useRef } from 'react';
import { education } from '../../data/portfolio';
import { useInView } from '../../hooks/useInView';

// A short timeline: the path lights up from school to now.
export default function Education() {
  const ref = useRef(null);
  const inView = useInView(ref, 0.4);
  return (
    <section id="education" className="pixel-border" data-tab="B3 · Lore" ref={ref}>
      <span className="panel-tab">B3 · Lore</span>
      <h2>{education.title}</h2>
      <p className="kicker">{education.kicker}</p>
      <ol className={inView ? 'timeline lit' : 'timeline'}>
        {education.items.map((item, i) => (
          <li key={item.school} className={item.now ? 'tl-node now' : 'tl-node'} style={{ '--n': i }}>
            <span className="tl-year">{item.year}</span>
            <span className="tl-pip" aria-hidden="true" />
            <div className="edu-item">
              <h3>{item.school}</h3>
              <p>{item.details}</p>
              <p className="tl-note">{item.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
