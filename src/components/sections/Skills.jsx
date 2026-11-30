import { useRef, useState } from 'react';
import { skills } from '../../data/portfolio';
import { useGame } from '../../game/GameContext';

// Skill inventory: one tab per group; items deal in one by one.
export default function Skills() {
  const { actions } = useGame();
  const [active, setActive] = useState(skills.groups[0].id);
  const opened = useRef(new Set([skills.groups[0].id]));
  const group = skills.groups.find((g) => g.id === active);

  const open = (id) => {
    setActive(id);
    opened.current.add(id);
    if (opened.current.size === skills.groups.length) actions.wandererEvent('inventory');
  };

  return (
    <section id="skills" className="pixel-border" data-tab="B2 · Inventory">
      <span className="panel-tab">B2 · Inventory</span>
      <h2>{skills.title}</h2>
      <div className="inv-tabs" role="tablist" aria-label="Skill groups">
        {skills.groups.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            id={`inv-tab-${g.id}`}
            aria-selected={g.id === active}
            aria-controls="inv-panel"
            className={g.id === active ? 'inv-tab active' : 'inv-tab'}
            onClick={() => open(g.id)}
          >
            {g.label}
            <span className="inv-count">{g.items.length}</span>
          </button>
        ))}
      </div>
      <ul className="skill-list" id="inv-panel" role="tabpanel" aria-labelledby={`inv-tab-${active}`} key={active}>
        {group.items.map((skill, i) => (
          <li key={skill} style={{ '--n': i }}>
            {skill}
          </li>
        ))}
      </ul>
    </section>
  );
}
