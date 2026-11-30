import { interests } from '../../data/portfolio';

// Hobbies as a loose drift of side quests.
export default function Interests() {
  return (
    <section id="interests" className="pixel-border" data-tab="B1 · Side Quests">
      <span className="panel-tab">B1 · Side Quests</span>
      <h2>{interests.title}</h2>
      <p className="kicker">{interests.kicker}</p>
      <ul className="quest-cloud">
        {interests.items.map((item, i) => (
          <li key={item} style={{ '--n': i }}>
            <span className="quest-mark" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
