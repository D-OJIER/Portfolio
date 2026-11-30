import { useEffect, useRef } from 'react';
import LeftRail from './components/layout/LeftRail';
import RightRail from './components/layout/RightRail';
import Floor from './components/layout/Floor';
import FloorAnchor from './components/layout/FloorAnchor';
import Roamer from './components/Roamer';
import Villains from './components/Villains';
import Interests from './components/sections/Interests';
import OffDuty from './components/sections/OffDuty';
import Clouds from './components/Clouds';
import CustomCursor from './components/CustomCursor';
import Hero from './components/sections/Hero';
import Profile from './components/sections/Profile';
import Education from './components/sections/Education';
import Skills from './components/sections/Skills';
import Projects from './components/sections/Projects';
import Contact from './components/sections/Contact';
import StartScreen from './components/arcade/StartScreen';
import Toasts from './components/arcade/Toasts';
import AchievementsPanel from './components/arcade/AchievementsPanel';
import FxLayer from './components/arcade/FxLayer';
import CrtOverlay from './components/arcade/CrtOverlay';
import Soapstone from './components/quotes/Soapstone';
import Whisper from './components/quotes/Whisper';
import { useTheme } from './hooks/useTheme';
import { useKonami } from './hooks/useKonami';
import { useSectionTracking } from './hooks/useInView';
import { useGame } from './game/GameContext';
import { SECTION_IDS } from './game/achievements';

export default function App() {
  const [appearance, applyTheme] = useTheme();
  const { actions } = useGame();

  // Achievements for trying themes and switching light/dark.
  const previous = useRef(appearance);
  useEffect(() => {
    const prev = previous.current;
    previous.current = appearance;
    actions.recordTheme(appearance.theme);
    if (prev.isDark !== appearance.isDark) actions.recordModeSwitch();
  }, [appearance, actions]);

  useSectionTracking(SECTION_IDS, actions.sectionSeen);

  useKonami(() => {
    actions.cheat();
    applyTheme('synth', appearance.isDark);
  });

  return (
    <>
      <LeftRail appearance={appearance} applyTheme={applyTheme} />
      <RightRail />

      <Clouds theme={appearance.theme} />
      <div className="abyss" aria-hidden="true" />
      <FloorAnchor />

      <main id="mainContent" className="descent">
        <div className="floors theTopics">
          <Floor id="surface">
            <Hero />
            <Soapstone slot="after-hero" />
          </Floor>
          <Floor id="wanderer">
            <Profile />
            <Interests />
            <Soapstone slot="after-profile" />
          </Floor>
          <Floor id="forge">
            <Skills />
            <Soapstone slot="after-expertise" />
          </Floor>
          <Floor id="archive">
            <Education />
            <Soapstone slot="after-columns" />
          </Floor>
          <Floor id="quests">
            <Projects />
            <Soapstone slot="after-projects" />
          </Floor>
          <Floor id="camp">
            <OffDuty />
          </Floor>
          <Floor id="summon">
            <Contact />
          </Floor>
        </div>
      </main>

      <Villains />
      <Roamer />
      <Whisper />
      <FxLayer />
      <Toasts />
      <AchievementsPanel />
      <StartScreen />
      <CrtOverlay />
      <CustomCursor />
    </>
  );
}
