
# MindBloom — Content Document

## 1. Overview

- **Project name:** MindBloom
- **One-line vision:** A mobile application combining AI-driven gamified cognitive screening with actuarial risk scoring to provide preliminary dementia risk assessment for Thai elderly aged 60+.
- **Pillar:** 🏥 Health & Aging Society
- **Owner:** PAVIDA (Team Lead) — 5-person team (1 Actuarial Science + 4 Digital Science & Technology), 3rd-year university students [source: participant]
- **Date:** 2026-10-26
- **Status:** 🟢 Approved for Submission — passed Assumption Confirmation Gate (10/10) and Product Lead Reviewer Pass (Completeness ✅, Consistency ✅, Traceability ✅, Feasibility Alignment ✅) [source: Stage 7]
- **Project type:** Greenfield POC [source: Stage 1]

---

## 2. Problem Statement

### Participant's Framing (Verbatim)

> "ปัญหา คือ การตรวจพบภาวะสมองเสื่อมที่ล่าช้าในผู้สูงอายุไทย ประเทศไทยเข้าสู่ "สังคมสูงอายุ" อย่างเต็มตัว — ประชากรมากกว่า 20% มีอายุ 60 ปีขึ้นไป ในจำนวนนี้ ~10% มีความเสี่ยงต่อภาวะสมองเสื่อม แต่มากกว่า 60% ไม่ได้รับการวินิจฉัยจนกว่าจะอยู่ในระยะกลาง-ปลาย เพราะ (1) ไม่มีเครื่องมือคัดกรองที่เข้าถึงง่ายนอกโรงพยาบาล (2) ครอบครัวไม่ทราบสัญญาณเตือนเริ่มต้น (3) ยังไม่มีแอปภาษาไทยที่ออกแบบเฉพาะสำหรับผู้สูงอายุ" [source: participant]

### Structured Problem Statement

Thailand has fully entered an "aged society" with more than 20% of its population aged 60 and above [source: participant]. Approximately 10% of this elderly population is at risk of dementia, yet more than 60% are not diagnosed until mid-to-late stages [source: participant]. Three root causes drive this late detection:

1. **No accessible screening tools outside hospitals** — Clinical instruments (MMSE, MoCA, Mini-Cog) require trained clinicians to administer and are not available for routine self-screening [source: participant, web research — Stage 2]
2. **Families do not recognize early warning signs** — Cognitive decline is gradual and often mistaken for normal aging; by the time behavioral changes become obvious (getting lost, repeating conversations), the condition is typically mid-to-late stage [source: participant]
3. **No Thai-language app designed for elderly users** — Existing cognitive screening tools in Thailand are either academic research prototypes not deployed as consumer products, or clinical instruments that require hospital visits [source: participant, web research — JMIR Human Factors 2026 confirms "accessible web-based cognitive tools remain limited" in Thailand]

This late detection causes Thai elderly to miss the **"Golden Window"** — the critical early-stage period when intervention (lifestyle changes, medication, cognitive training) is most effective at slowing progression and maintaining quality of life [source: participant].

### Current-State Customer Journey Pain Points

- **No routine screening mechanism** — Elderly go about daily life with no tool to flag subtle cognitive changes [source: participant]
- **Invisible onset** — Cognitive decline develops gradually over years without any observable event [source: participant]
- **Family recognition comes too late** — Families notice problems only when behavioral changes become severe [source: participant]
- **Late hospital diagnosis** — By the time a clinical assessment occurs, over 60% of cases are mid-to-late stage [source: participant]
- **Golden Window missed** — Early intervention opportunities are lost, leading to higher care costs and worse outcomes [source: participant]

---

## 3. Solution Summary

**MindBloom** is a mobile application that transforms dementia risk screening from a one-time clinical event into an engaging daily activity. It is the first solution to combine **AI-driven gamified cognitive assessment** with **actuarial risk scoring** — creating a dual-signal composite risk score that no competitor offers globally [source: participant, Stage 2 competitive analysis].

### Core Concept

MindBloom reimagines cognitive screening as a set of fun, culturally appropriate brain games that Thai elderly play daily on their smartphones. Behind the engaging interface, an actuarial engine combines game performance with demographic and health risk factors to produce a personalized dementia risk score [source: participant].

### How It Works

1. **Elderly user plays 3 brain games daily** (~3.25 minutes total): Memory (จำภาพ), Sequence (เรียงลำดับ), Reaction Time (ตอบเร็ว) [source: participant]
2. **Actuarial Risk Score Engine** calculates a composite risk score using a Weighted Scoring Formula that integrates: age & gender, family history, game score trends, underlying conditions [source: participant]
3. **Three-tier risk classification**: 🟢 Low (0–30%), 🟡 Medium (31–60%), 🔴 High (61–100%) — each with personalized Thai-language recommendations [source: participant]
4. **Family Dashboard** provides real-time monitoring with automated alerts when scores decline 3 consecutive sessions, risk level changes to High, or no activity for 7 days [source: participant]
5. **Longitudinal tracking** detects gradual cognitive decline over weeks and months — shifting from one-time screening to continuous monitoring [source: participant]

### Unique Value Proposition

