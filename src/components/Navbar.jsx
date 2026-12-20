import React, { useContext, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Code2, FolderKanban, GraduationCap, House, Menu, Moon, Pause, Play, Sun, UserRound, Volume2, VolumeX, X } from 'lucide-react';
import { personalInfo } from '../data/personal';
import { MotionPaused } from '../utils/motion';
import WorkshopLink from './WorkshopLink';

const navLinks = [
  { name: 'Home', href: '#home', icon: House },
  { name: 'Projects', href: '#projects', icon: FolderKanban },
  { name: 'About', href: '#about', icon: UserRound },
  { name: 'Skills', href: '#skills', icon: Code2 },
  { name: 'Education', href: '#education', icon: GraduationCap }
];

function NavItems({ activeSection, onUiSound, dock, menu = false, onNavigate = () => {} }) {
  const compact = !menu;
  const paused = useContext(MotionPaused);
  return navLinks.map(({ name, href, icon: Icon }) => {
    const isActive = activeSection === href.slice(1);
    return (
      <motion.a
        key={name}
        href={href}
        aria-label={compact ? name : undefined}
        aria-current={isActive ? 'location' : undefined}
        onClick={() => { onUiSound(); onNavigate(); }}
        className={`nav-item${isActive ? ' is-active' : ''}${compact ? ' nav-item-compact' : ''}`}
        whileHover={paused ? undefined : { y: -2, scale: 1.045 }}
        whileTap={paused ? undefined : { scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 420, damping: 25 }}
      >
        {isActive && !menu && <motion.span aria-hidden="true" className="nav-active-indicator" layoutId={`nav-active-${dock}`} transition={{ type: 'spring', stiffness: 460, damping: 34 }} />}
        <Icon className="nav-icon" aria-hidden="true" />
        {!compact && <span>{name}</span>}
        {compact && <span className="nav-tooltip" aria-hidden="true">{name}</span>}
      </motion.a>
    );
  });
}

export default function Navbar({ isLightTheme, onThemeToggle, soundEnabled, onSoundToggle, onUiSound, motionPaused, systemReduced, onMotionToggle }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const menuButton = useRef(null);

  useEffect(() => {
    const updateScrolled = () => setIsScrolled(window.scrollY > 20);
    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visibleSection) setActiveSection(visibleSection.target.id);
    }, { rootMargin: '-30% 0px -60% 0px', threshold: [0, 0.2, 0.5] });

    navLinks.forEach(({ href }) => {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);
  const ThemeIcon = isLightTheme ? Moon : Sun;
  const SoundIcon = soundEnabled ? Volume2 : VolumeX;
  const MotionIcon = motionPaused ? Play : Pause;
  const controls = (
    <>
      <span className="nav-divider" aria-hidden="true" />
      <button type="button" className="nav-control" onClick={onThemeToggle} aria-label={isLightTheme ? 'Switch to dark theme' : 'Switch to light theme'} aria-pressed={isLightTheme}>
        <ThemeIcon aria-hidden="true" /><span className="nav-tooltip">{isLightTheme ? 'Dark theme' : 'Light theme'}</span>
      </button>
      <button type="button" className="nav-control" onClick={onSoundToggle} aria-label={soundEnabled ? 'Mute interface sounds' : 'Enable interface sounds'} aria-pressed={soundEnabled}>
        <SoundIcon aria-hidden="true" /><span className="nav-tooltip">{soundEnabled ? 'Mute sound' : 'Enable sound'}</span>
      </button>
      {!systemReduced && <button type="button" className="nav-control" onClick={onMotionToggle} aria-label={motionPaused ? 'Resume animations' : 'Pause animations'} aria-pressed={motionPaused}>
        <MotionIcon aria-hidden="true" /><span className="nav-tooltip">{motionPaused ? 'Resume animations' : 'Pause animations'}</span>
      </button>}
    </>
  );

  return (
    <>
      <header className={`site-header${isScrolled || mobileMenuOpen ? ' is-scrolled' : ''}`}>
        <div className="site-container header-inner">
          <a href="#home" onClick={closeMenu} className="brand-lockup" aria-label="CHHORNG, home">
            <span className="brand-mark" aria-hidden="true">C</span>
            <span>{personalInfo.displayName}</span>
          </a>

          <div className="header-actions">
            <WorkshopLink onNavigate={closeMenu} />
            <div className="header-desktop-meta">
              <a href="#contact" className="header-contact">Contact <ArrowUpRight aria-hidden="true" /></a>
            </div>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="mobile-menu-toggle"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav className="desktop-nav-dock" aria-label="Primary navigation">
          <NavItems activeSection={activeSection} onUiSound={onUiSound} dock="desktop" />
          {controls}
        </nav>

        {mobileMenuOpen && (
          <nav id="mobile-navigation" className="mobile-menu" aria-label="Mobile navigation">
            <div className="mobile-menu-links">
              <NavItems activeSection={activeSection} onUiSound={onUiSound} onNavigate={closeMenu} menu />
              <a href="#contact" className="mobile-menu-contact" onClick={closeMenu}>Contact me <ArrowUpRight aria-hidden="true" /></a>
            </div>
          </nav>
        )}
      </header>

      <nav className="mobile-nav-dock" aria-label="Section navigation and display controls">
        <NavItems activeSection={activeSection} onUiSound={onUiSound} dock="mobile" />
        {controls}
      </nav>
    </>
  );
}
