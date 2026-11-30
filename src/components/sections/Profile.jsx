import { profile } from '../../data/portfolio';

export default function Profile() {
  return (
    <section id="profile" className="pixel-border" data-tab="B1 · Profile">
      <span className="panel-tab">B1 · Profile</span>
      <h2>{profile.title}</h2>
      <p>{profile.text}</p>
    </section>
  );
}
