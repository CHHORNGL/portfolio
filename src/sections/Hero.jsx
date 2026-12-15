import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, GraduationCap, MapPin } from 'lucide-react';
import { Github } from '../components/BrandIcons';
import { personalInfo } from '../data/personal';
import profileImg from '../assets/profile.png';

export default function Hero() {
  const scrollTo = (id) => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative isolate min-h-[90svh] overflow-hidden bg-[#08090B] pb-16 pt-28 sm:pb-20 lg:min-h-screen lg:pt-32"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_74%_35%,rgba(73,107,180,0.16),transparent_42%),radial-gradient(ellipse_at_15%_80%,rgba(56,189,248,0.07),transparent_35%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 grid-pattern opacity-20" />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:gap-12 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>{personalInfo.availabilityBadge}</span>
          </div>

          <p className="mb-3 text-sm font-medium tracking-wide text-zinc-400">
            {personalInfo.fullName}
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl xl:text-8xl">
            {personalInfo.displayName}
          </h1>
          <h2 className="mt-6 max-w-2xl text-2xl font-medium leading-tight tracking-tight text-zinc-200 sm:text-3xl lg:text-4xl">
            Software developer <span className="text-zinc-500">&amp;</span> Year 4 IT student.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8">
            I build web and mobile applications, backend APIs, and database-driven systems. I’m studying Information Technology at {personalInfo.university} in {personalInfo.locationDetails}.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo('projects')}
              className="inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              View Projects
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="inline-flex min-h-12 items-center gap-3 rounded-full border border-white/15 bg-white/[0.03] px-6 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/[0.07]"
            >
              Contact Me
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href={personalInfo.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit CHHORNG’s GitHub profile"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/10 text-zinc-300 transition hover:border-white/30 hover:bg-white/[0.06] hover:text-white"
            >
              <Github className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-sm text-zinc-400">
            <span className="inline-flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-zinc-500" aria-hidden="true" />
              {personalInfo.university}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-zinc-500" aria-hidden="true" />
              {personalInfo.locationDetails}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
        >
          <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-sky-400/15 via-indigo-400/10 to-transparent blur-2xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#101216] p-2 shadow-[0_32px_100px_rgba(0,0,0,0.55)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#17191D]">
              <img
                src={profileImg}
                alt={`Portrait of ${personalInfo.fullName}, also known as ${personalInfo.displayName}`}
                width="1024"
                height="1536"
                fetchPriority="high"
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/65">{personalInfo.academicYear} · Information Technology</p>
                <p className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">{personalInfo.university}</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-3 rounded-2xl border border-white/10 bg-[#15171B]/95 px-4 py-3 shadow-xl backdrop-blur sm:-left-8 sm:px-5">
            <p className="text-xs text-zinc-500">Focus</p>
            <p className="mt-1 text-sm font-medium text-white">Web · Mobile · Backend</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
