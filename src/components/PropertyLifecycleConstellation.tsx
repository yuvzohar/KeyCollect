import React, { useEffect, useRef } from 'react';
import {
  KEYCOLLECT_LOGO_LIGHT_SRC,
  KEYCOLLECT_LOGO_NATURAL_HEIGHT,
  KEYCOLLECT_LOGO_NATURAL_WIDTH,
} from './AppLogo';

// Exact full-frame bounds of the tightly cropped horizontal KeyCollect logo (/keycollect-logo-light.png, 1168x226)
const LOGO_SX = 0;
const LOGO_SY = 0;
const LOGO_SW = KEYCOLLECT_LOGO_NATURAL_WIDTH;
const LOGO_SH = KEYCOLLECT_LOGO_NATURAL_HEIGHT;
const LOGO_ASPECT = LOGO_SH / LOGO_SW;

export interface PropertyLifecycleConstellationProps {
  theme?: 'light' | 'dark';
  className?: string;
}

interface WordCluster {
  id: number;
  darkColor: string;
  lightColor: string;
  words: string[];
}

// Property lifecycle terms organized into 5 thematic radial clusters
const LIFECYCLE_CLUSTERS: WordCluster[] = [
  {
    id: 0,
    // Acquisition & Planning (matches KeyCollect PLAN rose-coral)
    darkColor: '#F47E8C',
    lightColor: '#B83348',
    words: [
      'Property',
      'Investment',
      'Research',
      'Planning',
      'Budget',
      'Location',
      'Market',
      'Valuation',
      'Assessment',
      'Inspection',
      'Acquisition',
      'Purchase',
      'Mortgage',
      'Loan',
      'Financing',
      'Negotiation',
      'Contract',
      'Legal',
      'Registration',
      'Ownership',
      'Due Diligence',
    ],
  },
  {
    id: 1,
    // Design, Renovation & Construction (matches KeyCollect WORK gold-amber)
    darkColor: '#FBBF24',
    lightColor: '#B45309',
    words: [
      'Renovation',
      'Remodeling',
      'Construction',
      'Development',
      'Architecture',
      'Engineering',
      'Design',
      'Floor Plans',
      'Interior',
      'Flooring',
      'Landscaping',
      'Materials',
      'Furniture',
      'Equipment',
      'Contractor',
      'Professionals',
      'Services',
      'Milestones',
      'Completion',
    ],
  },
  {
    id: 2,
    // Management, Finance & Operations (deep forest green — distinctly darker than the bright KeyCollect logo green)
    darkColor: '#1E8449',
    lightColor: '#14532D',
    words: [
      'Management',
      'Operations',
      'Organization',
      'Scheduling',
      'Tasks',
      'Reminders',
      'Alerts',
      'Expenses',
      'Revenue',
      'Income',
      'Cash Flow',
      'Taxes',
      'Bills',
      'Profit & Loss',
      'Financial',
      'Budgeting',
      'Accounting',
      'Reporting',
      'Analytics',
      'Statistics',
      'Performance',
      'Profitability',
      'Insurance',
      'Utilities',
      'Suppliers',
      'Vendors',
      'Inventory',
      'Maintenance',
    ],
  },
  {
    id: 3,
    // Rental, Hospitality & Accommodation (deep dark spruce-teal — cleanly separated from logo green)
    darkColor: '#1D8A7A',
    lightColor: '#134E4A',
    words: [
      'Rental',
      'Leasing',
      'Tenant',
      'Landlord',
      'Occupancy',
      'Vacancy',
      'Reservation',
      'Booking',
      'Accommodation Platforms',
      'Airbnb',
      'Booking.com',
      'Hospitality',
      'Furnishing',
      'Rent',
      'Deposit',
      'Agreement',
      'Screening',
      'Check-in',
      'Check-out',
      'Communication',
      'Renewal',
      'Collection',
      'Yield',
    ],
  },
  {
    id: 4,
    // Marketing, Publishing & Sales (matches KeyCollect architectural navy/sky accent)
    darkColor: '#7DD3FC',
    lightColor: '#1E4A7A',
    words: [
      'Selling',
      'Resale',
      'Marketing',
      'Publishing',
      'Social Media',
      'Listing',
      'Promotion',
      'Photography',
      'Staging',
      'Brokerage',
      'Agent',
      'Buyer',
      'Offer',
      'Closing',
      'Transfer',
      'Commission',
      'Capital',
      'Appreciation',
      'Equity',
      'Returns',
      'Disposition',
    ],
  },
];

