import React, { useEffect, useState } from 'react';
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
import InteractiveBackground from './components/InteractiveBackground';
import { playUiTone } from './utils/uiSound';

export default function App() {
  const [isLightTheme, setIsLightTheme] = useState(() => window.localStorage.getItem('portfolio-theme') === 'light');
  const [soundEnabled, setSoundEnabled] = useState(() => window.localStorage.getItem('portfolio-sound') === 'on');

  useEffect(() => {
    document.documentElement.classList.toggle('light-theme', isLightTheme);
    window.localStorage.setItem('portfolio-theme', isLightTheme ? 'light' : 'dark');
  }, [isLightTheme]);

  const playSound = () => {
    if (soundEnabled) playUiTone();
  };

  return (
    <div className="portfolio-shell min-h-screen selection:bg-sky-300/25 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>
      <Navbar
        isLightTheme={isLightTheme}
        onThemeToggle={() => {
          setIsLightTheme((current) => !current);
          playSound();
        }}
        soundEnabled={soundEnabled}
        onSoundToggle={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          window.localStorage.setItem('portfolio-sound', next ? 'on' : 'off');
          if (next) playUiTone();
        }}
        onUiSound={playSound}
      />
      <InteractiveBackground />

      <main id="main-content" className="app-content relative z-10">
        <Hero onUiSound={playSound} />
        <Projects />
        <About />
        <Skills />
        <GitHubContributionHeatmap />
        <Education />
        <CurrentlyExploring />
        <Contact />
      </main>

      <div className="relative z-10"><Footer /></div>
    </div>
  );
}
