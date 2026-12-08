// ============================================================
//  report.js - downloadable PDF audit report (jsPDF, client side)
// ============================================================
import { FINDINGS, SECTIONS } from "./findings.js";
import { ANNEX1 } from "./sim.js";
import { ROOMS } from "./world.js";

const CAPA = {
  "F-001": "Develop a site-wide CCS covering all 16 Annex 1 elements with risk-based rationale; QA approval and site-wide training.",
  "F-002": "Complete the CCS element matrix, cross-referencing design, monitoring, prevention and continual improvement.",
  "F-003": "Introduce a documented CCS review cycle linked to deviations, trends and change control.",
  "F-004": "Apply QRM (FMEA/HACCP) to the aseptic process with documented residual risk acceptance by QA.",
  "F-005": "Implement management review of sterility assurance with documented escalation of repeated excursions.",
  "F-006": "Re-train investigators in structured root cause analysis; human error is not a valid root cause.",
  "F-007": "Execute quality agreements with contract manufacturers and testing laboratories; extend the CCS to them.",
  "F-008": "Re-engineer personnel, material and waste flows; validate segregation at commissioning.",
  "F-009": "Restore the cascade by replacing the loaded AHU filter; alarm and investigate any differential below 10 Pa.",
  "F-010": "Establish a video-recorded smoke study programme at rest and in operation with defined acceptance criteria.",
  "F-011": "Prohibit equipment storage in Grade A airflow zones; re-qualify airflow after any change.",
  "F-012": "Reconfigure the changing areas with staged, grade-matched rooms and step-over benches.",
  "F-013": "Fit and validate interlocked airlock doors with alarm on any bypass attempt.",
  "F-014": "Repair and reseal all wall finishes and penetrations; verify with a documented surface integrity check.",
  "F-015": "Demonstrate HVAC recovery within the justified target (15-20 minutes) with a validated test.",
  "F-016": "Remove sinks and drains from Grade A/B areas; upgrade Grade C/D drainage to sanitary design.",
  "F-017": "Redesign or replace equipment with dead legs; complete cleanability qualification and drainability verification.",
  "F-018": "Convert preventive maintenance to a risk-based schedule with defined filter and system limits.",
  "F-019": "Implement routine glove integrity testing at a justified frequency with a documented procedure.",
  "F-020": "Introduce glove visual checks, a replacement schedule and glove failure trending.",
  "F-021": "Validate VHP cycles with BI challenge in worst-case locations and residual measurement.",
  "F-022": "Apply data integrity controls to control software: audit trails, unique accounts, no backdating.",
  "F-023": "Fit continuous WFI loop temperature monitoring; validate sanitisation and trend TOC/endotoxin.",
  "F-024": "Test clean steam condensate for endotoxin and non-condensable gases at defined frequency.",
  "F-025": "Install point-of-use filtration and particle monitoring for product-contact gases.",
  "F-026": "Isolate and repair the leaking heat exchanger; assess microbiological impact of the affected cycles.",
  "F-027": "Complete and document gowning qualification and media fill participation before operators work in the aseptic area.",
  "F-028": "Implement role-specific ongoing training with effectiveness checks in aseptic technique and microbiology.",
  "F-029": "Re-train in aseptic behaviour, monitor by video, and raise deviations for every intervention.",
  "F-030": "Issue an illness reporting and exclusion policy with medical confidentiality safeguards.",
  "F-031": "Institute controlled movement between microbiology/animal areas and cleanrooms, including dedicated gowning.",
  "F-032": "Qualify and record all contractors and engineers before cleanroom entry, with supervision.",
  "F-033": "Validate gown reuse cycles, laundry process and sterilisation method; set a validated cycle limit.",
  "F-034": "Complete heat distribution and penetration studies with BI challenge for all autoclave load patterns.",
  "F-035": "Define and qualify load patterns for every sterilisation cycle.",
  "F-036": "Perform leak and air-over-pressure tests at the defined frequency and record results.",
  "F-037": "Re-design media fills to represent worst-case duration, interventions, line speeds, fill volumes and shifts.",
  "F-038": "Categorise all interventions and simulate corrective interventions in the APS.",
  "F-039": "Require three consecutive successful runs for initial qualification and at least semi-annual revalidation.",
  "F-040": "Identify growth positives to species level with a documented root cause investigation.",
  "F-041": "Justify incubation conditions and the reading schedule; ensure inspection by trained staff.",
  "F-042": "Perform growth promotion testing including the site's own environmental isolates.",
  "F-043": "Implement PUPSIT with a documented risk assessment for any justified omission.",
  "F-044": "Complete product-specific filter validation: bacterial retention, extractables/leachables and compatibility.",
  "F-045": "Perform post-use integrity testing and investigate every failure as a deviation.",
  "F-046": "Control pre-filtration bioburden to not more than 10 CFU/100 mL with routine trending.",
  "F-047": "Validate and observe maximum filter hold times.",
  "F-048": "Protect partially stoppered vials in Grade A or a classified environment throughout transfer.",
  "F-049": "Qualify freeze dryer chamber integrity, leak rate and sterilisation.",
  "F-050": "Prohibit RABS door opening during processing without qualified decontamination or a risk assessment.",
  "F-051": "Demonstrate isolator bio-decontamination efficacy with BI in worst-case locations.",
  "F-052": "Validate material transfer through RTPs and transfer ports.",
  "F-053": "Qualify BFS equipment and monitor extrusion air and particulates.",
  "F-054": "Assess single-use system integrity, supply chain and extractables/leachables.",
  "F-055": "Implement validated depyrogenation and sterilisation for containers, closures and components.",
  "F-056": "Move capping to Grade A or under a Grade A air supply and verify crimp force.",
  "F-057": "Add CCIT to stability and shelf-life studies with a qualified method.",
  "F-058": "Derive alert and action limits statistically and demonstrate Annex 1 compliance.",
  "F-059": "Install representative, risk-based Grade A continuous particle monitoring with short, limited-bend tubing.",
  "F-060": "Implement a full Grade A viable monitoring regime: settle plates, contact plates, finger dabs and active air sampling.",
  "F-061": "Investigate every Grade A/B excursion to root cause with species identification.",
  "F-062": "Move EM trending to timely, data-rich review cross-correlated to personnel, interventions and batches.",
  "F-063": "Identify isolates at alert level and build an in-house isolate library.",
  "F-064": "Use site isolates in disinfectant efficacy testing and media growth promotion.",
  "F-065": "Rotate disinfectants, include a sporicidal agent, and validate contact time and in-use expiry on real surfaces.",
  "F-066": "Validate the rapid microbiological method and compare it against the compendial method.",
  "F-067": "Sample sterility tests representatively, including the end of the filling run.",
  "F-068": "Perform sterility testing in a Grade A isolator or equivalent; justify any invalidation.",
  "F-069": "Validate endotoxin and particulate methods for interference, hold time and recovery.",
  "F-070": "Require batch release to consider EM, APS and all other relevant evidence.",
  "F-071": "Withhold parametric release until the sterilisation process is validated with supporting data.",
  "F-072": "Qualify visual inspection operators, build a defect library and re-qualify at defined intervals.",
  "F-073": "Implement unique attributable accounts, audit trails and system controls against backdating.",
  "F-074": "Require change control to assess sterility assurance, validation status and CCS impact.",
  "F-075": "Strengthen investigation quality, CAPA effectiveness checks and escalation of OOS/OOT results.",
  "F-076": "Qualify and audit critical suppliers of sterile components (stoppers, filters, gloves).",
  "F-077": "Add sterility assurance trending to the annual product quality review."
};

