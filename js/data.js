/* ================================================================
   DATA — Proteins, Network Edges, Papers
   ================================================================ */

/* ── Protein nodes ────────────────────────────────────────────── */
const PROTEINS = [
  // ── Synaptic cluster ──────────────────────────────────────────
  {
    id: 'CACNA1C', cluster: 'synaptic', size: 3,
    fullName: 'Calcium voltage-gated channel subunit α1C',
    degree: 14, isHub: true, isBottleneck: false,
    role: 'L-type voltage-gated calcium channel; mediates activity-dependent synaptic plasticity. Among the highest-confidence SZ risk genes from GWAS.',
    connections: ['GRIN2A', 'GRIN2B', 'AKT1', 'SHANK3'],
    evidence: 'Top hub gene by 6 centrality measures (Rahmani 2025). GWAS lead gene (Chang 2018).',
  },
  {
    id: 'GRIN2A', cluster: 'synaptic', size: 3,
    fullName: 'Glutamate ionotropic receptor NMDA type subunit 2A',
    degree: 12, isHub: true, isBottleneck: false,
    role: 'NMDA receptor GluN2A subunit — critical for synaptic long-term potentiation (LTP) and memory consolidation. NMDA receptor hypofunction is a leading SZ hypothesis.',
    connections: ['GRIN2B', 'NRXN1', 'CACNA1C', 'DLG4', 'DISC1'],
    evidence: 'Hub gene across multiple SZ network studies. NMDAR interactome identified as leading SZ hub network (Chang 2018).',
  },
  {
    id: 'GRIN2B', cluster: 'synaptic', size: 2,
    fullName: 'Glutamate ionotropic receptor NMDA type subunit 2B',
    degree: 10, isHub: false, isBottleneck: false,
    role: 'NMDA receptor GluN2B subunit — required for synaptic plasticity and spine development. Mutations associated with early-onset SZ and intellectual disability.',
    connections: ['GRIN2A', 'SHANK3', 'CACNA1C', 'DLG4'],
    evidence: 'Co-hub with GRIN2A in NMDAR interactome module (Chang 2018).',
  },
  {
    id: 'NRXN1', cluster: 'synaptic', size: 3,
    fullName: 'Neurexin 1',
    degree: 11, isHub: true, isBottleneck: true,
    role: 'Presynaptic cell-adhesion molecule — organises the synaptic cleft and recruits postsynaptic specialisations. CNV deletions in NRXN1 are one of the strongest single-gene SZ risk factors.',
    connections: ['GRIN2A', 'DLG4', 'SHANK3'],
    evidence: 'Rare variant hub gene, identified in multiple GWAS-PPI integration studies (Chang 2018, Rahmani 2025).',
  },
  {
    id: 'SHANK3', cluster: 'synaptic', size: 2,
    fullName: 'SH3 and multiple ankyrin repeat domains 3',
    degree: 8, isHub: false, isBottleneck: false,
    role: 'Postsynaptic scaffold protein at excitatory synapses — anchors NMDA receptors, AMPA receptors, and mGluRs. Mutations cause Phelan-McDermid syndrome with SZ-like symptoms.',
    connections: ['GRIN2B', 'DLG4', 'CACNA1C'],
    evidence: 'Central node in the postsynaptic density module identified across SZ PPI studies.',
  },
  {
    id: 'DLG4', cluster: 'synaptic', size: 2,
    fullName: 'Discs large MAGUK scaffold protein 4 (PSD-95)',
    degree: 9, isHub: false, isBottleneck: true,
    role: 'Major postsynaptic density scaffold protein — organises receptor complexes and signalling cascades at excitatory synapses. Bridges the synaptic and signalling modules.',
    connections: ['GRIN2A', 'GRIN2B', 'SHANK3', 'NRXN1'],
    evidence: 'High betweenness bottleneck bridging synaptic and signalling modules across SZ networks.',
  },
  {
    id: 'DISC1', cluster: 'cho', size: 2,
    fullName: 'Disrupted in schizophrenia 1',
    degree: 7, isHub: false, isBottleneck: true,
    role: 'Scaffold protein disrupted by a chromosomal translocation co-segregating with SZ in a Scottish family. Interacts with GSK3β, regulators of neurodevelopment and synaptic plasticity.',
    connections: ['GRIN2A', 'GSK3B', 'MAPT'],
    evidence: 'SZ-defining interactome hub; bridges synaptic and signalling clusters (Safari-Alighiarloo 2014).',
  },

  // ── Neuroinflammatory cluster ──────────────────────────────────
  {
    id: 'NFKBIA', cluster: 'immune', size: 3,
    fullName: 'NF-κB inhibitor alpha (IκBα)',
    degree: 11, isHub: true, isBottleneck: false,
    role: 'Inhibitor of the NF-κB transcription factor complex — controls the master inflammatory signalling pathway. When IκBα is degraded, NF-κB is freed to activate hundreds of inflammatory genes.',
    connections: ['TLR4', 'TNF', 'STAT1', 'AKT1', 'IL6'],
    evidence: 'Top hub gene by CytoHubba + MCODE convergence in three SZ GEO datasets (Sun 2022).',
  },
  {
    id: 'TLR4', cluster: 'immune', size: 3,
    fullName: 'Toll-like receptor 4',
    degree: 10, isHub: true, isBottleneck: true,
    role: 'Pattern-recognition receptor that detects bacterial lipopolysaccharide and — crucially — amyloid aggregates. Bridges innate immune signalling and neurodegeneration. Activates NF-κB.',
    connections: ['NFKBIA', 'IL6', 'MAPT'],
    evidence: 'Hub in neuroinflammation module AND direct experimental target in Kei Cho lab (Hughes 2020): Aβ aggregates sensitise TLR4, causing LTP deficit.',
  },
  {
    id: 'IL6', cluster: 'immune', size: 3,
    fullName: 'Interleukin-6',
    degree: 12, isHub: true, isBottleneck: true,
    role: 'Pleiotropic cytokine — drives acute phase response, activates STAT3, promotes both pro- and anti-inflammatory states. Elevated in blood and CSF of SZ patients. Cross-disease hub-bottleneck.',
    connections: ['NFKBIA', 'TNF', 'STAT1', 'CXCL2', 'MAPK3', 'VEGFA'],
    evidence: 'Hub-bottleneck shared between SZ and AD networks (Salavati 2017). Core immune module across SZ transcriptomic studies.',
  },
  {
    id: 'TNF', cluster: 'immune', size: 2,
    fullName: 'Tumor necrosis factor alpha',
    degree: 10, isHub: false, isBottleneck: false,
    role: 'Master pro-inflammatory cytokine — induces NF-κB, promotes apoptosis, and recruits immune cells. Elevated in SZ plasma and postmortem brain. Cross-disease hub-bottleneck with AD.',
    connections: ['NFKBIA', 'IL6', 'CXCL2'],
    evidence: 'Hub-bottleneck in both SZ and AD networks (Salavati 2017). Top centrality gene in SZ immune module.',
  },
  {
    id: 'STAT1', cluster: 'immune', size: 2,
    fullName: 'Signal transducer and activator of transcription 1',
    degree: 8, isHub: false, isBottleneck: false,
    role: 'Transcription factor activated by interferon signalling and IL-6. Key mediator of the interferon response — increasingly implicated in SZ through maternal immune activation models.',
    connections: ['IL6', 'NFKBIA'],
    evidence: 'Hub gene in SZ GEO data (Rahmani 2025). Part of cytokine signalling module (Chen 2025).',
  },
  {
    id: 'CXCL2', cluster: 'immune', size: 1,
    fullName: 'C-X-C motif chemokine ligand 2',
    degree: 6, isHub: false, isBottleneck: false,
    role: 'Potent neutrophil-attracting chemokine — mediates immune cell recruitment to sites of inflammation. Identified as SZ hub gene in peripheral blood analysis.',
    connections: ['TNF', 'IL6'],
    evidence: 'Hub gene in SZ peripheral blood PPI study (Zhang 2022).',
  },

  // ── Signaling / kinase hub ─────────────────────────────────────
  {
    id: 'AKT1', cluster: 'signaling', size: 3,
    fullName: 'AKT serine/threonine kinase 1 (Protein kinase B)',
    degree: 15, isHub: true, isBottleneck: true,
    role: 'Central survival kinase — phosphorylates and inactivates GSK3β, promotes cell survival, regulates synaptic plasticity. Experimentally validated in the Kei Cho lab: Aβ causes CASP3-mediated AKT1 cleavage, leading to GSK3β hyperactivation.',
    connections: ['GSK3B', 'CASP3', 'MAPK3', 'NFKBIA', 'VEGFA', 'PPARG', 'CACNA1C'],
    evidence: 'Hub-bottleneck in SZ and AD networks (Salavati 2017). Direct Kei Cho lab target (Jo 2011): Aβ → CASP3 → AKT1 cleavage → GSK3β activation.',
  },
  {
    id: 'GSK3B', cluster: 'signaling', size: 3,
    fullName: 'Glycogen synthase kinase 3 beta',
    degree: 12, isHub: true, isBottleneck: false,
    role: 'Multifunctional serine/threonine kinase — phosphorylates tau (promoting tangles), regulates synaptic plasticity via AMPA receptor trafficking, and modulates neuroinflammation. Key Kei Cho lab target.',
    connections: ['AKT1', 'CASP3', 'MAPT', 'DISC1'],
    evidence: 'Kei Cho lab: hyperactivated GSK3β drives tau pathology (Jo 2011). Hub in SZ signalling module across network studies.',
  },
  {
    id: 'MAPK3', cluster: 'signaling', size: 3,
    fullName: 'Mitogen-activated protein kinase 3 (ERK1)',
    degree: 11, isHub: true, isBottleneck: false,
    role: 'ERK1 — the classical MAP kinase mediating growth factor signalling, synaptic plasticity (LTP), and cell survival. Identified as top SZ hub gene by centrality analysis in Gharaie Fathabad 2020.',
    connections: ['AKT1', 'IL6', 'JUN', 'VEGFA'],
    evidence: 'Top hub gene (MAPK3) alongside CACNA1C, SLC6A4, HTR2A (Gharaie Fathabad 2020).',
  },
  {
    id: 'TP53', cluster: 'signaling', size: 2,
    fullName: 'Tumor protein p53',
    degree: 12, isHub: false, isBottleneck: true,
    role: 'The "guardian of the genome" — integrates DNA damage, oxidative stress, and oncogenic signals to direct cell fate. Bottleneck between DNA damage response and apoptosis modules. Hub-bottleneck in cross-disease analysis.',
    connections: ['CASP3', 'BRCA1', 'VEGFA'],
    evidence: 'Hub-bottleneck in both SZ and AD networks; top gene in SZ GEO data (Rahmani 2025).',
  },
  {
    id: 'CASP3', cluster: 'signaling', size: 2,
    fullName: 'Caspase 3',
    degree: 9, isHub: false, isBottleneck: false,
    role: 'Executioner caspase of apoptosis — also has non-apoptotic roles in synaptic plasticity. Kei Cho lab demonstrated that Aβ₁₋₄₂ activates CASP3, which cleaves AKT1 and thereby activates GSK3β — impairing LTP.',
    connections: ['AKT1', 'GSK3B', 'TP53'],
    evidence: 'Direct Kei Cho lab target (Jo 2011). Validates the CASP3–AKT1–GSK3β cascade as a key SZ/AD convergent mechanism.',
  },
  {
    id: 'BRCA1', cluster: 'signaling', size: 1,
    fullName: 'BRCA1 DNA repair associated',
    degree: 8, isHub: false, isBottleneck: false,
    role: 'DNA double-strand break repair protein. Identified as hub gene in SZ GEO datasets — connecting DNA damage response to neurodevelopmental vulnerability.',
    connections: ['TP53', 'ATM'],
    evidence: 'Hub gene in SZ GEO expression data alongside ATM and STAT1 (Rahmani 2025).',
  },
  {
    id: 'ATM', cluster: 'signaling', size: 1,
    fullName: 'ATM serine/threonine kinase',
    degree: 7, isHub: false, isBottleneck: false,
    role: 'Master kinase of the DNA damage response — phosphorylates p53, BRCA1, and hundreds of DNA repair factors. Connects oxidative stress, neuroinflammation, and genomic instability.',
    connections: ['BRCA1', 'TP53'],
    evidence: 'Hub gene in GWAS-combined SZ network (Rahmani 2025).',
  },
  {
    id: 'JUN', cluster: 'signaling', size: 2,
    fullName: 'Jun proto-oncogene (AP-1 transcription factor subunit)',
    degree: 9, isHub: false, isBottleneck: true,
    role: 'AP-1 transcription factor subunit — integrates MAPK, NF-κB, and oxidative stress signals to control gene expression for cell growth, survival, and immune activation. Hub-bottleneck in cross-disease analysis.',
    connections: ['MAPK3', 'IL6'],
    evidence: 'Hub-bottleneck shared between SZ and AD networks (Salavati 2017).',
  },

  // ── Kei Cho Lab targets ────────────────────────────────────────
  {
    id: 'MAPT', cluster: 'cho', size: 3,
    fullName: 'Microtubule associated protein tau',
    degree: 9, isHub: true, isBottleneck: false,
    role: 'Tau protein — stabilises microtubules. Pathological phosphorylation (by GSK3β) causes tau tangles in AD and other tauopathies. Kei Cho lab showed that tau–PACSIN1 interaction is disrupted by phospho-tau, weakening synapses.',
    connections: ['PACSIN1', 'GSK3B', 'FUS', 'DISC1', 'TLR4'],
    evidence: 'Direct Kei Cho lab target (Regan 2021): tau–PACSIN1 interaction disrupted by pathological phosphorylation → synapse weakening.',
  },
  {
    id: 'PACSIN1', cluster: 'cho', size: 2,
    fullName: 'Protein kinase C and casein kinase substrate in neurons 1',
    degree: 5, isHub: false, isBottleneck: false,
    role: 'Neuronal endocytic adaptor protein — regulates AMPA receptor trafficking and synaptic vesicle recycling. Binding partner of tau; their interaction is critical for normal synaptic function.',
    connections: ['MAPT'],
    evidence: 'Kei Cho lab (Regan 2021): tau–PACSIN1 is a validated edge in tauopathy PPI networks; disruption causes LTD induction failure.',
  },
  {
    id: 'FUS', cluster: 'cho', size: 2,
    fullName: 'FUS RNA binding protein',
    degree: 6, isHub: false, isBottleneck: false,
    role: 'RNA-binding protein involved in RNA transport to dendrites. Kei Cho lab showed hypomethylated FUS forms condensates via liquid-liquid phase separation, causing synaptic dysfunction — connecting RNA processing to synaptic pathology.',
    connections: ['MAPT'],
    evidence: 'Kei Cho lab (Kim 2023): FUS condensate formation in dendrites drives synaptic dysfunction — connecting RNA biology to synaptic module.',
  },

  // ── Cross-disease hub-bottlenecks ─────────────────────────────
  {
    id: 'VEGFA', cluster: 'shared', size: 2,
    fullName: 'Vascular endothelial growth factor A',
    degree: 10, isHub: true, isBottleneck: true,
    role: 'Angiogenic growth factor — also has direct neuroprotective and neurotrophic effects. Connects metabolic, immune, and signalling modules. Cross-disease hub-bottleneck in both SZ and AD networks.',
    connections: ['IL6', 'AKT1', 'TP53', 'MAPK3'],
    evidence: 'Hub-bottleneck in SZ+AD cross-disease analysis (Salavati 2017). Bridges immune and metabolic modules.',
  },
  {
    id: 'PPARG', cluster: 'shared', size: 2,
    fullName: 'Peroxisome proliferator-activated receptor gamma',
    degree: 9, isHub: true, isBottleneck: true,
    role: 'Nuclear receptor regulating lipid metabolism, adipogenesis, and inflammation. Metabolic hub connecting energy status to immune regulation. Cross-disease hub-bottleneck shared between SZ and AD.',
    connections: ['AKT1'],
    evidence: 'Hub-bottleneck in SZ+AD cross-disease analysis (Salavati 2017). Validates metabolic theme in SZ pathophysiology.',
  },
];

