import React from 'react';
import { motion } from 'framer-motion';
import { GitBranch, Layers, Cpu, Smartphone } from 'lucide-react';
import { personalInfo } from '../data/personal';

const icons = { Layers, Smartphone, Cpu, GitBranch };

export default function CurrentlyExploring() {
  return (
    <section className="content-section exploring-section">
      <div className="site-container">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-9 max-w-xl"
        >
          <p className="eyebrow">Current learning</p>
          <h2 className="section-title">
            What I’m exploring.
          </h2>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {personalInfo.currentlyExploring.map((item, index) => {
            const Icon = icons[item.icon] || Layers;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: (index % 4) * 0.04 }}
                className="rounded-2xl border border-white/[0.08] bg-[#101216] p-5"
              >
                <Icon className="h-5 w-5 text-zinc-400" aria-hidden="true" />
                <h3 className="mt-5 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{item.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