interface GraphNode {
  id: number;
  label: string;
  clusterId: number;
  isRoot: boolean;
  // Base 3D coordinates in normalized unit space
  bx: number;
  by: number;
  bz: number;
  // Subtle organic phase offsets
  driftPhase: number;
  driftAmp: number;
  baseWeight: number;
  darkColor: string;
  lightColor: string;
}

interface GraphEdge {
  source: number;
  target: number;
  clusterId: number;
  isRootLink: boolean;
}

interface BurstPulse {
  edgeIndex: number;
  t: number;
  speed: number;
  size: number;
}

interface SpriteSet {
  sharp: HTMLCanvasElement;
  soft: HTMLCanvasElement;
  far: HTMLCanvasElement;
  logicalW: number;
  logicalH: number;
}

// Deterministic PRNG for stable, balanced 3D placement across renders
function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildConstellationGraph(): {
  nodes: GraphNode[];
  edges: GraphEdge[];
  pulses: BurstPulse[];
} {
  const rand = createSeededRandom(20261126);
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Node 0: Central root node "KeyCollect"
  nodes.push({
    id: 0,
    label: 'KeyCollect',
    clusterId: -1,
    isRoot: true,
    bx: 0,
    by: 0,
    bz: 0,
    driftPhase: 0,
    driftAmp: 0.008,
    baseWeight: 1,
    darkColor: '#2ECC71',
    lightColor: '#129C47',
  });

  // Cluster anchor directions spread evenly across 3D sphere using Fibonacci-style sectors
  const clusterAngles = [
    { theta: 0.18, phi: 1.08 },
    { theta: 1.44, phi: 1.85 },
    { theta: 2.7, phi: 1.15 },
    { theta: 3.96, phi: 1.95 },
    { theta: 5.22, phi: 1.38 },
  ];

  const clusterNodeIds: number[][] = [[], [], [], [], []];

  LIFECYCLE_CLUSTERS.forEach((cluster, cIdx) => {
    const center = clusterAngles[cIdx];
    const count = cluster.words.length;

    cluster.words.forEach((word, wIdx) => {
      const id = nodes.length;
      clusterNodeIds[cIdx].push(id);

      // Spread nodes radially from a clean center clearance shell out to perimeter shells
      const radialTier = wIdx / count; // 0..1
      const radius = 0.35 + Math.pow(radialTier, 0.8) * 0.69 + (rand() - 0.5) * 0.1;

      // Angular spread widens with radius for authentic radial burst fan-out
      const spreadTheta = 0.52 + radialTier * 0.65;
      const spreadPhi = 0.42 + radialTier * 0.52;

      // Golden angle offset inside cluster keeps labels well separated
      const goldenOffset = wIdx * 2.399963229728653;
      const theta = center.theta + Math.cos(goldenOffset) * spreadTheta * (0.45 + rand() * 0.55);
      const phi = Math.max(
        0.24,
        Math.min(
          Math.PI - 0.24,
          center.phi + Math.sin(goldenOffset) * spreadPhi * (0.45 + rand() * 0.55)
        )
      );

      // Balanced spherical distribution with generous padding inside panel borders
      const bx = radius * Math.sin(phi) * Math.cos(theta) * 1.04;
      const by = radius * Math.cos(phi) * 0.92;
      const bz = radius * Math.sin(phi) * Math.sin(theta) * 0.98;

      nodes.push({
        id,
        label: word,
        clusterId: cIdx,
        isRoot: false,
        bx,
        by,
        bz,
        driftPhase: rand() * Math.PI * 2,
        driftAmp: 0.012 + rand() * 0.014,
        baseWeight: wIdx < 4 ? 1.12 : wIdx < 10 ? 1.0 : 0.92,
        darkColor: cluster.darkColor,
        lightColor: cluster.lightColor,
      });
    });
  });

  const edgeKeySet = new Set<string>();
  const addEdge = (source: number, target: number, clusterId: number, isRootLink: boolean) => {
    if (source === target) return;
    const key = source < target ? `${source}-${target}` : `${target}-${source}`;
    if (edgeKeySet.has(key)) return;
    edgeKeySet.add(key);
    edges.push({ source, target, clusterId, isRootLink });
  };

  // Connect central KeyCollect root node to radial spokes across every cluster
  clusterNodeIds.forEach((ids, cIdx) => {
    // Innermost 6 nodes + every 3rd outer node connect directly to KeyCollect
    ids.forEach((nodeId, idx) => {
      if (idx < 6 || idx % 3 === 0) {
        addEdge(0, nodeId, cIdx, true);
      }
    });

    // Connect each node to its 2 closest spatial neighbors inside the cluster
    ids.forEach((nodeId) => {
      const a = nodes[nodeId];
      const neighbors = ids
        .filter((otherId) => otherId !== nodeId)
        .map((otherId) => {
          const b = nodes[otherId];
          const dx = a.bx - b.bx;
          const dy = a.by - b.by;
          const dz = a.bz - b.bz;
          return { id: otherId, d2: dx * dx + dy * dy + dz * dz };
        })
        .sort((u, v) => u.d2 - v.d2);

      if (neighbors[0]) addEdge(nodeId, neighbors[0].id, cIdx, false);
      if (neighbors[1]) addEdge(nodeId, neighbors[1].id, cIdx, false);
    });
  });

  // Cross-cluster lifecycle bridges connecting adjacent stages
  for (let cIdx = 0; cIdx < clusterNodeIds.length; cIdx++) {
    const nextIdx = (cIdx + 1) % clusterNodeIds.length;
    const currIds = clusterNodeIds[cIdx];
    const nextIds = clusterNodeIds[nextIdx];
    for (let k = 0; k < 3; k++) {
      addEdge(currIds[k * 5 + 2], nextIds[k * 5 + 3], cIdx, false);
    }
  }

  // Create subtle glowing particles streaming radially outward from KeyCollect
  const rootEdgeIndices = edges
    .map((e, idx) => (e.isRootLink ? idx : -1))
    .filter((idx) => idx >= 0);

  const pulses: BurstPulse[] = [];
  const pulseCount = Math.min(28, rootEdgeIndices.length);
  for (let i = 0; i < pulseCount; i++) {
    const edgeIndex = rootEdgeIndices[(i * 3) % rootEdgeIndices.length];
    pulses.push({
      edgeIndex,
      t: rand(),
      speed: 0.14 + rand() * 0.18,
      size: 1.5 + rand() * 1.4,
    });
  }

  return { nodes, edges, pulses };
}

