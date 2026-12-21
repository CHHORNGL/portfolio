import React from 'react';
import SkillCard from '../components/SkillCard';
import { skillCategories } from '../data/skills';

export default function Skills() {
  return (
    <section id="skills" className="content-section skills-section">
      <div className="site-container">
        <div className="mb-10 max-w-2xl sm:mb-12">
          <p className="eyebrow">Technical skills</p>
          <h2 className="section-title">
            Tools I use to build.
          </h2>
          <p className="section-intro">
            Technologies I’ve studied and used across my projects, grouped by the work they support.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {skillCategories.map((category) => (
            <SkillCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