function sectionDefault(sec) {
  const m = {
    ccs: "Develop and implement the required site-wide quality system element with QA oversight and effectiveness checks.",
    premises: "Remediate the facility and validate the change before restart; update the CCS.",
    equipment: "Qualify the equipment and implement a risk-based control plan with routine verification.",
    utilities: "Qualify the utility, install monitoring and trend the data; extend the CCS to the utility.",
    personnel: "Complete the training, qualification and records before the activity resumes.",
    production: "Redesign and re-validate the process; requalify operators and update the APS.",
    em: "Revise the monitoring and investigation procedures and requalify the affected areas.",
    qc: "Revalidate the method or control, and update the batch release decision process.",
    cross: "Implement a system-level control, verify effectiveness within 30 days and embed it in the CCS."
  };
  return m[sec] || "Remediate and verify effectiveness.";
}

export function buildReport(state, sim, meta) {
  const jsPDF = window.jspdf && window.jspdf.jsPDF;
  if (!jsPDF) return null;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 16;
  const date = new Date();
  const stamp = date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) +
    " " + date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const closedList = FINDINGS.filter(function (f) { return state.closed.has(f.id); });
  const openList = FINDINGS.filter(function (f) { return !state.closed.has(f.id); });
  const crit = FINDINGS.filter(function (f) { return f.sev === "critical"; });
  const critClosed = crit.filter(function (f) { return state.closed.has(f.id); });

  function header(title) {
    doc.setFillColor(11, 18, 32); doc.rect(0, 0, W, 16, "F");
    doc.setTextColor(34, 224, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(10);
    doc.text("ISOLATE  |  GMP AUDIT REPORT", M, 10.5);
    doc.setTextColor(140, 165, 195); doc.setFont("helvetica", "normal"); doc.setFontSize(8.5);
    doc.text(title, W - M, 10.5, { align: "right" });
    doc.setDrawColor(34, 224, 255); doc.setLineWidth(0.4); doc.line(0, 16, W, 16);
  }
  function footer() {
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(200, 210, 225); doc.setLineWidth(0.2); doc.line(M, 282, W - M, 282);
      doc.setFontSize(8); doc.setTextColor(130, 145, 165);
      doc.text(meta.site + "  |  " + meta.ref + "  |  " + stamp, M, 287);
      doc.text("Page " + i + " of " + n, W - M, 287, { align: "right" });
    }
  }
  function h1(t, y) {
    doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(15, 28, 45);
    doc.text(t, M, y);
    doc.setDrawColor(34, 224, 255); doc.setLineWidth(0.6); doc.line(M, y + 2.4, M + 26, y + 2.4);
    return y + 9;
  }
  function h2(t, y) {
    doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor(15, 40, 70);
    doc.text(t.toUpperCase(), M, y);
    return y + 5.5;
  }
  function para(t, y, size, color) {
    doc.setFont("helvetica", "normal"); doc.setFontSize(size || 9.5);
    const c = color || [45, 58, 76];
    doc.setTextColor(c[0], c[1], c[2]);
    const lines = doc.splitTextToSize(t, W - M * 2);
    doc.text(lines, M, y);
    return y + lines.length * (size || 9.5) * 0.42 + 2.5;
  }
  function table(cols, rows, y, colW, opts) {
    opts = opts || {};
    const fs = opts.size || 8;
    const pad = 2.2;
    let yy = y;
    function drawHeader() {
      doc.setFillColor(230, 240, 248); doc.rect(M, yy - 4.4, W - M * 2, 6, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(fs - 0.5); doc.setTextColor(15, 50, 80);
      let x = M + 1.5;
      cols.forEach(function (c, i) { doc.text(c, x, yy); x += colW[i]; });
      yy += 3;
    }
    drawHeader();
    doc.setFont("helvetica", "normal"); doc.setFontSize(fs);
    rows.forEach(function (r) {
      const wrapped = r.map(function (cell, i) { return doc.splitTextToSize(String(cell), colW[i] - 3); });
      const h = Math.max.apply(null, wrapped.map(function (w) { return w.length; })) * fs * 0.38 + pad * 2;
      if (yy + h > 276) { doc.addPage(); header(opts.header || "Findings"); yy = 24; drawHeader(); }
      let x = M + 1.5;
      const col = opts.color ? opts.color(r) : [45, 58, 76];
      doc.setTextColor(col[0], col[1], col[2]);
      wrapped.forEach(function (w, i) { doc.text(w, x, yy); x += colW[i]; });
      yy += h;
      doc.setDrawColor(224, 232, 240); doc.setLineWidth(0.15);
      doc.line(M + 1, yy - h + 1.5, W - M - 1, yy - h + 1.5);
      doc.setTextColor(45, 58, 76);
    });
    return yy + 3;
  }

  // ================= COVER =================
  doc.setFillColor(11, 18, 32); doc.rect(0, 0, W, 96, "F");
  doc.setTextColor(34, 224, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
  doc.text("REPORT OF GMP INSPECTION", M, 22);
  doc.setTextColor(255, 255, 255); doc.setFontSize(26);
  doc.text("ISOLATE", M, 40);
  doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(190, 205, 225);
  doc.text("Sterile Manufacturing Audit Report", M, 50);
  doc.setFontSize(9); doc.setTextColor(150, 170, 195);
  doc.text("PIC/S Annex 1 (2022)  |  21 CFR 211  |  FDA Aseptic Processing Guidance (2004)", M, 60);
  doc.setFontSize(9); doc.setTextColor(34, 224, 255);
  doc.text("Audit reference " + meta.ref, M, 72);
  doc.setTextColor(150, 170, 195);
  doc.text("Date of inspection: " + stamp, M, 80);
  doc.text("Auditor: " + meta.auditor + "   |   Site: " + meta.site + "   |   Client: " + meta.client, M, 88);

  let y = 110;
  y = h1("Inspection summary", y);
  const score = Math.round(state.score);
  const maxScore = state.maxScore || 100;
  const closurePct = Math.round((closedList.length / FINDINGS.length) * 100);
  const effPct = Math.round((0.6 * (score / maxScore) + 0.4 * (closurePct / 100)) * 100);
  const rows = [
    ["Audit outcome", state.rank, "Overall grade assigned at close-out"],
    ["Audit score", score + " / " + maxScore + "  (" + Math.round(score / maxScore * 100) + "%)", "Weighted by question and scenario performance"],
    ["Findings raised", String(FINDINGS.length), "Full PIC/S Annex 1 inspection list"],
    ["Findings closed", String(closedList.length) + "  (" + closurePct + "%)", "Closed with objective evidence"],
    ["Findings still open", String(openList.length), "Requiring site corrective action"],
    ["Critical findings closed", critClosed.length + " / " + crit.length, "Annex 1 §2, §4, §7, §8, §9"],
    ["Missions completed", state.missionsDone.length + " / 10", "CCS, premises, equipment, utilities, personnel, production, EM, QC, cross-cutting"],
    ["Cleanroom pressure cascade", sim.alarms.length ? "NOT COMPLIANT" : "COMPLIANT", "Differential pressures verified at close-out"],
    ["Environmental excursions raised", String(sim.excursionLog.length), "Recorded during the inspection"]
  ];
  y = table(["Item", "Result", "Basis"], rows, y, [58, 42, 76], { size: 9, header: "Inspection summary" });
  y += 4;
  y = para("This report was generated from a live inspection of the facility. Every closure recorded below is supported by an objective observation or test performed during the audit. Findings marked OPEN require a documented root cause analysis, proportionate CAPA and an effectiveness check.", y, 9.5);

  // ================= SCORECARD =================
  doc.addPage(); header("Section scorecard");
  y = 24;
  y = h1("Annex 1 section scorecard", y);
  y = para("Severity-weighted closure by Annex 1 section. A section is judged compliant when every Critical finding is closed and no Major finding remains open.", y);
  const secRows = SECTIONS.map(function (s) {
    const fs = FINDINGS.filter(function (f) { return f.sec === s.key; });
    const cl = fs.filter(function (f) { return state.closed.has(f.id); }).length;
    const op = fs.filter(function (f) { return !state.closed.has(f.id); });
    const oc = op.filter(function (f) { return f.sev === "critical"; }).length;
    return [s.ref, s.title, fs.length + " / " + cl, String(op.length), String(oc),
      op.length === 0 ? "Compliant" : (oc > 0 ? "Critical open" : "Open majors")];
  });
  y = table(["Annex 1", "Section", "Closed", "Open", "Crit open", "Status"], secRows, y, [22, 56, 20, 16, 20, 42], { size: 8.5, header: "Section scorecard" });
  y += 4;
  y = h2("Distribution of findings by severity", y);
  const sevRows = ["critical", "major", "minor"].map(function (sev) {
    const all = FINDINGS.filter(function (f) { return f.sev === sev; });
    const cl = all.filter(function (f) { return state.closed.has(f.id); }).length;
    return [sev.toUpperCase(), String(all.length), String(cl), String(all.length - cl)];
  });
  y = table(["Severity", "Raised", "Closed", "Open"], sevRows, y, [40, 30, 30, 30], { size: 9, header: "Severity" });

  // ================= FINDINGS =================
  doc.addPage(); header("Findings register");
  y = 24;
  y = h1("Findings register", y);
  y = para("All findings are listed with their Annex 1 reference, severity, the evidence gathered during the inspection and the corrective action agreed at close-out.", y);
  SECTIONS.forEach(function (s) {
    const fs = FINDINGS.filter(function (f) { return f.sec === s.key; });
    if (!fs.length) return;
    if (y > 250) { doc.addPage(); header("Findings register"); y = 24; }
    y = h2(s.ref + "  " + s.title, y);
    const rows = fs.map(function (f) {
      const closed = state.closed.has(f.id);
      const evid = f.evidence && f.evidence.length ? f.evidence[f.evidence.length - 1] : "-";
      const capa = closed ? (f.capa || CAPA[f.id] || sectionDefault(f.sec)) : "Site action required";
      return [f.id, f.sev.toUpperCase(), f.title, closed ? "CLOSED" : "OPEN", evid, capa];
    });
    y = table(["ID", "Sev", "Finding", "Status", "Objective evidence", "CAPA required"], rows, y, [15, 14, 44, 15, 42, 48], { size: 7.2, header: "Findings register" });
    y += 2;
  });

  // ================= CASCADE =================
  doc.addPage(); header("Pressure cascade verification");
  y = 24;
  y = h1("Pressure cascade verification", y);
  y = para("Differential pressure values verified at close-out against the Annex 1 §4.3 requirement for at least 10-15 Pa between adjacent grades. Negative differentials are recorded where containment of the microbiology wing and utility plant from production is required.", y);
  const cascadeRows = ROOMS.map(function (r) {
    const s = sim.rooms[r.id];
    return [r.name, r.grade, r.ref.replace("unclassified", "unclassified"),
      (r.pa > 0 ? "+" : "") + r.pa + " Pa",
      (s.pa >= 0 ? "+" : "") + s.pa.toFixed(1) + " Pa",
      s.compliant ? "PASS" : "FAIL",
      Math.round(s.particles).toLocaleString() + " /m3",
      Math.round(s.peak).toLocaleString() + " /m3"];
  });
  y = table(["Area", "Grade", "Reference", "Target", "Verified", "Result", "Particles", "Peak"], cascadeRows, y, [40, 13, 26, 20, 22, 18, 25, 24], { size: 8, header: "Pressure cascade" });
  y += 5;
  y = h2("Annex 1 particle and viable monitoring limits", y);
  const limitRows = ["A", "B", "C", "D"].map(function (g) {
    const l = ANNEX1[g];
    return [g, String(l.part05), String(l.part5), String(l.viable)];
  });
  y = table(["Grade", ">=0.5 um /m3 (in operation)", ">=5 um /m3 (in operation)", "Viable CFU/m3"], limitRows, y, [24, 60, 50, 44], { size: 8.5, header: "Limits" });

  // ================= EXCURSIONS =================
  if (sim.excursionLog.length) {
    doc.addPage(); header("Excursion log");
    y = 24;
    y = h1("Environmental excursion log", y);
    const exRows = sim.excursionLog.map(function (e, i) {
      return [String(i + 1), e.room, "Grade " + e.grade, e.value + " /m3", String(e.limit) + " /m3",
        "OPEN - investigation required, species identification and root cause"];
    });
    y = table(["#", "Area", "Grade", "Observed", "Limit", "Status"], exRows, y, [10, 32, 18, 26, 26, 66], { size: 8, header: "Excursions" });
  }

  // ================= CLOSURE =================
  doc.addPage(); header("Close-out");
  y = 24;
  y = h1("Auditor close-out statement", y);
  y = para("The inspection was carried out on the basis of the PIC/S Annex 1 (2022) requirements for the manufacture of sterile medicinal products, read together with 21 CFR 211 and the FDA Aseptic Processing Guidance (2004).", y, 9.5);
  y = para("Findings were graded according to the risk to patient safety and to the assurance of sterility. Critical findings concern the absence of a holistic contamination control strategy, aseptic processing and media fill design, aseptic behaviour and gowning qualification, airflow visualisation and Grade A monitoring, sterilising filtration integrity, data integrity, and isolator or RABS glove integrity and decontamination.", y, 9.5);
  y = para("Where the audit identified a deficiency, the finding has been assigned a CAPA as recorded in the findings register. Open findings are to be closed with a documented root cause analysis, proportionate corrective action and an effectiveness check within the agreed time frame.", y, 9.5);
  y += 6;
  const gradeRows = [
    ["Findings closed at close-out", closedList.length + " of " + FINDINGS.length],
    ["Critical findings remaining open", crit.length - critClosed.length],
    ["Final audit outcome", state.rank],
    ["Effective performance index", effPct + "%"],
    ["Recommendation", effPct >= 85 ? "Site may continue operation subject to CAPA verification" :
      effPct >= 60 ? "Site may continue operation under enhanced QA oversight" :
        "Operation of the aseptic area should be suspended pending remediation"]
  ];
  y = table(["Close-out item", "Result"], gradeRows, y, [80, 96], { size: 9.5, header: "Close-out" });
  y += 10;
  doc.setDrawColor(150, 160, 175); doc.setLineWidth(0.3);
  doc.line(M, y, M + 70, y); doc.line(M + 86, y, W - M, y);
  doc.setFontSize(8.5); doc.setTextColor(110, 125, 145);
  doc.text("Lead auditor: " + meta.auditor, M, y + 4.5);
  doc.text("Head of Quality: ______________________", M + 86, y + 4.5);
  doc.text("Date: ______________________", M, y + 10);
  doc.text("Date: ______________________", M + 86, y + 10);

  footer();
  return doc;
}

export function downloadReport(state, sim, meta) {
  const doc = buildReport(state, sim, meta);
  if (!doc) return false;
  const name = "GMP_Audit_Report_" + meta.ref.replace(/[^A-Za-z0-9_-]/g, "") + "_" +
    new Date().toISOString().slice(0, 10) + ".pdf";
  doc.save(name);
  return true;
}
