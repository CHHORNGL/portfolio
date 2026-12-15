import React, { useEffect, useMemo, useState } from 'react';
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
  const [contributionsData, setContributionsData] = useState(null);
  const [dataStatus, setDataStatus] = useState('loading');
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchLiveContributions() {
      try {
        const response = await fetch(
          'https://github-contributions-api.jogruber.de/v4/CHHORNGL?y=last',
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error('Contribution request failed');

        const json = await response.json();
        if (!Array.isArray(json?.contributions) || json.contributions.length === 0) {
          throw new Error('Contribution response was empty');
        }

        const days = json.contributions
          .filter((day) => day && typeof day.date === 'string')
          .map((day) => ({
            date: day.date,
            count: day.count != null && Number.isFinite(Number(day.count)) ? Number(day.count) : null,
            level: day.level != null && Number.isFinite(Number(day.level)) ? Number(day.level) : null
          }));

        if (days.length === 0) throw new Error('Contribution response was invalid');
        setContributionsData(days);
        setDataStatus('live');
      } catch (error) {
        if (error.name !== 'AbortError') setDataStatus('fallback');
      }
    }

    fetchLiveContributions();
    return () => controller.abort();
  }, []);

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

  const levelColors = [
    'bg-white/[0.03] border-white/[0.04]',
    'bg-neutral-800 border-neutral-700',
    'bg-neutral-600 border-neutral-500',
    'bg-neutral-300 border-neutral-200',
    'bg-white border-white'
  ];
  const isFallback = dataStatus === 'fallback';
  const statusLabel = dataStatus === 'live' ? 'LIVE API DATA' : isFallback ? 'PARTIAL FALLBACK' : 'LOADING';
  const summary = dataStatus === 'live'
    ? `${totalCount} GitHub contributions in the returned period. Live API data.`
    : isFallback
      ? `${totalCount} contributions in the locally retained records shown. Other dates are unknown, not zero.`
      : 'Loading GitHub contribution data.';

  return (
    <section className="py-12 sm:py-16 relative overflow-hidden bg-black">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative"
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
                        : levelColors[level];

                      return (
                        <div
                          key={day.date}
                          onMouseEnter={() => setHoveredDay(day)}
                          onMouseLeave={() => setHoveredDay(null)}
                          className={`w-[10px] h-[10px] sm:w-3 sm:h-3 rounded-[2px] border transition-transform hover:scale-125 ${colorClass}`}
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
