import React, { memo, Suspense, useLayoutEffect, useState } from 'react';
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
import { useHydrated } from './utils/useHydrated';

const PortfolioBody = memo(function PortfolioBody() {
  return (
    <main id="main-content" className="app-content relative z-10">
      <Hero />
      <Suspense fallback={null}><Projects /></Suspense>
      <Suspense fallback={null}>
        <About />
        <Skills />
        <GitHubContributionHeatmap />
      </Suspense>
      <Suspense fallback={null}>
        <Education />
        <CurrentlyExploring />
        <Contact />
      </Suspense>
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

function Portfolio({ hydrated, motionPaused, systemReduced, onMotionToggle }) {
  const [light, setIsLightTheme] = useState(() => getSavedPreference('portfolio-theme', 'light'));
  const [sound, setSoundEnabled] = useState(() => getSavedPreference('portfolio-sound', 'on'));
  const isLightTheme = hydrated && light;
  const soundEnabled = hydrated && sound;
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('light-theme', isLightTheme);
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
          setIsLightTheme(!isLightTheme);
          try {
            window.localStorage.setItem('portfolio-theme', isLightTheme ? 'dark' : 'light');
          } catch {
            // Theme switching also works when browser storage is unavailable.
          }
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
  const hydrated = useHydrated();
  const [paused, setPaused] = useState(() => getSavedPreference('portfolio-motion', 'paused'));
  const reduce = systemReduced || (hydrated && paused);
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
        <Portfolio hydrated={hydrated} motionPaused={reduce} systemReduced={systemReduced} onMotionToggle={toggleMotion} />
      </MotionConfig>
    </MotionPaused.Provider>
  );
}