MindBloom is the only solution that combines:
- **Actuarial science** (population-level risk quantification) with **AI cognitive screening** (individual-level cognitive measurement) — a dual-signal approach validated by research precedent (ZeBRA model predicts dementia up to a decade before diagnosis using routine health data) [source: web research — Stage 2]
- **Thai-language, elderly-friendly UI** with culturally appropriate content (Thai symbols, large text ≥18pt, voice guidance) [source: participant]
- **Family caregiver ecosystem** enabling remote monitoring and proactive intervention [source: participant]
- **Gamified engagement** that transforms a frightening medical concept into a fun daily habit [source: participant]

The participant's original framing: *"จุดเด่นที่สุดของ MindBloom คือ Dual-Signal Approach — ผสาน Actuarial Risk Score กับ AI Cognitive Score เป็นแอปเดียว ซึ่งไม่มีใครในตลาดทำได้"* [source: participant]

---

## 4. Confirmed Parameters

These decisions were locked during the workflow and approved in Stage 7:

| Parameter | Decision | Decided in | Source |
|---|---|---|---|
| Target user | Urban Thai elderly aged 60–75 with smartphones (Bangkok + major cities); digital familiarity sufficient for LINE/Facebook; family caregivers as secondary users | Step 0 | [source: participant] |
| Project type | Greenfield POC | Stage 1 | [source: participant] |
| Build vs Buy | Build custom — unique differentiation (actuarial + AI + Thai elderly UX + family dashboard) does not exist in any available product | Stage 2 | [source: Stage 2 competitive analysis] |
| Assessment time | ≤4 minutes for full assessment (3 games + score calculation) — matching global benchmarks (Neurotrack 3 min, Linus Health <4 min) | Stage 3 | [source: web research — Stage 2] |
| Risk scoring model | Weighted Scoring Formula using published coefficients (MMSE, MoCA, Lancet Commission 2020, Thai Dept of Health statistics) — designed by actuarial team member | Step 0 | [source: participant] |
| Risk tiers | 🟢 Low (0–30%), 🟡 Medium (31–60%), 🔴 High (61–100%) | Step 0 | [source: participant] |
| Positioning | Screening tool only — explicitly NOT a diagnostic device; disclaimer on every result screen | Stage 3, Stage 4 | [source: participant, Stage 3 constraint C8] |
| Data processing | Domestic only (Thailand-based servers) — PDPA compliance | Stage 3 | [source: web research — Stage 2, Stage 3 constraint C1] |
| Tech stack | Flutter (mobile), Python FastAPI (backend), PostgreSQL + Firebase (DB), custom Python actuarial engine, AWS/GCP Asia Pacific (cloud) | Stage 4 | [source: Stage 4] |
| POC budget | <55,000 THB | Stage 3 | [source: Stage 3] |
| POC timeline | 8–12 weeks | Stage 3 | [source: Stage 3] |
| Success metrics (12-month) | 500–1,000 users, >70% accuracy, economic impact analysis complete, public health integration readiness | Step 0 | [source: participant] |
| Stages completed | 0, 1, 2, 3, 4, 6, 7; Stage 5 skipped (POC auto-skip) | Stage 7 | [source: Stage 7 reviewer pass] |

---

## 5. Competitive Landscape

### Local Thai Competitors

No consumer-facing cognitive screening mobile app exists in Thailand [source: web research — JMIR Human Factors 2026 confirms "accessible web-based cognitive tools remain limited"]. Existing Thai tools are exclusively academic prototypes or clinical instruments:

| Competitor / Tool | Type | Accuracy | Limitation |
|---|---|---|---|
| App-Based Cognitive Screening Test for Older Thai Adults (academic) | Validated research app | Sensitivity 87.1%, Specificity 70% (MCI); Sensitivity 93.8%, Specificity 82.9% (dementia) | Research prototype, not consumer-facing; no gamification; no family dashboard; no longitudinal tracking [source: web research — PubMed 2025] |
| Web-Based Self-Administered Screening Tool for Dementia in Thai Older Adults (academic) | Validated web tool | Validated (peer-reviewed) | Web-only, not mobile-native; no actuarial model; academic prototype [source: web research — PMC 2026] |
| Web-Based Application for Cognitive and Functional Assessments (JMIR 2026) | Research prototype | Under validation | Limited to web; no consumer deployment [source: web research — JMIR Human Factors 2026] |
| Siriraj Healthy Brain Test / ACST | Academic prototype | AUC 0.84 (Siriraj) | No commercial deployment [source: web research — Stage 2] |
| MMSE / MoCA / Mini-Cog | Paper-based clinical screening | MMSE well-established; MoCA sensitivity ~90%, specificity ~87% for MCI | Require trained clinician; not accessible outside hospitals; no digital tracking [source: web research — clinical literature] |

### Global Competitors

