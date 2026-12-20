import React, { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Server, Smartphone, Cpu, Coffee } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import PixelWorkshop from '../components/PixelWorkshop';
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
          className="project-heading"
        >
          <h2 className="section-title">Selected projects<span className="title-dot" aria-hidden="true">.</span></h2>
        </motion.div>

        <div className="project-workbench">
          <div className="project-filters" role="group" aria-label="Filter projects by category">
            {categories.map(({ id, label, icon: Icon }) => {
              const isActive = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveCategory(id)}
                  aria-pressed={isActive}
                  className="project-filter"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
            <span className="filter-count" aria-live="polite">
              {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>

          <PixelWorkshop />
        </div>

        <div className="folder-grid">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onSelect={selectProject}
              />
            ))}
        </div>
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
