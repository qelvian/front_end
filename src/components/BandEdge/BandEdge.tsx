import './BandEdge.css';

export type EdgeKind = 'arch' | 'scallop' | 'notch' | 'torn' | 'steps' | 'wave';

interface BandEdgeProps {
  kind: EdgeKind;
  /** Colour of the band the edge belongs to */
  fill: string;
  /** top: the band cuts upward into the band above. bottom: it hangs into the band below. */
  side?: 'top' | 'bottom';
}

// Hand-drawn outlines on a 1440 by 80 canvas. The band's own colour sits below the outline.
const edges: Record<EdgeKind, string> = {
  arch: 'M0 0 H1440 V8 C1180 86 260 86 0 8 Z',
  scallop:
    'M0 80 V44 C40 4 100 4 140 44 C178 6 242 4 282 42 C322 6 386 8 424 46 C466 6 530 4 568 42 C606 2 672 6 712 44 C752 4 816 6 856 40 C896 6 958 4 998 44 C1036 6 1102 8 1140 42 C1180 4 1244 6 1284 44 C1322 8 1388 4 1440 40 V80 Z',
  notch:
    'M0 80 V30 H212 L236 6 L260 30 H618 V12 H664 V30 H1010 L1048 4 L1086 30 H1306 V14 H1350 V30 H1440 V80 Z',
  torn:
    'M0 80 V38 L38 31 L71 42 L118 28 L160 36 L205 22 L247 39 L290 30 L332 44 L381 27 L422 35 L470 24 L512 40 L560 29 L611 37 L650 21 L700 34 L742 28 L790 43 L836 26 L880 33 L928 22 L972 38 L1020 30 L1066 41 L1110 25 L1158 36 L1204 27 L1250 40 L1296 24 L1340 35 L1390 28 L1440 37 V80 Z',
  steps: 'M0 80 V58 H300 V40 H640 V22 H1020 V8 H1440 V80 Z',
  wave: 'M0 80 V40 C180 6 340 70 540 38 C740 6 900 64 1100 34 C1260 12 1360 30 1440 22 V80 Z',
};

export function BandEdge({ kind, fill, side = 'top' }: BandEdgeProps) {
  return (
    <svg
      className={`band-edge band-edge--${side}`}
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={edges[kind]} fill={fill} />
    </svg>
  );
}
