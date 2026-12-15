import React from 'react';
import { motion } from 'framer-motion';
import { personalInfo } from '../data/personal';

export default function About() {
  return (
    <section id="about" className="border-t border-white/[0.06] bg-[#08090B] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 md:grid-cols-12 md:gap-12 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="md:col-span-4"
        >
          <p className="text-sm font-medium text-zinc-400">About me</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Learning by building.
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="space-y-5 md:col-span-8"
        >
          {personalInfo.aboutParagraphs.map((paragraph) => (
            <p key={paragraph} className="max-w-3xl text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8">
              {paragraph}
            </p>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
