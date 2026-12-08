// ============================================================
//  missions.js - the 10 playable audit missions.
//  Every step maps to a physical station in the facility.
//  Step types: "quiz" (questions), "event" (timed scenario),
//  "act" (a state-changing action followed by a quiz).
// ============================================================

export const MISSIONS = [
{
  id: "m1", title: "CCS & QRM integrity review", anchor: "garage",
  desc: "Section 2-3. Review the site's Contamination Control Strategy and quality risk framework in the gowning room. Expect a document index rather than a risk-based strategy.",
  steps: [
    { id: "m1s1", station: "st_ccs", label: "Review the CCS board", type: "quiz",
      questions: [
        { q: "The board states the CCS covers 0 of 16 Annex 1 elements. What is the correct audit conclusion?",
          o: [{ t: "The site has no holistic, risk-based CCS - this is the single most common Critical finding", ok: true, why: "Annex 1 §2.1 requires a holistic CCS covering all 16 elements, reviewed periodically and linked to deviations, trends and change control." },
              { t: "Acceptable - the SOP index satisfies Annex 1", ok: false, why: "A document index is explicitly called out as insufficient." },
              { t: "Minor documentation gap, record it as an observation", ok: false, why: "An absent or non-holistic CCS is usually Major or Critical." }],
          closes: ["F-001", "F-002"] },
        { q: "Which set must the CCS cover in full?",
          o: [{ t: "Design, premises, equipment, personnel, utilities, raw materials, containers, supplier management, outsourced activities, process risk, PM, cleaning & disinfection, monitoring, prevention mechanisms, continual improvement and QA", ok: true, why: "Annex 1 §2.1.6 enumerates the 16 required elements." },
              { t: "Only the elements relating to Grade A and Grade B areas", ok: false, why: "The CCS is site-wide, covering all grades and the full product lifecycle." },
              { t: "Only equipment and utilities, as they drive sterility", ok: false, why: "Annex 1 requires all 16, including supplier management and continual improvement." }],
          closes: [] },
        { q: "The CCS was last reviewed in 2019 and is not linked to deviations or trends. What does Annex 1 require?",
          o: [{ t: "Periodic review with links to deviations, trends, change control and CAPA", ok: true, why: "Annex 1 §2.1.4 and §2.1.5." },
              { t: "Review only when the site is inspected", ok: false, why: "Periodic review is mandatory." },
              { t: "Review on a five-year cycle", ok: false, why: "No fixed cycle is prescribed, but it must be periodic and linked to QRM." }],
          closes: ["F-003"] },
        { q: "A deviation is closed as 'human error' with no systemic root cause. How should the auditor grade it?",
          o: [{ t: "Major to Critical - systemic root cause and CAPA are required", ok: true, why: "Annex 1 §2.2.4 and §3.4: human error is a trigger for further investigation, never a conclusion." },
              { t: "Minor - training is planned", ok: false, why: "Recurring or systemic causes must be investigated." },
              { t: "Acceptable if the operator signs the record", ok: false, why: "Signature does not substitute for root cause." }],
          closes: ["F-006"] },
        { q: "FMEA/HACCP for the aseptic process shows no residual risk justification. Correct audit action?",
          o: [{ t: "Raise a finding - QRM must be applied to aseptic process design with residual risk accepted by QA", ok: true, why: "Annex 1 §2.3 and §3.3 require risk-based control strategy with documented residual risk." },
              { t: "Accept - FMEA is not mandatory", ok: false, why: "A risk-based control strategy is required for all processes." },
              { t: "Accept if the FMEA score is below the SOP threshold", ok: false, why: "A superficial FMEA without residual risk justification is a finding." }],
          closes: ["F-004"] },
        { q: "Two similar excursions in Grade B were never escalated to senior management. This indicates:",
          o: [{ t: "Weak oversight of sterility assurance - escalation of repeated excursions must be demonstrated", ok: true, why: "Annex 1 §2.1.8 and §3.4 require management review and escalation." },
              { t: "Nothing, EM trends cover it", ok: false, why: "Repeated excursions must trigger escalation and management review." },
              { t: "Only an EM action-level issue", ok: false, why: "Repeated excursions are a management oversight issue regardless of level." }],
          closes: ["F-005"] },
        { q: "A contract steriliser and an external testing lab are used on site. What must exist?",
          o: [{ t: "Quality agreements, and the CCS must extend to outsourced activities", ok: true, why: "Annex 1 §2.1.11 and §7.5." },
              { t: "Purchase orders are sufficient", ok: false, why: "Quality agreements are required, not commercial ones." },
              { t: "Only the testing lab needs coverage", ok: false, why: "Both contract manufacturers and testing labs must be covered." }],
          closes: ["F-007"] }
      ]
    }
  ]
},
{
  id: "m2", title: "Pressure cascade and airlock verification", anchor: "corridor",
  desc: "Section 4. Verify differential pressure across every grade transition, test the airlock interlocks, and diagnose any cascade breach you find.",
  steps: [
    { id: "m2s1", station: "st_lock_alc_dc", label: "Test the D/C airlock interlock", type: "quiz",
      questions: [
        { q: "You open the Grade D inner door of the D/C airlock, then try to open the outer door. What should happen?",
          o: [{ t: "The outer door must be blocked and an alarm raised - both doors cannot be open simultaneously", ok: true, why: "Annex 1 §4.4.3 requires interlocked doors to prevent simultaneous opening." },
              { t: "Both doors open, with a warning sign", ok: false, why: "This is exactly the bypass finding." },
              { t: "The outer door opens only if the inner door is open more than 50 percent", ok: false, why: "Interlocks are binary - no safe partial state exists." }],
          closes: ["F-013"] },
        { q: "Annex 1 requires interlocks specifically because:",
          o: [{ t: "Simultaneous opening destroys the pressure cascade and permits cross-contamination", ok: true, why: "Interlocks preserve the cascade and segregate the grades." },
              { t: "It reduces cleaning frequency", ok: false, why: "Cleaning frequency is driven by monitoring data and the CCS." },
              { t: "It satisfies the fire code only", ok: false, why: "Fire compliance is separate from the GMP rationale." }],
          closes: [] },
        { q: "Personnel, material and waste flows should be separated. Which observation is an Annex 1 §4.2 violation?",
          o: [{ t: "Waste bins are wheeled from Grade B through the Grade D gowning room to the warehouse", ok: true, why: "Annex 1 §4.2.1 requires segregated, logical flows that prevent cross-contamination." },
              { t: "Operators leave Grade B and gown in the Grade C corridor", ok: false, why: "That is the normal and required step-down." },
              { t: "Components are moved from the warehouse through the pass-through hatch into Grade C", ok: false, why: "Material flow via a pass-through is the intended design." }],
          closes: ["F-008"] }
      ]
    },
    { id: "m2s2", station: "gauge_prod_b", label: "Read the Grade B differential pressure gauge", type: "quiz",
      questions: [
        { q: "The Grade B / Grade C differential reads 8 Pa where the site target is 20 Pa. Annex 1 §4.3 expects at least 10-15 Pa between adjacent grades. What is the correct response?",
          o: [{ t: "Raise a deviation, investigate the HVAC (filter loading), and do not accept the excursion", ok: true, why: "Differentials must be maintained, alarmed and investigated." },
              { t: "Acceptable because the corridor is also clean", ok: false, why: "Cascade integrity is about direction of flow, not shared cleanliness." },
              { t: "Raise corridor pressure to match Grade B", ok: false, why: "That inverts the cascade." },
              { t: "Record as human error and close", ok: false, why: "Excursions require investigation, not closure." }],
          closes: ["F-009"] }
      ]
    },
    { id: "m2s3", station: "st_ahu", label: "AHU-02 filter section - diagnose and restore the cascade", type: "act", apply: "resetAHU",
      questions: [
        { q: "The AHU-02 pre-filter differential is 340 Pa (limit 150 Pa). After replacement the Grade B differential recovers to 20 Pa. What does this event prove?",
          o: [{ t: "The cascade breach was a preventive maintenance failure on a loaded filter", ok: true, why: "Annex 1 §5.2 requires risk-based PM with defined limits; §6.2 covers HVAC." },
              { t: "The differential gauge is faulty", ok: false, why: "The filter differential confirmed the cause." },
              { t: "The corridor needs higher pressure", ok: false, why: "The root cause was filter loading in the AHU." }],
          closes: ["F-018"] }
      ]
    }
  ]
},
{
  id: "m3", title: "Airflow visualisation, HVAC recovery and premises", anchor: "prod_b",
  desc: "Section 4 continued. Clear Grade A of obstructions, run a smoke study, and test HVAC recovery time.",
  steps: [
    { id: "m3s1", station: "st_trolley", label: "Move the trolley obstructing the Grade A airflow", type: "act", apply: "pushTrolley",
      questions: [
        { q: "A trolley of components was parked inside the Grade A unidirectional airflow zone. Annex 1 §4.3 requires that the flow is not disrupted by operator movement or equipment placement. What is the audit position?",
          o: [{ t: "The Grade A airflow protection is compromised; the area must be cleared and airflow re-qualified", ok: true, why: "Equipment placement that disrupts unidirectional flow is a direct Annex 1 §4.3 violation." },
              { t: "Acceptable if the trolley is cleaned first", ok: false, why: "Cleaning does not restore airflow geometry." },
              { t: "Only an issue during processing, not at rest", ok: false, why: "Both at-rest and in-operation states must be protected." }],
          closes: ["F-011"] }
      ]
    },
    { id: "m3s2", station: "st_smoke", label: "Run a smoke study (airflow visualisation)", type: "act", apply: "smokeStudy",
      questions: [
        { q: "What is required of a smoke study under Annex 1 §4.4?",
          o: [{ t: "Video-recorded studies at rest and in operation, with qualified equipment and defined acceptance criteria", ok: true, why: "Annex 1 §4.4.1 - the study must be recorded and reviewed." },
              { t: "A single walk-through with a smoke pen", ok: false, why: "Formal, recorded studies are required." },
              { t: "Only in Grade A", ok: false, why: "All grades with a defined airflow pattern must be covered." }],
          closes: ["F-010"] },
        { q: "Recovery test result: 22 minutes from the worst-case disturbance. What is the audit conclusion?",
          o: [{ t: "Recovery time must be demonstrated, typically 15-20 minutes - the HVAC performance is not qualified", ok: true, why: "Annex 1 §4.4.4 - recovery time must be demonstrated for the HVAC design." },
              { t: "22 minutes is acceptable", ok: false, why: "The demonstrated recovery must meet the justified target." },
              { t: "Only relevant for Grade A", ok: false, why: "Recovery applies to all classified areas." }],
          closes: ["F-015"] },
        { q: "Cracked wall panels, an unsealed conduit penetration and a painted timber shelf were found in Grade C. Correct finding?",
          o: [{ t: "Surface finishes must be smooth, non-shedding and sealed - raise a premises finding", ok: true, why: "Annex 1 §4.2.4 - cleanability and integrity of surfaces." },
              { t: "Cosmetic, no action", ok: false, why: "Cracks and unsealed penetrations harbour contamination." },
              { t: "Only a Grade A/B concern", ok: false, why: "All grades require intact, cleanable surfaces." }],
          closes: ["F-014"] },
        { q: "A sink with an open drain is installed inside the Grade B filling room. Annex 1 §4.3 says:",
          o: [{ t: "Sinks and drains must not be present in Grade A/B areas", ok: true, why: "Annex 1 §4.3.6 - sinks and drains are prohibited in Grade A and B." },
              { t: "Acceptable if the drain is disinfected daily", ok: false, why: "They must not be present at all in A/B." },
              { t: "Acceptable in Grade C/D", ok: false, why: "C/D require sanitary design and maintenance." }],
          closes: ["F-016"] },
        { q: "The final changing room does not match the grade of the cleanroom it serves, and there is no step-over bench. This is:",
          o: [{ t: "A change control design failure - Annex 1 §4.2.3 requires staged changing areas matching the grade", ok: true, why: "Annex 1 §4.2.3." },
              { t: "A training issue", ok: false, why: "It is a facility design and qualification gap." },
              { t: "Optional if hand washing is performed", ok: false, why: "Physical staging and grade matching are required." }],
          closes: ["F-012"] }
      ]
    }
  ]
},
{
  id: "m4", title: "Isolator / RABS equipment and decontamination", anchor: "grade_a",
  desc: "Sections 5 and 8. Test isolator glove integrity, review VHP decontamination and the RABS door practice.",
  steps: [
    { id: "m4s1", station: "st_glove", label: "Run the glove integrity test", type: "act", apply: "gloveTest",
      questions: [
        { q: "Glove #2 fails the leak test at 2.5 kPa above the pressure limit. Correct action?",
          o: [{ t: "Quarantine the glove, replace it, record the failure and trend glove failures against the replacement schedule", ok: true, why: "Annex 1 §5.3.3 - visual checks, integrity testing and trending of failures." },
              { t: "Patch the glove and keep using it", ok: false, why: "Isolator gloves are single-use; patching destroys integrity." },
              { t: "Retest until it passes", ok: false, why: "Invalidates the test and the data." }],
          closes: ["F-019", "F-020"] },
        { q: "The site performs glove integrity testing but has no justified frequency. Annex 1 requires:",
          o: [{ t: "A documented, risk-based frequency with trending of failures", ok: true, why: "Annex 1 §5.3.3." },
              { t: "Quarterly testing as a fixed rule", ok: false, why: "Annex 1 is risk-based, not calendar-based." },
              { t: "Testing only after a breach", ok: false, why: "A schedule must be established and justified." }],
          closes: [] }
      ]
    },
    { id: "m4s2", station: "st_isolator", label: "Run the isolator VHP decontamination cycle", type: "act", apply: "vhp",
      questions: [
        { q: "The VHP cycle log records cycle time and temperature but no residual measurement and no biological indicator result. Correct finding?",
          o: [{ t: "Decontamination must be validated with residual measurement and BI in worst-case locations", ok: true, why: "Annex 1 §5.3.5 and §8.5 - efficacy must be demonstrated." },
              { t: "The cycle log is sufficient evidence", ok: false, why: "Cycle parameters alone do not prove efficacy." },
              { t: "BI is only required for terminal sterilisation", ok: false, why: "Isolator decontamination requires BI challenge." }],
          closes: ["F-021", "F-051"] }
      ]
    },
    { id: "m4s3", station: "st_rabs", label: "RABS - review door opening during processing", type: "quiz",
      questions: [
        { q: "The RABS door was opened during filling to retrieve a component. Annex 1 §8.5 requires:",
          o: [{ t: "Qualified decontamination or a documented risk assessment before opening during processing", ok: true, why: "Annex 1 §8.5.2." },
              { t: "Nothing if the door is closed within 10 seconds", ok: false, why: "No time-based safe harbour exists." },
              { t: "Operator discretion", ok: false, why: "Any intervention needs control and qualification." }],
          closes: ["F-050"] },
        { q: "A fill machine has a blind leg that cannot be drained and is difficult to clean. Which section is this raised under?",
          o: [{ t: "Section 5 - equipment must be designed for cleanability and sterilisability", ok: true, why: "Annex 1 §5.1-5.2." },
              { t: "Section 4 - premises only", ok: false, why: "Equipment design is Section 5." },
              { t: "Section 9 - monitoring", ok: false, why: "The root cause is equipment design." }],
          closes: ["F-017"] },
        { q: "The filling line PLC writes to a local spreadsheet that operators can edit without audit trail. This is:",
          o: [{ t: "A data integrity finding against automated systems and control software", ok: true, why: "Annex 1 §5.4 and §9.4 - electronic records need controls." },
              { t: "Acceptable for a non-GMP record", ok: false, why: "It holds batch and EM data." },
              { t: "An IT ticket, not a GMP finding", ok: false, why: "Electronic record controls are GMP requirements." }],
          closes: ["F-022"] }
      ]
    }
  ]
},
{
  id: "m5", title: "Utilities: WFI, clean steam and gases", anchor: "utility",
  desc: "Section 6. Audit the water for injection loop, clean steam condensate, product-contact gases and the vacuum/cooling systems.",
  steps: [
    { id: "m5s1", station: "st_wfi", label: "WFI loop - sampling point and trend review", type: "act", apply: "wfiLogger",
      questions: [
        { q: "The WFI loop has no continuous temperature monitoring and the endotoxin trend is not reviewed. Annex 1 §6.1 requires:",
          o: [{ t: "A continuously monitored loop with validated sanitisation and trending of TOC and endotoxin", ok: true, why: "Annex 1 §6.1.1-6.1.3." },
              { t: "Periodic grab samples are sufficient", ok: false, why: "Continuous loop temperature monitoring is expected for WFI." },
              { t: "Endotoxin is only required for the final product", ok: false, why: "The utility must be controlled and monitored." }],
          closes: ["F-023"] },
        { q: "A new continuous loop temperature logger has now been fitted and the chart is available. Which finding does this close?",
          o: [{ t: "F-023 - WFI design, validation and monitoring deficiency", ok: true, why: "The corrective action directly addresses the utility finding." },
              { t: "F-050 - RABS door practice", ok: false, why: "Unrelated." },
              { t: "F-017 - equipment cleanability", ok: false, why: "Unrelated." }],
          closes: [] }
      ]
    },
    { id: "m5s2", station: "st_gas", label: "Clean steam and nitrogen manifold", type: "quiz",
      questions: [
        { q: "Clean steam condensate is never tested. Annex 1 §6.2 requires testing for:",
          o: [{ t: "Endotoxin and non-condensable gases", ok: true, why: "Annex 1 §6.2.1." },
              { t: "Only microbial count", ok: false, why: "Endotoxin and non-condensable gases are both required." },
              { t: "Only pH", ok: false, why: "Not the required parameters." }],
          closes: ["F-024"] },
        { q: "Nitrogen used to blanket the filling line has no point-of-use filter and no particle monitoring. Correct finding?",
          o: [{ t: "Product-contact gases must be filtered, monitored for particles and viable counts, and tested at the point of use", ok: true, why: "Annex 1 §6.4." },
              { t: "Acceptable for nitrogen from a certified supplier", ok: false, why: "Point-of-use testing is required." },
              { t: "Only compressed air is regulated", ok: false, why: "All product-contact gases are covered." }],
          closes: ["F-025"] }
      ]
    },
    { id: "m5s3", station: "st_chiller", label: "Vacuum / cooling system heat exchanger", type: "quiz",
      questions: [
        { q: "An autoclave jacket heat exchanger is weeping cooling water into the clean steam line. This is:",
          o: [{ t: "A cross-contamination risk requiring isolation, repair and microbiological assessment", ok: true, why: "Annex 1 §6.5 - utility systems must not create cross-contamination risk." },
              { t: "A maintenance issue only", ok: false, why: "It directly threatens product and environment microbiological quality." },
              { t: "Acceptable with a monthly visual check", ok: false, why: "An active leak requires corrective action and assessment." }],
          closes: ["F-026"] }
      ]
    }
  ]
},
{
  id: "m6", title: "Personnel gowning qualification", anchor: "garage",
  desc: "Section 7. Verify gowning qualification, aseptic behaviour, training, health and contractor controls.",
  steps: [
    { id: "m6s1", station: "st_gown", label: "Gowning qualification station", type: "quiz",
      questions: [
        { q: "Three operators have no current gowning qualification and no documented media fill participation. Correct grading?",
          o: [{ t: "Critical to Major - Annex 1 §7 requires documented gowning qualification and media fill participation for operators", ok: true, why: "Annex 1 §7.2-7.3." },
              { t: "Minor - retrain on the next campaign", ok: false, why: "Qualification must be in place before the work is performed." },
              { t: "Acceptable with supervisor observation", ok: false, why: "Documented qualification is required." }],
          closes: ["F-027"] },
        { q: "The correct gowning sequence for Grade B is:",
          o: [{ t: "Hand hygiene, cap, mask, gown, sanitised gloves, sanitise again, then step over the bench", ok: true, why: "Annex 1 §7.2 - gowning must be sequenced and assessed." },
              { t: "Gloves first to avoid touching the gown", ok: false, why: "Gloves are donned last after gowning." },
              { t: "Any order, provided the final result looks correct", ok: false, why: "Sequenced donning is part of qualification." }],
          closes: ["F-029"] },
        { q: "An operator was observed reaching over an open, exposed product. Annex 1 §7.3-7.4 requires:",
          o: [{ t: "Aseptic behaviour training and monitoring, with intervention and deviation of the affected batch", ok: true, why: "Annex 1 §7.4 - aseptic technique and interventions." },
              { t: "Only a verbal reminder", ok: false, why: "Aseptic interventions are deviations that require assessment." },
              { t: "Retraining only if it happens again", ok: false, why: "The behaviour is a defined violation requiring action." }],
          closes: [] }
      ]
    },
    { id: "m6s2", station: "st_train", label: "Training, health and contractor records", type: "quiz",
      questions: [
        { q: "There is no ongoing practical training in aseptic technique, contamination risk or microbiology. Annex 1 §7.2 requires:",
          o: [{ t: "Appropriate training with effectiveness checks, and training specific to the assigned role", ok: true, why: "Annex 1 §7.2 - training and effectiveness checks." },
              { t: "One induction course at hiring", ok: false, why: "Ongoing, role-specific training is required." },
              { t: "Training only for Grade A operators", ok: false, why: "All personnel entering classified areas need training." }],
          closes: ["F-028"] },
        { q: "There is no policy for illness reporting and no exclusion of symptomatic personnel. Correct finding:",
          o: [{ t: "Personnel with health conditions that may compromise product quality must be excluded, with a documented illness policy", ok: true, why: "Annex 1 §7.1 - health and hygiene procedures." },
              { t: "No finding - the operator self-manages", ok: false, why: "A documented policy is required." },
              { t: "Only applies to Grade A", ok: false, why: "It applies to all areas where product is protected." }],
          closes: ["F-030"] },
        { q: "A microbiologist walks from the microbiology lab directly into the Grade B filling room without a gowning change or controls. Annex 1 §7.5:",
          o: [{ t: "Movement between microbiology/animal areas and cleanrooms must be controlled to prevent cross-contamination", ok: true, why: "Annex 1 §7.5 - specific controls for movement." },
              { t: "Acceptable if they wash their hands", ok: false, why: "A dedicated change procedure is required." },
              { t: "Only applies to Grade A", ok: false, why: "Applies to all cleanroom grades." }],
          closes: ["F-031"] },
        { q: "An engineer carried out a maintenance task inside Grade B at night with no training record. Annex 1 §7.6:",
          o: [{ t: "Contractors and engineers entering cleanrooms must be trained and qualified, with supervision and recorded entry", ok: true, why: "Annex 1 §7.6." },
              { t: "Acceptable with a site escort", ok: false, why: "Training and qualification records are required in addition to escort." },
              { t: "Acceptable out of hours when fewer people are present", ok: false, why: "Hours do not remove the requirement." }],
          closes: ["F-032"] },
        { q: "Gowns are laundered and reused for 20 cycles with no validation of the number of cycles or sterilisation method. Correct finding:",
          o: [{ t: "Gown reuse and laundry must be validated, including cycle number and sterilisation method", ok: true, why: "Annex 1 §7.4 - gowning and laundry control." },
              { t: "Acceptable if the laundry is accredited", ok: false, why: "The site must validate the specific process." },
              { t: "A visual inspection of the gown is sufficient", ok: false, why: "Cycle validation is required." }],
          closes: ["F-033"] }
      ]
    }
  ]
},
{
  id: "m7", title: "Aseptic processing, media fill and sterilisation", anchor: "prod_b",
  desc: "Section 8. Respond to aseptic interventions on the filling line, then audit the media fill, autoclave and freeze dryer.",
  steps: [
    { id: "m7s1", station: "st_line", label: "Run the media fill - respond to interventions", type: "event", apply: "mediaFill",
      event: {
        prompt: "The filling line is running the media fill. An operator reaches across the open product to adjust the guide rail.",
        choices: [{ t: "Stop the line and sanitise the area", ok: true, why: "Correct. Reaches-over is a categorised intervention requiring line stop and sanitisation." },
                   { t: "Adjust quickly and continue - it is a short reach", ok: false, why: "Any reach-over requires the line to stop, the area to be sanitised and the intervention to be recorded." },
                   { t: "Continue and record it in the log at the end of the run", ok: false, why: "Interventions must be handled in real time and categorised." }]
      },
      followUp: {
        prompt: "The stopper bowl jams and the line stops. You are mid media fill.",
        choices: [{ t: "Stop, sanitise, replace the component and continue with the run documented as an intervention", ok: true, why: "Correct - line stop, component replacement and sanitisation, with the run treated as an intervention." },
                   { t: "Restart the line and note the jam in the batch record only", ok: false, why: "Category 2 interventions require line stop and sanitisation of affected components." },
                   { t: "Discard the fill and restart from zero volume", ok: false, why: "Over-reaction - the correct response is stop, sanitise, replace, document." }]
      },
      followUp2: {
        prompt: "A maintenance engineer enters the Grade A suite mid-fill.",
        choices: [{ t: "Stop the line, escort the engineer out and assess the intervention before continuing", ok: true, why: "Correct - any personnel entry during processing is an intervention requiring assessment." },
                   { t: "Let them finish the task quickly, it is only a few minutes", ok: false, why: "Unqualified entry into Grade A during processing is a Critical intervention." },
                   { t: "Ask them to keep the door closed and carry on", ok: false, why: "The grade A airflow and the integrity of the session are already compromised." }]
      },
      closes: ["F-037", "F-038", "F-039"]
    },
    { id: "m7s2", station: "st_line", label: "Media fill documentation review", type: "quiz",
      questions: [
        { q: "A media fill covers the slowest line speed only, for 4 hours, one shift, one fill volume. Annex 1 §8.2 requires that media fills:",
          o: [{ t: "Represent the worst case - duration, interventions, line speeds, fill volumes, stoppers and shifts", ok: true, why: "Annex 1 §8.2.1-8.2.2." },
              { t: "Cover the shortest run only", ok: false, why: "The worst case is required." },
              { t: "Cover at least one line per site", ok: false, why: "Each line and each shift needs representation." }],
          closes: [] },
        { q: "A growth positive is reported as 'contamination, source unknown'. Annex 1 §8.2.7 requires:",
          o: [{ t: "Identification to species level, a root cause investigation and, where relevant, a deviation", ok: true, why: "Annex 1 §8.2.7 - investigation, not a generic label." },
              { t: "Repeat the media fill", ok: false, why: "Investigation and species ID come first." },
              { t: "Discard the batch and close the event", ok: false, why: "The investigation is what closes the event." }],
          closes: ["F-040"] },
        { q: "Media are prepared and incubated at 30-35 C and 20-25 C for five days, with reading on day 5 only. Annex 1 §8.2.5:",
          o: [{ t: "Incubation conditions and the reading schedule must be justified, with inspection by trained personnel throughout", ok: true, why: "Annex 1 §8.2.5." },
              { t: "Any incubation temperature is acceptable", ok: false, why: "Conditions must be justified." },
              { t: "Day 5 reading is sufficient", ok: false, why: "Continuous, trained inspection is required." }],
          closes: ["F-041"] },
        { q: "The growth promotion test uses a standard ATCC organism only. Annex 1 §8.2.6 expects:",
          o: [{ t: "Growth promotion with relevant organisms, including the site's own environmental isolates", ok: true, why: "Annex 1 §8.2.6." },
              { t: "A single standard strain is sufficient", ok: false, why: "Environmental isolates must be included." },
              { t: "Growth promotion is only for the media supplier's certificate", ok: false, why: "The site must perform it in use." }],
          closes: ["F-042"] }
      ]
    },
    { id: "m7s3", station: "st_autoclave", label: "Media autoclave - cycle qualification", type: "quiz",
      questions: [
        { q: "The autoclave has no heat distribution and penetration studies and no biological indicators. Annex 1 §8.1 requires:",
          o: [{ t: "Validated cycles with heat distribution and penetration studies and BI, with load patterns defined and qualified", ok: true, why: "Annex 1 §8.1." },
              { t: "Cycle time and temperature records are sufficient", ok: false, why: "Records alone do not demonstrate the cycle delivers lethality to the load." },
              { t: "BIs are optional for a media autoclave", ok: false, why: "BI challenge is required." }],
          closes: ["F-034", "F-035"] },
        { q: "Leak and air-removal tests are not performed on the autoclave. Annex 1 §8.1.3:",
          o: [{ t: "Leak and air-over-pressure tests are required on each cycle or at the defined frequency", ok: true, why: "Annex 1 §8.1.3." },
              { t: "Only for terminal sterilisation cycles", ok: false, why: "The requirement applies to the sterilisation equipment used." },
              { t: "Optional if the chamber is new", ok: false, why: "Cycle-based control applies throughout." }],
          closes: ["F-036"] }
      ]
    },
    { id: "m7s4", station: "st_lyo", label: "Freeze dryer - integrity and transfer", type: "quiz",
      questions: [
        { q: "During transfer, partially stoppered vials are held on a trolley outside the Grade A zone for up to 4 minutes. Annex 1 §8.4:",
          o: [{ t: "Partially stoppered vials must be protected in Grade A or a classified environment during transfer", ok: true, why: "Annex 1 §8.4.2." },
              { t: "Acceptable if the trolley is covered", ok: false, why: "The protection required is a Grade A environment." },
              { t: "Acceptable if the transfer is under 5 minutes", ok: false, why: "No time-based exemption exists." }],
          closes: ["F-048"] },
        { q: "The freeze dryer chamber has never had a leak rate or integrity test. Annex 1 §8.4.3 requires:",
          o: [{ t: "Demonstrated chamber integrity, leak rate qualification and a validated sterilisation of the chamber", ok: true, why: "Annex 1 §8.4.3." },
              { t: "Only a visual check of the door seal", ok: false, why: "Integrity must be demonstrated." },
              { t: "Not applicable - lyophilised product is sterile", ok: false, why: "Sterility is not the only attribute; container integrity and residual moisture matter." }],
          closes: ["F-049"] }
      ]
    }
  ]
},
{
  id: "m8", title: "Sterilising filtration and container closure", anchor: "prod_b",
  desc: "Section 8 continued. Test a sterilising filter, review bioburden and PUPSIT, then audit capping and container closure integrity.",
  steps: [
    { id: "m8s1", station: "st_pupsit", label: "Run the pre-use integrity test (PUPSIT)", type: "act", apply: "pupsit",
      questions: [
        { q: "The pre-use integrity test FAILS (the filter is not intact before use). What is the correct action?",
          o: [{ t: "Reject the filter, raise a deviation, investigate and do not use the filter", ok: true, why: "Annex 1 §8.2.10 - failed integrity tests are deviations and the filter must not be used." },
              { t: "Use it anyway and record the failure", ok: false, why: "A failed filter cannot be used." },
              { t: "Retest until it passes", ok: false, why: "Invalidates the test." }],
          closes: ["F-043", "F-045"] },
        { q: "The site performs no PUPSIT. Annex 1 §8.2.10 permits this only if:",
          o: [{ t: "A documented risk assessment justifies the omission", ok: true, why: "Annex 1 §8.2.10 allows PUPSIT omission with a documented risk assessment." },
              { t: "Nothing - PUPSIT is mandatory", ok: false, why: "A risk assessment is the recognised alternative route." },
              { t: "Only if the filter supplier is qualified", ok: false, why: "Supplier qualification does not remove the site risk assessment." }],
          closes: [] }
      ]
    },
    { id: "m8s2", station: "st_pupsit", label: "Bioburden and filter validation review", type: "quiz",
      questions: [
        { q: "Pre-filtration bioburden is 45 CFU/100 mL. Annex 1 §8.2.12 sets a limit of:",
          o: [{ t: "Not more than 10 CFU/100 mL before filtration", ok: true, why: "Annex 1 §8.2.12." },
              { t: "Not more than 100 CFU/100 mL", ok: false, why: "The limit is 10 CFU/100 mL." },
              { t: "Not more than 1000 CFU/mL", ok: false, why: "Wrong limit and wrong unit." }],
          closes: ["F-046"] },
        { q: "The filter validation is generic and covers no bacterial retention, extractables or compatibility for this product. Correct finding:",
          o: [{ t: "Filter validation must be product-specific with retention, E&L and compatibility", ok: true, why: "Annex 1 §8.2.11." },
              { t: "Generic supplier validation is acceptable", ok: false, why: "Product-specific validation is required." },
              { t: "Only retention is required", ok: false, why: "E&L and compatibility are also required." }],
          closes: ["F-044"] },
        { q: "The maximum validated hold time for filter use is not established. Annex 1 §8.2.9 requires:",
          o: [{ t: "Hold times to be validated and not exceeded", ok: true, why: "Annex 1 §8.2.9." },
              { t: "Hold times are not a GMP topic", ok: false, why: "They are part of filter validation." },
              { t: "Hold times are set by the operator judgement", ok: false, why: "They must be validated." }],
          closes: ["F-047"] }
      ]
    },
    { id: "m8s3", station: "st_capping", label: "Capping and container closure integrity", type: "quiz",
      questions: [
        { q: "Capping is performed in Grade C production with a Grade C background air supply. Annex 1 §8.6 requires:",
          o: [{ t: "Capping in Grade A or under a Grade A air supply, plus crimp force verification", ok: true, why: "Annex 1 §8.6.1-8.6.3." },
              { t: "Capping may be in Grade C if the line is cleaned first", ok: false, why: "Capping is specifically controlled to Grade A conditions." },
              { t: "Capping location is not specified by Annex 1", ok: false, why: "It is explicitly specified." }],
          closes: ["F-056"] },
        { q: "Stability studies use dye ingress only. Annex 1 §8.6.5 requires CCIT:",
          o: [{ t: "As part of stability and shelf-life studies, using a qualified method", ok: true, why: "Annex 1 §8.6.5." },
              { t: "Only when a customer complains", ok: false, why: "CCIT is part of the stability programme." },
              { t: "Dye ingress is an acceptable substitute", ok: false, why: "Annex 1 specifies CCIT, and dye ingress alone does not address microbial ingress." }],
          closes: ["F-057"] }
      ]
    },
    { id: "m8s4", station: "st_store", label: "Component store - transfer ports, single-use systems and depyrogenation", type: "quiz",
      questions: [
        { q: "Material enters the cleanroom through rapid transfer ports with no validation. Annex 1 §8.5.4 requires:",
          o: [{ t: "Transfer through RTPs and transfer ports to be validated, including decontamination and integrity", ok: true, why: "Annex 1 §8.5.4." },
              { t: "Unvalidated RTP use is acceptable with a wipe-down record", ok: false, why: "Validation is required." },
              { t: "Only RTP filters need validation", ok: false, why: "The whole transfer route must be validated." }],
          closes: ["F-052"] },
        { q: "Blow-fill-seal extrusion air is not monitored for particulates and the line is not qualified. Annex 1 §8.4:",
          o: [{ t: "BFS equipment must be qualified with extrusion air and particulate monitoring", ok: true, why: "Annex 1 §8.4 - BFS is a closed system with specific control expectations." },
              { t: "BFS is exempt because it is a closed system", ok: false, why: "Closed systems still require qualification and monitoring." },
              { t: "Only endotoxin monitoring is needed", ok: false, why: "Particulate and extrusion air monitoring are required." }],
          closes: ["F-053"] },
        { q: "Single-use systems have no integrity testing and no supply chain or extractables assessment. Annex 1 §8.3:",
          o: [{ t: "SUS components require an integrity assessment, supply chain control and extractables/leachables evaluation", ok: true, why: "Annex 1 §8.3 - single-use systems and their supply chain." },
              { t: "SUS are exempt from qualification", ok: false, why: "They require justification and control." },
              { t: "Only the final filter needs assessment", ok: false, why: "The whole assembly and supply chain matter." }],
          closes: ["F-054"] },
        { q: "Vials and stoppers are washed but never depyrogenated. Annex 1 §8.2 and §8.6 require:",
          o: [{ t: "Components to be depyrogenated and sterilised using validated processes", ok: true, why: "Annex 1 requires validated depyrogenation and sterilisation." },
              { t: "Washing alone is sufficient", ok: false, why: "Depyrogenation is a distinct validated step." },
              { t: "Only for the final product", ok: false, why: "Components must be controlled." }],
          closes: ["F-055"] }
      ]
    }
  ]
},
{
  id: "m9", title: "Environmental monitoring and quality control", anchor: "grade_a",
  desc: "Sections 9 and 10. Audit Grade A monitoring, viable sampling, excursion investigation and the QC test methods.",
  steps: [
    { id: "m9s1", station: "st_counter", label: "Grade A continuous particle monitoring", type: "act", apply: "relocateCounter",
      questions: [
        { q: "The single Grade A particle counter sits behind the filling line, not at the critical filling point, and the sample tubing has nine bends. Annex 1 §9.3 requires:",
          o: [{ t: "Representative, risk-based continuous monitoring with short, limited-bend tubing", ok: true, why: "Annex 1 §9.3.2-9.3.3." },
              { t: "One counter per room is acceptable wherever it is placed", ok: false, why: "Location must represent the critical location." },
              { t: "Tubing length is not regulated", ok: false, why: "Sample tubing must be short and have limited bends." }],
          closes: ["F-059"] }
      ]
    },
    { id: "m9s2", station: "st_settle", label: "Viable monitoring in Grade A", type: "quiz",
      questions: [
        { q: "Grade A has only a settle plate every four hours. Annex 1 §9.4 expects:",
          o: [{ t: "Settle plates, contact plates, finger dabs and active air sampling at critical locations, aligned with risk", ok: true, why: "Annex 1 §9.4.2." },
              { t: "Settle plates alone are sufficient", ok: false, why: "A combination of methods is expected." },
              { t: "Viable monitoring in Grade A is optional", ok: false, why: "It is required." }],
          closes: ["F-060"] }
      ]
    },
    { id: "m9s3", station: "st_bsc", label: "Alert and action limits", type: "quiz",
      questions: [
        { q: "The Grade B alert limit was set as a round number of 1000 particles/m3. Annex 1 §9.2 requires:",
          o: [{ t: "Alert and action limits to be statistically derived and to meet the Annex 1 limits", ok: true, why: "Annex 1 §9.2.2." },
              { t: "Round numbers are acceptable for alerts", ok: false, why: "Limits must be statistically derived." },
              { t: "Only action limits must meet Annex 1", ok: false, why: "Both alert and action limits are constrained." }],
          closes: ["F-058"] }
      ]
    },
    { id: "m9s4", station: "st_colony", label: "Microbiology lab - species ID, trending and disinfectant efficacy", type: "quiz",
      questions: [
        { q: "A Grade B excursion is investigated but no species identification is performed. Annex 1 §9.5 requires:",
          o: [{ t: "Species identification of the isolates and a satisfactory root cause investigation", ok: true, why: "Annex 1 §9.5." },
              { t: "Counts alone are sufficient", ok: false, why: "Species ID is required for investigation." },
              { t: "Only for Grade A excursions", ok: false, why: "Grade B excursions also require ID." }],
          closes: ["F-061"] },
        { q: "The site only identifies isolates when an action limit is exceeded. Annex 1 §9.5 expects:",
          o: [{ t: "Identification at alert level too, with an in-house library and genotypic methods where needed", ok: true, why: "Annex 1 §9.5.2-9.5.3." },
              { t: "Identification at action level only is acceptable", ok: false, why: "Alert-level trends need identification." },
              { t: "No library is required", ok: false, why: "A site isolate library is expected." }],
          closes: ["F-063"] },
        { q: "EM data is reviewed monthly with no link to personnel, interventions, equipment or batch outcomes. Annex 1 §9.6 requires:",
          o: [{ t: "Timely trending with cross-correlation to personnel, interventions, equipment and batch outcomes", ok: true, why: "Annex 1 §9.6 - trending must be data-rich and timely." },
              { t: "Monthly review is sufficient", ok: false, why: "Retrospective-only trending is a finding." },
              { t: "Correlation is optional", ok: false, why: "Correlation is explicitly expected." }],
          closes: ["F-062"] },
        { q: "Disinfectant efficacy was only validated on a stainless steel coupon. Annex 1 §9.7 requires:",
          o: [{ t: "In-use surface testing on the actual surfaces, with contact time and in-use expiry established, plus rotation including sporicidal agents", ok: true, why: "Annex 1 §9.7.2-9.7.4." },
              { t: "Coupon testing is acceptable", ok: false, why: "Surfaces must be qualified in use." },
              { t: "Rotation is discretionary", ok: false, why: "Rotation is expected." }],
          closes: ["F-064", "F-065"] },
        { q: "A rapid microbiological method has been in use for two years with no validation against the compendial method. Correct finding:",
          o: [{ t: "The rapid method must be validated and shown to be equivalent to the compendial method", ok: true, why: "Annex 1 §9.8." },
              { t: "Acceptable if the supplier is qualified", ok: false, why: "The site must demonstrate equivalence in use." },
              { t: "Rapid methods are exempt", ok: false, why: "Validation and comparison are required." }],
          closes: ["F-066"] }
      ]
    },
    { id: "m9s5", station: "st_sterility", label: "Sterility testing and batch release", type: "quiz",
      questions: [
        { q: "Sterility samples are taken from the start of the filling run only. Annex 1 §10.1 requires:",
          o: [{ t: "Samples representative of the worst case, including the end of the filling run", ok: true, why: "Annex 1 §10.1." },
              { t: "Start of run is sufficient", ok: false, why: "End-of-run samples are essential." },
              { t: "Sampling frequency is at the discretion of the QC manager", ok: false, why: "Annex 1 defines the requirement." }],
          closes: ["F-067"] },
        { q: "Sterility testing is performed in a Grade C background with a Grade A laminar flow hood, and one positive result was invalidated without justification. Annex 1 §10.2:",
          o: [{ t: "Testing must be in a Grade A isolator or equivalent, and positive results may only be invalidated with clear justification", ok: true, why: "Annex 1 §10.2." },
              { t: "A laminar flow hood is equivalent to an isolator", ok: false, why: "Annex 1 requires an isolator or equivalent." },
              { t: "Positive results may be invalidated at QA discretion", ok: false, why: "Clear justification is required." }],
          closes: ["F-068"] },
        { q: "Batch release is based on a negative sterility test alone, with EM and APS data not considered. Annex 1 §10.4:",
          o: [{ t: "Batch release must consider all relevant evidence including EM and APS data", ok: true, why: "Annex 1 §10.4." },
              { t: "The sterility test is the release criterion", ok: false, why: "Annex 1 explicitly requires other evidence to be considered." },
              { t: "Only for parametric release", ok: false, why: "It applies to all release decisions." }],
          closes: ["F-070"] },
        { q: "The endotoxin method has never been validated for interference or hold time. Annex 1 §10.3 requires:",
          o: [{ t: "Validated methods including interference, hold time and recovery", ok: true, why: "Annex 1 §10.3." },
              { t: "Validation is only needed for a new method", ok: false, why: "Method suitability must be demonstrated." },
              { t: "Interference testing is optional", ok: false, why: "It is a core validation element." }],
          closes: ["F-069"] }
      ]
    },
    { id: "m9s6", station: "st_visual", label: "Visual inspection booth", type: "quiz",
      questions: [
        { q: "Visual inspection is performed by operators who have never been qualified, with no defect library. Annex 1 §10.5 requires:",
          o: [{ t: "Qualified operators and a qualified defect library, with re-qualification at defined intervals", ok: true, why: "Annex 1 §10.5." },
              { t: "Experience alone is sufficient", ok: false, why: "Formal qualification is required." },
              { t: "A defect library is optional", ok: false, why: "The library is required to classify defects." }],
          closes: ["F-072"] }
      ]
    }
  ]
},
{
  id: "m10", title: "Data integrity, CAPA and close-out", anchor: "qc",
  desc: "Cross-cutting. Audit electronic records, change control, CAPA effectiveness, supplier qualification and the APQR before you sign the report.",
  steps: [
    { id: "m10s1", station: "st_di", label: "eLIMS data integrity terminal", type: "quiz",
      questions: [
        { q: "The terminal shows a shared QA_SHARED login, audit trail OFF, backdating enabled and a 02:11 AM edit to an EM record. Annex 1 §9.4 and §10:",
          o: [{ t: "This is a data integrity failure: unique attributable accounts, audit trails, and no backdating - raise a Critical finding", ok: true, why: "Annex 1 §9.4 and the overarching data integrity requirements." },
              { t: "Acceptable because the record was corrected with a reason", ok: false, why: "Shared logins, no audit trail and backdating are not acceptable." },
              { t: "Only an IT ticket", ok: false, why: "This is a GMP data integrity finding affecting EM records." }],
          closes: ["F-073"] },
        { q: "A backdated EM record was flagged as 'human error'. Annex 1 §3.4 requires:",
          o: [{ t: "A structured, systemic root cause investigation with proportionate CAPA and effectiveness checks", ok: true, why: "Annex 1 §3.4 - investigations must be documented and proportionate to the risk." },
              { t: "Retraining and a signature", ok: false, why: "Retraining alone does not address system causes." },
              { t: "Closure with a justification", ok: false, why: "The investigation must be thorough." }],
          closes: ["F-075"] }
      ]
    },
    { id: "m10s2", station: "st_visual", label: "Batch release decision - parametric release", type: "quiz",
      questions: [
        { q: "The site proposes to release two batches by parametric release using the last three validated autoclave cycles. Annex 1 §10.4 requires:",
          o: [{ t: "Parametric release only with a validated sterilisation process and strong supporting data, and with appropriate approval", ok: true, why: "Annex 1 §10.4." },
              { t: "Three consecutive cycles are sufficient", ok: false, why: "The sterilisation process must be validated and the data must be strong." },
              { t: "Parametric release is not permitted under Annex 1", ok: false, why: "It is permitted under strict conditions." }],
          closes: ["F-071"] }
      ]
    },
    { id: "m10s3", station: "st_store", label: "Component store - supplier qualification and APQR", type: "quiz",
      questions: [
        { q: "Stoppers, filters and gloves are bought from suppliers with no qualification audit and no sterile-component specification. Annex 1 §2.1.11 and §5.5:",
          o: [{ t: "Critical suppliers of sterile components must be qualified and audited, with the CCS extending to them", ok: true, why: "Annex 1 §2.1.11 and §5.5." },
              { t: "A supplier certificate is enough", ok: false, why: "Audits and qualification are expected." },
              { t: "Only the filter supplier matters", ok: false, why: "All sterile component suppliers matter." }],
          closes: ["F-076"] },
        { q: "The annual product quality review covers yield and complaints but no sterility assurance trending. Annex 1 §2.1.9 and §10.6 require:",
          o: [{ t: "The APQR to include sterility assurance trending and adverse trends", ok: true, why: "Annex 1 §2.1.9 and §10.6." },
              { t: "Not required if EM is trending monthly", ok: false, why: "The APQR must specifically include sterility assurance trending." },
              { t: "Optional for non-critical products", ok: false, why: "It applies to sterile products." }],
          closes: ["F-077"] }
      ]
    },
    { id: "m10s4", station: "st_di", label: "Change control and escalation review", type: "quiz",
      questions: [
        { q: "A change to the filling line layout was approved without assessing the impact on sterility assurance or validation status. Annex 1 §2.1.15 and §3.6:",
          o: [{ t: "Change control must assess and document the impact on sterility assurance, validation status and the CCS", ok: true, why: "Annex 1 §2.1.15 and §3.6." },
              { t: "Only quality impact needs assessment", ok: false, why: "Sterility assurance impact is explicitly required." },
              { t: "Routine layout changes are exempt", ok: false, why: "Any change with potential impact must be assessed." }],
          closes: ["F-074"] }
      ]
    }
  ]
}
];

export const MISSION_BY_ID = {};
MISSIONS.forEach(function (m) { MISSION_BY_ID[m.id] = m; });
