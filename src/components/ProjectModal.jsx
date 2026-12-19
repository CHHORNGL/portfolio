import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { Github } from './BrandIcons';

export default function ProjectModal({ project, isOpen, onClose }) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    const appRoot = document.getElementById('root');
    appRoot.inert = true;
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        event.preventDefault();
        dialogRef.current.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      appRoot.inert = false;
      window.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  return createPortal(
    <AnimatePresence>
      {isOpen && project && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-dialog-title"
          tabIndex={-1}
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-3 outline-none sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.22 }}
            className="project-modal-panel relative my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[1.75rem] border border-white/10 bg-[#111318] p-5 text-white shadow-[0_32px_100px_rgba(0,0,0,0.65)] sm:p-8"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/[0.1] hover:text-white sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="pr-12">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-zinc-300">
                  {project.category}
                </span>
                <span className="text-xs text-zinc-500">Project {project.number}</span>
              </div>
              <h2 id="project-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                {project.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-400 sm:text-base">{project.subtitle}</p>
            </div>

            <p className="mt-6 max-w-2xl text-sm leading-6 text-zinc-300 sm:text-base sm:leading-7">
              {project.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.technologies.map((technology) => (
                <span key={technology} className="rounded-full border border-white/[0.08] bg-black/20 px-3 py-1.5 text-xs text-zinc-300">
                  {technology}
                </span>
              ))}
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <h3 className="text-sm font-semibold text-zinc-200">Problem</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{project.problem}</p>
              </section>
              <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <h3 className="text-sm font-semibold text-zinc-200">My contribution</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{project.solution}</p>
              </section>
            </div>

            <section className="mt-8">
              <h3 className="text-sm font-semibold text-white">Selected features</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {project.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm leading-5 text-zinc-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
              {project.buttons.github ? (
                <a
                  href={project.buttons.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 px-4 text-sm text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.05]"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  View source
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                </a>
              ) : (
                <span className="text-sm text-zinc-500">No repository link provided</span>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Close details
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