function renderTextSprite(
  label: string,
  color: string,
  fontSize: number,
  fontWeight: number,
  blurPx: number,
  dpr: number,
  glowColor?: string
): { canvas: HTMLCanvasElement; logicalW: number; logicalH: number } {
  const pad = Math.ceil(blurPx * 3 + 12);
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  const fontSpec = `${fontWeight} ${fontSize}px "Plus Jakarta Sans", "Manrope", system-ui, -apple-system, sans-serif`;

  let textW = label.length * fontSize * 0.62;
  if (mCtx) {
    mCtx.font = fontSpec;
    textW = mCtx.measureText(label).width;
  }

  const logicalW = Math.ceil(textW + pad * 2);
  const logicalH = Math.ceil(fontSize * 1.45 + pad * 2);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(logicalW * dpr));
  canvas.height = Math.max(1, Math.ceil(logicalH * dpr));

  const ctx = canvas.getContext('2d');
  if (!ctx) return { canvas, logicalW, logicalH };

  ctx.scale(dpr, dpr);
  ctx.font = fontSpec;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cx = logicalW / 2;
  const cy = logicalH / 2;

  if (blurPx > 0 && 'filter' in ctx) {
    ctx.filter = `blur(${blurPx}px)`;
    ctx.fillStyle = color;
    ctx.fillText(label, cx, cy);
    ctx.filter = 'none';
  } else if (blurPx > 0) {
    // Graceful soft-focus fallback for browsers without CanvasRenderingContext2D.filter
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.24;
    const offsets = [
      [-blurPx * 0.6, 0],
      [blurPx * 0.6, 0],
      [0, -blurPx * 0.6],
      [0, blurPx * 0.6],
      [-blurPx * 0.4, -blurPx * 0.4],
      [blurPx * 0.4, blurPx * 0.4],
    ];
    for (const [ox, oy] of offsets) {
      ctx.fillText(label, cx + ox, cy + oy);
    }
    ctx.globalAlpha = 0.55;
    ctx.fillText(label, cx, cy);
  } else {
    if (glowColor) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = color;
    ctx.fillText(label, cx, cy);
  }

  return { canvas, logicalW, logicalH };
}

