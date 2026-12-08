// ============================================================
//  findings.js - The complete PIC/S Annex 1 inspection-findings
//  dataset that drives the game. Row format:
//  [id, sectionKey, severity, shortTitle, fullText, missionId]
// ============================================================

export const SECTIONS = [
  { key: "ccs",       ref: "Annex 1 \u00a72-3",  title: "Contamination Control Strategy & PQS" },
  { key: "premises",  ref: "Annex 1 \u00a74",     title: "Premises" },
  { key: "equipment", ref: "Annex 1 \u00a75",     title: "Equipment" },
  { key: "utilities", ref: "Annex 1 \u00a76",     title: "Utilities" },
  { key: "personnel", ref: "Annex 1 \u00a77",     title: "Personnel" },
  { key: "production",ref: "Annex 1 \u00a78",     title: "Production & Specific Technologies" },
  { key: "em",        ref: "Annex 1 \u00a79",     title: "Environmental & Process Monitoring" },
  { key: "qc",        ref: "Annex 1 \u00a710",    title: "Quality Control" },
  { key: "cross",     ref: "Cross-cutting",       title: "Cross-Cutting Issues" }
];

const R = [
// ---- 1. CCS & PQS ----
["F-001","ccs","critical","No site-wide CCS","No site-wide Contamination Control Strategy, or one that is a document index rather than a risk-based, holistic strategy.","m1"],
["F-002","ccs","major","CCS does not cover all 16 elements","The CCS does not cover all 16 elements: design, premises, equipment, personnel, utilities, raw materials, containers, supplier management, outsourced activities, process risk, preventive maintenance, cleaning and disinfection, monitoring, prevention mechanisms, continual improvement, and so on.","m1"],
["F-003","ccs","major","CCS not reviewed or linked to deviations","The CCS is not reviewed periodically and is not linked to deviations, trends or changes.","m1"],
["F-004","ccs","major","QRM not applied to aseptic process design","QRM is not applied to aseptic process design. FMEA or HACCP is superficial, with no residual risk justification.","m1"],
["F-005","ccs","major","Weak senior management oversight","Senior management shows weak oversight of sterility assurance, and there is no escalation of repeated excursions.","m1"],
["F-006","ccs","critical","Deviations closed as human error","Deviations are closed with \u201chuman error\u201d and no systemic root cause.","m1"],
["F-007","ccs","major","Contractors outside CCS","Contract manufacturers and testing labs are not covered by quality agreements, or the CCS does not extend to them.","m1"],
// ---- 2. Premises ----
["F-008","premises","critical","Flows and airlock design","Cleanroom layout, flows (personnel, materials, waste) and airlock design do not prevent cross-contamination.","m2"],
["F-009","premises","critical","Pressure differentials not held","Pressure differentials below 10-15 Pa between adjacent grades are not maintained, alarmed or investigated.","m2"],
["F-010","premises","major","Missing or inadequate smoke study","There is no smoke (airflow visualisation) study at rest and in operation, or the studies are not video-recorded or are inadequate.","m3"],
["F-011","premises","critical","Grade A airflow disrupted","Grade A unidirectional airflow is disrupted by operator movement or equipment placement.","m3"],
["F-012","premises","major","Changing rooms poorly designed","Changing rooms are poorly designed: no step-over benches, no separate stages, or a final changing room not matching the grade.","m3"],
["F-013","premises","critical","Airlocks not interlocked","Interlocked airlocks are absent or bypassed.","m2"],
["F-014","premises","major","Surface finishes and penetrations","Surface finishes are cracked, with unsealed penetrations, ledges, or exposed wood or paper.","m3"],
["F-015","premises","major","HVAC recovery not demonstrated","HVAC design does not support recovery time (a 15-20 minute recovery is not demonstrated).","m3"],
["F-016","premises","major","Sinks and drains in critical areas","Sinks and drains are present in Grade A/B areas, or are poorly designed or maintained in Grade C/D.","m3"],
// ---- 3. Equipment ----
["F-017","equipment","major","Equipment not cleanable / sterilisable","Equipment is not designed for cleanability or sterilisability, with dead legs, poor drainability and difficult-to-clean parts.","m4"],
["F-018","equipment","major","PM not risk-based, Grade A/B uncontrolled","Preventive maintenance is not risk-based, and maintenance activities in Grade A/B are not controlled.","m4"],
["F-019","equipment","critical","No glove integrity testing","There is no leak testing or integrity testing of isolator gloves or sleeves, or the frequency is not justified.","m4"],
["F-020","equipment","major","Poor glove management","Glove management is poor: visual checks are missing, there is no replacement schedule, and there is no trending of glove failures.","m4"],
["F-021","equipment","critical","VHP decontamination not validated","RABS or isolator decontamination (VHP) cycles are not validated, and residual levels are not measured.","m4"],
["F-022","equipment","major","Inadequate data integrity controls on systems","Automated systems and control software have inadequate data integrity controls.","m4"],
// ---- 4.Utilities ----
["F-023","utilities","critical","WFI design / validation deficient","Water for injection systems have deficient design, validation or monitoring: no continuous loop temperature monitoring, endotoxin or TOC trends ignored, sanitisation not validated.","m5"],
["F-024","utilities","major","Clean steam not tested","Clean steam condensate is not tested for endotoxin or non-condensable gases.","m5"],
["F-025","utilities","major","Compressed gases / nitrogen uncontrolled","Compressed gases and nitrogen that contact product are not filtered, monitored for particles or viable counts, or tested at the point of use.","m5"],
["F-026","utilities","major","Vacuum / cooling cross-contamination risk","Vacuum and cooling systems create a risk of cross-contamination, for example through leaking heat exchangers or autoclave jackets.","m5"],
// ---- 5. Personnel ----
["F-027","personnel","critical","Gowning qualification missing","Aseptic gowning qualification is missing, expired or inadequate. Operators have no documented media fill participation or gowning assessments.","m6"],
["F-028","personnel","major","No ongoing practical training","There is no ongoing practical training in aseptic technique, contamination risk or microbiology.","m6"],
["F-029","personnel","critical","Poor cleanroom behaviour","Poor behaviour is observed in cleanrooms: rapid movement, reaching over open product, talking, or improper gowning.","m6"],
["F-030","personnel","major","Illness reporting policy absent","Personnel with health conditions or infections are not excluded, and there is no policy on illness reporting.","m6"],
["F-031","personnel","critical","Staff movement not controlled","Staff move between areas, for example from Grade D to A/B or from animal or microbiology labs to cleanrooms, without adequate controls.","m6"],
["F-032","personnel","major","Contractors not qualified","Contractors and engineers entering cleanrooms are not trained or qualified.","m6"],
["F-033","personnel","major","Gown reuse / laundry not validated","Gown reuse and laundry are not validated, including the number of cycles and the sterilisation method.","m6"],
// ---- 6. Production ----
["F-034","production","major","Sterilisation cycles not validated","Cycles are not validated, with no heat distribution or penetration studies or biological indicators (BIs).","m7"],
["F-035","production","major","Load patterns not qualified","Load patterns are not defined or not qualified.","m7"],
["F-036","production","major","Autoclave leak / air tests missing","Autoclave leak or air tests are missing.","m7"],
["F-037","production","critical","Media fill not worst-case","Media fills do not represent the worst-case process: duration, interventions, line speeds, fill volumes, stoppers and shifts are not covered.","m7"],
["F-038","production","critical","Interventions not categorised","Interventions are not categorised, and \u201ccorrective\u201d interventions are not simulated.","m7"],
["F-039","production","major","Media fill qualification frequency","Initial qualification is not three consecutive successful runs, or the revalidation frequency is not appropriate (at least semi-annual per line).","m7"],
["F-040","production","critical","Growth positives not identified","Growth-positive units are not identified to species level, and there is no root cause analysis.","m7"],
["F-041","production","major","Incubation not justified","Incubation conditions are not justified, or inspection by trained staff is weak.","m7"],
["F-042","production","major","Media not growth-promotion tested","Media is not growth-promotion tested, including with environmental isolates.","m7"],
["F-043","production","critical","No PUPSIT","There is no pre-use post-sterilisation integrity test (PUPSIT) for sterilising filters, and no documented risk assessment if PUPSIT is not performed.","m8"],
["F-044","production","major","Filter validation not product-specific","Filter validation is not product-specific, with no bacterial retention study, extractables and leachables assessment, or compatibility.","m8"],
["F-045","production","critical","Post-use integrity test missing","The post-use integrity test is missing or failures are not investigated.","m8"],
["F-046","production","critical","Bioburden not controlled","Bioburden before filtration is not controlled, with limits above 10 CFU/100 mL.","m8"],
["F-047","production","major","Hold times not validated","Hold times are not validated.","m8"],
["F-048","production","major","Partially stoppered vials unprotected","Partially stoppered vials are not protected in Grade A during transfer.","m7"],
["F-049","production","major","Freeze dryer integrity untested","Freeze dryer integrity and leak rate are not tested, and there is no sterilisation of the chamber.","m7"],
["F-050","production","critical","RABS doors opened during processing","RABS doors are opened during processing without qualified decontamination or a risk assessment.","m4"],
["F-051","production","critical","Isolator BI decontamination efficacy","Isolator bio-decontamination efficacy is not demonstrated with biological indicators in worst-case locations.","m4"],
["F-052","production","major","Transfer through RTP not validated","Material transfer through RTPs or transfer ports is not validated.","m8"],
["F-053","production","major","BFS particulate / extrusion air","BFS particulates and extrusion air quality are not monitored, and the equipment is poorly qualified.","m8"],
["F-054","production","major","SUS integrity and supply chain","Single-use systems have no integrity testing, and there is no supply chain or extractables assessment.","m8"],
["F-055","production","major","Containers not depyrogenated","Containers, closures and components are not depyrogenated or sterilised with validated processes.","m8"],
["F-056","production","critical","Capping not under Grade A","Capping is not done in Grade A or under a grade A air supply, or the capped vials are not tested for crimp quality.","m8"],
["F-057","production","major","No CCIT in stability studies","There is no container closure integrity testing (CCIT) as part of stability or shelf-life studies. Dye ingress or microbial challenge is the only method used.","m8"],
// ---- 7. EM ----
["F-058","em","critical","Limits not statistically derived","Alert and action limits are not statistically derived, or do not meet Annex 1 limits.","m9"],
["F-059","em","critical","Grade A continuous monitoring absent","Grade A continuous particle monitoring is not in place or not representative. Sample locations are not risk-based, and sample tubing is too long or has too many bends.","m9"],
["F-060","em","critical","Viable monitoring inadequate in Grade A","Viable monitoring is inadequate in Grade A, with no settle plates, contact plates, finger dabs or active air sampling at critical locations.","m9"],
["F-061","em","critical","Grade A/B excursions not investigated","Excursions in Grade A or B are not investigated to a satisfactory root cause, and there is no species identification.","m9"],
["F-062","em","major","Trending retrospective only","Trending is retrospective only, with no cross-correlation to personnel, interventions, equipment or batch outcomes.","m9"],
["F-063","em","major","Identification only at action level","Microbial identification is performed only for action-level excursions, with no in-house library or genotypic methods where needed.","m9"],
["F-064","em","major","Isolates not used for efficacy testing","Isolates are not used in disinfectant efficacy testing or media growth promotion.","m9"],
["F-065","em","major","Disinfectant rotation / sporicidal","Disinfectants are not rotated or sporicidal agents not used. Disinfection efficacy has not been demonstrated on surfaces, with no contact time or in-use expiry validation.","m9"],
["F-066","em","major","Rapid methods not validated","Rapid microbiological methods have not been validated or compared to the compendial method.","m9"],
// ---- 8. QC ----
["F-067","qc","critical","Sterility samples not representative","Sterility test samples are not representative, for example not taken from the end of the filling run.","m9"],
["F-068","qc","major","Sterility testing not in Grade A isolator","Sterility testing is not performed in a Grade A isolator or equivalent, and positive tests are invalidated without clear justification.","m9"],
["F-069","qc","major","Endotoxin / particulate methods not validated","Bacterial endotoxin and particulate testing methods are inadequately validated, including interference or hold time.","m9"],
["F-070","qc","critical","Batch release ignores EM/APS","Batch release relies on negative sterility results without considering EM or APS data.","m9"],
["F-071","qc","critical","Unvalidated parametric release","Parametric release is attempted without a validated sterilisation process and strong supporting data.","m10"],
["F-072","qc","major","Visual inspection not qualified","Visual inspection of containers is not qualified, with an inadequate defect library and operator qualification.","m10"],
// ---- 9. Cross-cutting ----
["F-073","cross","critical","Data integrity gaps","Uncontrolled spreadsheets, shared logins, missing audit trails or backdated entries in EM, sterilisation and media fill records.","m10"],
["F-074","cross","major","Change control omits sterility impact","Change control does not assess the impact on sterility assurance, validation status or the CCS.","m10"],
["F-075","cross","critical","Weak investigations and ineffective CAPA","Investigation quality is weak: CAPA is ineffective, deviations recur, and OOS or OOT results are not escalated.","m10"],
["F-076","cross","major","Supplier qualification incomplete","Supplier qualification does not cover sterile components such as stoppers, filters and gloves, and there is no audit of critical suppliers.","m10"],
["F-077","cross","major","APQR lacks sterility trending","Annual product quality reviews do not include sterility assurance trending.","m10"]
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
