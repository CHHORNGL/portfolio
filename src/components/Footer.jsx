import React from 'react';
import { ArrowUp } from 'lucide-react';
import { personalInfo } from '../data/personal';

export default function Footer() {
  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="border-t border-white/[0.06] bg-[#08090B]">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-7 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between lg:px-12">
        <p>
          <span className="font-medium text-zinc-300">{personalInfo.displayName}</span>
          <span className="mx-2 text-zinc-700">·</span>
          {personalInfo.fullName}
          <span className="mx-2 text-zinc-700">·</span>
          {personalInfo.university}
        </p>
        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex min-h-10 items-center gap-2 self-start rounded-full border border-white/10 px-4 text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.04] hover:text-white sm:self-auto"
        >
          Back to top
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
