import React, { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Server, Smartphone, Cpu, Coffee } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import { projects } from '../data/projects';

const ProjectModal = lazy(() => import('../components/ProjectModal'));

const categories = [
  { id: 'all', label: 'All projects', icon: Layers },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
  { id: 'backend', label: 'Backend', icon: Server },
  { id: 'ai', label: 'AI systems', icon: Cpu },
  { id: 'web', label: 'Web', icon: Coffee }
];

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [hasOpenedModal, setHasOpenedModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const closeProject = useCallback(() => setSelectedProject(null), []);
  const selectProject = useCallback((project) => {
    setHasOpenedModal(true);
    setSelectedProject(project);
  }, []);

  const filteredProjects = useMemo(
    () => activeCategory === 'all'
      ? projects
      : projects.filter((project) => project.categoryTag === activeCategory),
    [activeCategory]
  );

  return (
    <section id="projects" className="content-section projects-section">
      <div className="site-container">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mb-10 max-w-2xl sm:mb-12"
        >
          <p className="eyebrow">Selected projects</p>
          <h2 className="section-title">
            Projects built to solve real problems.
          </h2>
          <p className="section-intro">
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
                onSelect={selectProject}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {hasOpenedModal && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            isOpen={Boolean(selectedProject)}
            onClose={closeProject}
          />
        </Suspense>
      )}
    </section>
  );
}