/* ── Network edges ────────────────────────────────────────────── */
const EDGES = [
  // Synaptic cluster (high confidence)
  { source: 'CACNA1C', target: 'GRIN2A',  confidence: 0.85 },
  { source: 'GRIN2A',  target: 'GRIN2B',  confidence: 0.95 },
  { source: 'GRIN2A',  target: 'NRXN1',   confidence: 0.75 },
  { source: 'GRIN2A',  target: 'DLG4',    confidence: 0.80 },
  { source: 'GRIN2B',  target: 'SHANK3',  confidence: 0.78 },
  { source: 'GRIN2B',  target: 'DLG4',    confidence: 0.75 },
  { source: 'SHANK3',  target: 'DLG4',    confidence: 0.82 },
  { source: 'DLG4',    target: 'NRXN1',   confidence: 0.72 },
  { source: 'CACNA1C', target: 'SHANK3',  confidence: 0.60 },

  // DISC1 bridge
  { source: 'DISC1',   target: 'GRIN2A',  confidence: 0.58 },
  { source: 'DISC1',   target: 'GSK3B',   confidence: 0.62 },
  { source: 'DISC1',   target: 'MAPT',    confidence: 0.55 },

  // Neuroinflammatory cluster
  { source: 'TLR4',    target: 'NFKBIA',  confidence: 0.82 },
  { source: 'TLR4',    target: 'IL6',     confidence: 0.75 },
  { source: 'NFKBIA',  target: 'TNF',     confidence: 0.80 },
  { source: 'IL6',     target: 'STAT1',   confidence: 0.88 },
  { source: 'TNF',     target: 'IL6',     confidence: 0.85 },
  { source: 'TNF',     target: 'CXCL2',   confidence: 0.65 },
  { source: 'STAT1',   target: 'NFKBIA',  confidence: 0.72 },

  // Signaling/kinase cluster
  { source: 'AKT1',    target: 'GSK3B',   confidence: 0.92 },
  { source: 'AKT1',    target: 'CASP3',   confidence: 0.82 },
  { source: 'CASP3',   target: 'GSK3B',   confidence: 0.75 },
  { source: 'MAPK3',   target: 'AKT1',    confidence: 0.72 },
  { source: 'TP53',    target: 'CASP3',   confidence: 0.82 },
  { source: 'TP53',    target: 'BRCA1',   confidence: 0.88 },
  { source: 'BRCA1',   target: 'ATM',     confidence: 0.90 },
  { source: 'JUN',     target: 'MAPK3',   confidence: 0.78 },

  // Kei Cho lab validated edges
  { source: 'MAPT',    target: 'PACSIN1', confidence: 0.88 }, // Regan 2021
  { source: 'MAPT',    target: 'GSK3B',   confidence: 0.85 }, // phospho-tau
  { source: 'FUS',     target: 'MAPT',    confidence: 0.55 }, // Kim 2023
  // Aβ → CASP3 → AKT1 → GSK3B cascade (Jo 2011)

  // Cross-cluster connections (hub-bottlenecks bridging modules)
  { source: 'AKT1',    target: 'NFKBIA',  confidence: 0.62 },
  { source: 'MAPK3',   target: 'IL6',     confidence: 0.68 },
  { source: 'JUN',     target: 'IL6',     confidence: 0.72 },
  { source: 'TLR4',    target: 'MAPT',    confidence: 0.52 }, // Hughes 2020
  { source: 'AKT1',    target: 'VEGFA',   confidence: 0.68 },
  { source: 'IL6',     target: 'VEGFA',   confidence: 0.72 },
  { source: 'TP53',    target: 'VEGFA',   confidence: 0.70 },
  { source: 'MAPK3',   target: 'VEGFA',   confidence: 0.65 },
  { source: 'PPARG',   target: 'AKT1',    confidence: 0.67 },
  { source: 'AKT1',    target: 'CACNA1C', confidence: 0.58 },
];

