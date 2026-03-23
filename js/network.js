/* ================================================================
   NETWORK VISUALISATIONS — D3 v7 Force-directed graphs
   ================================================================ */

/* ── Shared tooltip ───────────────────────────────────────────── */
let _tooltip = null;

function getTooltip() {
  if (!_tooltip) {
    _tooltip = d3.select('body')
      .append('div')
      .attr('class', 'network-tooltip')
      .attr('role', 'tooltip')
      .attr('aria-live', 'polite');
  }
  return _tooltip;
}

function showTooltip(event, d) {
  const tt = getTooltip();
  const color = CLUSTER_COLORS[d.cluster] || '#718096';
  tt.html(`
    <div class="tooltip-name">${d.id}</div>
    <div class="tooltip-desc">${d.role ? d.role.slice(0, 80) + '…' : d.fullName || ''}</div>
    <div class="tooltip-meta">
      <span class="tooltip-badge" style="background:${color}20;color:${color}">
        ${CLUSTER_LABELS[d.cluster] || d.cluster}
      </span>
      ${d.isHub ? '<span class="tooltip-badge" style="background:#F5F3FF;color:#8B5CF6">Hub</span>' : ''}
      ${d.isBottleneck ? '<span class="tooltip-badge" style="background:#FFF8F0;color:#F59E0B">Bottleneck</span>' : ''}
    </div>
  `).classed('is-visible', true);
  moveTooltip(event);
}

function moveTooltip(event) {
  const tt = getTooltip();
  const x = event.pageX + 14;
  const y = event.pageY - 28;
  tt.style('left', x + 'px').style('top', y + 'px');
}

function hideTooltip() {
  getTooltip().classed('is-visible', false);
}

/* ── Helper: protein lookup by id ────────────────────────────── */
function proteinById(id) {
  return PROTEINS.find(p => p.id === id) || { id, cluster: 'shared', size: 1, fullName: id };
}

/* ── Color + size helpers ─────────────────────────────────────── */
function nodeColor(d) { return CLUSTER_COLORS[d.cluster] || '#718096'; }
function nodeRadius(d, scale = 1) {
  const r = (d.size || 1) * 6 + 4;
  return r * scale;
}

/* ================================================================
   HERO NETWORK — full PPI with all proteins
   ================================================================ */
