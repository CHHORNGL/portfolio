import React, { memo } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Github } from './BrandIcons';
import ProjectVisual from './ProjectVisual';

function ProjectCard({ project, index, onSelect }) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 180, damping: 18, mass: 0.45 });
  const springY = useSpring(pointerY, { stiffness: 180, damping: 18, mass: 0.45 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-3.5, 3.5]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [3.5, -3.5]);

  const updateSpotlight = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
    if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pointerX.set(x);
      pointerY.set(y);
    }
  };

  const resetTilt = () => { pointerX.set(0); pointerY.set(0); };

  return (
    <motion.article
      onPointerMove={updateSpotlight}
      onPointerLeave={resetTilt}
      style={{ rotateX, rotateY, transformPerspective: 900, transformStyle: 'preserve-3d' }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-48px' }}
      transition={{ duration: 0.45, delay: (index % 2) * 0.08 }}
      className="project-card group relative flex h-full flex-col rounded-[1.5rem] border border-white/[0.08] bg-[#101216] p-3 transition-colors duration-300 hover:border-white/[0.18] sm:p-4"
    >
      <ProjectVisual project={project} />

      <div className="flex flex-1 flex-col px-2 pb-2 pt-5 sm:px-3 sm:pt-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-300">
            {project.category}
          </span>
          <span className="eyebrow-number">{project.number}</span>
        </div>

        <h3 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {project.title}
        </h3>
        <p className="mt-1 text-sm text-zinc-400">{project.subtitle}</p>
        <p className="mt-4 text-sm leading-6 text-zinc-400">
          {project.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {project.technologies.slice(0, 4).map((technology) => (
            <span
              key={technology}
              className="rounded-full border border-white/[0.08] bg-black/20 px-2.5 py-1 text-xs text-zinc-400"
            >
              {technology}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="rounded-full border border-white/[0.08] bg-black/20 px-2.5 py-1 text-xs text-zinc-400">+{project.technologies.length - 4}</span>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
          {project.buttons.github ? (
            <a
              href={project.buttons.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm font-medium text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.05] hover:text-white"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              Source code
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            </a>
          ) : (
            <span className="text-sm text-zinc-500">Repository not linked</span>
          )}

          <button
            type="button"
            onClick={() => onSelect(project)}
            aria-haspopup="dialog"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Details
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default memo(ProjectCard);
