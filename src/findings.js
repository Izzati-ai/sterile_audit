// ============================================================
//  findings.js - Focused Critical & Major PIC/S PE 009-17
//  Annex 1 (25 Aug 2023) inspection findings dataset.
// ============================================================

export const SECTIONS = [
  { key: "ccs",        ref: "Annex 1 \u00a72-3",  title: "Contamination Control Strategy & PQS" },
  { key: "premises",   ref: "Annex 1 \u00a74",    title: "Premises & Barrier Technologies" },
  { key: "equipment",  ref: "Annex 1 \u00a75",    title: "Equipment & Glove Integrity" },
  { key: "utilities",  ref: "Annex 1 \u00a76",    title: "Utilities (WFI, Steam & Gases)" },
  { key: "personnel",  ref: "Annex 1 \u00a77",    title: "Personnel & Aseptic Qualification" },
  { key: "production", ref: "Annex 1 \u00a78",    title: "Production, Filtration & APS" },
  { key: "em",         ref: "Annex 1 \u00a79",    title: "Environmental Monitoring & APS Execution" },
  { key: "qc",         ref: "Annex 1 \u00a710",   title: "Quality Control & Data Integrity" }
];

const R = [
  // ---- M1: CCS & PQS ----
  ["F-001", "ccs", "critical", "Fragmented CCS omitting core control elements", "The site Contamination Control Strategy (§2.3–2.5) is an unreviewed 2019 document index lacking holistic risk evaluation across the 16 required CCS elements and linkage to ongoing trends and deviations.", "m1"],
  ["F-002", "ccs", "critical", "Non-conformities closed as 'human error' without batch impact assessment", "Environmental excursions and sterility deviations (§3.1.iii, §3.2) are closed as isolated operator error without root-cause analysis or documented justification for excluding other batches.", "m1"],

  // ---- M2: Pressure Cascade & Airlocks ----
  ["F-003", "premises", "critical", "Interlocked airlocks bypassed with bidirectional waste/material flow", "Airlocks leading to Grade B (§4.12–4.13) lack effective door interlocking and time-delay segregation, allowing simultaneous door opening and reverse waste transit through gowning routes.", "m2"],
  ["F-004", "premises", "critical", "Differential pressure cascade below 10 Pa without alarm escalation", "Adjacent cleanroom grades (§4.14, §4.16) exhibit pressure differentials below the 10 Pa minimum guidance value due to unmaintained AHU filtration, with critical low-pressure alarms overridden without assessment.", "m2"],

  // ---- M3: Grade A Airflow & Premises ----
  ["F-005", "premises", "critical", "Grade A unidirectional airflow obstructed & first-air protection compromised", "Equipment placement inside the Grade A critical zone (§4.4, §4.15, §4.30) disrupts unidirectional airflow (0.36–0.54 m/s), and airflow visualisation studies fail to demonstrate absence of lower-grade ingress in operation.", "m3"],
  ["F-006", "premises", "major", "Clean-up recovery time exceeds 20 min & prohibited drains present", "Cleanroom recovery from operational to 'at rest' state (§4.29.iii, §4.32) exceeds the <20-minute guidance value, and unsealed surface penetrations/drains (§4.5, §4.9) compromise cleanability.", "m3"],

  // ---- M4: Isolator / RABS & Bio-Decontamination ----
  ["F-007", "equipment", "critical", "Isolator glove integrity testing deficient & failed gloves not trended", "Isolator/RABS gloves (§4.21) lack validated physical leak testing at the beginning and end of each batch/campaign, with pressure-decay failures not quarantined or trended.", "m4"],
  ["F-008", "equipment", "critical", "Isolator VHP bio-decontamination unvalidated & RABS door opened mid-fill", "Automated sporicidal bio-decontamination (§4.22.i) lacks biological indicator validation in worst-case locations, and RABS doors (§4.18, §8.16) were opened during processing without qualified re-decontamination.", "m4"],

  // ---- M5: Utilities (WFI, Pure Steam & Gases) ----
  ["F-009", "utilities", "critical", "WFI distribution lacks continuous monitoring & turbulent flow verification", "The WFI loop (§6.9–6.10, §6.15) lacks continuous temperature (>70 °C), TOC, and conductivity monitoring, and dead legs (>3D) with unreviewed endotoxin trends risk biofilm formation.", "m5"],
  ["F-010", "utilities", "major", "Pure steam quality & point-of-use 0.22 µm gas filtration uncontrolled", "Pure steam condensate (§6.17) is not tested for non-condensable gases, dryness fraction, and superheat, and product-contact nitrogen (§6.19) lacks point-of-use 0.22 µm sterilising filtration and post-use integrity testing.", "m5"],

  // ---- M6: Personnel Qualification & Behaviour ----
  ["F-011", "personnel", "critical", "Operators entering Grade A/B without gowning qualification or APS", "Personnel perform unsupervised Grade B/A interventions (§7.4–7.6) without annual visual/microbial gowning requalification or participation in a successful Aseptic Process Simulation.", "m6"],
  ["F-012", "personnel", "critical", "First-air obstruction & uncontrolled cross-area staff movement", "Operators reach across open exposed vials in Grade A (§7.18) and transit directly from microbiology/unclassified areas into Grade B (§7.8) without validated decontamination and gowning controls.", "m6"],

  // ---- M7: Aseptic Interventions, Media Fill & Sterilisation ----
  ["F-013", "production", "critical", "Unqualified corrective interventions & non-worst-case APS design", "Corrective interventions during aseptic filling (§8.16, §9.34, §9.36) are executed without line clearance/sanitisation, and APS runs fail to simulate worst-case duration, shift changes, and container sizes.", "m7"],
  ["F-014", "production", "critical", "APS contaminated unit not investigated to species level or quarantined", "A contaminated APS unit (§9.46) was not identified to species level, nor were subsequent batches quarantined pending 3 consecutive successful repeat APS runs.", "m7"],
  ["F-015", "production", "major", "Autoclave load patterns & freeze-dryer chamber integrity unvalidated", "Porous/hard-good autoclave cycles (§8.38, §8.60–8.61) lack daily air-removal/weekly leak tests, and the lyophilizer chamber (§8.123–8.124) lacks pre-cycle leak-rate verification and Grade A vial transfer protection (§8.126).", "m7"],

  // ---- M8: Sterilising Filtration & Container Closure ----
  ["F-016", "production", "critical", "Omission of PUPSIT without risk assessment & pre-filtration bioburden breach", "Sterilising-grade 0.22 µm filters (§8.87, §8.93) are used without Pre-Use Post-Sterilisation Integrity Testing (PUPSIT) or a documented supply-chain/process risk assessment, and bulk bioburden exceeds validated limits.", "m8"],
  ["F-017", "production", "critical", "Aseptic vial capping outside Grade A protection without stopper-height detection", "Stoppered vials leaving the aseptic zone (§8.27–8.28) are crimped under Grade C air without Grade A air supply protection or automated missing/displaced stopper rejection.", "m8"],
  ["F-018", "production", "major", "Fusion-sealed containers & SUS lack 100% integrity testing and E&L assessment", "Small-volume fusion-sealed containers ≤100 mL (§8.22) rely on visual inspection instead of 100% validated integrity testing, and Single-Use Systems (§8.132, §8.136) lack extractables/leachables evaluation.", "m8"],

  // ---- M9: Environmental Monitoring & Sterility Testing ----
  ["F-019", "em", "critical", "Grade A continuous particle counter non-representative (tubing >1 m)", "Continuous ≥0.5/≥5.0 µm particle monitoring in Grade A (§5.9, §9.17) uses >1 m tubing with multiple bends away from the point of fill, failing to capture transient intervention excursions.", "m9"],
  ["F-020", "em", "critical", "Grade A/B microbial excursions not identified to species level", "Viable action-limit excursions and Grade A growth (§9.30–9.31) are not identified to species level to trace contamination sources, and sporicidal rotation (§4.33) is unvalidated.", "m9"],
  ["F-021", "qc", "critical", "Batch certification relies solely on finished-product sterility test", "Batches are certified for release based solely on a negative finished-product sterility test (§2.7, §3.1.vii, §10.5, §10.10) while ignoring adverse Grade A/B EM trends and unrepresentative end-of-batch sampling (§10.6).", "m9"],

  // ---- M10: Data Integrity, Change Control & Close-Out ----
  ["F-022", "qc", "critical", "eLIMS audit trail disabled & backdated EM/sterilisation records", "Electronic systems controlling EM and sterilisation cycles (§5.2, §8.50, §10.10) allow shared logins, disabled audit trails, and unattributed 02:11 AM record edits.", "m10"],
  ["F-023", "qc", "critical", "Parametric release implemented without validated F0/bioburden controls", "Parametric release (§8.54, §10.4) is applied without per-batch pre-sterilisation bioburden testing of worst-case locations or validated cycle redundancy.", "m10"],
  ["F-024", "ccs", "major", "Change control & APQR omit sterility assurance and CCS impact review", "Facility layout modifications (§2.6, §4.32) are approved without sterility assurance impact assessment or periodic CCS management review (§2.3).", "m10"]
];

export const FINDINGS = R.map(function (r) {
  return { id: r[0], sec: r[1], sev: r[2], title: r[3], text: r[4], mission: r[5], status: "open", evidence: [] };
});

export const MISSION_TITLES = {
  m1: "CCS & QRM integrity review",
  m2: "Pressure cascade and airlock verification",
  m3: "Airflow visualisation, HVAC recovery and premises",
  m4: "Isolator / RABS equipment and decontamination",
  m5: "Utilities: WFI, clean steam and gases",
  m6: "Personnel gowning qualification",
  m7: "Aseptic processing, media fill and sterilisation",
  m8: "Sterilising filtration and container closure",
  m9: "Environmental monitoring and quality control",
  m10: "Data integrity, CAPA and close-out"
};

export function findingsByMission(m) { return FINDINGS.filter(function (f) { return f.mission === m; }); }
export function sectionOf(f) { return SECTIONS.filter(function (s) { return s.key === f.sec; })[0]; }

export function findingsByMission(m) { return FINDINGS.filter(function (f) { return f.mission === m; }); }
export function sectionOf(f) { return SECTIONS.filter(function (s) { return s.key === f.sec; })[0]; }
