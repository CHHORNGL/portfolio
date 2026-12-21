import React from 'react';
import { personalInfo } from '../data/personal';
import profileImg from '../assets/profile.webp';
import compactProfile from '../assets/profile-480.webp';

export default function About() {
  return (
    <section id="about" className="content-section about-section">
      <div className="site-container about-layout">
        <div className="about-photo-wrap">
          <img
            src={profileImg}
            srcSet={`${compactProfile} 480w, ${profileImg} 1024w`}
            sizes="(max-width: 700px) min(75vw, 320px), (max-width: 1200px) 34vw, 372px"
            alt={`Professional portrait of ${personalInfo.fullName}`}
            width="1024"
            height="1536"
            loading="lazy"
            decoding="async"
            className="about-photo"
          />
          <span className="about-photo-caption">{personalInfo.locationDetails} · {personalInfo.academicYear}</span>
        </div>

        <div className="about-copy">
          <p className="eyebrow">A little about me</p>
          <h2 className="section-title">Learning by building.</h2>
          <div className="about-prose">
            {personalInfo.aboutParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="about-facts">
            <div><span>Currently</span><strong>{personalInfo.academicYear} · {personalInfo.university}</strong></div>
            <div><span>Based in</span><strong>{personalInfo.locationDetails}</strong></div>
          </div>
        </div>
      </div>
    </section>
  );
}
