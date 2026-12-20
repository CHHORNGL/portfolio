import React, { useContext, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Clock3, Mail } from 'lucide-react';
import { Github, Linkedin } from '../components/BrandIcons';
import { personalInfo } from '../data/personal';
import HangingMascot from '../components/HangingMascot';
import HeadingClawd from '../components/HeadingClawd';
import HeroArtwork from '../components/HeroArtwork';
import InteractiveBackground from '../components/InteractiveBackground';
import { MotionPaused, usePointerMotion, useSceneVisible } from '../utils/motion';

export default function Hero() {
  const scene = useRef(null);
  const art = useRef(null);
  const title = useRef(null);
  const visible = useSceneVisible(scene);
  const artVisible = useSceneVisible(art);
  const reduce = useContext(MotionPaused);
  const interactive = usePointerMotion();
  const [localTime, setLocalTime] = useState(() => new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Phnom_Penh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).format(new Date()));

  useEffect(() => {
    const updateTime = () => setLocalTime(new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Phnom_Penh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).format(new Date()));
    const interval = window.setInterval(updateTime, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const updateParallax = (event) => {
    if (!interactive || event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--parallax-x', `${x * -10}px`);
    event.currentTarget.style.setProperty('--parallax-y', `${y * -8}px`);
  };

  const resetParallax = (event) => {
    event.currentTarget.style.setProperty('--parallax-x', '0px');
    event.currentTarget.style.setProperty('--parallax-y', '0px');
  };

  const moveMagneticButton = (event) => {
    if (!interactive || event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--magnetic-x', `${(event.clientX - bounds.left - bounds.width / 2) * 0.12}px`);
    event.currentTarget.style.setProperty('--magnetic-y', `${(event.clientY - bounds.top - bounds.height / 2) * 0.12}px`);
  };
  const resetMagneticButton = (event) => {
    event.currentTarget.style.setProperty('--magnetic-x', '0px');
    event.currentTarget.style.setProperty('--magnetic-y', '0px');
  };

  return (
    <section ref={scene} id="home" className="hero-section relative isolate overflow-hidden" data-motion-paused={!visible}>
      <InteractiveBackground />
      <div className="site-container mascot-anchor">
        <HangingMascot active={visible && !reduce} />
      </div>

      <div className="site-container hero-layout">
        <div className="hero-copy">
          <div className="availability-badge">
            <span className="availability-dot" aria-hidden="true" />
            {personalInfo.availabilityBadge}
          </div>

          <p className="eyebrow hero-name">{personalInfo.fullName}</p>
          <div className="hero-title-stage">
            <h1 ref={title} className="hero-title">
              {personalInfo.displayName}<span className="hero-title-dot" aria-hidden="true">.</span>
            </h1>
            <HeadingClawd title={title} />
          </div>
          <p className="hero-role">
            {personalInfo.heroRole}
          </p>
          <p className="hero-intro">
            {personalInfo.heroIntro}
          </p>

          <div className="hero-actions">
            <a className="button button-primary magnetic-button" href="#projects" onPointerMove={moveMagneticButton} onPointerLeave={resetMagneticButton}>
              View projects <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a className="button button-secondary magnetic-button" href="#contact" onPointerMove={moveMagneticButton} onPointerLeave={resetMagneticButton}>
              Get in touch <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="hero-meta">
            <div className="hero-socials" aria-label="Social links">
              <a href={personalInfo.contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                <Github className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
              <a href={personalInfo.contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                <Linkedin className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
              <a href={`mailto:${personalInfo.contact.email}`} aria-label="Send email">
                <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            </div>
            <span className="hero-meta-divider" aria-hidden="true" />
            <span className="hero-time" aria-label={`Phnom Penh local time ${localTime}`}>
              <Clock3 className="h-4 w-4" aria-hidden="true" />
              <time dateTime={localTime}>{localTime}</time><span>ICT · Phnom Penh</span>
            </span>
          </div>
        </div>

        <div ref={art} className="hero-art-wrap" data-motion-paused={!artVisible} onPointerMove={updateParallax} onPointerLeave={resetParallax}>
          <div className="hero-art-ring" aria-hidden="true" />
          <HeroArtwork />
        </div>
      </div>
    </section>
  );
}
