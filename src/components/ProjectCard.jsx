import React, { memo } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Github } from './BrandIcons';
import ProjectVisual from './ProjectVisual';
import { usePointerMotion } from '../utils/motion';

function ProjectCard({ project, index, onSelect }) {
  const interactive = usePointerMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 180, damping: 18, mass: 0.45 });
  const springY = useSpring(pointerY, { stiffness: 180, damping: 18, mass: 0.45 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-3.5, 3.5]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [3.5, -3.5]);

  const updateSpotlight = (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
    pointerX.set(x);
    pointerY.set(y);
  };

  const resetTilt = () => { pointerX.set(0); pointerY.set(0); };

  return (
    <motion.article
      onPointerMove={interactive ? updateSpotlight : undefined}
      onPointerLeave={resetTilt}
      style={interactive ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-48px' }}
      transition={{ duration: 0.45, delay: (index % 2) * 0.08 }}
      className={`project-card folder-${project.categoryTag}`}
    >
      <ProjectVisual project={project} />

      <div className="folder-pocket">
        <h3>{project.title}</h3>
        <p className="folder-subtitle">{project.subtitle}</p>

        <div className="folder-tech" aria-label="Technologies">
          {project.technologies.slice(0, 4).map((technology) => (
            <span key={technology}>{technology}</span>
          ))}
          {project.technologies.length > 4 && (
            <span>+{project.technologies.length - 4}</span>
          )}
        </div>

        <div className="folder-actions">
          {project.buttons.github && (
            <a
              href={project.buttons.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${project.title}`}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              Source code
            </a>
          )}

          <button
            type="button"
            onClick={() => onSelect(project)}
            aria-haspopup="dialog"
            aria-label={`Details for ${project.title}`}
          >
            Details
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default memo(ProjectCard);