function createHeroNetwork(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const nodes = PROTEINS.map(p => ({ ...p }));
  const links = EDGES.map(e => ({ ...e }));

  const width  = container.clientWidth  || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const svg = d3.select(container)
    .append('svg')
    .attr('width', '100%')
    .attr('height', '100%')
    .attr('viewBox', [0, 0, width, height])
    .style('position', 'absolute')
    .style('inset', 0);

  // Subtle radial gradient background
  const defs = svg.append('defs');
  const grad = defs.append('radialGradient')
    .attr('id', 'hero-bg-grad')
    .attr('cx', '50%').attr('cy', '50%').attr('r', '70%');
  grad.append('stop').attr('offset', '0%').attr('stop-color', '#EDE9FE').attr('stop-opacity', .4);
  grad.append('stop').attr('offset', '100%').attr('stop-color', '#EFF6FF').attr('stop-opacity', .1);

  svg.append('rect')
    .attr('width', width).attr('height', height)
    .attr('fill', 'url(#hero-bg-grad)');

  // Simulation
  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links)
      .id(d => d.id)
      .distance(d => 80 - d.confidence * 30)
      .strength(d => d.confidence * 0.4))
    .force('charge', d3.forceManyBody().strength(-220).distanceMax(280))
    .force('center', d3.forceCenter(width / 2, height / 2).strength(0.06))
    .force('collide', d3.forceCollide(d => nodeRadius(d) + 8))
    .alphaDecay(0.018)
    .velocityDecay(0.55);

  // Edges
  const link = svg.append('g').attr('class', 'links')
    .selectAll('line')
    .data(links)
    .join('line')
    .attr('stroke', '#CBD5E0')
    .attr('stroke-width', d => d.confidence * 1.5)
    .attr('stroke-opacity', d => d.confidence * 0.5);

  // Glow filter for hubs
  const glow = defs.append('filter').attr('id', 'glow');
  glow.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
  const merge = glow.append('feMerge');
  merge.append('feMergeNode').attr('in', 'coloredBlur');
  merge.append('feMergeNode').attr('in', 'SourceGraphic');

  // Node groups
  const nodeG = svg.append('g').attr('class', 'nodes')
    .selectAll('g')
    .data(nodes)
    .join('g')
    .attr('class', 'node-group')
    .style('cursor', 'pointer')
    .call(d3.drag()
      .on('start', dragStart)
      .on('drag',  dragged)
      .on('end',   dragEnd))
    .on('mouseover', showTooltip)
    .on('mousemove', moveTooltip)
    .on('mouseout',  hideTooltip);

  // Outer pulse ring for hubs
  nodeG.filter(d => d.isHub)
    .append('circle')
    .attr('r', d => nodeRadius(d) + 6)
    .attr('fill', 'none')
    .attr('stroke', d => nodeColor(d))
    .attr('stroke-opacity', 0.2)
    .attr('stroke-width', 1.5)
    .each(function(d) {
      const el = d3.select(this);
      function pulse() {
        el.attr('r', nodeRadius(d) + 6)
          .attr('stroke-opacity', 0.3)
          .transition().duration(1800).ease(d3.easeSinInOut)
          .attr('r', nodeRadius(d) + 14)
          .attr('stroke-opacity', 0)
          .on('end', pulse);
      }
      pulse();
    });

  // Main circles
  nodeG.append('circle')
    .attr('r', d => nodeRadius(d))
    .attr('fill', d => nodeColor(d))
    .attr('fill-opacity', 0.88)
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 2)
    .attr('filter', d => d.isHub ? 'url(#glow)' : null);

  // Labels for key proteins
  nodeG.filter(d => d.isHub || d.isBottleneck || d.size >= 3)
    .append('text')
    .text(d => d.id)
    .attr('text-anchor', 'middle')
    .attr('dy', d => -nodeRadius(d) - 5)
    .attr('fill', '#2D3748')
    .attr('font-family', "'JetBrains Mono', monospace")
    .attr('font-size', '10px')
    .attr('font-weight', '600')
    .attr('pointer-events', 'none');

  // Tick
  simulation.on('tick', () => {
    link
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);

    nodeG.attr('transform', d => {
      // Keep nodes inside bounds
      d.x = Math.max(30, Math.min(width - 30, d.x));
      d.y = Math.max(30, Math.min(height - 30, d.y));
      return `translate(${d.x},${d.y})`;
    });
  });

  function dragStart(event, d) {
    if (!event.active) simulation.alphaTarget(0.2).restart();
    d.fx = d.x; d.fy = d.y;
  }
  function dragged(event, d) { d.fx = event.x; d.fy = event.y; }
  function dragEnd(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null; d.fy = null;
  }

  // Resize handler
  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    svg.attr('viewBox', [0, 0, w, h]);
    simulation.force('center', d3.forceCenter(w / 2, h / 2)).alpha(0.1).restart();
  });
}

/* ================================================================
   INSIGHT MINI NETWORK — small demo showing hub/bottleneck concept
   ================================================================ */
