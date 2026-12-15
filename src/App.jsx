import React from 'react';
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

export default function App() {
  return (
    <div className="min-h-screen bg-[#08090B] text-white selection:bg-sky-300/25 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>
      <Navbar />

      <main id="main-content">
        <Hero />
        <About />
        <Skills />
        <GitHubContributionHeatmap />
        <Projects />
        <Education />
        <CurrentlyExploring />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
