# ISOLATE - GMP Cleanroom Audit Simulator

**A first-person, multi-room sterile-manufacturing game built from a real PIC/S Annex 1 inspection-findings list.**
Runs in any modern browser and on mobile, plays with sound, and ends with a downloadable PDF audit report.

No Roblox Studio. No game engine install. The whole thing is static HTML + JavaScript and is hosted free on GitHub Pages.

---

## What it is

You play an external GMP auditor inspecting a sterile fill site. The facility is modelled as a real classified-area cascade:

| Area | Grade | Target | Role |
|---|---|---|---|
| Materials Warehouse | D | +5 Pa | component storage, supplier records |
| Gowning & Entry | D | +15 Pa | gowning qualification, training records |
| Airlock D to C | D | +12 Pa | **interlocked** door pair |
| Grade C Corridor | C | +10 Pa | main circulation, pass-through hatch |
| Airlock C to B | B | +12 Pa | **interlocked** door pair |
| Grade B Aseptic Production | B | +20 Pa | filling line, capping, RABS, freeze dryer, filters |
| Grade A Aseptic Suite | A | +30 Pa | unidirectional airflow, isolator, glove integrity, EM |
| QC Laboratory | C | +10 Pa | HPLC, sterility test isolator, visual inspection |
| Micro Anteroom | D | **-5 Pa** | containment barrier (negative to the corridor) |
| **Microbiology Laboratory** | B | +5 Pa | **separate wing, own AHU** - incubators, BSC, autoclave, isolate library |
| Utility Plant | U | **-5 Pa** | AHU, WFI loop, clean steam, N2, vacuum plant |

The **microbiology laboratory is deliberately separated from production**: its own air handling unit, a negative-pressure anteroom, and a reversed pressure cascade so the lab can never become a contamination source for the filling hall. That separation is one of the findings you audit.

## The simulation is live, not scripted

* **Differential pressure** is simulated per room with HVAC recovery time constants.
* **Opening a door** bleeds the cascade. Contamination travels from the **lower-pressure room to the higher-pressure room** - so opening the Grade A suite door drives particles *into* Grade A, exactly as in Annex 1 section 4.
* **Particle counts** accumulate from your own movement. Running inside Grade A is an aseptic violation (Annex 1 section 7.4). Exceeding the Annex 1 limit raises a live excursion with a toast and an alarm.
* **AHU-02 starts with a loaded filter**, so the Grade B differential reads 8 Pa instead of 20 and the cascade alarm is on from minute one. You have to diagnose and fix it.
* **Gauges** on the walls have real needles that track the live values; walk up and read one for the trend.

## The audit

All **77 findings** from the inspection list are in the game. They are grouped into **10 missions**, one per Annex 1 area, and every mission is playable:

| # | Mission | Annex 1 |
|---|---|---|
| M1 | CCS and QRM integrity review | 2-3 |
| M2 | Pressure cascade and airlock verification | 4 |
| M3 | Airflow visualisation, HVAC recovery and premises | 4 |
| M4 | Isolator / RABS equipment and decontamination | 5, 8 |
| M5 | Utilities: WFI, clean steam and gases | 6 |
| M6 | Personnel gowning qualification | 7 |
| M7 | Aseptic processing, media fill and sterilisation | 8 |
| M8 | Sterilising filtration and container closure | 8 |
| M9 | Environmental monitoring and quality control | 9-10 |
| M10 | Data integrity, CAPA and close-out | cross-cutting |

Three interaction styles:

* **Quiz** - the auditor's question, four answers, the GMP rationale revealed after you commit.
* **Scenario** - timed. The line jams mid media fill, someone reaches over the open product, an engineer walks into Grade A. Pick the right response or take a score penalty and retry.
* **Action** - fit the AHU filter, push the trolley out of the airflow, run the VHP cycle, do the PUPSIT, relocate the particle counter.

## The PDF audit report

Press **R** (or the PDF button) to generate a multi-page report in the browser and download it:

* Cover page with site, auditor, reference and date
* Inspection summary and Annex 1 section scorecard
* **Findings register** - all 77 findings with severity, status, the objective evidence you gathered and the CAPA required
* Pressure cascade verification table (target vs verified vs pass/fail) and the Annex 1 particle/viable limits
* Environmental excursion log
* Close-out statement, audit outcome, recommendation and signature block

## Sound

Everything is synthesised with the Web Audio API - no audio files, nothing to download:

HVAC room tone, pneumatic airlock doors, interlock klaxon, footstep squeak on Grade A/B epoxy, glove and VHP cycles, the filling line, alarms, success and failure stings.

## Controls

**Desktop** - `W A S D` move, mouse look, `Shift` run, `E` interact, `M` missions, `L` findings log, `R` PDF report, `N` mute, `H` help, `Esc` release.

**Mobile** - left thumb-stick to move, drag the right side to look, tap **E** to interact, star button for missions. Landscape is recommended.

## Tech

* [three.js](https://threejs.org) r160 (vendored, no CDN)
* [jsPDF](https://github.com/parallax/jsPDF) 2.5.1 (vendored, no CDN)
* Plain ES modules, no build step, no bundler, no npm install
* Everything else - textures, signage, screens, gauge dials - is drawn procedurally on canvas at load time

## Run it locally

~~~bash
git clone https://github.com/<your-username>/isolate-gmp-audit.git
cd isolate-gmp-audit
python3 -m http.server 8000
# open http://localhost:8000
~~~

Any static server works. `npx serve` is fine too.

## Deploy to GitHub Pages

Full step-by-step walkthrough: **[docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md)**

Short version: push to GitHub, then **Settings -> Pages -> Source: Deploy from a branch -> main / (root)**. The game appears at `https://<your-username>.github.io/isolate-gmp-audit/`.

## Layout

~~~
isolate-gmp-audit/
|- index.html            # shell, HUD, modals, touch controls
|- styles.css            # responsive UI
|- vendor/               # three.module.js, jspdf.umd.min.js (vendored)
|- src/
|  |- main.js            # engine glue, mission state machine, HUD loop
|  |- world.js           # room layout, walls, interlocked doors, grade bands
|  |- props.js           # equipment, gauges, HMI screens, stations
|  |- sim.js             # pressure cascade, particle transport, alarms
|  |- player.js          # desktop + touch first-person controller
|  |- missions.js        # the 10 missions and every question
|  |- findings.js        # all 77 Annex 1 findings as data
|  |- ui.js              # HUD, mission panel, quizzes, findings log
|  |- audio.js           # procedural Web Audio engine
|  |- gfx.js             # procedural textures, materials, signage
|  |- report.js          # PDF audit report generator
|- docs/
|  |- GITHUB_SETUP.md    # step-by-step GitHub Pages deployment
~~~

## Licence

MIT. The Annex 1 findings are a paraphrase of published inspection observations for training purposes; Annex 1 itself is published by PIC/S.