function createInsightNetwork(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Toy network for illustrating concepts
  const nodes = [
    { id: 'A', label: 'Hub', isHub: true,   isBottleneck: false, color: '#3B82F6', r: 18 },
    { id: 'B', label: '',    isHub: false,  isBottleneck: false, color: '#93C5FD', r: 10 },
    { id: 'C', label: '',    isHub: false,  isBottleneck: false, color: '#93C5FD', r: 10 },
    { id: 'D', label: '',    isHub: false,  isBottleneck: false, color: '#93C5FD', r: 10 },
    { id: 'E', label: '',    isHub: false,  isBottleneck: false, color: '#93C5FD', r: 10 },
    { id: 'F', label: 'Bottleneck', isHub: false, isBottleneck: true, color: '#8B5CF6', r: 14 },
    { id: 'G', label: '',    isHub: false,  isBottleneck: false, color: '#F9A8D4', r: 10 },
    { id: 'H', label: 'Hub', isHub: true,   isBottleneck: false, color: '#EF4444', r: 16 },
    { id: 'I', label: '',    isHub: false,  isBottleneck: false, color: '#FCA5A5', r: 10 },
    { id: 'J', label: '',    isHub: false,  isBottleneck: false, color: '#FCA5A5', r: 10 },
    { id: 'K', label: '',    isHub: false,  isBottleneck: false, color: '#FCA5A5', r: 10 },
  ];

  const links = [
    { s: 'A', t: 'B', w: 0.8 }, { s: 'A', t: 'C', w: 0.7 }, { s: 'A', t: 'D', w: 0.9 },
    { s: 'A', t: 'E', w: 0.6 }, { s: 'B', t: 'C', w: 0.5 },
    { s: 'A', t: 'F', w: 0.7 },
    { s: 'F', t: 'H', w: 0.7 }, { s: 'F', t: 'G', w: 0.5 },
    { s: 'H', t: 'G', w: 0.4 }, { s: 'H', t: 'I', w: 0.8 },
    { s: 'H', t: 'J', w: 0.7 }, { s: 'H', t: 'K', w: 0.9 },
    { s: 'I', t: 'J', w: 0.5 },
  ];

  const mapped = links.map(l => ({
    source: nodes.find(n => n.id === l.s),
    target: nodes.find(n => n.id === l.t),
    w: l.w,
  }));

  const W = container.clientWidth  || 420;
  const H = container.clientHeight || 320;

  const svg = d3.select(container)
    .append('svg')
    .attr('width', '100%').attr('height', '100%')
    .attr('viewBox', [0, 0, W, H]);

  const sim = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(mapped).id(d => d.id).distance(55).strength(0.5))
    .force('charge', d3.forceManyBody().strength(-150))
    .force('center', d3.forceCenter(W / 2, H / 2))
    .force('collide', d3.forceCollide(d => d.r + 6));

  const linkEl = svg.append('g').selectAll('line')
    .data(mapped).join('line')
    .attr('stroke', '#CBD5E0').attr('stroke-width', d => d.w * 2).attr('stroke-opacity', 0.6);

  const nodeEl = svg.append('g').selectAll('g')
    .data(nodes).join('g').style('cursor', 'default');

  // Pulse rings for hubs / bottlenecks
  nodeEl.filter(d => d.isHub || d.isBottleneck)
    .append('circle')
    .attr('r', d => d.r + 5)
    .attr('fill', 'none')
    .attr('stroke', d => d.color)
    .attr('stroke-opacity', 0.25)
    .attr('stroke-width', 1.5)
    .each(function(d) {
      const el = d3.select(this);
      function pulse() {
        el.transition().duration(1600).ease(d3.easeSinInOut)
          .attr('r', d.r + 12).attr('stroke-opacity', 0)
          .transition().duration(0)
          .attr('r', d.r + 5).attr('stroke-opacity', 0.25)
          .on('end', pulse);
      }
      pulse();
    });

  nodeEl.append('circle')
    .attr('r', d => d.r)
    .attr('fill', d => d.color)
    .attr('fill-opacity', 0.9)
    .attr('stroke', '#FFF')
    .attr('stroke-width', 2);

  nodeEl.filter(d => d.label)
    .append('text')
    .text(d => d.label)
    .attr('text-anchor', 'middle')
    .attr('dy', d => -d.r - 5)
    .attr('font-family', "'Inter', sans-serif")
    .attr('font-size', '10px')
    .attr('font-weight', '600')
    .attr('fill', d => d.color);

  sim.on('tick', () => {
    linkEl.attr('x1', d => d.source.x).attr('y1', d => d.source.y)
           .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
    nodeEl.attr('transform', d => {
      d.x = Math.max(d.r + 4, Math.min(W - d.r - 4, d.x));
      d.y = Math.max(d.r + 4, Math.min(H - d.r - 4, d.y));
      return `translate(${d.x},${d.y})`;
    });
  });
}

/* ================================================================
   LAYER 1 NETWORK — disease network with hub highlighting
   ================================================================ */