/* ── AD-specific proteins for cross-disease view ─────────────── */
const AD_PROTEINS = ['APP', 'PSEN1', 'APOE', 'BACE1', 'ADAM10'];
const SZ_UNIQUE   = ['CACNA1C', 'GRIN2A', 'NRXN1', 'DISC1', 'NFKBIA', 'CDKN1A'];
const SHARED_HUBS = ['IL6', 'AKT1', 'TP53', 'TNF', 'JUN', 'VEGFA', 'PPARG'];

/* ── Representative gene list for Layer 0 visual ─────────────── */
const LAYER0_GENES = [
  { name: 'CACNA1C', source: 'GWAS',     cluster: 'synaptic' },
  { name: 'GRIN2A',  source: 'GWAS',     cluster: 'synaptic' },
  { name: 'NRXN1',   source: 'CNV',      cluster: 'synaptic' },
  { name: 'NFKBIA',  source: 'GEO',      cluster: 'immune'   },
  { name: 'TLR4',    source: 'Lit.',     cluster: 'immune'   },
  { name: 'IL6',     source: 'GEO',      cluster: 'immune'   },
  { name: 'AKT1',    source: 'DisGeNET', cluster: 'signaling'},
  { name: 'GSK3B',   source: 'Lit.',     cluster: 'signaling'},
  { name: 'MAPK3',   source: 'GEO',      cluster: 'signaling'},
  { name: 'DISC1',   source: 'OMIM',     cluster: 'cho'      },
  { name: 'MAPT',    source: 'Lit.',     cluster: 'cho'      },
  { name: 'VEGFA',   source: 'DisGeNET', cluster: 'shared'   },
  { name: 'TP53',    source: 'GEO',      cluster: 'signaling'},
  { name: 'TNF',     source: 'GEO',      cluster: 'immune'   },
  { name: 'SHANK3',  source: 'CNV',      cluster: 'synaptic' },
];

