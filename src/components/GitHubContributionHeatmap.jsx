import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { Github } from './BrandIcons';

// Locally retained dated records are shown only as a partial fallback.
const KNOWN_CONTRIBUTIONS = {
  '2026-01-08': { count: 3, level: 4 },
  '2026-06-01': { count: 3, level: 4 },
  '2026-06-07': { count: 3, level: 4 },
  '2026-06-09': { count: 1, level: 2 },
  '2026-06-24': { count: 3, level: 4 },
  '2026-06-25': { count: 1, level: 2 },
  '2026-06-26': { count: 2, level: 4 },
  '2026-06-27': { count: 3, level: 4 },
  '2026-06-28': { count: 1, level: 2 },
  '2026-07-03': { count: 2, level: 4 },
  '2026-08-27': { count: 2, level: 4 },
  '2026-08-31': { count: 2, level: 4 },
  '2026-09-28': { count: 2, level: 4 },
  '2025-01-15': { count: 1, level: 1 },
  '2025-02-18': { count: 3, level: 3 },
  '2025-03-03': { count: 2, level: 2 },
  '2025-03-26': { count: 1, level: 1 },
  '2025-05-05': { count: 5, level: 4 },
  '2025-12-04': { count: 2, level: 2 },
  '2025-12-05': { count: 1, level: 1 }
};

const CACHE_KEY = 'portfolio-github-contributions-v1';
const CACHE_MAX_AGE = 12 * 60 * 60 * 1000;
const CACHE_STALE_LIMIT = 7 * 24 * 60 * 60 * 1000;
const LEVEL_COLORS = [
  'bg-white/[0.03] border-white/[0.04]',
  'bg-neutral-800 border-neutral-700',
  'bg-neutral-600 border-neutral-500',
  'bg-neutral-300 border-neutral-200',
  'bg-white border-white'
];

function normalizeContributions(contributions) {
  if (!Array.isArray(contributions) || contributions.length === 0 || contributions.length > 400) return null;
  const days = contributions
    .filter((day) => day && typeof day.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day.date))
    .map((day) => ({
      date: day.date,
      count: day.count != null && Number.isFinite(Number(day.count)) && Number(day.count) >= 0 ? Number(day.count) : null,
      level: day.level != null && Number.isFinite(Number(day.level)) ? Math.min(Math.max(Math.trunc(Number(day.level)), 0), 4) : null
    }));
  return days.length ? days : null;
}

function readCachedContributions() {
  try {
    const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY) || 'null');
    const days = normalizeContributions(cached?.contributions);
    const savedAt = cached?.savedAt;
    const age = Date.now() - savedAt;
    if (days && Number.isFinite(savedAt) && age >= 0 && age < CACHE_STALE_LIMIT) {
      return { days, savedAt, status: age < CACHE_MAX_AGE ? 'live' : 'cached' };
    }
  } catch {
    // Ignore unavailable storage and use the network/local records.
  }
  return { days: null, savedAt: 0, status: 'loading' };
}

const ContributionDay = memo(function ContributionDay({ day, onHover, colorClass }) {
  return (
    <div
      key={day.date}
      onMouseEnter={() => onHover(day)}
      onMouseLeave={() => onHover(null)}
      className={`w-[10px] h-[10px] sm:w-3 sm:h-3 rounded-[2px] border transition-transform hover:scale-125 ${colorClass}`}
    />
  );
});

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function getFallbackDays() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  return Array.from({ length: 364 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (363 - index));
    const dateKey = formatLocalDate(date);
    const known = KNOWN_CONTRIBUTIONS[dateKey];

    return {
      date: dateKey,
      count: known?.count ?? null,
      level: known?.level ?? null
    };
  });
}