function createLayer1Network(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelector('.network-loading')?.remove();

  // Use a subset for clarity
  const ids = ['CACNA1C','GRIN2A','GRIN2B','NRXN1','DLG4','SHANK3',
                'NFKBIA','TLR4','IL6','TNF','STAT1',
                'AKT1','GSK3B','MAPK3','CASP3','TP53',
                'DISC1','MAPT'];

  const nodes = ids.map(id => ({ ...proteinById(id) }));
  const links = EDGES
    .filter(e => ids.includes(e.source) && ids.includes(e.target) && e.confidence > 0.55)
    .map(e => ({ ...e }));

  const W = container.clientWidth  || 460;
  const H = container.clientHeight || 380;

  const svg = d3.select(container)
    .append('svg')
    .attr('width', '100%').attr('height', '100%')
    .attr('viewBox', [0, 0, W, H]);

  const sim = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d => d.id).distance(60).strength(0.5))
    .force('charge', d3.forceManyBody().strength(-160).distanceMax(200))
    .force('center', d3.forceCenter(W / 2, H / 2))
    .force('collide', d3.forceCollide(d => nodeRadius(d) + 6))
    .alphaDecay(0.025).velocityDecay(0.55);

  const linkEl = svg.append('g').selectAll('line')
    .data(links).join('line')
    .attr('stroke', d => {
      const s = nodes.find(n => n.id === d.source);
      const t = nodes.find(n => n.id === d.target);
      if (s && t && s.cluster === t.cluster) {
        return CLUSTER_COLORS[s.cluster] + '80';
      }
      return '#CBD5E0';
    })
    .attr('stroke-width', d => d.confidence * 2)
    .attr('stroke-opacity', 0.6);

  const nodeG = svg.append('g').selectAll('g')
    .data(nodes).join('g')
    .style('cursor', 'pointer')
    .call(d3.drag()
      .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.15).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag',  (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on('end',   (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }))
    .on('mouseover', (event, d) => { showTooltip(event, d); highlightNeighbours(d, nodes, links, linkEl, nodeG); })
    .on('mousemove', moveTooltip)
    .on('mouseout',  (event, d) => { hideTooltip(); resetHighlight(linkEl, nodeG); });

  nodeG.append('circle')
    .attr('r', d => nodeRadius(d, 0.85))
    .attr('fill', d => nodeColor(d))
    .attr('fill-opacity', 0.85)
    .attr('stroke', '#FFF')
    .attr('stroke-width', 1.5);

  // Degree ring for hubs
  nodeG.filter(d => d.isHub)
    .append('circle')
    .attr('r', d => nodeRadius(d, 0.85) + 4)
    .attr('fill', 'none')
    .attr('stroke', d => nodeColor(d))
    .attr('stroke-opacity', 0.3)
    .attr('stroke-width', 1.5);

  nodeG.filter(d => d.isHub || d.size >= 2)
    .append('text')
    .text(d => d.id)
    .attr('text-anchor', 'middle')
    .attr('dy', d => -nodeRadius(d, 0.85) - 4)
    .attr('font-family', "'JetBrains Mono', monospace")
    .attr('font-size', '9px')
    .attr('font-weight', '600')
    .attr('fill', '#374151')
    .attr('pointer-events', 'none');

  sim.on('tick', () => {
    linkEl
      .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
    nodeG.attr('transform', d => {
      d.x = Math.max(20, Math.min(W - 20, d.x));
      d.y = Math.max(20, Math.min(H - 20, d.y));
      return `translate(${d.x},${d.y})`;
    });
  });
}

/* ================================================================
   LAYER 2 NETWORK — focused common-protein subnetwork
   ================================================================ */
