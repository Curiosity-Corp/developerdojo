# Transfer practice: Biotechnology and lab automation

A practice sheet for one field, filled in from that field’s pathway. It is a learning aid: it is not proof that work or a review happened, and it awards no belt or rank.

Pathway: Biotechnology and lab automation: from an open labware definition to a checked serial dilution worklist, in simulation (https://developerdojo.org/katas/biotechnology-pathway)

## How to practise
1. Practise the foundation. Do the foundation katas until you can say in one sentence which check confirms an assistant’s output before you keep it: PRACTICE-001 Compare AI instructions (https://developerdojo.org/katas/compare-instructions) and PRACTICE-002 Check context and trust (https://developerdojo.org/katas/context-trap)
2. Do the first field kata. Work it with the published inputs, and write down what this field uses as its independent check: LAB-001 Inspect a labware definition: what an open microplate file holds, and every well against the standards (https://developerdojo.org/katas/lab-001-inspect-labware-definition)
3. Apply the field’s own review gate. Keep an assistant’s output only when the gate confirms it, and log every time it did not: "You keep its plan only where every number matches the CI output." (Explaining assistant, LAB-003 A serial dilution worklist, simulated and checked step by step (https://developerdojo.org/katas/lab-003-serial-dilution-worklist))
4. Take an unseen change. Do the Randori without reading its cards first. For an independent assessment, the reviewer chooses the change instead: LAB-R01 Lab automation Randori: an unseen change of frame, volume, plate or geometry (https://developerdojo.org/katas/lab-r01-randori)
5. Gather the evidence the rubric asks for. Collect each kind of evidence the transfer criteria name, and write down what is missing instead of filling the gap: MD-1: The actual artifacts, Reproducible configuration, Tests and checks, Decision evidence; SEN-2: Decision evidence, Reproducible configuration, Tests and checks
6. Ask someone else to assess the transfer. A reviewer who did not help you reruns the field’s checks on your work and records each criterion as Observed, Not yet observed or Unclear. Until then the result is unavailable. The reviewer reruns: The dimensions printed in ANSI/SLAS 1-2004 and ANSI/SLAS 4-2004, both plate definitions against them, liquid height by two methods, the serial dilution simulated and checked step by step, and the Randori cards. Ask for the review with a review request for this transfer: https://developerdojo.org/review-request?subject=transfer:biotechnology The reviewer records the result on the review record for this transfer: https://developerdojo.org/review-record?subject=transfer:biotechnology

## Mission brief
- Goal, audience and decision-maker: Practice: carry the technique into Biotechnology and lab automation: from an open labware definition to a checked serial dilution worklist, in simulation. Replace this with your own goal and decision-maker if you take it into real work.
- Authorized inputs and permissions: Opentrons labware definition of the Corning 96 Well Plate 360 µL Flat (labware schema 2, version 5): footprint, the position, depth and shape of all 96 wells, and the inner geometry of a well (https://developerdojo.org/examples/biotechnology-pathway/inputs/corning-96-wellplate-360ul-flat.json): Apache-2.0, the licence of the Opentrons repository; served byte for byte with that licence and its NOTICE beside it. Nothing here implies endorsement by Opentrons or Corning. Opentrons labware definition of the Corning 384 Well Plate 112 µL Flat (labware schema 2, version 5) (https://developerdojo.org/examples/biotechnology-pathway/inputs/corning-384-wellplate-112ul-flat.json): Apache-2.0, as above; served byte for byte. The licence of the Opentrons repository (LICENSE), at the same commit (https://developerdojo.org/examples/biotechnology-pathway/inputs/opentrons-LICENSE.txt): The Apache-2.0 licence text, served byte for byte. The NOTICE file of the Opentrons repository, at the same commit, served as section 4(d) of the licence asks (https://developerdojo.org/examples/biotechnology-pathway/inputs/opentrons-NOTICE.txt): Part of the Apache-2.0 distribution, served byte for byte. Add an input of your own only with permission.
- Real-world constraints: No paid tools; Offline capable; No personal data; Fictional data; Licensed sample only.
- Chosen stack: Python standard library, with an assistant of your choice. Record the versions and permissions you actually use.
- Dependencies: The foundation katas PRACTICE-001 and PRACTICE-002, and the files on the pathway page (https://developerdojo.org/katas/biotechnology-pathway).
- Acceptance criteria and who checks them: The dimensions printed in ANSI/SLAS 1-2004 and ANSI/SLAS 4-2004, both plate definitions against them, liquid height by two methods, the serial dilution simulated and checked step by step, and the Randori cards. A reviewer reruns them; your own run does not count as the independent check.
- Independent review and qualified professional approval required: Qualified professional review is required for real use. None. No laboratory automation engineer, assay development scientist or biosafety officer has reviewed this pathway; it is simulation only, and the real-lab version is being prepared until those reviews have happened.
- Katas practiced and how I will adapt them: LAB-001, LAB-002, LAB-003 and the Randori LAB-R01.

## Transfer record
- Foundation technique that transfers: An assistant may draft, explain or write code, but nothing it produces is kept until a check it did not write confirms it: an independently checkable answer, the source file itself or a published worked example. (from PRACTICE-001 and PRACTICE-002)
- Specialist capabilities and standards that change: Reference: The dimensions printed in ANSI/SLAS 1 and ANSI/SLAS 4, which the code must reproduce before it checks any plate definition, and a liquid height and a concentration each computed two ways that must agree. Capabilities: Inspect model; Calculate. Standards: ANSI/SLAS 1-2004 (R2012), Microplates — Footprint Dimensions (ANSI/SLAS 1-2004, reaffirmed 2012 (R2012), listed by SLAS as reaffirmed June 2017; read 2026-11-29); ANSI/SLAS 4-2004 (R2012), Microplates — Well Positions (ANSI/SLAS 4-2004, reaffirmed 2012 (R2012), listed by SLAS as reaffirmed June 2017; read 2026-11-29); Opentrons labware definitions, Corning 96 Well Plate 360 µL Flat and Corning 384 Well Plate 112 µL Flat (Labware schema 2, definition version 5, at commit 84a9956e…4f3284 (SHA-256 9cf28f13…146797 and 78d2dc1c…0d9609), downloaded 2026-11-29).
- Independent rubric result: Unavailable until an independent reviewer records it.
  - MD-1 Transfer to an unseen tool family or field: Unavailable. Given a brief the learner has not seen, in a tool family or field other than the one practiced, the learner chooses and adapts a stack, and the result passes checks the reviewer chose.
    - [ ] The actual artifacts:
    - [ ] Reproducible configuration:
    - [ ] Tests and checks:
    - [ ] Decision evidence:
  - SEN-2 Domain adaptations: Unavailable. The Sensei shows how the technique changes in a second field the reviewer names: the different inputs, tools, checks and the qualified review that field requires.
    - [ ] Decision evidence:
    - [ ] Reproducible configuration:
    - [ ] Tests and checks:

## Before you ask for review (a self-check, not a rubric result)
- [ ] I can name this field’s independent reference and show one assistant output it rejected or corrected.
- [ ] Every input I used is listed with its source and terms, and nothing private, confidential or personal is in this sheet.
- [ ] I ran the field’s checks myself and recorded the commands and results, failures included.
- [ ] I wrote down what this field requires from a qualified professional, and I did not claim that approval.

## Retrospective after the work
- What actually happened:
- Evidence that supports it:
- Failures and what changed:
- What remains uncertain or untested:
- A verified technique improvement or benchmark correction:
- Where I am sending it:
- What may be shared, by whom, under which licences:

## Where a verified improvement goes
- Technique improvement: A change to a kata step or technique that you reproduced and can show evidence for. Worksheet: https://developerdojo.org/examples/sensei/kata-improvement.md
- Benchmark correction: A dated benchmark or evidence claim on this site that your own reproduced run shows is wrong or out of date. Worksheet: https://developerdojo.org/examples/sensei/benchmark-correction.md

Do not put credentials or information you cannot share into an AI service or public repository. This document does not approve work or award a certificate.
