import React from 'react';
import { motion } from 'framer-motion';
import {
  Atom,
  Binary,
  Box,
  Code2,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  Layout,
  Layers,
  Server,
  Smartphone,
  Sparkles,
  Terminal,
  Workflow,
  Zap
} from 'lucide-react';
import { Github as GithubIcon } from './BrandIcons';

const skillIcons = {
  Code2,
  Server,
  Binary,
  Smartphone,
  Database,
  FileCode,
  Sparkles,
  Layers,
  Box,
  Zap,
  Workflow,
  GitBranch,
  Github: GithubIcon,
  Terminal,
  Layout,
  Cpu,
  Atom
};

const categoryIcons = {
  languages: Code2,
  frontend: Layout,
  backend: Server,
  mobile: Smartphone,
  database: Database,
  tools: GitBranch
};

export default function SkillCard({ category, index }) {
  const CategoryIcon = categoryIcons[category.id] || Cpu;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-36px' }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.05 }}
      className="rounded-2xl border border-white/[0.08] bg-[#101216] p-5 transition-colors hover:border-white/[0.16] sm:p-6"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200">
          <CategoryIcon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight text-white">{category.name}</h3>
          <p className="mt-1 text-sm leading-5 text-zinc-400">{category.description}</p>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${category.name} skills`}>
        {category.skills.map((skill) => {
          const Icon = skillIcons[skill.icon] || Code2;
          return (
            <li
              key={skill.name}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-black/20 px-3 py-2 text-sm text-zinc-300"
            >
              <Icon className="h-4 w-4 text-zinc-500" aria-hidden="true" />
              {skill.name}
            </li>
          );
        })}
      </ul>
    </motion.article>
  );
}