function createLayer2Network(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelector('.network-loading')?.remove();

  // The hub-bottleneck overlap proteins + immediate neighbours
  const ids = ['IL6','AKT1','TP53','TNF','JUN','VEGFA','PPARG',
                'GSK3B','CASP3','MAPK3','NFKBIA','MAPT','STAT1'];

  const nodes = ids.map(id => ({ ...proteinById(id) }));
  const links = EDGES
    .filter(e => ids.includes(e.source) && ids.includes(e.target) && e.confidence > 0.6)
    .map(e => ({ ...e }));

  const W = container.clientWidth  || 460;
  const H = container.clientHeight || 380;

  const svg = d3.select(container)
    .append('svg')
    .attr('width', '100%').attr('height', '100%')
    .attr('viewBox', [0, 0, W, H]);

  // Cluster hulls
  const clusterGroups = d3.group(nodes, d => d.cluster);

  const hullG = svg.append('g').attr('class', 'hulls');

  const sim = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d => d.id).distance(55).strength(0.6))
    .force('charge', d3.forceManyBody().strength(-140))
    .force('center', d3.forceCenter(W / 2, H / 2))
    .force('collide', d3.forceCollide(d => nodeRadius(d) + 10))
    .alphaDecay(0.025).velocityDecay(0.6);

  const linkEl = svg.append('g').selectAll('line')
    .data(links).join('line')
    .attr('stroke', '#CBD5E0')
    .attr('stroke-width', d => d.confidence * 2)
    .attr('stroke-opacity', 0.5);

  const nodeG = svg.append('g').selectAll('g')
    .data(nodes).join('g')
    .style('cursor', 'pointer')
    .call(d3.drag()
      .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.15).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag',  (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on('end',   (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }))
    .on('mouseover', (event, d) => { showTooltip(event, d); highlightNeighbours(d, nodes, links, linkEl, nodeG); })
    .on('mousemove', moveTooltip)
    .on('mouseout',  () => { hideTooltip(); resetHighlight(linkEl, nodeG); });

  // MCODE cluster background halos
  const clusterColors = {
    immune: '#FEF2F2', signaling: '#F5F3FF', cho: '#FFFBEB', shared: '#ECFDF5',
  };

  nodeG.append('circle')
    .attr('r', d => nodeRadius(d, 1.0))
    .attr('fill', d => nodeColor(d))
    .attr('fill-opacity', 0.9)
    .attr('stroke', '#FFF')
    .attr('stroke-width', 2);

  nodeG.append('text')
    .text(d => d.id)
    .attr('text-anchor', 'middle')
    .attr('dy', d => -nodeRadius(d, 1.0) - 4)
    .attr('font-family', "'JetBrains Mono', monospace")
    .attr('font-size', '9px')
    .attr('font-weight', '700')
    .attr('fill', '#374151')
    .attr('pointer-events', 'none');

  sim.on('tick', () => {
    linkEl
      .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
    nodeG.attr('transform', d => {
      d.x = Math.max(24, Math.min(W - 24, d.x));
      d.y = Math.max(24, Math.min(H - 24, d.y));
      return `translate(${d.x},${d.y})`;
    });
  });
}

/* ================================================================
   VENN DIAGRAM — cross-disease protein overlap
   ================================================================ */
