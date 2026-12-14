import { useId, useMemo, useState } from 'react';
import {
  describe,
  entityById,
  entityTypeLabels,
  sampleGraph,
  shortestPath,
  type Graph,
  type RelationshipTypeId,
} from '../../lib/graph';
import { ATLAS_SIZE, ribbonPath } from '../../lib/atlasGeometry';
import { EntityShape } from '../../components/Shapes/EntityShape';
import { plural } from '../../lib/text';
import './PathTracer.css';

interface PathTracerProps {
  graph?: Graph;
  initialFrom?: string;
  initialTo?: string;
}

/** Ends with one full stop, even when the last name already has one. */
const sentence = (text: string) => (text.endsWith('.') ? text : `${text}.`);

export default function PathTracer({ graph = sampleGraph, initialFrom = 'p1', initialTo = 'pr2' }: PathTracerProps) {
  const uid = `tracer${useId()}`;
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [follow, setFollow] = useState<Set<RelationshipTypeId>>(() => new Set(graph.types.map((t) => t.id)));

  const result = useMemo(() => shortestPath(graph, from, to, follow), [graph, from, to, follow]);
  const start = entityById(graph, from)!;
  const end = entityById(graph, to)!;
  const sorted = useMemo(() => [...graph.entities].sort((a, b) => a.name.localeCompare(b.name)), [graph]);
  const onRoute = new Set(result?.nodes ?? []);

  let summary: string;
  if (from === to) summary = `${sentence(`Both fields name ${start.name}`)} Pick two different entities.`;
  else if (!result) summary = sentence(`No connection found between ${start.name} and ${end.name}`);
  else summary = sentence(`${plural(result.hops.length, 'hop')} from ${start.name} to ${end.name}`);

  function toggle(id: RelationshipTypeId) {
    const next = new Set(follow);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFollow(next);
  }

  // Draw each hop the same way the atlas draws that relationship.
  const route = result?.hops.map((r) => ({
    id: r.id,
    type: r.type,
    d: ribbonPath(entityById(graph, r.from)!, entityById(graph, r.to)!, r.id),
  }));

  return (
    <div className="tracer">
      <div className="tracer__controls">
        <div className="tracer__pick">
          <label htmlFor={`${uid}-from`}>From</label>
          <select id={`${uid}-from`} value={from} onChange={(event) => setFrom(event.target.value)}>
            {sorted.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({entityTypeLabels[e.type].toLowerCase()})
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="tracer__swap needs-js"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
        >
          Swap
        </button>
        <div className="tracer__pick">
          <label htmlFor={`${uid}-to`}>To</label>
          <select id={`${uid}-to`} value={to} onChange={(event) => setTo(event.target.value)}>
            {sorted.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({entityTypeLabels[e.type].toLowerCase()})
              </option>
            ))}
          </select>
        </div>
        <fieldset className="tracer__follow">
          <legend>Follow these relationships</legend>
          {graph.types.map((t) => (
            <label key={t.id} data-type={t.id}>
              <input type="checkbox" checked={follow.has(t.id)} onChange={() => toggle(t.id)} />
              <span className="tracer__swatch" aria-hidden="true" />
              {t.label}
            </label>
          ))}
        </fieldset>
        <p className="tracer__nojs no-js-only">Choosing entities needs JavaScript. This is one sample route.</p>
      </div>

      <div className="tracer__result">
        <p className={`tracer__summary${result && from !== to ? '' : ' is-empty'}`} role="status" aria-live="polite">
          {summary}
        </p>

        <svg className="tracer__map" viewBox={`0 0 ${ATLAS_SIZE} ${ATLAS_SIZE}`} aria-hidden="true" focusable="false">
          <rect className="tracer__ground" x="8" y="8" width="744" height="744" />
          {graph.relationships.map((r) => (
            <path
              key={r.id}
              className="tracer__faint"
              d={ribbonPath(entityById(graph, r.from)!, entityById(graph, r.to)!, r.id)}
            />
          ))}
          <g key={`${from}-${to}-${[...follow].join()}`} className="tracer__route">
            {route?.map((hop, i) => (
              <g key={hop.id} className={`tracer__hop tracer__hop--${hop.type}`} style={{ '--i': i } as React.CSSProperties}>
                <path className="tracer__hop-edge" d={hop.d} pathLength={1} />
                <path className="tracer__hop-colour" d={hop.d} pathLength={1} />
              </g>
            ))}
          </g>
          {graph.entities.map((e) => (
            <g key={e.id} className={onRoute.has(e.id) ? 'tracer__stop' : 'tracer__off'}>
              <EntityShape type={e.type} x={e.x} y={e.y} scale={onRoute.has(e.id) ? 0.95 : 0.6} shadow={onRoute.has(e.id) ? 6 : 3} />
              {onRoute.has(e.id) && (
                <text className="tracer__label" x={e.x} y={e.y + 54} textAnchor="middle">
                  {e.name}
                </text>
              )}
            </g>
          ))}
        </svg>

        {result && result.hops.length > 0 && (
          <ol className="tracer__hops">
            {result.hops.map((r, i) => (
              <li key={r.id} data-type={r.type}>
                <span className="tracer__step">Hop {i + 1}</span>
                <span className="tracer__swatch" aria-hidden="true" />
                <span>{describe(graph, r)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
