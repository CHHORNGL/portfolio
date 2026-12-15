import React from 'react';
import { motion } from 'framer-motion';
import { GitBranch, Layers, Cpu, Smartphone } from 'lucide-react';
import { personalInfo } from '../data/personal';

const icons = { Layers, Smartphone, Cpu, GitBranch };

export default function CurrentlyExploring() {
  return (
    <section className="border-t border-white/[0.06] bg-[#090A0C] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-9 max-w-xl"
        >
          <p className="text-sm font-medium text-zinc-400">In progress</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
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