function createVennDiagram(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const W = container.clientWidth  || 700;
  const H = container.clientHeight || 320;

  const svg = d3.select(container)
    .append('svg')
    .attr('width', '100%').attr('height', '100%')
    .attr('viewBox', [0, 0, W, H]);

  const cx1 = W * 0.35;
  const cx2 = W * 0.65;
  const cy  = H / 2;
  const r   = Math.min(W * 0.28, H * 0.42, 130);

  // SZ circle
  svg.append('circle')
    .attr('cx', cx1).attr('cy', cy).attr('r', r)
    .attr('fill', '#3B82F6').attr('fill-opacity', 0.10)
    .attr('stroke', '#3B82F6').attr('stroke-width', 2);

  // AD circle
  svg.append('circle')
    .attr('cx', cx2).attr('cy', cy).attr('r', r)
    .attr('fill', '#F59E0B').attr('fill-opacity', 0.10)
    .attr('stroke', '#F59E0B').attr('stroke-width', 2);

  // Labels
  svg.append('text').text('Schizophrenia')
    .attr('x', cx1 - r * 0.4).attr('y', cy - r + 18)
    .attr('text-anchor', 'middle')
    .attr('font-family', "'Inter', sans-serif")
    .attr('font-size', '13px').attr('font-weight', '700').attr('fill', '#3B82F6');

  svg.append('text').text('Alzheimer\'s')
    .attr('x', cx2 + r * 0.4).attr('y', cy - r + 18)
    .attr('text-anchor', 'middle')
    .attr('font-family', "'Inter', sans-serif")
    .attr('font-size', '13px').attr('font-weight', '700').attr('fill', '#F59E0B');

  // SZ-specific proteins (left crescent)
  const szProteins = SZ_UNIQUE.slice(0, 4);
  szProteins.forEach((name, i) => {
    const angle = (i - 1.5) * 0.55 + Math.PI;
    const px = cx1 + (r * 0.55) * Math.cos(angle);
    const py = cy  + (r * 0.50) * Math.sin(angle);
    svg.append('text').text(name)
      .attr('x', px).attr('y', py)
      .attr('text-anchor', 'middle')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('font-size', '9px').attr('font-weight', '600').attr('fill', '#3B82F6');
  });

  // AD-specific proteins (right crescent)
  AD_PROTEINS.slice(0, 4).forEach((name, i) => {
    const angle = (i - 1.5) * 0.55;
    const px = cx2 + (r * 0.55) * Math.cos(angle);
    const py = cy  + (r * 0.50) * Math.sin(angle);
    svg.append('text').text(name)
      .attr('x', px).attr('y', py)
      .attr('text-anchor', 'middle')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('font-size', '9px').attr('font-weight', '600').attr('fill', '#C47400');
  });

  // Shared proteins in overlap zone — staggered
  const sharedProteins = SHARED_HUBS;
  sharedProteins.forEach((name, i) => {
    const row   = Math.floor(i / 2);
    const col   = i % 2;
    const ox    = (cx1 + cx2) / 2 + (col === 0 ? -30 : 24);
    const oy    = cy - 44 + row * 30;

    // Pill background
    const tw = name.length * 6.5 + 12;
    svg.append('rect')
      .attr('x', ox - tw / 2).attr('y', oy - 10)
      .attr('width', tw).attr('height', 18)
      .attr('rx', 9)
      .attr('fill', '#8B5CF6').attr('fill-opacity', 0.12)
      .attr('stroke', '#8B5CF6').attr('stroke-width', 1).attr('stroke-opacity', 0.5);

    svg.append('text').text(name)
      .attr('x', ox).attr('y', oy + 3)
      .attr('text-anchor', 'middle')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('font-size', '9px').attr('font-weight', '700').attr('fill', '#6D28D9');
  });

  // Overlap label
  svg.append('text').text('7 shared hub-bottlenecks')
    .attr('x', (cx1 + cx2) / 2).attr('y', cy + r - 20)
    .attr('text-anchor', 'middle')
    .attr('font-family', "'Inter', sans-serif")
    .attr('font-size', '10px').attr('font-weight', '500').attr('fill', '#6D28D9');

  // Count labels
  svg.append('text').text(`${SZ_UNIQUE.length} SZ-specific`)
    .attr('x', cx1 - r * 0.5).attr('y', H - 16)
    .attr('text-anchor', 'middle')
    .attr('font-family', "'Inter', sans-serif")
    .attr('font-size', '10px').attr('fill', '#93C5FD');

  svg.append('text').text(`${AD_PROTEINS.length} AD-specific`)
    .attr('x', cx2 + r * 0.5).attr('y', H - 16)
    .attr('text-anchor', 'middle')
    .attr('font-family', "'Inter', sans-serif")
    .attr('font-size', '10px').attr('fill', '#FCD34D');
}

/* ── Neighbour highlight helper ───────────────────────────────── */
function highlightNeighbours(d, nodes, links, linkEl, nodeG) {
  const connected = new Set([d.id]);
  links.forEach(l => {
    const sid = typeof l.source === 'object' ? l.source.id : l.source;
    const tid = typeof l.target === 'object' ? l.target.id : l.target;
    if (sid === d.id) connected.add(tid);
    if (tid === d.id) connected.add(sid);
  });

  nodeG.select('circle')
    .attr('fill-opacity', n => connected.has(n.id) ? 0.95 : 0.25)
    .attr('stroke-opacity', n => connected.has(n.id) ? 1 : 0.3);

  linkEl
    .attr('stroke-opacity', l => {
      const sid = typeof l.source === 'object' ? l.source.id : l.source;
      const tid = typeof l.target === 'object' ? l.target.id : l.target;
      return (sid === d.id || tid === d.id) ? 0.9 : 0.08;
    })
    .attr('stroke-width', l => {
      const sid = typeof l.source === 'object' ? l.source.id : l.source;
      const tid = typeof l.target === 'object' ? l.target.id : l.target;
      return (sid === d.id || tid === d.id) ? l.confidence * 3 : l.confidence * 1.5;
    });
}

function resetHighlight(linkEl, nodeG) {
  nodeG.select('circle')
    .attr('fill-opacity', 0.88)
    .attr('stroke-opacity', 1);
  linkEl
    .attr('stroke-opacity', 0.5)
    .attr('stroke-width', d => (d.confidence || 0.5) * 2);
}

/* ── Initialise all networks ──────────────────────────────────── */
function initNetworks() {
  createHeroNetwork('hero-network');
  createInsightNetwork('insight-network');
  // Layer networks are initialised when their tab is activated (see ui.js)
}

document.addEventListener('DOMContentLoaded', initNetworks);
