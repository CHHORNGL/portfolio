import React, { memo, useEffect, useLayoutEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import './App.css';
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import About from './sections/About';
import Skills from './sections/Skills';
import GitHubContributionHeatmap from './components/GitHubContributionHeatmap';
import Projects from './sections/Projects';
import Education from './sections/Education';
import CurrentlyExploring from './sections/CurrentlyExploring';
import Contact from './sections/Contact';
import Footer from './components/Footer';
import { playUiTone } from './utils/uiSound';
import { MotionPaused, reducedMotion, useMediaMatch } from './utils/motion';

const PortfolioBody = memo(function PortfolioBody() {
  return (
    <main id="main-content" className="app-content relative z-10">
      <Hero />
      <Projects />
      <About />
      <Skills />
      <GitHubContributionHeatmap />
      <Education />
      <CurrentlyExploring />
      <Contact />
    </main>
  );
});

const MemoizedFooter = memo(Footer);

function getSavedPreference(key, expectedValue) {
  try {
    return window.localStorage.getItem(key) === expectedValue;
  } catch {
    return false;
  }
}

function Portfolio({ motionPaused, systemReduced, onMotionToggle }) {
  const [isLightTheme, setIsLightTheme] = useState(() => getSavedPreference('portfolio-theme', 'light'));
  const [soundEnabled, setSoundEnabled] = useState(() => getSavedPreference('portfolio-sound', 'on'));

  useEffect(() => {
    document.documentElement.classList.toggle('light-theme', isLightTheme);
    try {
      window.localStorage.setItem('portfolio-theme', isLightTheme ? 'light' : 'dark');
    } catch {
      // The theme remains usable when browser storage is unavailable.
    }
  }, [isLightTheme]);

  const playSound = () => {
    if (soundEnabled) playUiTone();
  };

  return (
    <div className="portfolio-shell min-h-screen selection:bg-sky-300/25 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>
      <Navbar
        motionPaused={motionPaused}
        systemReduced={systemReduced}
        onMotionToggle={onMotionToggle}
        isLightTheme={isLightTheme}
        onThemeToggle={() => {
          setIsLightTheme((current) => !current);
          playSound();
        }}
        soundEnabled={soundEnabled}
        onSoundToggle={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          try {
            window.localStorage.setItem('portfolio-sound', next ? 'on' : 'off');
          } catch {
            // Sound remains available for this session when storage is unavailable.
          }
          if (next) playUiTone();
        }}
        onUiSound={playSound}
      />
      <PortfolioBody />
      <div className="relative z-10"><MemoizedFooter /></div>
    </div>
  );
}

export default function App() {
  const systemReduced = useMediaMatch(reducedMotion);
  const [paused, setPaused] = useState(() => getSavedPreference('portfolio-motion', 'paused'));
  const reduce = systemReduced || paused;
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-still', reduce);
  }, [reduce]);
  const toggleMotion = () => {
    setPaused(!paused);
    try {
      window.localStorage.setItem('portfolio-motion', paused ? 'on' : 'paused');
    } catch {
      // Keep the preference for the current visit.
    }
  };
  return (
    <MotionPaused.Provider value={reduce}>
      <MotionConfig reducedMotion={reduce ? 'always' : 'never'} skipAnimations={reduce}>
        <Portfolio motionPaused={reduce} systemReduced={systemReduced} onMotionToggle={toggleMotion} />
      </MotionConfig>
    </MotionPaused.Provider>
  );
}