| Competitor | Country | Key Features | Accuracy | Business Model | Funding | Key Limitation vs MindBloom |
|---|---|---|---|---|---|---|
| BrainCheck | USA | FDA Class II digital cognitive assessment; 30+ clinical tools; EHR integration | ROC AUC 0.82–0.93; Sensitivity 92%, Specificity 74% | B2B SaaS (CPT codes 96138, 96132); Medicare reimbursable | $58.15M total (Series C, Feb 2026) | Clinical/provider-focused, not consumer; English-only; no actuarial model; no family dashboard [source: web research — BrainCheck/CBInsights] |
| Linus Health | USA | Digital cognitive assessment; AI-driven brain health; digital biomarkers | FDA-cleared; peer-reviewed | B2B — healthcare systems | Significant VC | Clinical-grade, provider-facing; no Thai; no actuarial integration [source: web research — Stage 2] |
| Cogniciti | Canada | Online brain health assessment; programs and workshops | Validated (Baycrest) | B2C freemium | $0.73M (incubator, 2016) | Web-only; no mobile app; no actuarial model; no Thai [source: web research — CBInsights] |
| CogniFit | Israel | Brain training games; cognitive assessment; personalized training | Scientifically validated | B2C freemium + B2B | Established | Closest to gamification but not screening-focused; no Thai; no actuarial model [source: web research — Stage 2] |
| Altoida | Switzerland/USA | AR-based cognitive assessment; predictive AI for Alzheimer's | FDA Breakthrough Device; predicts conversion up to 6 years ahead | B2B — pharma, research | Significant VC | Highly clinical; research/pharma focused; not consumer-friendly; no Thai [source: web research — Stage 2] |

### Market Gap

No solution globally combines actuarial risk scoring + AI cognitive screening + Thai elderly UX + family dashboard [source: Stage 2 competitive analysis synthesis; the claim that absolutely no such product exists anywhere is participant inference supported by competitive review — tagged as [source: assumption] for the absolute claim].

### Market Size

- Thailand health and wellness market: USD 39.1 billion (2025) → USD 52.0 billion by 2034, CAGR 3.39% [source: web research — IMARC Group 2026]
- Thai population aged 60+: ~13 million (20% of ~65M population); projected >30% by 2031 [source: web research — ERIA research, Frontiers in Digital Health 2026]
- Dementia risk population (~10% of 60+): ~1.3 million [source: participant — cited 10% risk rate]
- Urban elderly with smartphones (initial addressable market): estimated 3–5 million [source: assumption]
- POC target (12 months): 500–1,000 users [source: participant]

### Regulatory Landscape

- **PDPA** (Personal Data Protection Act): Fully enforceable since June 1, 2022; health data classified as "sensitive personal data" requiring explicit, granular, logged consent; National Health Act Section 7 requires health data confidentiality [source: web research — Norton Rose Fulbright, CookieInformation, Global Law Experts 2025]
- **Thai FDA (อย.)**: SaMD guidance issued May 2024; all SaMD currently categorized as General Medical Devices; medical device licenses valid 5 years; expedited NCD device registration pathway available [source: web research — Stage 2]
- **AI Governance**: Thailand's framework is ethics-based; dedicated AI governance law anticipated but not yet enacted; proactive engagement with Thai FDA AI consultations recommended [source: web research — Stage 2]

---

## 6. Feasibility Assessment

### Summary Ratings

| Dimension | Rating | Confidence |
|---|---|---|
| Technical Feasibility | ⚡ CONDITIONAL GO | Medium-High |
| Resource & Capability | ⚡ CONDITIONAL GO | Medium |
| Timeline | ✅ GO (POC scope) | High |
| Budget / Cost | ⚡ CONDITIONAL GO | Medium |
| **Overall** | **⚡ CONDITIONAL GO** | **Medium** |

[source: Stage 3]

### Technical Feasibility — CONDITIONAL GO (Medium-High)

- AI Cognitive Screening Engine: Feasible — validated Thai instruments exist (TMSE sensitivity 92.0%, MoCA-Thai validated, Siriraj Healthy Brain Test AUC 0.84) [source: web research — Stage 2]
- Actuarial Risk Scoring Module: Feasible — scientific precedent from ZeBRA model (predicts dementia up to a decade ahead using routine EHR data); requires Thai-calibrated model [source: web research — Stage 2]
- Dual-Signal Integration: Feasible with R&D — novel IP, unproven; requires clinical validation that composite score outperforms either signal alone [source: assumption]
- Mobile App: Feasible (High confidence) — standard mobile development; Flutter cross-platform [source: Stage 3]
- Thai NLP: Feasible with effort (Medium) — Thai NLP ecosystem less mature than English; mitigated by prioritizing non-verbal cognitive tasks in MVP [source: Stage 3]

### Resource & Capability — CONDITIONAL GO (Medium)

- 5-person student team covers actuarial + technical skills for POC [source: participant]
- **Critical gap:** No clinical advisor on team — must secure through academic partnership [source: Stage 3]
- Additional gaps: UX design for elderly, Thai language data for actuarial calibration, regulatory navigation [source: Stage 3]

### Timeline — GO for POC (High)

- POC achievable in 8–12 weeks with current team [source: Stage 3]
- Full MVP: 12–18 months; commercial scale: 18–24 months [source: Stage 3]

### Budget — CONDITIONAL GO (Medium)

- POC estimate: 20,000–55,000 THB (affordable for student team) [source: Stage 3]
- MVP estimate: 1,050,000–2,950,000 THB (requires external funding) [source: Stage 3]

### Constraint Register

