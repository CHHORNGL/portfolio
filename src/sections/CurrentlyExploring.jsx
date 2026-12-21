import React from 'react';
import { GitBranch, Layers, Cpu, Smartphone } from 'lucide-react';
import { personalInfo } from '../data/personal';

const icons = { Layers, Smartphone, Cpu, GitBranch };

export default function CurrentlyExploring() {
  return (
    <section className="content-section exploring-section">
      <div className="site-container">
        <div className="mb-9 max-w-xl">
          <p className="eyebrow">Current learning</p>
          <h2 className="section-title">
            What I’m exploring.
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {personalInfo.currentlyExploring.map((item) => {
            const Icon = icons[item.icon] || Layers;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-white/[0.08] bg-[#101216] p-5"
              >
                <Icon className="h-5 w-5 text-zinc-400" aria-hidden="true" />
                <h3 className="mt-5 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
