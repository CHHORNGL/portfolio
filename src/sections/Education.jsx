import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, MapPin } from 'lucide-react';
import { personalInfo } from '../data/personal';

export default function Education() {
  const { education } = personalInfo;

  return (
    <section id="education" className="border-t border-white/[0.06] bg-[#08090B] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-10 max-w-2xl sm:mb-12"
        >
          <p className="text-sm font-medium text-zinc-400">Education</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Foundations in technology.
          </h2>
        </motion.div>

        <motion.article
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="rounded-[1.75rem] border border-white/[0.08] bg-[#101216] p-5 sm:p-8"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-200">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{education.institution}</h3>
                <p className="mt-1 text-sm text-zinc-300 sm:text-base">{education.degree}</p>
                <p className="mt-2 text-sm text-zinc-500">{education.period}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 text-sm text-zinc-400 md:pt-1">
              <MapPin className="h-4 w-4 text-zinc-500" aria-hidden="true" />
              {education.location}
            </span>
          </div>

          <div className="mt-8 border-t border-white/[0.08] pt-6">
            <h4 className="flex items-center gap-2 text-sm font-medium text-zinc-300">
              <BookOpen className="h-4 w-4 text-zinc-500" aria-hidden="true" />
              Areas of study
            </h4>
            <ul className="mt-4 flex flex-wrap gap-2">
              {education.relevantAreas.map((area) => (
                <li key={area} className="rounded-full border border-white/[0.08] bg-black/20 px-3 py-2 text-sm text-zinc-400">
                  {area}
                </li>
              ))}
            </ul>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
