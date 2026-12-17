import React, { useEffect, useRef, useState } from "react";
import ThemeToggleButton from './ThemeToggleButton'
const SKILLS = [
  { name: "HTML", level: 85 },
  { name: "CSS", level: 80 },
  { name: "JavaScript", level: 88 },
  { name: "React", level: 90 },
  { name: "Node.js", level: 75 },
  { name: "Git", level: 82 },
  { name: "TypeScript", level: 70 },
  { name: "Tailwind CSS", level: 78 },
];

const COUNT_DURATION = 1500;

// Counts a number up from 0 to `target` over `duration` ms, only once
// `start` becomes true. Returns the current animated value and whether
// the animation has finished.
function useCountUp(target, start, duration = COUNT_DURATION) {
  const [value, setValue] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!start) return;

    let startTime = null;
    let rafId;

    const tick = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(Math.round(eased * target));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDone(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, target, duration]);

  return [value, done];
}

function SkillBar({ name, level, isVisible }) {
  const [count, done] = useCountUp(level, isVisible);

  return (
    <div className={`skill-item${isVisible ? " visible" : ""}`}>
      <div className="skill-item-header">
        <span className="skill-name">{name}</span>
        <span className="skill-percent" aria-hidden="true">
          {count}%
        </span>
      </div>

      <div
        className="skill-bar-track"
        role="progressbar"
        aria-label={`${name} proficiency`}
        aria-valuenow={isVisible ? level : 0}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="skill-bar-fill"
          style={{ width: isVisible ? `${level}%` : "0%" }}
        />
      </div>

      {/* Visually hidden live region: announces the final value once,
          instead of spamming assistive tech on every animation frame. */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {done ? `${name} proficiency: ${level} percent` : ""}
      </span>
    </div>
  );
}

function Skills() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  // Theme comes from the app-wide ThemeProvider (see ThemeContext.jsx),
  // which adds/removes .dark-theme on <html> -- the same class your site's
  // overall dark-mode toggle already uses. The actual color swap happens
  // purely in CSS via the `.dark-theme .skills-section` selector below, so
  // this component doesn't need to re-render on theme change.
  useTheme();

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="skills-section" id="skills" ref={sectionRef}>
      <style>{`
        .skills-section {
          /* Default = light/normal, matches the rest of the site until
             the overall dark-mode toggle adds .dark-theme somewhere above. */
          --bg-start: #ffffff;
          --bg-end: #ffffff;
          --text-heading-1: #2563eb;
          --text-heading-2: #7c3aed;
          --text-body: #475569;
          --text-name: #1e293b;
          --text-percent: #1d4ed8;
          --track-bg: rgba(100, 116, 139, 0.15);
          --bar-start: #2563eb;
          --bar-end: #7c3aed;
          --shimmer: rgba(255, 255, 255, 0.55);
          --section-shadow: none;

          width: 100%;
          padding: 5rem 1.5rem;
          background: linear-gradient(180deg, var(--bg-start) 0%, var(--bg-end) 100%);
          color: var(--text-body);
          box-sizing: border-box;
          box-shadow: var(--section-shadow);
          transition: background 0.4s ease, color 0.4s ease, box-shadow 0.4s ease;
        }

        /* Driven by your site's existing overall dark-mode toggle, which
           adds/removes .dark-theme on a shared ancestor (e.g. <body>).
           Colors are pulled straight from your existing dark-theme palette. */
        .dark-theme .skills-section {
          --bg-start: var(--body-bg-color);
          --bg-end: var(--card-bg-color);
          --text-heading-1: #60a5fa;
          --text-heading-2: #a78bfa;
          --text-body: var(--text-color-light);
          --text-name: var(--text-color);
          --text-percent: #93c5fd;
          --track-bg: var(--card-bg-color);
          --bar-start: #3b82f6;
          --bar-end: #8b5cf6;
          --shimmer: rgba(255, 255, 255, 0.25);
          --section-shadow: var(--box-shadow);
        }

        .skills-container {
          max-width: 1100px;
          margin: 0 auto;
        }

        .skills-heading {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 2.5rem;
          gap: 1.25rem;
        }

        .skills-heading h2 {
          font-size: clamp(1.75rem, 4vw, 2.5rem);
          font-weight: 700;
          margin: 0;
          background: linear-gradient(90deg, var(--text-heading-1), var(--text-heading-2));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .skills-heading p {
          color: var(--text-body);
          font-size: 1rem;
          max-width: 560px;
          margin: 0;
          transition: color 0.4s ease;
        }

        .skills-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.75rem 2.5rem;
        }

        .skill-item {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          opacity: 0;
          transform: translateY(16px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .skill-item.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .skill-item-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          font-size: 0.95rem;
        }

        .skill-name {
          font-weight: 600;
          color: var(--text-name);
          letter-spacing: 0.01em;
          transition: color 0.4s ease;
        }

        .skill-percent {
          font-weight: 500;
          color: var(--text-percent);
          font-variant-numeric: tabular-nums;
          min-width: 2.5em;
          text-align: right;
          transition: color 0.4s ease;
        }

        .skill-bar-track {
          position: relative;
          width: 100%;
          height: 10px;
          background: var(--track-bg);
          border-radius: 999px;
          overflow: hidden;
          transition: background 0.4s ease;
        }

        .skill-bar-fill {
          height: 100%;
          width: 0%;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--bar-start), var(--bar-end));
          transition: width 1.1s cubic-bezier(0.22, 1, 0.36, 1), background 0.4s ease;
          position: relative;
        }

        .skill-bar-fill::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent, var(--shimmer), transparent);
          transform: translateX(-100%);
          animation: shimmer 2.2s ease-in-out infinite;
        }

        .skill-item.visible .skill-bar-fill::after {
          animation-play-state: running;
        }

        .skill-item:not(.visible) .skill-bar-fill::after {
          animation-play-state: paused;
        }

        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        @media (max-width: 720px) {
          .skills-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .skills-section {
            padding: 3.5rem 1.25rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .skill-item,
          .skill-bar-fill,
          .skill-bar-fill::after,
          .skills-section {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <div className="skills-container">
        <div className="skills-heading">
          <h2>Skills &amp; Proficiency</h2>
          <p>A snapshot of the technologies I work with and how comfortable I am with each.</p>
        </div>

        <div className="skills-grid">
          {SKILLS.map((skill) => (
            <SkillBar
              key={skill.name}
              name={skill.name}
              level={skill.level}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ThemeToggleButton;