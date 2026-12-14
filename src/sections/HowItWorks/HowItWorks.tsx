import { useEffect, useRef, useState } from 'react';
import { SectionHead } from '../../components/SectionHead/SectionHead';
import { ShapeBadge, type BadgeShape } from '../../components/Shapes/ShapeBadge';
import { BandEdge } from '../../components/BandEdge/BandEdge';
import './HowItWorks.css';

const steps: { title: string; text: string; shape: BadgeShape; colour: 'raspberry' | 'amber' | 'paper' | 'ink' }[] = [
  {
    title: 'Register the entities',
    text: 'Add the organizations, departments, people, products and documents you care about. One record each.',
    shape: 'circle',
    colour: 'raspberry',
  },
  {
    title: 'Connect them with typed relationships',
    text: 'Say who owns what, who reports to whom, what supplies what and which document covers it.',
    shape: 'square',
    colour: 'amber',
  },
  {
    title: 'Classify with categories, tags and metadata',
    text: 'Group records the way your teams already talk about them, so they turn up when someone looks.',
    shape: 'triangle',
    colour: 'paper',
  },
  {
    title: 'Explore and search',
    text: 'Search by name, category or metadata. Open a record on the graph and follow its links outward.',
    shape: 'half',
    colour: 'ink',
  },
];

/** One continuous ribbon through the four badges, measured from the real layout. */
function useRibbon() {
  const stairs = useRef<HTMLOListElement>(null);
  const [path, setPath] = useState('');
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const box = stairs.current;
    if (!box) return;
    const measure = () => {
      const origin = box.getBoundingClientRect();
      const points = Array.from(box.querySelectorAll('.step .shape-badge')).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 };
      });
      if (points.length < 2) return;
      let d = `M${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        // Swing out to the side and drop down, like a strip of paper folded between steps
        d += ` C${a.x + (b.x - a.x) * 0.9} ${a.y}, ${b.x - (b.x - a.x) * 0.1} ${b.y - (b.y - a.y) * 0.6}, ${b.x} ${b.y}`;
      }
      setPath(d);
      setSize({ w: origin.width, h: origin.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return { stairs, path, size };
}

export function HowItWorks() {
  const { stairs, path, size } = useRibbon();

  return (
    <section id="how-it-works" className="how band band--mint" data-nav="how-it-works" aria-labelledby="how-title">
      <BandEdge kind="scallop" fill="var(--mint)" />
      <div className="wrap">
        <SectionHead
          id="how-title"
          number="01"
          shape="square"
          colour="amber"
          title={
            <>
              How it works, in <span className="strip strip--paper">four steps</span>
            </>
          }
        />

        <div className="how__stairs-wrap">
          {path && (
            <svg className="how__ribbon" width={size.w} height={size.h} aria-hidden="true" focusable="false">
              <path className="how__ribbon-edge" d={path} pathLength={1} />
              <path className="how__ribbon-colour" d={path} pathLength={1} />
            </svg>
          )}
          <ol className="how__stairs" ref={stairs}>
            {steps.map((step, i) => (
              <li key={step.title} className="step reveal" style={{ '--delay': `${i * 90}ms` } as React.CSSProperties}>
                <ShapeBadge shape={step.shape} colour={step.colour} size="lg">
                  {i + 1}
                </ShapeBadge>
                <div className="step__body">
                  <h3 className="step__title">{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="how__note">
          <span className="strip strip--amber">Every record is entered by your team.</span> Qelvian does not import
          anything from your other systems.
        </p>
      </div>
    </section>
  );
}
