import React, { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Server, Smartphone, Cpu, Coffee } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import { projects } from '../data/projects';

const categories = [
  { id: 'all', label: 'All projects', icon: Layers },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
  { id: 'backend', label: 'Backend', icon: Server },
  { id: 'ai', label: 'AI systems', icon: Cpu },
  { id: 'web', label: 'Web', icon: Coffee }
];

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const closeProject = useCallback(() => setSelectedProject(null), []);

  const filteredProjects = useMemo(
    () => activeCategory === 'all'
      ? projects
      : projects.filter((project) => project.categoryTag === activeCategory),
    [activeCategory]
  );

  return (
    <section id="projects" className="relative border-t border-white/[0.06] bg-[#090A0C] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mb-10 max-w-2xl sm:mb-12"
        >
          <p className="text-sm font-medium text-zinc-400">Selected work</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Projects built to solve real problems.
          </h2>
          <p className="mt-4 text-base leading-7 text-zinc-400">
            A selection of mobile, backend, AI, and web projects. Open a project for its context, contribution, and source link when available.
          </p>
        </motion.div>

        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          {categories.map(({ id, label, icon: Icon }) => {
            const isActive = activeCategory === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveCategory(id)}
                aria-pressed={isActive}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
                  isActive
                    ? 'border-white bg-white text-zinc-950'
                    : 'border-white/10 bg-white/[0.025] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
          <span className="ml-auto self-center text-sm text-zinc-500" aria-live="polite">
            {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          </span>
        </div>

        <motion.div layout className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 md:gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onSelect={setSelectedProject}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <ProjectModal
        project={selectedProject}
        isOpen={Boolean(selectedProject)}
        onClose={closeProject}
      />
    </section>
  );
}