| # | Constraint | Type |
|---|---|---|
| C1 | PDPA: Health data = Sensitive Personal Data; domestic processing mandatory | Regulatory (Hard) |
| C2 | Thai FDA SaMD registration required before commercial deployment | Regulatory (Hard) |
| C3 | Clinical validation required before diagnostic claims | Clinical (Hard) |
| C4 | Digital literacy significantly lower among 70+, women, lower education, rural | User (Hard) |
| C5 | Assessment time ≤4 minutes (global benchmark) | Product (Soft) |
| C6 | Actuarial model must use Thai population data, not Western datasets | Data (Hard) |
| C7 | AI governance framework evolving; dedicated law anticipated but not enacted | Regulatory (Soft) |
| C8 | Screening only — no diagnosis; all messaging must reflect this | Clinical (Hard) |

[source: Stage 3]

---

## 7. Screens & Flows

### User Flows

**Flow 1: First-Time Elderly User — Onboarding → Assessment → Risk Score**

The elderly user opens MindBloom for the first time and sees a Thai-language Welcome Screen with the MindBloom logo (🧠🌸), app name in large purple text, and tagline "ดูแลสมอง ดูแลอนาคต". Two large buttons are presented: "🎮 เริ่มต้นใช้งาน" (Start — primary purple button) and "👨‍👩‍👧 เข้าสู่ระบบครอบครัว" (Family Login — secondary light purple button). A screening disclaimer is visible at the bottom: "⚠️ เครื่องมือคัดกรองเบื้องต้น ไม่ใช่การวินิจฉัยทางการแพทย์" [source: participant, Stage 4 P0-8].

After tapping Start, the user proceeds to a PDPA Consent screen requiring explicit acceptance before any data collection. Next is a 3-step Health Profile Setup wizard where family members can assist ("ครอบครัวช่วยกรอกได้"). The wizard collects: age (number input), gender (2-option selector: หญิง/ชาย), family history of dementia (3-option: มี/ไม่มี/ไม่ทราบ), and underlying conditions (multi-select: เบาหวาน, ความดัน, หัวใจ, ไม่มี). All inputs are tap-to-select to minimize typing [source: participant].

The user then receives a brief voice-guided Game Tutorial before playing 3 brain games sequentially (total ≤4 minutes). After completing all games, the Actuarial Risk Score Engine calculates a composite score in <2 seconds. The Risk Score Result screen displays a large color-coded circle showing the percentage (e.g., "42%") and Thai label (e.g., "ปานกลาง"), with a risk badge and 3 personalized Thai-language recommendations. The result branches by risk level: 🟢 Low → brain-stimulating activities + next assessment date; 🟡 Medium → lifestyle tips + suggest doctor visit within 3 months; 🔴 High → urgent doctor referral + automatic family caregiver alert [source: participant].

**Flow 2: Returning Elderly User — Daily Brain Game Session**

The returning user opens MindBloom and sees a Home Dashboard showing today's date, last score, current risk level, streak count, and a prominent "Play Now" button. The user selects a game from the Game Selection screen, which displays 4 game cards (Memory, Sequence, Reaction Time, plus locked Storytelling for P1) each showing an emoji icon, Thai name, brief description, estimated time (~1 min), and play status. After playing, the score and streak are updated immediately with encouraging Thai-language feedback. The trend chart is updated with the new data point. If the risk score changes materially, the new level is displayed with updated recommendations. If scores decline 3 consecutive sessions, an alert is sent to the linked family caregiver. Otherwise, the user sees "สุดยอดค่ะ! เจอกันพรุ่งนี้นะคะ" [source: participant].

**Flow 3: Family Caregiver — Monitor & Respond**

The family caregiver opens MindBloom in Caregiver Mode and links to the elderly user's account (requiring explicit consent from the elderly user per PDPA). The Family Dashboard displays: elderly user's name/avatar (e.g., "👵 คุณแม่สมศรี"), last activity date/time, current risk badge, a 7-day bar chart showing daily game scores (bars color-coded green→yellow→red indicating decline trend), and an alert section. Three alert types trigger notifications: (a) game scores declined 3 consecutive sessions, (b) risk level changed to High, (c) no game activity for 7+ days. The dashboard provides direct action buttons including "📞 โทรหาคุณแม่" (Call Mom) for immediate response [source: participant].

### Key Screens

