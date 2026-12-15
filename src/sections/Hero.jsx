import React, { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Clock3, Mail } from 'lucide-react';
import { Github, Linkedin } from '../components/BrandIcons';
import { personalInfo } from '../data/personal';
import HangingMascot from '../components/HangingMascot';
import heroIllustration from '../assets/hero-developer.webp';
import responsiveHeroIllustration from '../assets/hero-developer-900.webp';

export default function Hero() {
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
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
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--magnetic-x', `${(event.clientX - bounds.left - bounds.width / 2) * 0.12}px`);
    event.currentTarget.style.setProperty('--magnetic-y', `${(event.clientY - bounds.top - bounds.height / 2) * 0.12}px`);
  };
  const resetMagneticButton = (event) => {
    event.currentTarget.style.setProperty('--magnetic-x', '0px');
    event.currentTarget.style.setProperty('--magnetic-y', '0px');
  };

  return (
    <section id="home" className="hero-section relative isolate overflow-hidden">
      <div className="hero-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="hero-glow pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      <div className="site-container hero-layout">
        <div className="hero-copy">
          <div className="availability-badge">
            <span className="availability-dot" aria-hidden="true" />
            {personalInfo.availabilityBadge}
          </div>

          <p className="eyebrow hero-name">{personalInfo.fullName}</p>
          <h1 className="hero-title">
            {personalInfo.displayName}<span className="hero-title-dot" aria-hidden="true">.</span>
          </h1>
          <p className="hero-role">
            Software Developer <span aria-hidden="true">/</span> <span>Year 4 IT student</span>
          </p>
          <p className="hero-intro">
            I build web and mobile applications, backend APIs, and database-driven systems while studying Information Technology at {personalInfo.university} in {personalInfo.locationDetails}.
          </p>

          <div className="hero-actions">
            <a className="button button-primary magnetic-button" href="#projects" onPointerMove={moveMagneticButton} onPointerLeave={resetMagneticButton}>
              View projects <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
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

        <div className="hero-art-wrap" onPointerMove={updateParallax} onPointerLeave={resetParallax}>
          <div className="hero-art-ring" aria-hidden="true" />
          <HangingMascot />
          <img
            className="hero-art"
            src={heroIllustration}
            srcSet={`${responsiveHeroIllustration} 900w, ${heroIllustration} 1448w`}
            sizes="(max-width: 420px) 76vw, (max-width: 767px) 300px, (max-width: 1199px) 45vw, 650px"
            alt={`Original comic-style illustration of ${personalInfo.displayName} working at a laptop in an electric blue hoodie`}
            width="1448"
            height="1086"
            fetchPriority="high"
            decoding="async"
          />
          <p className="hero-art-caption"><span>01</span> PHNOM PENH · CAMBODIA</p>
        </div>
      </div>
      <div className="hero-scroll-cue" aria-hidden="true"><span /> Scroll to explore</div>
    </section>
  );
}
