import React, { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Clock3, Mail } from 'lucide-react';
import { Github, Linkedin } from '../components/BrandIcons';
import { personalInfo } from '../data/personal';
import heroIllustration from '../assets/hero-developer.png';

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
            <a className="button button-primary" href="#projects">
              View projects <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a className="button button-secondary" href="#contact">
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

        <div className="hero-art-wrap">
          <div className="hero-art-ring" aria-hidden="true" />
          <img
            className="hero-art"
            src={heroIllustration}
            alt={`Original comic-style illustration of ${personalInfo.displayName} working at a laptop in an electric blue hoodie`}
            width="1448"
            height="1086"
            fetchPriority="high"
          />
          <p className="hero-art-caption"><span>01</span> PHNOM PENH · CAMBODIA</p>
        </div>
      </div>
      <div className="hero-scroll-cue" aria-hidden="true"><span /> Scroll to explore</div>
    </section>
  );
}
