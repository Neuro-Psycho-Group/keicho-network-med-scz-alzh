/* ================================================================
   UI — Scroll animations, tabs, protein grid, papers, modal
   ================================================================ */

/* ── 1. Reading progress bar ──────────────────────────────────── */
function initProgressBar() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = docH > 0 ? (scrollTop / docH * 100) + '%' : '0%';
  }, { passive: true });
}

/* ── 2. Nav — scroll-based styling + active link ─────────────── */
function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const links = nav.querySelectorAll('.nav__link');
  const sections = Array.from(document.querySelectorAll('section[id]'));

  window.addEventListener('scroll', () => {
    // Frosted glass on scroll
    nav.classList.toggle('nav--scrolled', window.scrollY > 60);

    // Active section highlighting
    const mid = window.scrollY + window.innerHeight * 0.4;
    let active = sections[0];
    for (const s of sections) {
      if (s.offsetTop <= mid) active = s;
    }
    links.forEach(l => {
      const href = l.getAttribute('href').replace('#', '');
      l.classList.toggle('is-active', href === active.id);
    });
  }, { passive: true });
}

/* ── 3. Scroll-trigger animations ────────────────────────────── */
function initScrollAnimations() {
  const els = document.querySelectorAll('.animate-on-scroll');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

  els.forEach(el => io.observe(el));
}

/* ── 4. Smooth anchor scrolling ──────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ── 5. Layer tab explorer ────────────────────────────────────── */
let layer1Rendered = false;
let layer2Rendered = false;

function initLayerTabs() {
  const tabs = document.querySelectorAll('.layer-tab');
  if (!tabs.length) return;

  // Render layer 0 gene list immediately
  renderGeneList();

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const layer = tab.dataset.layer;

      // Update tab states
      tabs.forEach(t => {
        t.classList.remove('layer-tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('layer-tab--active');
      tab.setAttribute('aria-selected', 'true');

      // Show/hide panels
      document.querySelectorAll('.layer-panel').forEach(p => p.classList.add('layer-panel--hidden'));
      const panel = document.getElementById(`layer-panel-${layer}`);
      if (panel) panel.classList.remove('layer-panel--hidden');

      // Lazy-render networks
      if (layer === '1' && !layer1Rendered) {
        layer1Rendered = true;
        requestAnimationFrame(() => createLayer1Network('layer1-network'));
      }
      if (layer === '2' && !layer2Rendered) {
        layer2Rendered = true;
        requestAnimationFrame(() => createLayer2Network('layer2-network'));
      }
    });
  });
}

function renderGeneList() {
  const container = document.getElementById('gene-list-visual');
  if (!container) return;

  const clusterColors = {
    synaptic:  '#3B82F6',
    immune:    '#EF4444',
    signaling: '#8B5CF6',
    cho:       '#F59E0B',
    shared:    '#10B981',
  };

  LAYER0_GENES.forEach(gene => {
    const row = document.createElement('div');
    row.className = 'gene-row';
    const color = clusterColors[gene.cluster] || '#718096';
    row.innerHTML = `
      <span class="gene-row__name">${gene.name}</span>
      <span class="gene-row__tag" style="background:${color}18;color:${color}">${gene.source}</span>
    `;
    container.appendChild(row);
  });
}

/* ── 6. Venn + hub proteins ───────────────────────────────────── */
function initCrossDisease() {
  createVennDiagram('venn-diagram');

  const row = document.getElementById('hub-proteins-row');
  if (!row) return;

  const descriptions = {
    IL6:   'Cytokine · Immune',
    AKT1:  'Kinase · Survival',
    TP53:  'p53 · DNA damage',
    TNF:   'Cytokine · Apoptosis',
    JUN:   'AP-1 TF · Stress',
    VEGFA: 'Growth factor · Angio',
    PPARG: 'Nuclear receptor · Metabolic',
  };

  SHARED_HUBS.forEach(name => {
    const chip = document.createElement('div');
    chip.className = 'hub-chip';
    chip.innerHTML = `
      <span>${name}</span>
      <span class="hub-chip__sub">${descriptions[name] || ''}</span>
    `;
    chip.addEventListener('click', () => openModal(name));
    row.appendChild(chip);
  });
}