export default function GitHubContributionHeatmap() {
  const sectionRef = useRef(null);
  const [initialCache] = useState(readCachedContributions);
  const [contributionsData, setContributionsData] = useState(initialCache.days);
  const [dataStatus, setDataStatus] = useState(initialCache.status);
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const cachedDays = initialCache.days;
    const cachedAt = initialCache.savedAt;

    if (cachedDays && Date.now() - cachedAt < CACHE_MAX_AGE) return () => controller.abort();

    async function fetchLiveContributions() {
      try {
        const response = await fetch(
          'https://github-contributions-api.jogruber.de/v4/CHHORNGL?y=last',
          { signal: controller.signal, cache: 'default', credentials: 'omit', referrerPolicy: 'no-referrer' }
        );
        if (!response.ok) throw new Error('Contribution request failed');

        const json = await response.json();
        const days = normalizeContributions(json?.contributions);
        if (!days) throw new Error('Contribution response was invalid');

        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), contributions: days }));
        } catch {
          // Storage may be disabled or full; the live response can still render.
        }
        setContributionsData(days);
        setDataStatus('live');
      } catch (error) {
        if (error.name !== 'AbortError' && !cachedDays) setDataStatus('fallback');
      }
    }

    let observer;
    if ('IntersectionObserver' in window && sectionRef.current) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          fetchLiveContributions();
        }
      }, { rootMargin: '700px 0px' });
      observer.observe(sectionRef.current);
    } else {
      fetchLiveContributions();
    }
    return () => {
      controller.abort();
      observer?.disconnect();
    };
  }, [initialCache]);

  const days = useMemo(
    () => contributionsData || (dataStatus === 'fallback' ? getFallbackDays() : []),
    [contributionsData, dataStatus]
  );
  const weeks = useMemo(() => {
    const grouped = [];
    for (let index = 0; index < days.length; index += 7) {
      grouped.push(days.slice(index, index + 7));
    }
    return grouped;
  }, [days]);

  const totalCount = useMemo(
    () => days.reduce((total, day) => total + (day.count ?? 0), 0),
    [days]
  );

  const isFallback = dataStatus === 'fallback';
  const statusLabel = dataStatus === 'live' ? 'LIVE DATA' : dataStatus === 'cached' ? 'CACHED DATA' : isFallback ? 'PARTIAL FALLBACK' : 'LOADING';
  const summary = dataStatus === 'live'
    ? `${totalCount} GitHub contributions in the returned period. Live API data.`
    : dataStatus === 'cached'
      ? `${totalCount} GitHub contributions in the returned period. Showing recently cached data.`
    : isFallback
      ? `${totalCount} contributions in the locally retained records shown. Other dates are unknown, not zero.`
      : 'Loading GitHub contribution data.';

  return (
    <section ref={sectionRef} className="content-section github-section">
      <div className="site-container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative rounded-[1.75rem] border border-white/[0.08] bg-[#101216] p-5 shadow-xl sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/[0.06] gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white shrink-0">
                <Github className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white font-mono">
                    GitHub Activity Matrix
                  </h3>
                  <span className="text-[10px] font-mono text-zinc-300 bg-white/[0.05] px-2 py-0.5 rounded-full border border-white/[0.1]">
                    {statusLabel}
                  </span>
                </div>
                <p className="text-xs font-mono text-zinc-400 mt-0.5">
                  Contribution activity for <span className="text-white font-semibold">@CHHORNGL</span>
                </p>
              </div>
            </div>

            <a
              href="https://github.com/CHHORNGL"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:border-white/30 hover:bg-white/[0.08] text-xs font-mono text-zinc-300 hover:text-white transition-all w-fit group"
            >
              <span>View github.com/CHHORNGL</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
            </a>
          </div>

          <p className="sr-only" aria-live="polite">{summary}</p>
          <div className="overflow-x-auto pb-2 relative" aria-hidden="true">
            <div className="min-w-[720px]">
              <div className="flex gap-[3px] sm:gap-1">
                {weeks.map((week, weekIndex) => (
                  <div key={weekIndex} className="flex flex-col gap-[3px] sm:gap-1">
                    {week.map((day) => {
                      const level = day.level == null ? null : Math.min(Math.max(day.level, 0), 4);
                      const colorClass = level == null
                        ? 'bg-white/[0.01] border-dashed border-white/[0.08]'
                        : LEVEL_COLORS[level];

                      return (
                        <ContributionDay
                          key={day.date}
                          day={day}
                          onHover={setHoveredDay}
                          colorClass={colorClass}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 mt-2 border-t border-white/[0.06] text-xs text-zinc-400 font-mono gap-3">
            <div aria-live="polite">
              {hoveredDay ? (
                <span className="text-zinc-200">
                  {hoveredDay.count == null
                    ? `No cached data for ${hoveredDay.date}`
                    : <><strong className="text-white">{hoveredDay.count}</strong> contribution{hoveredDay.count !== 1 ? 's' : ''} on {hoveredDay.date}</>}
                </span>
              ) : (
                <span className="text-zinc-500">
                  {dataStatus === 'loading'
                    ? 'Loading GitHub activity…'
                    : isFallback
                      ? `${totalCount} contributions in partial local records; other dates are unknown.`
                      : `${totalCount} contributions in the returned period (hover a square to inspect).`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto" aria-hidden="true">
              <span className="text-[10px] text-zinc-500">Less</span>
              <div className="w-2.5 h-2.5 rounded-[2px] bg-white/[0.03] border border-white/[0.04]" />
              <div className="w-2.5 h-2.5 rounded-[2px] bg-neutral-800 border border-neutral-700" />
              <div className="w-2.5 h-2.5 rounded-[2px] bg-neutral-600 border border-neutral-500" />
              <div className="w-2.5 h-2.5 rounded-[2px] bg-neutral-300 border border-neutral-200" />
              <div className="w-2.5 h-2.5 rounded-[2px] bg-white border border-white" />
              {isFallback && (
                <>
                  <span className="w-2.5 h-2.5 rounded-[2px] border border-dashed border-white/30" />
                  <span className="text-[10px] text-zinc-500">Unknown</span>
                </>
              )}
              <span className="text-[10px] text-zinc-500">More</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
