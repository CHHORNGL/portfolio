import React from 'react';
import { motion } from 'framer-motion';
import { personalInfo } from '../data/personal';
import profileImg from '../assets/profile.webp';

export default function About() {
  return (
    <section id="about" className="content-section about-section">
      <div className="site-container about-layout">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="about-photo-wrap"
        >
          <img
            src={profileImg}
            alt={`Professional portrait of ${personalInfo.fullName}`}
            width="1024"
            height="1536"
            loading="lazy"
            decoding="async"
            className="about-photo"
          />
          <span className="about-photo-caption">{personalInfo.locationDetails} · {personalInfo.academicYear}</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="about-copy"
        >
          <p className="eyebrow">A little about me</p>
          <h2 className="section-title">Learning by building.</h2>
          <div className="about-prose">
            {personalInfo.aboutParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="about-facts">
            <div><span>Currently</span><strong>{personalInfo.academicYear} · {personalInfo.university}</strong></div>
            <div><span>Based in</span><strong>{personalInfo.locationDetails}</strong></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