/* ── Key papers ───────────────────────────────────────────────── */
const PAPERS = {
  theory: [
    {
      title: 'Network medicine: a network-based approach to human disease',
      authors: 'Barabási A-L, Gulbahce N, Loscalzo J',
      journal: 'Nature Reviews Genetics',
      year: 2011,
      note: 'Seminal paper establishing the theoretical foundation. Proposes disease modules, the interactome reconstruction workflow, and demonstrates that overlapping network modules imply shared molecular mechanisms.',
    },
    {
      title: 'Uncovering disease-disease relationships through the incomplete interactome',
      authors: 'Menche J, Sharma A, Kitsak M, et al.',
      journal: 'Science',
      year: 2015,
      note: 'Introduces the network-based disease separation metric S_AB — the formal basis for quantifying cross-disease PPI overlap. Demonstrates comorbidity prediction from network topology.',
    },
    {
      title: 'Protein-protein interaction analysis of Alzheimer\'s and NAFLD — common ancestor pathways',
      authors: 'Salavati H, Soltani BM, Bayat S',
      journal: 'Gastroenterology and Hepatology',
      year: 2017,
      note: 'Closest published precedent to the three-layer framework. Disease PPIs → hub/bottleneck identification → cross-disease overlap → focused common network → cluster enrichment → hub-bottleneck validation.',
    },
    {
      title: 'Conserved disease modules from multilayer heterogeneous networks',
      authors: 'Li Y, Kuwahara H, Yang P, et al.',
      journal: 'Frontiers in Genetics',
      year: 2019,
      note: 'Four-layer disease network demonstrating that multi-layer approaches produce smaller, more accurate disease modules than single-layer methods — empirical justification for iterative refinement.',
    },
    {
      title: 'Cytoscape StringApp: network analysis and visualization of proteomics data',
      authors: 'Doncheva NT, Morris JH, Gorodkin J, Jensen LJ',
      journal: 'Journal of Proteome Research',
      year: 2019,
      note: 'Primary methodological reference for the STRING+Cytoscape pipeline. Documents disease query → network import → clustering → enrichment workflow used in Layers 1 and 2.',
    },
  ],

  sz: [
    {
      title: 'Exploring the core genes of schizophrenia based on bioinformatics analysis',
      authors: 'Sun L, Min L, Li M, et al.',
      journal: 'Genes',
      year: 2022,
      note: 'STRING + Cytoscape + CytoHubba + MCODE pipeline on three GEO datasets. Hub genes: NFKBIA, CDKN1A, BTG2, GADD45B. Closest methodological match to Layer 1 analysis.',
    },
    {
      title: 'Common and rare genetic risk factors converge in protein interaction networks underlying schizophrenia',
      authors: 'Chang X, Liu Y, Hahn CG, et al.',
      journal: 'Frontiers in Genetics',
      year: 2018,
      note: 'Integrates GWAS common variants and de novo mutations onto PPI networks. SZ risk genes form a highly significant interconnected network (P=4.15×10⁻³¹). NMDAR interactome as leading hub module.',
    },
    {
      title: 'Identification of key genes in schizophrenia: bioinformatics analysis based on GWAS and GEO',
      authors: 'Rahmani F, Esmaeili S, et al.',
      journal: 'Frontiers in Psychiatry',
      year: 2025,
      note: 'GWAS + GEO dual-source analysis using six centrality measures. Hub genes: NRXN1, CACNA1C, GRIN2A from GWAS; BRCA1, ATM, STAT1 from GEO. Demonstrates complementary network perspectives.',
    },
    {
      title: 'Hub genes associated with immune cell infiltration in early-onset schizophrenia',
      authors: 'Chen et al.',
      journal: 'BMC Psychiatry',
      year: 2025,
      note: 'WGCNA + DEG → STRING (324 nodes, 493 edges) → 5 MCODE components. Enrichment: cytokine-cytokine receptor, TLR signalling, IL-17 signalling. WGCNA pre-filtering adds co-expression context.',
    },
    {
      title: 'Schizophrenia interactome with 504 novel protein-protein interactions',
      authors: 'Ganapathiraju MK, Thahir M, et al.',
      journal: 'npj Schizophrenia',
      year: 2016,
      note: 'Predicts 504 novel PPIs for SZ liability genes. Reveals 17 orphan genes, 19 drug targets, 130 existing drugs. Pathway enrichment: synaptic LTD, CREB, calcium, dopamine/serotonin.',
    },
  ],

  cho: [
    {
      title: 'Regulation of synapse weakening through interactions of tau with PACSIN1',
      authors: 'Regan P, Mitchell SJ, Kim SC, et al.',
      journal: 'Journal of Neuroscience',
      year: 2021,
      note: 'Kei Cho lab. Co-immunoprecipitation demonstrates that pathological tau phosphorylation disrupts tau–PACSIN1 binding → synapse weakening. Validates tau-PACSIN1 as a PPI network edge.',
    },
    {
      title: 'Aβ₁₋₄₂ inhibition of LTP is mediated by a signalling pathway involving caspase-3, Akt1 and GSK-3β',
      authors: 'Jo J, Whitcomb DJ, Olsen KM, et al.',
      journal: 'Nature Neuroscience',
      year: 2011,
      note: 'Kei Cho lab. Maps the CASP3 → AKT1 cleavage → GSK3β activation cascade through which Aβ impairs LTP. All nodes are high-confidence STRING proteins — directly validates a Layer 2 cluster edge.',
    },
    {
      title: 'Aβ aggregates induce sensitised TLR4 signalling causing LTP deficit and neuronal cell death',
      authors: 'Hughes C, Choi ML, Yi JH, et al.',
      journal: 'Communications Biology',
      year: 2020,
      note: 'Kei Cho lab. Identifies Aβ → TLR4 → neuroinflammatory cascade as a driver of synaptic dysfunction. TLR4 is a hub in the neuroinflammation module across SZ network studies — bridging two biological themes.',
    },
    {
      title: 'Mimicking hypomethylation of FUS requires liquid-liquid phase separation to induce synaptic dysfunctions',
      authors: 'Kim SC, Mitchell SJ, Qamar S, et al.',
      journal: 'Acta Neuropathologica Communications',
      year: 2023,
      note: 'Kei Cho lab. FUS condensate formation in dendrites connects RNA-binding protein biology to the synaptic dysfunction module — adding an RNA processing dimension to the PPI framework.',
    },
  ],
};

/* ── Cluster label lookup ─────────────────────────────────────── */
const CLUSTER_LABELS = {
  synaptic:  'Synaptic',
  immune:    'Neuroinflammatory',
  signaling: 'Signaling',
  cho:       'Kei Cho Lab',
  shared:    'Cross-disease Hub',
};

const CLUSTER_COLORS = {
  synaptic:  '#3B82F6',
  immune:    '#EF4444',
  signaling: '#8B5CF6',
  cho:       '#F59E0B',
  shared:    '#10B981',
};