**Screen 1: Welcome Screen** — Centered vertical layout. MindBloom logo (🧠🌸) at top, app name "MindBloom" in large purple text (#6c5ce7), Thai tagline "ดูแลสมอง ดูแลอนาคต" below. Two full-width CTA buttons: primary purple "🎮 เริ่มต้นใช้งาน" and secondary light purple "👨‍👩‍👧 เข้าสู่ระบบครอบครัว". Screening disclaimer in yellow banner at bottom. Font size ≥18pt for all buttons; warm, non-clinical aesthetic [source: Stage 4 P0-8, Stage 6].

**Screen 2: Health Profile Setup** — Step wizard layout (1/3, 2/3, 3/3) with progress indicator. Large form fields with tap-to-select inputs. Sub-header "ครอบครัวช่วยกรอกได้". Age as number input, gender as 2-option selector, family history as 3-option selector (มี/ไม่มี/ไม่ทราบ), underlying conditions as multi-select checkboxes. Each step has a large "ถัดไป →" button. Minimum tap target 48px; Thai labels only; voice readback option available [source: participant, Stage 6].

**Screen 3: Game Selection** — Vertical card list with bottom navigation bar (4 tabs: เกม, คะแนน, กิจกรรม, โปรไฟล์). Four game cards each showing emoji icon (🖼️/🔢/⚡/📖), Thai game name, brief description, estimated time (~1 min), and status indicator (✅ played / 🔵 play now / ⬜ not played / 🔒 coming soon). Storytelling game shown as locked/coming soon (P1 feature). Each card is a full-width tap target with purple highlight on active game [source: Stage 4, Stage 6].

**Screen 4: Memory Game (จำภาพ) — In-Game** — Game header showing adaptive difficulty indicator ("🟡 ระดับกลาง") and countdown timer. Progress bar below header. Thai instruction text "แตะการ์ดเพื่อเปิด แล้วจับคู่ภาพเหมือนกัน". 3×3 card grid with culturally relevant Thai icons (🌺 lotus, 🐘 elephant, 🍚 rice). Cards have two states: hidden (solid purple) and revealed (light purple with icon). Real-time stats row showing pairs matched, taps count, and star rating. Audio guidance button at bottom "🔊 แตะเพื่อเปิดเสียงแนะนำ". Cards ≥60px; high contrast between revealed/hidden states [source: participant, Stage 6].

**Screen 5: Risk Score Result** — Centered result display. Large circular score indicator (120px diameter) with gradient background matching risk level (green/yellow/red), showing percentage in large monospace font (≥32pt) and Thai label. Risk badge below circle (e.g., "🟡 ความเสี่ยงปานกลาง 31-60%"). Three personalized recommendation cards with left purple border. Screening disclaimer in yellow banner: "⚠️ ผลนี้เป็นการคัดกรองเบื้องต้น ไม่ใช่การวินิจฉัย กรุณาปรึกษาแพทย์". Share button "📤 แชร์กับครอบครัว" at bottom [source: participant, Stage 4 P0-7, P0-8, Stage 6].

**Screen 6: Family Dashboard** — Elder info card at top with avatar (👵), name ("คุณแม่สมศรี"), last activity time, current risk badge. 7-day bar chart below showing daily game scores with color-coded bars (green=good, yellow=declining, red=concern) and Thai day labels (จ./อ./พ./พฤ./ศ./ส./อา.). Alert section with timestamped alert cards in red-tinted background (e.g., "⚠️ คะแนนลดลง 3 ครั้งติดต่อกัน"). Action button "📞 โทรหาคุณแม่" and "🏥 นัดพบแพทย์" for immediate response. Clear visual trend without need to read numbers; prominent alert styling [source: participant, Stage 6].

### Design Principles

1. **Thai First, Always** — All UI text in Thai; Thai cultural symbols in games (lotus, elephant, temple); Thai number formatting; Thai voice guidance [source: participant]
2. **Big & Simple** — Minimum font size 18pt; minimum tap target 48px; maximum 2 taps to any core feature; high contrast WCAG AA minimum [source: participant]
3. **Voice as a Guide, Not a Gate** — Optional voice narration for instructions and results; all information also presented visually [source: participant]
4. **Joy, Not Anxiety** — Warm purple/green color palette; encouraging language ("สุดยอดค่ะ!"); streak rewards; results framed as "brain health check" not "dementia test"; 🌸 bloom metaphor [source: participant]
5. **Family-Assisted Onboarding** — Onboarding labeled "ครอบครัวช่วยกรอกได้"; separate caregiver login; QR code pairing [source: participant]
6. **Transparency Over Accuracy Theater** — Disclaimer on every result screen; risk scores shown as ranges; clear "ปรึกษาแพทย์" call-to-action at every risk level [source: Stage 4 P0-8, Stage 3 constraint C8]
7. **Proactive, Not Reactive** — Longitudinal tracking as default view; trend visualization prioritized over single-point scores; automated alerts triggered by patterns [source: participant]

---

## 8. Architecture / How It Works

### Dual-Signal Model

MindBloom's core innovation is the integration of two independent signal sources into a single composite risk score [source: participant]:

**Signal 1 — AI Cognitive Screening** measures real-time cognitive performance through 3 gamified tasks:
- Memory Game (จำภาพ): Tests short-term memory via image/pattern recall with adaptive difficulty (3 levels)
- Sequence Game (เรียงลำดับ): Tests executive function via sequential ordering with adaptive difficulty
- Reaction Time Game (ตอบเร็ว): Tests processing speed via timed responses with adaptive difficulty

Each game produces a normalized score. The AI component applies adaptive difficulty algorithms that adjust based on historical performance, ensuring the assessment remains sensitive to changes across the full cognitive spectrum [source: participant].

**Signal 2 — Actuarial Risk Scoring** quantifies population-level risk factors:
- Age & gender (demographic risk)
- Family history of dementia (genetic risk)
- Underlying conditions: diabetes, hypertension, cardiovascular disease (comorbidity risk)
- Game score trends over time (behavioral risk)

The actuarial model uses a Weighted Scoring Formula designed by the team's actuarial science member, referencing published coefficients from MMSE, MoCA, Lancet Commission 2020, and Thai Department of Health statistics [source: participant]. The scientific precedent for this approach is the ZeBRA model, which demonstrated that routine health data can predict dementia up to a decade before clinical diagnosis [source: web research — Stage 2].

**Composite Score** combines both signals into a single 0–100% risk score, classified into three tiers with level-specific recommendations [source: participant].

### Technology Architecture (POC)

| Layer | Technology | Purpose |
|---|---|---|
| Mobile App | Flutter | Cross-platform (iOS + Android) with single codebase |
| Backend API | Python (FastAPI) | Lightweight API server; ML/statistics ecosystem for actuarial calculations |
| Database | PostgreSQL + Firebase | Structured data for health profiles; real-time sync for family dashboard |
| Actuarial Engine | Python (custom) | Weighted scoring formula using NumPy/SciPy |
| Cloud Hosting | AWS Asia Pacific (Singapore/Bangkok) or GCP | PDPA-compliant domestic data processing |
| Speech Analysis (P2) | OpenAI Whisper API | Thai speech transcription for linguistic analysis (nice-to-have) |

[source: Stage 4]

### Architecture Boundaries (POC)

- Standalone app — no integration with external health systems, insurance platforms, or hospital EHRs [source: Stage 4]
- Data stays on-device + domestic cloud — no cross-border data transfer [source: Stage 3 constraint C1]
- No ML model training — actuarial model uses pre-defined weights from published research [source: participant]
- API-only for speech (P2) — Whisper consumed as API; no custom NLP model development [source: participant — "ใช้การคำนวณทางสถิติพื้นฐาน ไม่ต้องสร้าง NLP Model เอง"]

---

## 9. Scope

### P0 — Must Have (Core POC)

| ID | Feature | Description |
|---|---|---|
| P0-1 | Gamified Brain Assessment — Memory Game (จำภาพ) | Image/pattern recall testing short-term memory; adaptive difficulty; Thai UI |
| P0-2 | Gamified Brain Assessment — Sequence Game (เรียงลำดับ) | Sequential ordering testing executive function; adaptive difficulty; Thai UI |
| P0-3 | Gamified Brain Assessment — Reaction Time Game (ตอบเร็ว) | Timed response testing processing speed; adaptive difficulty; Thai UI |
| P0-4 | Actuarial Risk Score Engine | Weighted Scoring Formula; 3-tier output: 🟢 Low (0–30%), 🟡 Medium (31–60%), 🔴 High (61–100%) |
| P0-5 | User Onboarding & Health Profile | Family-assisted setup collecting age, gender, family history, underlying conditions |
| P0-6 | Thai-Language Elderly-Friendly UI | Full Thai UI; ≥18pt fonts; high contrast; voice guidance; ≤2 taps to core features |
| P0-7 | Risk-Level Recommendations | Personalized recommendations per risk tier in Thai |
| P0-8 | Screening Disclaimer & Positioning | Disclaimer on every result screen; PDPA consent flow |

[source: participant, Stage 4]

### P1 — Should Have (Enhanced POC)

| ID | Feature |
|---|---|
| P1-1 | Gamified Brain Assessment — Storytelling Game (เล่าเรื่อง) |
| P1-2 | Family Dashboard (Basic) — scores, risk level, last activity |
| P1-3 | Alert System (Basic) — 3 rule-based notifications |
| P1-4 | Longitudinal Trend Tracking — score history with decline detection |
| P1-5 | Cost-Benefit Analysis Display — economic impact of early detection |

[source: participant, Stage 4]

### P2 — Could Have (Post-POC)

| ID | Feature |
|---|---|
| P2-1 | Speech Analysis Module (OpenAI Whisper API) |
| P2-2 | Brain-Stimulating Activity Library |
| P2-3 | Gamification Rewards System (streaks, badges) |

[source: participant, Stage 4]

### Explicit Out of Scope

1. MindBloom is NOT a medical diagnostic tool — screening only [source: participant]
2. Will NOT replace clinical assessment — complements professional evaluation [source: participant]
3. No real patient data in POC — synthetic data and expert review only [source: participant]
4. No cross-border data transfer — PDPA domestic processing [source: Stage 3 constraint C1]
5. No monetization in POC phase [source: assumption]
6. No rural deployment — urban smartphone users only [source: participant]
7. No clinical claims in marketing/UI [source: Stage 3 constraint C8]

---

## 10. Success Criteria

### Primary Metrics (12-month targets)

| # | Metric | Target | Measurement |
|---|---|---|---|
| SC-1 | User Adoption | 500–1,000 registered users | App analytics |
| SC-2 | Screening Accuracy | >70% sensitivity/specificity vs. gold-standard (MMSE/MoCA) | Clinical validation study (Phase 2) |
| SC-3 | Economic Impact Analysis | Completed actuarial cost-benefit model | Published analysis |
| SC-4 | Public Health Integration Readiness | Architecture ready; ≥1 partnership discussion initiated | Meeting documented; API spec drafted |

[source: participant]

### POC-Specific Metrics (8–12 weeks)

| # | Metric | Target |
|---|---|---|
| SC-P1 | Assessment Completion Rate | ≥80% of users who start complete the session |
| SC-P2 | Assessment Duration | ≤4 minutes for full 3-game assessment |
| SC-P3 | Elderly Usability Score | ≥70% of test users (60+) complete without assistance |
| SC-P4 | Risk Score Face Validity | Clinical advisor confirms formula is methodologically sound |
| SC-P5 | Dual-Signal Demonstration | Composite score demonstrably different from cognitive-only for ≥50% of test cases |
| SC-P6 | Technical Stability | No crash on Android 10+ and iOS 15+ |

[source: Stage 4]

---

## 11. Timeline

| Phase | Duration | Key Deliverables |
|---|---|---|
| Phase 1: POC / Hackathon Prototype | 8–12 weeks | 3 cognitive games, simplified actuarial risk questionnaire, Thai UI prototype, demo-grade composite score |
| Phase 2: Clinical Pilot | 6–9 months | Hospital partnership, 100–200 elderly participants, gold-standard validation, actuarial model refinement |
| Phase 3: MVP Launch | 12–18 months | Full dual-signal model, AIA integration pilot, Thai FDA NCD registration submission, PDPA-compliant architecture |
| Phase 4: Scale | 18–24 months | VHV distribution training, multi-insurer partnerships, longitudinal tracking features |

[source: Stage 3, Stage 4]

---

## 12. Key Risks & Mitigations

| ID | Risk | Probability | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Dual-signal model fails to outperform single-signal | Medium | High | Design validation study with head-to-head comparison; pivot to enhanced cognitive-only model if needed |
| R2 | Thai FDA classification changes (higher classification for AI screening) | Medium | High | Engage proactively with Thai FDA consultations; build documentation for multiple scenarios |
| R3 | AIA partnership fails to materialize | Medium | High | Develop parallel channels: Muang Thai Life, Thai Life Insurance, public health system; VHV network |
| R4 | Global competitor enters Thailand (BrainCheck, Linus Health) | Low-Medium | High | Speed as defense; first-mover + Thai language + actuarial integration = multi-dimensional moat |
| R5 | Low user adoption among elderly | Medium | Medium | VHV-assisted delivery; family proxy mode; iterative UX testing |
| R6 | Clinical validation takes longer than expected | Medium | Medium | Start IRB immediately; partner with hospital already doing elderly screening |
| R7 | Data quality issues for actuarial model calibration | Medium | Medium | Start with simplified risk factors; enrich later with real data |

[source: Stage 3]

---

## 13. Open Assumptions

All 10 assumptions were accepted by participant PAVIDA in the Stage 7 Assumption Confirmation Gate [source: Stage 7]:

| # | Assumption | Validation Method |
|---|---|---|
| A1 | Urban Thai elderly (60–75) with smartphones can complete a 3–4 min digital assessment with minimal assistance | User testing with ≥20 target demographic participants [source: Stage 1] |
| A2 | AIA Thailand would be interested in integrating dementia risk screening into AIA Vitality / AIA+ platform | Direct outreach to AIA Thailand innovation team [source: Stage 1] |
| A3 | Actuarial risk factors from Thai health data have meaningful predictive power for dementia risk | Statistical analysis of available Thai cohort data; reference ZeBRA methodology [source: Stage 1] |
| A4 | Thai FDA expedited NCD pathway applies to MindBloom's screening tool | Regulatory pre-submission consultation with Thai FDA [source: Stage 1] |
| A5 | A clinical partner (Siriraj/Chulalongkorn) will collaborate on validation study | University outreach via faculty advisor [source: Stage 1] |
| A6 | Composite actuarial + cognitive score achieves ≥80% sensitivity/specificity | Clinical validation study (Phase 2) [source: Stage 3] |
| A7 | Village health volunteers can be trained on MindBloom in ≤30 min | VHV training pilot study [source: Stage 1] |
| A8 | Whisper API transcribes Thai elderly speech with sufficient accuracy for linguistic analysis | Technical spike with Thai elderly speech samples [source: Stage 1] |
| A9 | Gamified assessment format increases engagement vs. traditional screening questionnaires for Thai elderly | A/B testing in user testing phase [source: Stage 4] |
| A10 | Family members will actively monitor the Family Dashboard and respond to alerts | Family caregiver interviews + usage analytics [source: Stage 4] |

---

## 14. Decision Log

| # | Decision | Rationale | Stage | Source |
|---|---|---|---|---|
| D-1 | Selected pillar: Health & Aging Society | Participant's choice based on team composition and personal interest | Step 0 | [source: participant] |
| D-2 | Project type: Greenfield POC | No existing codebase; novel concept requiring proof of feasibility | Stage 1 | [source: participant] |
| D-3 | Included stages: 0, 1, 2, 3, 4, 6, 7; Skipped: 5 (Team Formation) | POC auto-skip rule for Stage 5; team already described | Stage 1 | [source: participant — approved plan] |
| D-4 | Build custom (not buy/white-label) | Unique differentiation (actuarial + AI + Thai elderly UX + family dashboard) does not exist in any available product | Stage 2 | [source: Stage 2 competitive analysis] |
| D-5 | Use Whisper API for speech analysis (P2 only) | Avoids custom NLP model development; leverages existing API for nice-to-have feature | Stage 2 | [source: Stage 2 recommendation] |
| D-6 | Position as wellness/screening tool, not diagnostic | Minimizes regulatory burden for POC; aligns with Thai FDA SaMD pathway; avoids clinical liability | Stage 3 | [source: Stage 3 constraint C8] |
| D-7 | Prioritize non-verbal cognitive tasks over verbal for MVP | Thai NLP risk mitigation; non-verbal tasks (memory, sequence, reaction) are more technically feasible | Stage 3 | [source: Stage 3 technical feasibility] |
| D-8 | Tech stack: Flutter + Python FastAPI + PostgreSQL + Firebase + AWS/GCP | Cross-platform efficiency; ML ecosystem; PDPA-compliant cloud | Stage 4 | [source: Stage 4] |
| D-9 | Assessment time ≤4 minutes | Global benchmark matching (Neurotrack 3 min, Linus Health <4 min); elderly attention span consideration | Stage 3 | [source: web research — Stage 2] |
| D-10 | All 10 assumptions accepted | Participant confirmed all assumptions as acceptable risks for POC stage | Stage 7 | [source: participant] |

### Corrections Log

No corrections were recorded during this workflow. [source: Stage 7]

---

## 15. Go / No-Go

### Verdict: 🟢 GO (Conditional)

**Rationale:**

MindBloom is approved to proceed from Ideation to Inception with the following basis:

1. **Clear market gap** — No Thai-language, consumer-facing, gamified cognitive screening app with actuarial risk integration exists. Existing Thai tools are academic prototypes or clinical instruments. [source: Stage 2 — web research]
2. **Validated reference points** — Thai researchers have already demonstrated app-based cognitive screening with sensitivity 87.1% for MCI (PubMed 2025), establishing technical feasibility. MindBloom's >70% accuracy target is achievable. [source: web research — Stage 2]
3. **Unique and defensible differentiator** — The actuarial + AI dual-signal combination is novel globally; no competitor offers this integration. [source: Stage 2 competitive analysis]
4. **Realistic POC scope** — 8–12 weeks, <55,000 THB, 5-person student team; modest 500–1,000 user target achievable through elderly care centers and university networks. [source: Stage 3, participant]
5. **High human impact** — Addresses >60% of Thai elderly who miss the Golden Window for early dementia intervention. [source: participant]

**Conditions for proceeding to MVP (post-POC):**

1. Secure a clinical advisor/partner — single most critical dependency [source: Stage 3 — D1]
2. Obtain access to Thai population health data for actuarial model calibration [source: Stage 3 — D2]
3. Validate that elderly users can complete the digital assessment through real user testing [source: Stage 3 — A1]
4. Confirm Thai FDA NCD expedited pathway applies through pre-submission consultation [source: Stage 3 — D3]

**Strategic imperative:** The first-mover window in Thailand's unoccupied AI dementia screening market is MindBloom's strongest strategic asset — speed of execution is paramount. [source: Stage 2 analysis]

---

## 16. Evidence & Sources

### Web Research Sources (Stage 2)

| # | Source | Claim Supported |
|---|---|---|
| WR-1 | PubMed 2025 — "Validation of an Application-Based Cognitive Screening Test for Older Thai Adults" | Thai app-based screening: sensitivity 87.1% (MCI), 93.8% (dementia); specificity 70% (MCI), 82.9% (dementia) |
| WR-2 | JMIR Human Factors 2026 — "Web-Based Application for Cognitive and Functional Assessments in Dementia Screening" | "accessible web-based cognitive tools remain limited" in Thailand |
| WR-3 | PMC 2026 — "The Validation of a Web-Based Self-Administered Screening Tool for Dementia in Thai Older Adults" | Validated web-based screening tool exists but is academic only |
| WR-4 | BrainCheck.com / CBInsights | BrainCheck: $58.15M funding, Series C (Feb 2026), FDA Class II, ROC AUC 0.82–0.93, CPT codes 96138/96132 |
| WR-5 | CBInsights — Cogniciti profile | Cogniciti: $0.73M funding, incubator stage (2016), Toronto, web-based consumer tool |
| WR-6 | IMARC Group 2026 | Thailand health & wellness market: USD 39.1B (2025) → USD 52.0B by 2034, CAGR 3.39% |
| WR-7 | Frontiers in Digital Health 2026 | Thailand: 20% aged 60+ in 2022; digital divide between urban/rural for elderly digital health |
| WR-8 | ERIA Research | Thai elderly projected >30% by 2031 |
| WR-9 | Norton Rose Fulbright / CookieInformation / Termly 2026 | PDPA fully enforceable since June 1, 2022; health data = sensitive personal data; explicit consent required |
| WR-10 | Global Law Experts 2025 | National Health Act Section 7: personal health information must be kept confidential |
| WR-11 | Stage 2 Quick Research Report | ZeBRA model; Siriraj Healthy Brain Test (AUC 0.84); ACST; Thai FDA SaMD guidance (May 2024); AIA Thailand Vitality/AIA+; VHV digital skills training |

### Participant-Provided Claims

All problem framing, solution design, feature specifications, risk tier definitions, success metrics, and team composition information sourced directly from participant PAVIDA [source: participant].

### Assumptions (Unverified Claims)

| # | Claim | Tag |
|---|---|---|
| 1 | No solution globally combines actuarial risk scoring + AI cognitive screening + Thai elderly UX + family dashboard | [source: assumption] — supported by Stage 2 competitive review but absolute claim is unverifiable |
| 2 | Urban elderly with smartphones: estimated 3–5 million addressable | [source: assumption] — no primary data source for this estimate |
| 3 | Dual-signal integration outperforms single-signal | [source: assumption] — requires clinical validation |
| 4 | Thai FDA NCD expedited pathway applies to MindBloom | [source: assumption] — requires regulatory consultation |
| 5 | POC budget achievable under 55,000 THB | [source: assumption] — estimate based on open-source stack and cloud free tiers |
| 6 | A6 target of ≥80% sensitivity/specificity achievable | [source: assumption] — requires Phase 2 clinical validation |