function buildSpritesForTheme(nodes: GraphNode[], isLight: boolean, dpr: number): Map<number, SpriteSet> {
  const map = new Map<number, SpriteSet>();
  const baseFontSize = 16;

  for (const node of nodes) {
    if (node.isRoot) continue;
    const color = isLight ? node.lightColor : node.darkColor;
    const fontSize = Math.round(baseFontSize * node.baseWeight);
    const weight = node.baseWeight > 1.05 ? 700 : 600;
    const glow = isLight ? 'rgba(255,255,255,0.65)' : `${color}44`;

    const sharp = renderTextSprite(node.label, color, fontSize, weight, 0, dpr, glow);
    const soft = renderTextSprite(node.label, color, fontSize, weight, 1.8, dpr);
    const far = renderTextSprite(node.label, color, fontSize, weight, 4.0, dpr);

    map.set(node.id, {
      sharp: sharp.canvas,
      soft: soft.canvas,
      far: far.canvas,
      logicalW: sharp.logicalW,
      logicalH: sharp.logicalH,
    });
  }

  return map;
}

export const PropertyLifecycleConstellation: React.FC<PropertyLifecycleConstellationProps> = ({
  theme = 'dark',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const graphRef = useRef<ReturnType<typeof buildConstellationGraph> | null>(null);
  const themeRef = useRef<'light' | 'dark'>(theme);
  const spritesRef = useRef<Map<number, SpriteSet>>(new Map());
  const dprRef = useRef<number>(1);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const logoLoadedRef = useRef<boolean>(false);

  themeRef.current = theme;

  // Preload KeyCollect logo image for the central root node
  useEffect(() => {
    const img = new Image();
    img.decoding = 'async';
    img.src = KEYCOLLECT_LOGO_LIGHT_SRC;
    const markLoaded = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        logoImgRef.current = img;
        logoLoadedRef.current = true;
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    } else {
      img.onload = markLoaded;
    }
    return () => {
      img.onload = null;
    };
  }, []);

  // Rebuild pre-baked depth-of-field text sprites whenever theme changes
  useEffect(() => {
    if (!graphRef.current) {
      graphRef.current = buildConstellationGraph();
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dprRef.current = dpr;
    spritesRef.current = buildSpritesForTheme(graphRef.current.nodes, theme === 'light', dpr);
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!graphRef.current) {
      graphRef.current = buildConstellationGraph();
    }
    const { nodes, edges, pulses } = graphRef.current;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dprRef.current = dpr;
    if (spritesRef.current.size === 0) {
      spritesRef.current = buildSpritesForTheme(nodes, themeRef.current === 'light', dpr);
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 520;

    // Always read untransformed layout dimensions (clientWidth/clientHeight) so CSS 3D flip
    // transforms (e.g., rotateY(-90deg) on mount) never shrink or misalign the canvas buffer.
    const syncSize = () => {
      const nextW = container.clientWidth;
      const nextH = container.clientHeight;
      if (nextW <= 0 || nextH <= 0) return;
      width = Math.max(120, Math.floor(nextW));
      height = Math.max(120, Math.floor(nextH));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetCanvasW = Math.floor(width * nextDpr);
      const targetCanvasH = Math.floor(height * nextDpr);
      if (canvas.width !== targetCanvasW || canvas.height !== targetCanvasH) {
        canvas.width = targetCanvasW;
        canvas.height = targetCanvasH;
      }
      if (nextDpr !== dprRef.current) {
        dprRef.current = nextDpr;
        spritesRef.current = buildSpritesForTheme(nodes, themeRef.current === 'light', nextDpr);
      }
    };

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    // Interactive mouse / touch parallax state
    const pointer = {
      nx: 0,
      ny: 0,
      sx: 0,
      sy: 0,
      px: -9999,
      py: -9999,
      active: false,
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;
      const rx = (e.clientX - rect.left) / rect.width;
      const ry = (e.clientY - rect.top) / rect.height;
      pointer.px = rx * width;
      pointer.py = ry * height;
      pointer.nx = Math.max(-1, Math.min(1, rx * 2 - 1));
      pointer.ny = Math.max(-1, Math.min(1, ry * 2 - 1));
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.nx = 0;
      pointer.ny = 0;
      pointer.px = -9999;
      pointer.py = -9999;
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    // Projected coordinates scratch buffer
    const projected: {
      node: GraphNode;
      x: number;
      y: number;
      z: number;
      scale: number;
      depthNorm: number; // 0 (far back) -> 1 (closest front)
    }[] = new Array(nodes.length);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let baseYaw = 0.25;

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Smooth spring-damped mouse parallax
      pointer.sx += (pointer.nx - pointer.sx) * Math.min(1, dt * 4.5);
      pointer.sy += (pointer.ny - pointer.sy) * Math.min(1, dt * 4.5);

      const rotSpeed = prefersReducedMotion ? 0.025 : 0.135;
      baseYaw += dt * rotSpeed;

      const rotY = baseYaw + pointer.sx * 0.55;
      const rotX = 0.16 + Math.sin(elapsed * 0.28) * 0.09 - pointer.sy * 0.42;
      const rotZ = Math.sin(elapsed * 0.19) * 0.04;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosZ = Math.cos(rotZ);
      const sinZ = Math.sin(rotZ);

      // Guard against layout size changes (e.g. after AnimatePresence flip/slide transitions)
      const layoutW = container.clientWidth;
      const layoutH = container.clientHeight;
      if (layoutW > 0 && layoutH > 0 && (Math.max(120, Math.floor(layoutW)) !== width || Math.max(120, Math.floor(layoutH)) !== height)) {
        syncSize();
      }

      const isLight = themeRef.current === 'light';
      const curDpr = dprRef.current;

      ctx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Responsive 3D projection geometry scaled ~18-20% smaller for generous padding from borders
      const isCompact = width < 440;
      const radiusX = width * (isCompact ? 0.34 : 0.35);
      const radiusY = height * (isCompact ? 0.32 : 0.34);
      const radiusZ = Math.min(width, height) * 0.37;
      const cameraDist = Math.max(width, height) * 1.42;
      const focalLen = cameraDist * 0.96;

      const centerX = width * 0.5;
      const centerY = height * 0.5;

      // Subtle atmospheric radial spotlight behind central KeyCollect root
      const bgGlow = ctx.createRadialGradient(
        centerX - pointer.sx * 14,
        centerY - pointer.sy * 10,
        6,
        centerX,
        centerY,
        Math.min(width, height) * 0.42
      );
      if (isLight) {
        bgGlow.addColorStop(0, 'rgba(18, 156, 71, 0.13)');
        bgGlow.addColorStop(0.45, 'rgba(46, 204, 113, 0.05)');
        bgGlow.addColorStop(1, 'rgba(234, 244, 236, 0)');
      } else {
        bgGlow.addColorStop(0, 'rgba(46, 204, 113, 0.18)');
        bgGlow.addColorStop(0.42, 'rgba(18, 156, 71, 0.06)');
        bgGlow.addColorStop(1, 'rgba(17, 26, 19, 0)');
      }
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      // 1. Project all 3D nodes to 2D screen space
      let hoveredId = -1;
      let bestHoverDist2 = 34 * 34;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const drift = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.75 + node.driftPhase) * node.driftAmp;

        const nx = node.bx + drift;
        const ny = node.by + Math.cos(elapsed * 0.6 + node.driftPhase) * node.driftAmp;
        const nz = node.bz;

        // Rotate around Y
        const x1 = nx * cosY - nz * sinY;
        const z1 = nx * sinY + nz * cosY;

        // Rotate around X
        const y2 = ny * cosX - z1 * sinX;
        const z2 = ny * sinX + z1 * cosX;

        // Gentle roll around Z
        const x3 = x1 * cosZ - y2 * sinZ;
        const y3 = x1 * sinZ + y2 * cosZ;

        const worldX = x3 * radiusX;
        const worldY = y3 * radiusY;
        const worldZ = z2 * radiusZ;

        const perspective = focalLen / Math.max(120, cameraDist - worldZ);
        const depthNorm = Math.max(0, Math.min(1, (worldZ + radiusZ) / (radiusZ * 2)));

        // Depth-layered interactive mouse parallax (closer nodes move more)
        const parallaxFactor = (depthNorm - 0.35) * 22;
        const screenX = centerX + worldX * perspective - pointer.sx * parallaxFactor;
        const screenY = centerY + worldY * perspective - pointer.sy * parallaxFactor;

        projected[i] = {
          node,
          x: screenX,
          y: screenY,
          z: worldZ,
          scale: perspective,
          depthNorm,
        };

        if (pointer.active && !node.isRoot && depthNorm > 0.32) {
          const dx = screenX - pointer.px;
          const dy = screenY - pointer.py;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestHoverDist2) {
            bestHoverDist2 = d2;
            hoveredId = i;
          }
        }
      }

      // 2. Draw radial burst & constellation edges
      ctx.lineCap = 'round';
      for (let i = 0; i < edges.length; i++) {
        const edge = edges[i];
        const a = projected[edge.source];
        const b = projected[edge.target];
        const avgDepth = (a.depthNorm + b.depthNorm) * 0.5;
        const isHighlighted = hoveredId !== -1 && (edge.source === hoveredId || edge.target === hoveredId);

        let alpha = edge.isRootLink
          ? 0.07 + avgDepth * 0.16
          : 0.04 + avgDepth * 0.12;

        if (isHighlighted) {
          alpha = isLight ? 0.58 : 0.65;
        }

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineWidth = isHighlighted ? 1.45 : edge.isRootLink ? 0.9 : 0.65;

        if (isHighlighted) {
          ctx.strokeStyle = isLight ? 'rgba(20, 83, 45, 0.65)' : 'rgba(46, 204, 113, 0.72)';
        } else if (edge.isRootLink) {
          ctx.strokeStyle = isLight
            ? `rgba(20, 83, 45, ${alpha.toFixed(3)})`
            : `rgba(46, 204, 113, ${alpha.toFixed(3)})`;
        } else {
          ctx.strokeStyle = isLight
            ? `rgba(30, 58, 42, ${alpha.toFixed(3)})`
            : `rgba(186, 224, 198, ${alpha.toFixed(3)})`;
        }
        ctx.stroke();
      }

      // 3. Draw subtle traveling radial energy particles streaming outward from KeyCollect
      if (!prefersReducedMotion) {
        for (let i = 0; i < pulses.length; i++) {
          const p = pulses[i];
          p.t = (p.t + dt * p.speed) % 1;
          const edge = edges[p.edgeIndex];
          const src = projected[edge.source];
          const dst = projected[edge.target];

          const px = src.x + (dst.x - src.x) * p.t;
          const py = src.y + (dst.y - src.y) * p.t;
          const depth = src.depthNorm + (dst.depthNorm - src.depthNorm) * p.t;
          const envelope = Math.sin(p.t * Math.PI);
          const alpha = envelope * (0.28 + depth * 0.55);

          ctx.beginPath();
          ctx.arc(px, py, p.size * (0.7 + depth * 0.55), 0, Math.PI * 2);
          ctx.fillStyle = isLight
            ? `rgba(20, 83, 45, ${alpha.toFixed(3)})`
            : `rgba(74, 222, 128, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      // 4. Sort orbiting word nodes back-to-front (painter's algorithm);
      // draw central KeyCollect root node LAST so orbiting words never obscure the logo
      const sorted = [...projected].sort((u, v) => u.z - v.z);
      const sprites = spritesRef.current;

      // Focal plane sits near the center-front so mid-front words are razor sharp,
      // while distant back words and very close edge words get authentic depth-of-field blur
      const focusNorm = 0.62;
      let rootItem: (typeof projected)[number] | null = null;

      for (let i = 0; i < sorted.length; i++) {
        const item = sorted[i];
        const { node, x, y, scale, depthNorm } = item;

        if (node.isRoot) {
          rootItem = item;
          continue;
        }

        const spriteSet = sprites.get(node.id);
        if (!spriteSet) continue;

        const isHovered = node.id === hoveredId;
        const distFromFocus = Math.abs(depthNorm - focusNorm);
        // Normalize blur intensity 0..1 (hovered nodes snap into crisp focus)
        const blurFactor = isHovered ? 0 : Math.min(1, Math.max(0, (distFromFocus - 0.11) / 0.52));

        // Perspective scaling + responsive legibility clamp (adapts cleanly to both tall split panels and 16:9 cards)
        const minDim = Math.min(width, height);
        const responsiveFactor =
          minDim < 240 ? 0.56 : minDim < 360 ? 0.72 : isCompact ? 0.68 : width < 640 ? 0.78 : 0.88;
        const drawScale =
          Math.max(0.54, Math.min(1.36, scale * 0.96)) *
          responsiveFactor *
          (isHovered ? 1.18 : 1);

        // Depth-based atmospheric opacity
        const baseAlpha = isHovered
          ? 1
          : Math.max(0.24, Math.min(0.96, 0.26 + Math.pow(depthNorm, 0.85) * 0.74));

        const drawW = spriteSet.logicalW * drawScale;
        const drawH = spriteSet.logicalH * drawScale;
        const drawX = x - drawW * 0.5;
        const drawY = y - drawH * 0.5;

        // Smooth 3-tier depth-of-field sprite crossfade
        if (blurFactor < 0.08) {
          ctx.globalAlpha = baseAlpha;
          ctx.drawImage(spriteSet.sharp, drawX, drawY, drawW, drawH);
        } else if (blurFactor < 0.55) {
          const mix = (blurFactor - 0.08) / 0.47;
          ctx.globalAlpha = baseAlpha * (1 - mix);
          ctx.drawImage(spriteSet.sharp, drawX, drawY, drawW, drawH);
          ctx.globalAlpha = baseAlpha * mix;
          ctx.drawImage(spriteSet.soft, drawX, drawY, drawW, drawH);
        } else {
          const mix = (blurFactor - 0.55) / 0.45;
          ctx.globalAlpha = baseAlpha * (1 - mix);
          ctx.drawImage(spriteSet.soft, drawX, drawY, drawW, drawH);
          ctx.globalAlpha = baseAlpha * mix;
          ctx.drawImage(spriteSet.far, drawX, drawY, drawW, drawH);
        }

        ctx.globalAlpha = 1;
      }

      // 5. Render central KeyCollect logo node ON TOP of all orbiting words on a 100% solid pure white backdrop,
      // sized so the text height inside the logo aligns with the orbiting nodes' text height
      if (rootItem) {
        const { x, y, scale } = rootItem;
        const minDim = Math.min(width, height);
        const responsiveFactor =
          minDim < 240 ? 0.56 : minDim < 360 ? 0.72 : isCompact ? 0.68 : width < 640 ? 0.78 : 0.88;
        const logoScale = Math.max(0.92, Math.min(1.06, scale));
        // Base orbiting node text renders at ~16 * 0.96 * responsiveFactor px;
        // inside the cropped logo PNG, the letterforms occupy ~74% of the crop height.
        const nodeTextPx = 16 * 0.96 * responsiveFactor * logoScale;
        const logoH = Math.max(13, Math.round(nodeTextPx / 0.74));
        const logoW = Math.round(logoH / LOGO_ASPECT);

        const padX = Math.max(10, Math.round(logoW * 0.14));
        const padY = Math.max(6, Math.round(logoH * 0.42));
        const pillW = logoW + padX * 2;
        const pillH = logoH + padY * 2;
        const pillX = x - pillW / 2;
        const pillY = y - pillH / 2;
        const pillR = pillH / 2;

        ctx.save();
        ctx.globalAlpha = 1;

        // Soft feathered outer white aura around the solid white center badge
        const auraRx = pillW * 0.68;
        const auraRy = pillH * 1.1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(auraRx, auraRy);
        const outerAura = ctx.createRadialGradient(0, 0, 0.35, 0, 0, 1);
        outerAura.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        outerAura.addColorStop(0.65, 'rgba(255, 255, 255, 0.34)');
        outerAura.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = outerAura;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 100% solid pure white (#FFFFFF) capsule directly behind the logo icon & letters (zero transparency)
        ctx.save();
        ctx.shadowColor = isLight ? 'rgba(15, 24, 17, 0.10)' : 'rgba(0, 0, 0, 0.36)';
        ctx.shadowBlur = isLight ? 16 : 22;
        ctx.shadowOffsetY = 3;
        ctx.beginPath();
        ctx.moveTo(pillX + pillR, pillY);
        ctx.lineTo(pillX + pillW - pillR, pillY);
        ctx.arcTo(pillX + pillW, pillY, pillX + pillW, pillY + pillR, pillR);
        ctx.arcTo(pillX + pillW, pillY + pillH, pillX + pillW - pillR, pillY + pillH, pillR);
        ctx.lineTo(pillX + pillR, pillY + pillH);
        ctx.arcTo(pillX, pillY + pillH, pillX, pillY + pillR, pillR);
        ctx.arcTo(pillX, pillY, pillX + pillR, pillY, pillR);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();

        // Subtle crisp perimeter stroke to frame the pure white backdrop cleanly
        ctx.beginPath();
        ctx.moveTo(pillX + pillR, pillY);
        ctx.lineTo(pillX + pillW - pillR, pillY);
        ctx.arcTo(pillX + pillW, pillY, pillX + pillW, pillY + pillR, pillR);
        ctx.arcTo(pillX + pillW, pillY + pillH, pillX + pillW - pillR, pillY + pillH, pillR);
        ctx.lineTo(pillX + pillR, pillY + pillH);
        ctx.arcTo(pillX, pillY + pillH, pillX, pillY + pillR, pillR);
        ctx.arcTo(pillX, pillY, pillX + pillR, pillY, pillR);
        ctx.closePath();
        ctx.strokeStyle = isLight ? 'rgba(207, 224, 210, 0.85)' : 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();

        const logoImg = logoImgRef.current;
        if (logoLoadedRef.current && logoImg) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(
            logoImg,
            LOGO_SX,
            LOGO_SY,
            LOGO_SW,
            LOGO_SH,
            x - logoW / 2,
            y - logoH / 2,
            logoW,
            logoH
          );
        } else {
          // Brief fallback while logo PNG decodes on initial mount
          const fallbackSize = Math.max(12, Math.round(nodeTextPx));
          ctx.font = `800 ${fallbackSize}px "Plus Jakarta Sans", "Manrope", system-ui, -apple-system, sans-serif`;
          ctx.textBaseline = 'middle';
          ctx.textAlign = 'left';
          const keyWidth = ctx.measureText('Key').width;
          const collectWidth = ctx.measureText('Collect').width;
          const startX = x - (keyWidth + collectWidth) / 2;
          ctx.fillStyle = '#0F1811';
          ctx.fillText('Key', startX, y);
          ctx.fillStyle = '#129C47';
          ctx.fillText('Collect', startX + keyWidth, y);
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      aria-label="KeyCollect interactive 3D property lifecycle constellation"
    >
      <canvas ref={canvasRef} className="block w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
};

export default PropertyLifecycleConstellation;
