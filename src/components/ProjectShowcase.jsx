/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

// Game-style "level select" for projects: one big screen for the selected
// project and a strip of thumbnails to switch between them. Switch with the
// thumbnails, the arrow buttons, the ← → keys, or by swiping the screen.

const BADGE_GLYPH = { DEMO: '▶', RESEARCH: '✦', AUDIO: '♪', LIVE: '●' };
const SWIPE_DISTANCE = 60;

const slide = {
  enter: (dir) => ({ x: `${dir * 100}%` }),
  center: { x: '0%' },
  exit: (dir) => ({ x: `${dir * -100}%` }),
};

const pad = (n) => String(n).padStart(2, '0');

const ARROW =
  'absolute top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg border-2 border-[#5ce1e6]/60 bg-[#0b0f1f]/85 text-sm sm:h-10 sm:w-10 sm:text-lg text-[#5ce1e6] transition-colors duration-200 hover:bg-[#5ce1e6] hover:text-black';

const ProjectShowcase = ({ projects }) => {
  const [[index, direction], setSelection] = useState([0, 1]);
  const stripRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const count = projects.length;
  const project = projects[index];

  const select = (next, dir = next > index ? 1 : -1) => {
    if (next !== index) setSelection([(next + count) % count, dir]);
  };
  const step = (dir) => select(index + dir, dir);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  };

  // Keep the active thumbnail visible by scrolling only the strip, not the page.
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[index];
    if (!thumb) return;
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2,
      behavior: 'smooth',
    });
  }, [index]);

  return (
    <div
      role="region"
      aria-label="Project showcase"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="rounded-2xl border border-white/10 bg-[#0b0f1f]/85 p-3 outline-none focus-visible:border-[#5ce1e6] sm:p-5"
    >
      {/* Stage counter + progress segments */}
      <div className="mb-3 flex items-center gap-3 font-source-code-pro text-xs font-bold uppercase tracking-[0.18em] text-[#7de7eb]">
        <span className="whitespace-nowrap" aria-live="polite">
          Stage {pad(index + 1)} / {pad(count)}
        </span>
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {projects.map((p, i) => (
            <span
              key={p.id}
              className={`h-2 flex-1 transition-colors duration-300 ${i <= index ? 'bg-[#5ce1e6]' : 'bg-white/10'}`}
            />
          ))}
        </div>
      </div>

      {/* The screen */}
      <div className="relative">
        <div className="relative aspect-video overflow-hidden rounded-xl border-2 border-[#5ce1e6]/50 bg-black shadow-[0_0_28px_rgba(92,225,230,0.25)]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.img
              key={project.id}
              src={project.thumb}
              alt={`${project.title} preview`}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -SWIPE_DISTANCE) step(1);
                else if (info.offset.x > SWIPE_DISTANCE) step(-1);
              }}
              className="absolute inset-0 h-full w-full cursor-grab touch-pan-y object-cover active:cursor-grabbing"
            />
          </AnimatePresence>
          {/* CRT scanlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0.18)_0px,rgba(0,0,0,0.18)_1px,transparent_1px,transparent_4px)]"
          />
          {project.badge && (
            <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/70 px-2.5 py-1 font-source-code-pro text-[11px] font-bold uppercase tracking-[0.15em] text-[#5ce1e6]">
              <span aria-hidden="true">{BADGE_GLYPH[project.badge] ?? '•'}</span>
              {project.badge}
            </span>
          )}
        </div>
        <button type="button" onClick={() => step(-1)} aria-label="Previous project" className={`${ARROW} left-2`}>
          ◀
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next project" className={`${ARROW} right-2`}>
          ▶
        </button>
      </div>

      {/* Level select strip */}
      <div ref={stripRef} className="relative mt-3 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {projects.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => select(i)}
            aria-label={`Show ${p.title}`}
            aria-current={i === index}
            className={`relative w-24 flex-none overflow-hidden rounded-lg border-2 transition-all duration-200 sm:w-28 ${
              i === index
                ? '-translate-y-0.5 border-[#5ce1e6] shadow-[0_0_14px_rgba(92,225,230,0.6)]'
                : 'border-white/10 opacity-50 hover:opacity-100'
            }`}
          >
            <img src={p.thumb} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
            <span className="absolute bottom-0 left-0 bg-black/75 px-1.5 font-source-code-pro text-[10px] font-bold text-white">
              {pad(i + 1)}
            </span>
          </button>
        ))}
      </div>

      {/* Details. Every panel shares one grid cell, so the card keeps the height
          of the longest one and the page doesn't jump when switching. */}
      <div className="mt-4 grid px-1 sm:px-2">
        {projects.map((p, i) => {
          const active = i === index;
          return (
            <motion.div
              key={p.id}
              initial={false}
              animate={{ opacity: active ? 1 : 0, y: active || reduceMotion ? 0 : 12 }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
              className={`col-start-1 row-start-1 flex flex-col ${active ? '' : 'invisible'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-source-code-pro text-xs font-bold uppercase tracking-[0.18em] text-[#5ce1e6]">
                  {p.kind}
                </p>
                <span className="flex-none whitespace-nowrap font-source-code-pro text-xs text-white/45 sm:text-sm">
                  {p.period}
                </span>
              </div>
              <h3 className="mt-1 text-2xl font-bold leading-tight text-white pixel-shadow sm:text-3xl">{p.title}</h3>
              <p className="mt-2 font-source-code-pro text-sm leading-relaxed text-white/70 sm:text-[15px]">
                {p.blurb ?? p.summary}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[#5ce1e6]/30 bg-[#5ce1e6]/10 px-2.5 py-0.5 font-source-code-pro text-xs text-[#7de7eb]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              {p.actions?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2 pt-1">
                  {p.actions.map((a) => (
                    <a
                      key={a.label}
                      href={a.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        a.primary
                          ? 'inline-flex items-center gap-1 rounded-lg bg-blue-gradient px-4 py-2 font-source-code-pro text-sm font-semibold text-black transition-transform duration-200 hover:scale-[1.03]'
                          : 'inline-flex items-center gap-1 rounded-lg border border-[#5ce1e6]/40 px-4 py-2 font-source-code-pro text-sm font-semibold text-[#5ce1e6] transition-colors duration-200 hover:border-[#5ce1e6] hover:bg-[#5ce1e6]/10'
                      }
                    >
                      {a.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default ProjectShowcase;