/* ── 7. Protein grid ──────────────────────────────────────────── */
function initProteinGrid() {
  const grid = document.getElementById('protein-grid');
  if (!grid) return;

  PROTEINS.forEach(p => {
    const maxDeg = Math.max(...PROTEINS.map(x => x.degree));
    const card = document.createElement('div');
    card.className = 'protein-card';
    card.dataset.cluster = p.cluster;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${p.id} — click to learn more`);

    const clusterLabel = {
      synaptic: 'Synaptic', immune: 'Neuroinflammatory',
      signaling: 'Signaling', cho: 'Kei Cho Lab', shared: 'Cross-disease Hub',
    }[p.cluster] || p.cluster;

    const hubs = [p.isHub && 'Hub', p.isBottleneck && 'Bottleneck'].filter(Boolean);

    card.innerHTML = `
      <div class="protein-card__name">${p.id}</div>
      <div class="protein-card__full">${p.fullName}</div>
      <div class="protein-card__cluster">${clusterLabel}</div>
      ${hubs.length ? `<div class="protein-card__cluster" style="margin-top:4px;background:#F5F3FF;color:#8B5CF6">${hubs.join(' + ')}</div>` : ''}
      <div class="protein-card__degree">
        <span style="font-size:.7rem;color:var(--text-3)">deg ${p.degree}</span>
        <div class="degree-bar">
          <div class="degree-bar__fill" style="width:${(p.degree / maxDeg * 100).toFixed(0)}%"></div>
        </div>
      </div>
    `;

    card.addEventListener('click', () => openModal(p.id));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openModal(p.id); });
    grid.appendChild(card);
  });
}

/* ── 8. Filter buttons ────────────────────────────────────────── */
function initFilterButtons() {
  const btns = document.querySelectorAll('.filter-btn');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');

      const filter = btn.dataset.filter;
      document.querySelectorAll('.protein-card').forEach(card => {
        const match = filter === 'all' || card.dataset.cluster === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
}

/* ── 9. Protein modal ─────────────────────────────────────────── */
function openModal(proteinId) {
  const modal   = document.getElementById('protein-modal');
  const body    = document.getElementById('modal-body');
  if (!modal || !body) return;

  const p = PROTEINS.find(x => x.id === proteinId);
  if (!p) return;

  const clusterColors = {
    synaptic: '#3B82F6', immune: '#EF4444', signaling: '#8B5CF6',
    cho: '#F59E0B', shared: '#10B981',
  };
  const color = clusterColors[p.cluster] || '#718096';
  const hubs = [p.isHub && '🔵 Hub protein', p.isBottleneck && '🟣 Bottleneck protein'].filter(Boolean);

  body.innerHTML = `
    <div class="modal-protein-name" style="color:${color}">${p.id}</div>
    <div class="modal-protein-full">${p.fullName}</div>
    ${hubs.length ? `<div style="display:flex;gap:6px;margin-bottom:16px;flex-wrap:wrap">${hubs.map(h => `<span class="protein-card__cluster" style="background:${color}18;color:${color}">${h}</span>`).join('')}</div>` : ''}
    <div class="modal-section">
      <h4>Role in disease network</h4>
      <p>${p.role}</p>
    </div>
    <div class="modal-section">
      <h4>Network degree</h4>
      <p>Degree: <strong>${p.degree}</strong> interactions in the SZ disease network. ${p.degree >= 10 ? 'High-degree hub — disrupting this node has broad network effects.' : 'Moderate connectivity — participates in specific pathway modules.'}</p>
    </div>
    ${p.connections && p.connections.length ? `
    <div class="modal-section">
      <h4>Key interaction partners</h4>
      <div class="modal-connections">
        ${p.connections.map(c => `<span class="modal-conn-chip">${c}</span>`).join('')}
      </div>
    </div>` : ''}
    <div class="modal-section">
      <h4>Evidence</h4>
      <p>${p.evidence}</p>
    </div>
  `;

  modal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  document.getElementById('modal-close')?.focus();
}

function closeModal() {
  const modal = document.getElementById('protein-modal');
  if (modal) modal.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

function initModal() {
  document.getElementById('modal-close')
    ?.addEventListener('click', closeModal);
  document.getElementById('modal-backdrop')
    ?.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

/* ── 10. Papers ───────────────────────────────────────────────── */
function renderPapers() {
  function renderList(papers, containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    papers.forEach(p => {
      const card = document.createElement('div');
      card.className = 'paper-card';
      card.innerHTML = `
        <div class="paper-card__title">"${p.title}"</div>
        <div class="paper-card__authors">${p.authors}</div>
        <div class="paper-card__journal">
          <span class="paper-card__venue">${p.journal}</span>
          <span class="paper-card__year">${p.year}</span>
        </div>
        ${p.note ? `<div class="paper-card__note">${p.note}</div>` : ''}
      `;
      el.appendChild(card);
    });
  }

  renderList(PAPERS.theory, 'papers-theory');
  renderList(PAPERS.sz,     'papers-sz');
  renderList(PAPERS.cho,    'papers-cho');
}

/* ── 11. Protein chip clicks (theme section) ─────────────────── */
function initProteinChipClicks() {
  document.querySelectorAll('.protein-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const name = chip.textContent.trim();
      const p = PROTEINS.find(x => x.id === name);
      if (p) openModal(name);
    });
    chip.setAttribute('tabindex', '0');
    chip.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') chip.click();
    });
    chip.setAttribute('title', `Click to learn about ${chip.textContent.trim()}`);
  });
}

/* ── Bootstrap ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initProgressBar();
  initNav();
  initScrollAnimations();
  initSmoothScroll();
  initLayerTabs();
  initCrossDisease();
  initProteinGrid();
  initFilterButtons();
  initModal();
  renderPapers();

  // Defer protein chip init until DOM is fully rendered
  requestAnimationFrame(initProteinChipClicks);
});
