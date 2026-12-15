import React from 'react';
import { Coffee, Database, Sprout, Smartphone } from 'lucide-react';

const projectIcons = {
  mobile: Smartphone,
  backend: Database,
  ai: Sprout,
  web: Coffee
};

export default function ProjectVisual({ project }) {
  const Icon = projectIcons[project.categoryTag] || Database;

  return (
    <div
      aria-hidden="true"
      className={`relative isolate flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br ${project.accent}`}
    >
      <div className="absolute inset-0 -z-10 bg-[#0B0D11]/70" />
      <div className="absolute inset-0 -z-10 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:32px_32px]" />
      <div className="absolute -right-14 -top-16 -z-10 h-56 w-56 rounded-full bg-white/[0.08] blur-3xl" />

      <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/15 bg-black/25 shadow-2xl backdrop-blur-sm sm:h-28 sm:w-28">
        <Icon className="h-10 w-10 text-white/90 sm:h-12 sm:w-12" strokeWidth={1.4} />
      </div>

      <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white/70 backdrop-blur-sm sm:left-5 sm:top-5">
        Project overview
      </span>
      <span className="absolute bottom-4 right-4 text-4xl font-light tracking-tight text-white/20 sm:bottom-5 sm:right-5 sm:text-5xl">
        {project.number}
      </span>
    </div>
  );
}
