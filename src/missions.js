// ============================================================
//  missions.js - Streamlined Critical & Major PIC/S PE 009-17
//  Annex 1 (25 Aug 2023) audit missions with harder distractors.
// ============================================================

export const MISSIONS = [
{
  id: "m1", title: "CCS & QRM integrity review", anchor: "garage",
  desc: "Annex 1 §2–3. Evaluate the site Contamination Control Strategy (CCS) and quality risk governance for Critical systemic gaps.",
  steps: [
    { id: "m1s1", station: "st_ccs", label: "Audit the CCS and deviation governance", type: "quiz",
      questions: [
        { q: "The site presents a cross-referenced SOP index last reviewed in 2019 as its CCS, arguing that existing validated systems do not need replacement under Annex 1 §2.3. How must you rule?",
          o: [
            { t: "Critical finding: §2.3–2.5 requires an actively reviewed, holistic CCS assessing collective interactions across all 16 control elements, not a static SOP index", ok: true, why: "Annex 1 §2.3 states existing controls need not be replaced only if referenced in an active CCS where collective interactions are understood and periodically reviewed." },
            { t: "Major finding only: a 5-year review interval is acceptable provided all 16 SOPs remain individually effective", ok: false, why: "A static SOP index fails to evaluate collective control interactions and ongoing risk trends required by §2.3–2.6." },
            { t: "Compliant: Annex 1 §2.3 explicitly permits referencing existing control systems without replacing them", ok: false, why: "Referencing existing systems is only acceptable within a living, periodically reviewed CCS that links deviations and trends." },
            { t: "Observation only: the CCS is an administrative summary; sterility is assured by validated processes and finished-product testing", ok: false, why: "Annex 1 §2.7 prohibits sole reliance on finished-product testing and mandates a comprehensive CCS." }
          ],
          closes: ["F-001"] },
        { q: "During batch review, two Grade B environmental excursions were closed as 'isolated operator error—retrained' and excluded from adjacent batch investigations. Under Annex 1 §3.1.iii and §3.2, what is the correct audit determination?",
          o: [
            { t: "Critical finding: systemic root-cause analysis is missing, and excluding other potentially impacted batches requires documented scientific justification before batch certification", ok: true, why: "Annex 1 §3.2 mandates investigating all non-conformities for impact on other processes/batches, with any exclusion clearly justified and recorded." },
            { t: "Compliant if the operator passed a visual gowning check immediately following the excursion", ok: false, why: "A single visual check does not replace systemic root-cause determination or cross-batch impact evaluation." },
            { t: "Major finding: adjacent batches only require investigation if finished-product sterility testing fails", ok: false, why: "Annex 1 §3.2 requires cross-batch impact assessment prior to batch certification regardless of sterility test results." },
            { t: "Acceptable provided the operator's annual gowning requalification is within its 12-month validity window", ok: false, why: "Valid gowning status does not excuse closing excursions as human error without root-cause analysis." }
          ],
          closes: ["F-002"] }
      ]
    }
  ]
},
{
  id: "m2", title: "Pressure cascade and airlock verification", anchor: "corridor",
  desc: "Annex 1 §4.11–4.16. Test airlock interlocks, unidirectional material/waste separation, and pressure cascade integrity.",
  steps: [
    { id: "m2s1", station: "st_lock_alc_dc", label: "Verify airlock interlocking & unidirectional flows", type: "quiz",
      questions: [
        { q: "The C/B airlock uses an audible buzzer instead of a mechanical/electronic interlock, and waste bags exit Grade B via the incoming material airlock during shift breaks. Under Annex 1 §4.11–4.13, what is required?",
          o: [
            { t: "Critical finding: Grade A/B airlocks require physical interlocking (not just audible warnings) and separate unidirectional egress—or validated time-based separation with contamination controls", ok: true, why: "Annex 1 §4.13 permits visual/audible warnings only for Grade C/D airlocks; Grade A/B airlocks require interlocking, and §4.11 requires separate unidirectional egress or controlled time-based separation." },
            { t: "Compliant: audible alarms satisfy §4.13 across all cleanroom grades if operators are trained not to open both doors", ok: false, why: "Annex 1 §4.13 restricts visual/audible-only warnings to Grade C/D airlocks; Grade A/B airlocks must be interlocked." },
            { t: "Major finding: waste may share incoming material airlocks without time separation if double-bagged in Grade B", ok: false, why: "Annex 1 §4.11 requires a separate unidirectional removal process or formal time-based separation with controls." },
            { t: "Compliant provided the airlock flushes with HEPA-filtered air for at least 5 minutes between waste and material moves", ok: false, why: "Without interlocked doors and documented time-based procedural controls, cascade breach and cross-contamination occur." }
          ],
          closes: ["F-003"] }
      ]
    },
    { id: "m2s2", station: "st_ahu", label: "Diagnose Grade B cascade drop & restore AHU-02 filtration", type: "act", apply: "resetAHU",
      questions: [
        { q: "Grade B differential pressure dropped to +8 Pa (target +20 Pa) due to a loaded AHU-02 pre-filter (340 Pa), and an operator muted the low-pressure alarm for 45 minutes using a 60-minute alarm delay. Under Annex 1 §4.14 and §4.16, what is the compliance posture?",
          o: [
            { t: "Critical finding: adjacent grades require ≥10 Pa minimum differential, critical alarms must not be overridden without assessment, and any alarm delay must be justified in the CCS", ok: true, why: "Annex 1 §4.14 sets a 10 Pa minimum guidance value between adjacent grades, and §4.16 prohibits overriding warning signals without assessment and requires CCS justification for alarm delays." },
            { t: "Compliant: because Grade B remained positive (+8 Pa) relative to Grade C, no ingress could occur and the 60-minute delay prevented nuisance alarms", ok: false, why: "Differentials below 10 Pa fail the Annex 1 §4.14 guidance threshold, and unassessed alarm overrides violate §4.16." },
            { t: "Major finding: alarm delays up to 60 minutes are standard practice during door openings and do not require CCS justification", ok: false, why: "Annex 1 §4.16 explicitly states that where alarm delays are set, they must be assessed and justified within the CCS." },
            { t: "Compliant once the pre-filter is replaced, provided no finished vials were in the room at the exact moment of inspection", ok: false, why: "Any batches produced during the unassessed cascade breach must be evaluated under §3.2." }
          ],
          closes: ["F-004"] }
      ]
    }
  ]
},
{
  id: "m3", title: "Airflow visualisation, HVAC recovery and premises", anchor: "prod_b",
  desc: "Annex 1 §4.4–4.32. Clear obstructions from Grade A first air, run airflow visualisation, and verify clean-up recovery.",
  steps: [
    { id: "m3s1", station: "st_trolley", label: "Clear obstructing trolley from Grade A unidirectional zone", type: "act", apply: "pushTrolley",
      questions: [
        { q: "A stainless-steel component trolley is staged inside the Grade A perimeter, deflecting laminar airflow across open stoppers. Under Annex 1 §4.4 and §4.30, what defines compliant Grade A airflow?",
          o: [
            { t: "Uninterrupted 'first air' protection with homogeneous unidirectional velocity of 0.36–0.54 m/s at the working position, verified by airflow visualisation studies", ok: true, why: "Annex 1 §4.4 and §4.30 require unobstructed first-air protection and homogeneous unidirectional airflow of 0.36–0.54 m/s at the working position." },
            { t: "Any positive downward velocity above 0.20 m/s, provided the trolley surfaces were wiped with sterile 70% IPA before entry", ok: false, why: "Surface disinfection does not prevent turbulent eddies from carrying operator/background particles onto exposed components; guidance velocity is 0.36–0.54 m/s." },
            { t: "Unidirectional airflow is only required directly above the filling needles, not over stopper bowls or open primary packaging", ok: false, why: "Annex 1 §4.4 explicitly includes stopper bowls, open primary packaging, and aseptic connections inside the Grade A critical zone." },
            { t: "Compliant if total particle counts at the adjacent wall sensor remain below 3,520 particles/m³", ok: false, why: "Particle counts at a remote sensor do not verify first-air protection at the exposed product interface." }
          ],
          closes: ["F-005"] }
      ]
    },
    { id: "m3s2", station: "st_smoke", label: "Execute airflow visualisation & evaluate HVAC recovery", type: "act", apply: "smokeStudy",
      questions: [
        { q: "Smoke visualisation was performed only 'at rest' without video retention, post-operation clean-up recovery took 26 minutes, and a floor drain with a water seal was found in Grade B. What is the correct regulatory assessment?",
          o: [
            { t: "Critical/Major: smoke studies must cover 'at rest' and simulated 'in operation' with retained video (§4.15), clean-up recovery must be <20 min (§4.29.iii), and drains are prohibited in Grade A/B (§4.9)", ok: true, why: "Annex 1 §4.15 mandates video-recorded smoke studies both at rest and in operation; §4.29.iii specifies a <20 min clean-up guidance value; §4.9 strictly prohibits sinks and drains in Grade A and B." },
            { t: "Compliant: water-sealed floor drains are permitted in Grade B under §4.9, and a 26-minute recovery is acceptable for legacy HVAC", ok: false, why: "Trapped floor drains are only permitted in Grade C/D cleanrooms; sinks and drains are prohibited in Grade A and B (§4.9)." },
            { t: "Major finding on recovery time only: smoke studies in operation are optional if 6-monthly requalification velocity tests pass", ok: false, why: "Annex 1 §4.15 explicitly requires airflow pattern studies both at rest and in operation (simulating interventions) with retained video recordings." },
            { t: "Compliant provided the Grade B area is requalified every 12 months under §4.32", ok: false, why: "Annex 1 §4.32 mandates a maximum 6-month requalification interval for Grade A and B areas (12 months applies only to Grade C and D)." }
          ],
          closes: ["F-006"] }
      ]
    }
  ]
},
{
  id: "m4", title: "Isolator / RABS equipment and decontamination", anchor: "grade_a",
  desc: "Annex 1 §4.18–4.22 & §5. Verify isolator glove leak testing, VHP bio-decontamination validation, and RABS intervention controls.",
  steps: [
    { id: "m4s1", station: "st_glove", label: "Execute isolator glove integrity pressure-decay test", type: "act", apply: "gloveTest",
      questions: [
        { q: "Glove #2 fails pressure-decay testing during an audit run, and records show glove integrity testing is only performed monthly rather than per batch/campaign. What does Annex 1 §4.21.i require?",
          o: [
            { t: "Critical finding: isolator gloves require visual inspection at each use plus physical leak testing at minimum at the beginning and end of each batch or campaign, with immediate quarantine on failure", ok: true, why: "Annex 1 §4.21.i.a mandates visual checks with each use and physical integrity testing at minimum at the start and end of each batch or campaign." },
            { t: "Major finding: monthly physical leak testing is compliant if operators perform visual checks before each batch", ok: false, why: "Visual inspection alone cannot detect micro-pinholes; physical leak testing is required at the beginning and end of each batch/campaign." },
            { t: "Compliant if the failed glove is double-gloved with a sterile outer glove to finish the current campaign", ok: false, why: "A non-integral isolator glove breaches the physical barrier between Grade A and the background environment." },
            { t: "Acceptable for closed isolators operating in a Grade C background, as overpressure prevents ingress", ok: false, why: "Glove integrity testing applies to all isolator glove systems regardless of background grade (§4.21.i)." }
          ],
          closes: ["F-007"] }
      ]
    },
    { id: "m4s2", station: "st_isolator", label: "Audit isolator VHP cycle & RABS door practice", type: "act", apply: "vhp",
      questions: [
        { q: "The isolator VHP cycle lacks Biological Indicator (BI) challenge data at worst-case locations, and operators briefly opened a RABS door mid-batch using a sterile tool to clear a fallen vial. Under Annex 1 §4.18, §4.22, and §8.16, how do you classify this?",
          o: [
            { t: "Critical finding: automated sporicidal bio-decontamination must be validated with BIs (with fingers separated on gloves), and opening RABS doors during processing compromises Grade A barrier protection without validated re-decontamination", ok: true, why: "Annex 1 §4.22.i requires validated automated sporicidal decontamination (with separated glove fingers), and RABS doors are rarely opened and only under strictly pre-defined, validated conditions." },
            { t: "Compliant: using sterile forceps through an open RABS door for under 15 seconds preserves first-air protection", ok: false, why: "Opening a RABS door during aseptic filling disrupts unidirectional airflow and exposes the critical zone to background Grade B air." },
            { t: "Major finding: chemical cycle parameters (VHP concentration, time, humidity) substitute for BI validation once initial IQ/OQ is signed", ok: false, why: "Annex 1 §4.22.i requires validated sporicidal efficacy rendering interior surfaces and critical zones free of viable microorganisms." },
            { t: "Acceptable if the RABS is located in a Grade B room and settle plates show 0 CFU", ok: false, why: "Settle plates have limited sensitivity and cannot justify an unvalidated barrier breach (§9.1)." }
          ],
          closes: ["F-008"] }
      ]
    }
  ]
},
{
  id: "m5", title: "Utilities: WFI, clean steam and gases", anchor: "utility",
  desc: "Annex 1 §6.7–6.22. Audit WFI continuous monitoring and dead-leg design, pure steam quality, and point-of-use gas filtration.",
  steps: [
    { id: "m5s1", station: "st_wfi", label: "Install continuous WFI loop logger & review system design", type: "act", apply: "wfiLogger",
      questions: [
        { q: "The WFI distribution loop relies on daily grab samples instead of continuous TOC/conductivity/temperature (>70 °C) monitoring, and a branch pipe has a static dead leg of 5 internal pipe diameters. Under Annex 1 §6.7, §6.10, §6.15, and Glossary, what is the finding?",
          o: [
            { t: "Critical finding: WFI systems require continuous TOC/conductivity sensors, constant circulation (e.g., >70 °C), and dead legs no greater than 3 internal pipe diameters to prevent biofilm proliferation", ok: true, why: "Annex 1 §6.10, §6.15, and the Glossary definition of 'Dead leg' (>3 internal pipe diameters) mandate turbulent circulation, continuous TOC/conductivity monitoring, and elimination of static dead legs." },
            { t: "Compliant: dead legs up to 6 pipe diameters are acceptable if the loop is sanitised quarterly with ozone", ok: false, why: "Annex 1 Glossary explicitly defines a non-circulating dead leg as greater than 3 internal pipe diameters." },
            { t: "Major finding: continuous TOC and conductivity sensors are optional if daily compendial lab testing passes", ok: false, why: "Annex 1 §6.15 explicitly states WFI systems should include continuous monitoring systems such as TOC and conductivity." },
            { t: "Compliant for RO/EDI-produced WFI, as ambient-temperature loops do not require continuous temperature monitoring", ok: false, why: "Ambient WFI loops carry higher microbial proliferation risk and still require continuous monitoring and validated sanitisation." }
          ],
          closes: ["F-009"] }
      ]
    },
    { id: "m5s2", station: "st_gas", label: "Verify pure steam & product-contact nitrogen filtration", type: "quiz",
      questions: [
        { q: "Pure steam condensate is tested only for conductivity (no non-condensable gases, dryness fraction, or superheat), and nitrogen blanketing filled vials passes through a central 0.22 µm filter 15 meters upstream rather than at the point of use. Under Annex 1 §6.17 and §6.19, what is required?",
          o: [
            { t: "Major finding: pure steam requires periodic testing for non-condensable gases, dryness value, and superheat, and aseptic process gases must be filtered through a ≤0.22 µm sterilising filter at the point of use with batch integrity testing", ok: true, why: "Annex 1 §6.17 specifies non-condensable gases, dryness value, and superheat for pure steam; §6.19 mandates ≤0.22 µm filtration at the point of use with integrity test review for batch release." },
            { t: "Compliant: a central sterilising filter in the utility room protects the entire stainless-steel distribution header", ok: false, why: "Annex 1 §6.19 requires sterilising-grade filtration at the point of use, with any downstream tubing sterilised." },
            { t: "Compliant for pure steam condensate once it meets the WFI chemical monograph; physical steam parameters are optional", ok: false, why: "Annex 1 §6.17 requires periodic assessment of non-condensable gases, dryness fraction, and superheat." },
            { t: "Major finding only if microbial air sampling of the nitrogen line exceeds 1 CFU/m³", ok: false, why: "Absence of point-of-use filtration and post-use integrity testing for overlay gas is a direct §6.19 non-compliance." }
          ],
          closes: ["F-010"] }
      ]
    }
  ]
},
{
  id: "m6", title: "Personnel gowning qualification", anchor: "garage",
  desc: "Annex 1 §7.4–7.18. Verify aseptic gowning requalification, APS participation, and cross-area movement restrictions.",
  steps: [
    { id: "m6s1", station: "st_gown", label: "Audit Grade A/B gowning qualification & operator behaviour", type: "quiz",
      questions: [
        { q: "Two operators performing aseptic filling in Grade B/A passed initial gowning 14 months ago (no annual reassessment) and have not yet participated in an APS, and one operator reached directly over open vials to upright a tipped container. Under Annex 1 §7.4 and §7.18, what is the finding?",
          o: [
            { t: "Critical finding: unsupervised Grade A/B access requires annual visual + microbial gowning reassessment AND successful APS participation (§7.4), and obstructing first air over open product is a severe aseptic breach (§7.18)", ok: true, why: "Annex 1 §7.4 requires annual visual and microbial gowning reassessment plus successful APS participation before unsupervised Grade A/B access; §7.18 prohibits obstructing first air." },
            { t: "Major finding: operators may work unsupervised in Grade B prior to APS participation if supervised during their first two commercial fills", ok: false, why: "Annex 1 §7.4 explicitly restricts unsupervised access to personnel who have passed gowning assessment AND participated in a successful APS." },
            { t: "Compliant if gowning reassessment is performed every 24 months and gloved finger dabs show <5 CFU", ok: false, why: "Gowning compliance must be confirmed by periodic reassessment at least annually (§7.4), and Grade A glove limits are 0 CFU (no growth)." },
            { t: "Acceptable to upright a tipped vial by hand if the operator sanitises gloves with sterile 70% IPA immediately beforehand", ok: false, why: "Operators must never obstruct first air over open containers and must use sterile tools for manipulations (§7.18, §8.16)." }
          ],
          closes: ["F-011", "F-012"] }
      ]
    }
  ]
},
{
  id: "m7", title: "Aseptic processing, media fill and sterilisation", anchor: "prod_b",
  desc: "Annex 1 §8.16, §8.38–8.61, §8.123–8.126, and §9.33–9.46. Manage live aseptic interventions and audit APS/sterilisation records.",
  steps: [
    { id: "m7s1", station: "st_line", label: "Manage live aseptic line interventions", type: "event", apply: "mediaFill",
      event: {
        prompt: "During an active media fill, a sensor bracket loosens next to the filling needles. An operator prepares to reach across open vials with a gloved hand to tighten it.",
        choices: [
          { t: "Halt the line immediately, clear exposed vials per SOP, execute the qualified corrective intervention using sterile tools without blocking first air, and log operator/duration", ok: true, why: "Annex 1 §8.16–8.17 & §9.41 require qualified interventions using sterile tools, line clearance per SOP, and batch-record logging of time, duration, and operator." },
          { t: "Allow the operator to tighten the bracket while the line runs so the simulation captures worst-case dynamic turbulence", ok: false, why: "Annex 1 §9.35 states APS must not be used to justify practices that pose unnecessary contamination risks." },
          { t: "Allow the reach-over if the operator sprays sterile IPA over the open vials immediately afterward", ok: false, why: "Spraying disinfectant over open product/media containers contaminates the batch and invalidates sterility." }
        ]
      },
      followUp: {
        prompt: "After incubation, 1 of 6,200 APS vials shows turbidity. QA proposes discarding the turbid vial, re-incubating the rest, and running 1 confirmatory media fill.",
        choices: [
          { t: "Fail the APS immediately: identify the isolate to species level, quarantine all batches filled since the last successful APS, investigate root cause, and run at least 3 consecutive successful repeat APS", ok: true, why: "Annex 1 §9.43 and §9.46 mandate a zero-growth target, species-level identification, quarantine of subsequent batches, batch review since the last passing APS, and normally ≥3 consecutive successful repeat APS runs." },
          { t: "Invalidate the positive vial as a laboratory handling artefact if environmental monitoring during the run showed 0 CFU", ok: false, why: "Annex 1 §9.46 treats any contaminated unit as a failed APS requiring full investigation and ≥3 repeat runs." },
          { t: "Accept the run under the historical 0.1% contamination limit (1/6,200 = 0.016%) and document a minor deviation", ok: false, why: "Annex 1 §9.46 eliminated the 0.1% allowance: the target is zero growth and any contaminated unit fails the APS." }
        ]
      },
      closes: ["F-013", "F-014"]
    },
    { id: "m7s2", station: "st_autoclave", label: "Audit autoclave & lyophilizer qualification", type: "quiz",
      questions: [
        { q: "The porous-load prevacuum autoclave runs weekly air-removal tests (not daily), and partially stoppered lyophilizer vials are wheeled across Grade B in an uncovered stainless tray without pre-cycle lyophilizer leak-rate verification. Under Annex 1 §8.61 and §8.124–8.126, what is required?",
          o: [
            { t: "Major/Critical: autoclaves require daily air-removal testing (or air detector), lyophilizer chamber leak rate must be checked at the start of every cycle, and partially stoppered vials require Grade A protection (or validated closed boxes) during transfer", ok: true, why: "Annex 1 §8.61 requires daily air-removal testing for prevacuum autoclaves; §8.124 requires chamber leak checking at the start of every cycle; §8.126.ii requires Grade A transfer conditions or validated closed boxes." },
            { t: "Compliant: weekly Bowie-Dick air-removal testing is sufficient if chamber drain temperature is continuously recorded", ok: false, why: "Annex 1 §8.61 specifies that air removal test cycles should normally be performed on a daily basis." },
            { t: "Compliant for lyophilizer transfer if transit time across Grade B is validated to be under 2 minutes", ok: false, why: "Annex 1 §8.126.ii requires continuous Grade A conditions (e.g., mobile UDAF cart) or validated closed transfer boxes—never open exposure in Grade B." },
            { t: "Major finding on autoclave only: lyophilizer chamber leak testing is only required after gasket replacement", ok: false, why: "Annex 1 §8.124 requires maximum permitted air leakage into the lyophilizer to be checked at the start of every cycle." }
          ],
          closes: ["F-015"] }
      ]
    }
  ]
},
{
  id: "m8", title: "Sterilising filtration and container closure", anchor: "prod_b",
  desc: "Annex 1 §8.22, §8.27–8.28, §8.87–8.93, and §8.136. Audit PUPSIT, capping air protection, CCIT, and SUS controls.",
  steps: [
    { id: "m8s1", station: "st_pupsit", label: "Execute PUPSIT & review filtration controls", type: "act", apply: "pupsit",
      questions: [
        { q: "The site omits Pre-Use Post-Sterilisation Integrity Testing (PUPSIT) on a 500 L bulk batch citing vendor CoA testing, and bioburden is sampled only after the first redundant filter rather than upstream. Under Annex 1 §8.87 and §8.93, what is the finding?",
          o: [
            { t: "Critical finding: PUPSIT is required unless process constraints (e.g., very small volumes) prevent it AND a thorough risk assessment is documented; bioburden must be sampled prior to the first sterilising filter", ok: true, why: "Annex 1 §8.87 permits omitting PUPSIT only when genuine process constraints exist alongside a thorough supply-chain and process risk assessment; §8.93 requires bioburden sampling prior to the first filter in a redundant setup." },
            { t: "Compliant: a post-use bubble point test and a qualified supplier certificate eliminate the need for PUPSIT", ok: false, why: "Post-use testing alone can miss filter damage masked by product fouling/clogging during filtration (§8.87.iii)." },
            { t: "Major finding only: in a redundant filtration setup, bioburden sampling between the primary and secondary filters is preferred", ok: false, why: "Annex 1 §8.93 explicitly mandates sampling prior to the first filter when a redundant filtration set-up is used." },
            { t: "Compliant if the primary filter passes post-use integrity testing, as the secondary filter provides 100% backup", ok: false, why: "Lack of PUPSIT without valid process constraints and risk assessment violates §8.87." }
          ],
          closes: ["F-016"] }
      ]
    },
    { id: "m8s2", station: "st_capping", label: "Audit vial capping & fusion-sealed CCIT", type: "quiz",
      questions: [
        { q: "Aseptically stoppered vials exit Grade B into a Grade C capping room without Grade A air supply protection or stopper-height detection, and 50 mL BFS ampoules undergo 100% visual inspection instead of physical CCIT. Under Annex 1 §8.22 and §8.27–8.28, what is required?",
          o: [
            { t: "Critical finding: non-aseptic capping requires Grade A air supply protection plus automated missing/displaced stopper rejection, and fusion-sealed containers ≤100 mL require 100% validated integrity testing (visual inspection is unacceptable)", ok: true, why: "Annex 1 §8.27–8.28 mandates Grade A air supply protection and automated stopper-height detection prior to crimping; §8.22 mandates 100% validated integrity testing for fusion-sealed units ≤100 mL and explicitly rejects visual inspection." },
            { t: "Compliant: once rubber stoppers are fully seated inside Grade A, vials are closed containers and Grade C air is adequate for crimping", ok: false, why: "Un-crimped stoppers can dislodge or allow micro-ingress; Annex 1 §8.27 requires Grade A air supply protection until crimped." },
            { t: "Major finding on capping only: 100% automated camera visual inspection satisfies §8.22 for BFS ampoules ≤100 mL", ok: false, why: "Annex 1 §8.22 explicitly states: 'It should be noted that visual inspection is not considered as an acceptable integrity test method.'" },
            { t: "Compliant if statistical AQL vacuum-decay CCIT is performed on 200 units per batch", ok: false, why: "Reduced sampling is only permitted for large-volume containers >100 mL; containers ≤100 mL require 100% integrity testing (§8.22)." }
          ],
          closes: ["F-017", "F-018"] }
      ]
    }
  ]
},
{
  id: "m9", title: "Environmental monitoring and quality control", anchor: "grade_a",
  desc: "Annex 1 §5.9, §9.17, §9.30–9.31, and §10.5–10.10. Audit Grade A particle sampling, species ID, and batch certification.",
  steps: [
    { id: "m9s1", station: "st_counter", label: "Relocate Grade A continuous particle counter", type: "act", apply: "relocateCounter",
      questions: [
        { q: "The Grade A continuous particle counter uses 2.4 m of coiled tubing with a non-isokinetic probe sampling at 14 L/min, and a single 1 CFU settle-plate recovery in Grade A was closed without species ID because 4-hour average counts were low. Under Annex 1 §5.9, §9.17, and §9.30–9.31, what is the finding?",
          o: [
            { t: "Critical finding: Grade A requires ≥28 L/min (1 ft³/min) continuous sampling with isokinetic heads and tubing ≤1 m, and ANY growth in Grade A (limit: no growth) triggers mandatory investigation and species-level ID", ok: true, why: "Annex 1 §5.9 restricts tubing length to ≤1 m with isokinetic heads; §9.17 requires ≥28 L/min continuous flow; §9.30 Table 6 Note (c) and §9.31 mandate investigation and species identification for any Grade A growth." },
            { t: "Major finding: 2.4 m tubing is acceptable for ≥0.5 µm particles if a correction factor is applied to ≥5.0 µm counts", ok: false, why: "Long tubing with bends causes impaction loss of ≥5 µm macro-particles and delays transient event detection (§5.9, §9.17)." },
            { t: "Compliant on the settle plate: 1 CFU is within analytical variability and only requires species ID if ≥3 CFU are recovered", ok: false, why: "Annex 1 Table 6 sets the Grade A action limit at 'No growth', and Note (c) / §9.31 require investigation and species ID for any growth." },
            { t: "Acceptable if sample flow rate is 14 L/min, provided two counters share the Grade A zone", ok: false, why: "Annex 1 §9.17 explicitly specifies a minimum sample flow rate of at least 28 litres (1 ft³) per minute." }
          ],
          closes: ["F-019", "F-020"] }
      ]
    },
    { id: "m9s2", station: "st_sterility", label: "Audit sterility sampling & batch certification criteria", type: "quiz",
      questions: [
        { q: "Sterility test samples are pulled exclusively from the middle of the filling run, and QA certifies a batch for release despite a Grade B glove-print excursion (12 CFU) solely because the 14-day sterility test passed. Under Annex 1 §10.5–10.6 and §10.10, what is the ruling?",
          o: [
            { t: "Critical finding: sterility samples must include beginning, end, and post-intervention worst-case containers (§10.6), and batch certification cannot rely on a negative sterility test while disregarding adverse EM/APS data (§10.5, §10.10)", ok: true, why: "Annex 1 §10.5 states sterility testing cannot assure sterility when procedural/environmental controls fail; §10.6 requires start, end, and post-intervention samples; §10.10 requires EM review for batch certification." },
            { t: "Compliant: a validated compendial sterility test is the definitive release criterion once the batch finishes filling", ok: false, why: "Due to statistical limitations of sterility sampling, Annex 1 §2.7 and §10.5 forbid relying solely on finished-product sterility testing." },
            { t: "Major finding on sampling only: a 12 CFU glove print in Grade B does not affect batch release if Grade A air samples were 0 CFU", ok: false, why: "Grade B action limit is 5 CFU/glove (Table 6); exceeding it requires root-cause investigation and batch impact assessment prior to release (§9.13, §10.10)." },
            { t: "Compliant if the sterility test was conducted inside a Grade A laminar flow hood in a Grade C background room", ok: false, why: "Sterility testing must be performed under aseptic conditions equivalent to Grade A with a Grade B background or in an isolator." }
          ],
          closes: ["F-021"] }
      ]
    }
  ]
},
{
  id: "m10", title: "Data integrity, CAPA and close-out", anchor: "qc",
  desc: "Annex 1 §2.6, §5.2, §8.50, §8.54, and §10.4. Audit electronic records, parametric release controls, and change management.",
  steps: [
    { id: "m10s1", station: "st_di", label: "Audit eLIMS data integrity, parametric release & change control", type: "quiz",
      questions: [
        { q: "The eLIMS terminal has its audit trail disabled with shared logins, the site applies parametric release to moist-heat batches without pre-sterilisation bioburden testing, and a filling-line layout change bypassed sterility impact review. Under Annex 1 §2.6, §5.2, §8.54, and §10.4, what is the audit conclusion?",
          o: [
            { t: "Critical findings: electronic systems require attributable audit trails (§5.2/PQS), parametric release requires per-batch pre-sterilisation bioburden testing of worst-case locations (§10.4), and changes must be assessed for CCS/sterility impact (§2.6)", ok: true, why: "Annex 1 §10.4 requires per-batch pre-sterilisation bioburden testing of worst-case units for parametric release; §2.6 requires assessing changes for CCS impact before and after implementation." },
            { t: "Compliant for parametric release if physical F0 ≥ 15 min is achieved on validated load patterns", ok: false, why: "Annex 1 §10.4 explicitly requires a supporting pre-sterilisation bioburden assay on every batch authorised for parametric release." },
            { t: "Major finding on eLIMS only: layout changes within an existing Grade B room do not require CCS review if particle counts remain unchanged", ok: false, why: "Annex 1 §2.6 and §4.32 require change management evaluation of airflow, CCS impact, and requalification." },
            { t: "Acceptable if the QA supervisor countersigns printed eLIMS PDFs at the end of each week", ok: false, why: "Manual sign-off of static printouts does not remediate disabled audit trails or shared credentials." }
          ],
          closes: ["F-022", "F-023", "F-024"] }
      ]
    }
  ]
}
];

export const MISSION_BY_ID = {};
MISSIONS.forEach(function (m) { MISSION_BY_ID[m.id] = m; });
export const MISSION_BY_ID = {};
MISSIONS.forEach(function (m) { MISSION_BY_ID[m.id] = m; });
