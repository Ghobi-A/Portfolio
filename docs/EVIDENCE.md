# Project evidence ledger

## Crestbound demo link — 31 December 2026

The Balance Lab's Streamlit address returned a 404, so the homepage now links to `https://ghobi-a.github.io/Crestbound-Duelists/balance-lab/`. That page runs the same `streamlit_app.py` in the visitor's browser. All five tabs were opened on the live page on 31 December.

## Recommender added and lead projects reordered — 22 December 2026

- **Steam recommender** (new, GA-RC-11). The quarterly changes were recomputed from `reports/recsys/study/rolling_test_results.csv` in `Demand-Intelligence`. The page compares the blend with a fixed 50/50 blend and with recent popularity. It leaves out the repository's +27% to +55% range, because the baseline behind it changes between quarters.
- **Privacy audit.** The headline figures (0.933, 0.944, 0.945) and the membership-attack summary were regenerated from committed outputs with `make_figures.py`.
- **Restaurant.** The mean (527.6 minutes), median (5.1 minutes) and 98% share come from `observed-aggregates.json` in this repository.
- **Image ML.** The 2.28× figure compares parallel Spark with one Python process, so the labels now say that. A process-pool comparison has been built but not measured.
- **Touchline.** The section said results were published and also withheld. It now matches the project's decision log: aggregates are published, raw data stay private, and there is no written permission from FotMob. All 76 tests passed on 22 December.
- **CV.** The published PDF was not changed.

## Differential privacy working paper — 4 December 2026

The dedicated case study uses the insurance evidence at [dp-insurance dd3817aa](https://github.com/Ghobi-A/dp-insurance/tree/dd3817aa30d190fd11cdd6aab8905213fb2761eb). The case study links to the independent working paper and distinguishes the five-seed predictions from the target-level membership results. Its four figures use aggregate data. The paper PDF and figure files match the research repository release files byte for byte. The older ACS census configuration-selection work is a separate study.

## Adaptive Signal check — 4 December 2026

The Adaptive Signal section and featured preview were checked against `Ghobi-A/adaptive-signal` main at `76411f5` (`docs/hf_development_results.md`, `docs/hf_model_ageing_results.md`). They match the source: 48 tickers, 311 sessions, 979,798 scored rows (primary panel), incremental trailing periodic in all three folds, 2025 H2 ΔR² −0.00107 [−0.00207, −0.00024], 2025 H2 periodic R² −0.00186 and incremental R² −0.00293, negative R² for every policy in every fold, and an oldest-minus-youngest ageing interval that includes zero. Preview bar widths are relative magnitudes only.

The section became GA-AS-12 on 30 December, because the recommender had taken 11. The figures were checked again that day and `adaptive-signal` main was still at `76411f5`.

## Touchline Dynamics check — 2 December 2026

The owner-authored Touchline section was checked against `football-managerial-dynamics` at `c791a65` (README and `docs/FINDINGS.md`). These match the source: 2.29 points a match, +12.7 points over shot-level expected, about +0.7 goals a match, chances conceded 1.32 → 1.15, +1.05 SD (p = 0.002), 1.45× central-box danger, 500 matches, and "no model beats the bookmaker". The featured-index preview uses only these figures, plus the page's own "about 1.5" expected points a match. The other repositories were rechecked and are unchanged since 1 December.

## Project refresh — 1 December 2026

Every project repository was re-read at its current `main` (shallow clones; repository documentation, not rerun experiments). Unchanged since the 22 October refresh: **KH4** (`15598b4`, README blob `86cce17…` as before) and **Big-Data** (`6ab7aeb`, README blob `a3e2099…` as before). **EdgeAuth** (`9d93a4b`) only adds a planning note for deferred demographic FAR research, so no claim changes.

- **Privacy audit** (`6589cf3`; findings blob `2854d19`). Added the 16 November prospectively frozen LiRA validation: 576 models with 16 targets per condition. The primary endpoint was not met: at DP-SGD ε ≈ 8, ΔAUC +0.0015 with 95% CI [−0.0022, +0.0052]. Both attacks detected small aggregate leakage at ε ≈ 8 and ε ≈ 2 (mean AUC about 0.53), within the formal guarantee, and low-FPR member identification was not shown. Also added: the 20 October statistical review's reading of the ladder "fail" as a low-power non-detection, and the 30 November preprint draft, which is not peer reviewed and not submitted. The original five-seed chart is unchanged.
- **Crestbound** (`c02fe1f`). Chapter One, vertical slice v0.1, is about 50 minutes: Greymere, Route 01 and its optional boss, Hollow Court, Civara and the class choice. The README states it is playable in the browser build, the Python party-battle engine is replayed event for event by Godot, and there are 500+ regression tests. The former open-PR note (#18, #21) was removed because PR state could not be rechecked from this session, and the Greymere expansion it described has since landed on `main`.
- **Creative Audio Lab** (`f3cba04`; decision blob `93e3edf`). Added the real-data experiment runner and the small causal Transformer melody baseline (four layers, width 192). The repository's own decision is "NOT PROMOTED": no rights-cleared corpus has been run, and no real-corpus or neural score exists.
- **Semantic Drift** (`2c47eec`). Added the exploratory stimulus-norming design: 20 candidate concepts and a 40-slot balanced incomplete-block design with frozen screening rules, plus the documented ethics route. Nothing has been launched and there is still no participant data.

## EdgeAuth — 28 November 2026

Source: [merged PR #3](https://github.com/Ghobi-A/Facial-Recognition-Smart-Lock/pull/3), merge `60938198f9f9ff43e49fd2c7fd584d03f1aac77b`, audited benchmark `fc16bed16f3e921702bb01476bcd73506c3268e1`. [Research paper](https://github.com/Ghobi-A/Facial-Recognition-Smart-Lock/blob/main/reports/research_paper.md), [tables](https://github.com/Ghobi-A/Facial-Recognition-Smart-Lock/blob/main/reports/tables.md) and [audit](https://github.com/Ghobi-A/Facial-Recognition-Smart-Lock/blob/main/reports/audit/AUDIT.md). The LFW figure displays attempt-level FRR at target FAR 0.1% and conditional 95% person-level bootstrap intervals. Ratios refer to same-group impostor comparisons under one calibrated policy, using estimated LFW ethnicity labels. CFP protocols share identities; the 5,781 count counts CFP once and is not deduplicated across unrelated datasets. The audit reports byte-identical clean-clone reproduction of all four result JSONs and tables. No Raspberry Pi numbers, operational PAD performance or independent ethnicity replication are claimed. No facial images or individual-level results are published on the portfolio. Research paper is an independent working paper, not peer reviewed.

## Published Power BI report — 25 November 2026

The owner enabled a public Power BI "Publish to web" embed for the UK Asia Grill case study on 20 October 2026 (commit `efc62a0`). It is configured in `projects/restaurant-analytics/powerbi-embed.js` and, on the homepage, `web/src/lib/powerbi.ts`. The report was loaded and read on 25 November 2026.

- **Pages.** It has four pages: Executive overview; Menu & customer demand; Kitchen operations; Payments & data quality. Each carries the banner "PRIVATE | Observed export: 53 orders | Mixed test/live status | Gross order value is not audited revenue".
- **Reconciliation.** The six Executive-overview cards match the observed SQL snapshot already published here: 53 orders, £1.03K gross order value, £19.47 average order value, £373.77 confirmed card value, 22.6% cancellation rate and 7.5% payment failure rate. DAX measures beyond those cards were not independently reconciled.
- **No personal or payment data.** No customer names, contact details, addresses or payment identifiers were found on any page. This rests on a text pattern scan and a visual review.
- **Order references are visible.** The Kitchen operations page has a "Kitchen exceptions" table that lists **four original order references** with their raw preparation minutes. The date, order-type and status slicers also allow narrowing to individual days. Both go further than the browser dashboard's aggregate-only publication rule.
- **Homepage embed.** The homepage figure is click-to-load, so no third-party request is made until a visitor asks. The owner reviewed the four order references and chose to keep them public. Both pages carry a disclaimer: a demonstration excerpt mixing test and live orders, with no customer personal details.

## Local restaurant AI integration — 25 October 2026

The `projects/restaurant-ai/` case study records a locally executed integration from PR #70's source snapshot `bd8aa1219f398ec9e6fc56fdf254db7dc9b5b06e`, extended on `codex/local-ai-poc`. Actual Qwen3 4B inference ran through Ollama 0.40.11 on an RTX 2070 with PostgreSQL 17.6, PostgREST 16.5 and Chromium. The captured run completed at 2026-10-25T16:12:46.832Z, took 6761 ms in the browser proof, used 945 input / 262 output tokens and recorded zero provider cost. The answer appeared in the browser and was persisted with status `completed`; order acknowledgement was unchanged. Zero synthetic Gateway requests and zero page errors were recorded. The 51 focused regression tests passed. App/contract/E2E typechecks and focused lint were checked separately.

The JSON and desktop/mobile PNGs are direct execution artifacts using synthetic records. No customer data or production credentials are included. A model-quality benchmark was not performed. The case study explicitly retains observed limitations: the small model can confuse staff transport with food delivery and assign an unhelpful uncertainty label. This is local integration evidence, not a public model endpoint, a restaurant outcome, Microsoft tenant validation or a production release.

## Motion and recruitment verification — 25 October 2026

The recruitment refresh below was adopted from Portfolio PR #7, with the visible introduction rewritten for this design. No new qualification, employment history or replacement CV is published. Source files were fetched read-only from public main branches; no experiments were rerun.

- KH4 `reports/ml/group_cv_report.md` blob `642e1a42a651375acfef6559357a40f59e1ab1de` and current README confirm the displayed preliminary PR-AUC, ranking lift, uncertainty, 200 labelled rows, 23 groups and source imbalance. Inner group validation and the separate repeated-holdout evaluation remain distinct.
- Privacy `docs/CASE_STUDY.md` blob `4630e3661372b555c9de3417e3804517306a04cd` confirms the proxy-feature and training-failure audit narrative. The original three-setting benchmark and its five-seed intervals are retained as that benchmark, not relabelled as the project's newer experiments. The headline now explicitly associates .933 with ε 0.49.
- Big-Data's current `benchmark_summary.csv` matches all eight local/Spark partition means and five repeats per configuration. The existing single-runner, input-throughput versus training-time distinction is retained.
- Current Crestbound README confirms the shared simulation/game data, six-class chassis and 100,000-battle suite configuration; this motion pass does not rerun that suite or promote open proposals into results.
- Midi's current `docs/EXPERIMENT_RESULTS.md` still marks real-corpus evaluation pending. The interactive path describes deterministic controls, note events and MIDI stems, separate from the n-gram baseline and neural ambitions.
- Restaurant's local observed aggregates reconcile to the existing 53-record snapshot through structural tests. PBIX engine/provenance warnings and synthetic demo separation remain explicit; no production access or reconciliation is newly claimed.

The introduction's decorative bars carry no labels or numeric meaning and are hidden from assistive technology. Selection animation never invents intermediate measurements.


## Recruitment evidence refresh — 22 October 2026

This section supersedes the historical status snapshots below only for the
projects rechecked here. No experiments were rerun. The new introduction routes
analytics readers to restaurant operations and DS readers to NLP evaluation;
the existing gallery, privacy chart and experimental-work separation remain.

Demand-intelligence main now contains the temporal/marketing implementation;
its own current documentation distinguishes preliminary NLP evaluation,
demo-only forecasting and synthetic MMM. PR #23 is merged, not pending.
The displayed word-and-character SVM results come from `reports/ml/group_cv_report.md`:
actionable PR-AUC 0.65 (group-bootstrap 95% 0.55–0.77), prevalence 0.30,
Lift@10% 2.5 (2.1–3.3), 200 labelled rows and 23 groups. This five-fold
out-of-fold view is distinct from the repeated 70/15/15 group holdouts.
197/200 labels are YouTube; one annotator, empty classes and development reuse
limit the result. No production lift or sales outcome is asserted.

Source blob identities: KH4 README `86cce17464bad392fc53238bb6f9e0434a5d5933`;
group-CV report `642e1a42a651375acfef6559357a40f59e1ab1de`;
cross-validation implementation `8297ffda26d9021816edb99b10a6245d3d01ad91`.
Privacy case-study blob `4630e3661372b555c9de3417e3804517306a04cd` supports
the proxy audit and failure-detection narrative; achieved epsilon still covers
prepared records, not raw-data preprocessing or research releases.

Restaurant source and Portfolio disagree about whether the supplied PBIX
contains observed or synthetic data. Its data provenance is therefore not
asserted as verified. Public observed aggregate tables, fictional demo CSVs and
the supplied native PBIX are separate evidence objects. Native rendering,
refresh and reconciliation remain unverified. No order-level source is added.

The new CV versions are supplied separately for owner verification of employment
and certifications. The existing public CV download is intentionally unchanged;
no unverified credentials are newly published in this change.

## Portfolio presentation update — 20 October 2026

The interactive privacy chart retains the three source observations: ε 0.49 / 2 / 6, mean prediction ROC-AUC .933 / .944 / .945 and their five-seed 95% t intervals. The smooth curve is monotone cubic interpolation between the measured means; it is a visual guide, not a new fitted predictive model. The pink envelope joins the displayed interval boundaries and does not establish uncertainty at unmeasured settings. The exact-value fallback remains available without JavaScript; a full 0–1 AUC axis can be selected.

Crestbound uses the user-provided 1701×925 Hollow Court battle image, received 20 October 2026 and converted to WebP without creative alteration. It is not independently verified as an engine capture and does not establish gameplay performance or acceptance-test outcomes. The decorative text clipping is generated visual material and asserts no source-document or experimental provenance. Asset provenance is retained beside the files.

Semantic Drift is sourced from the public repository README and draft protocol at `https://github.com/Ghobi-A/Semantic-Drift`. Its six-generation chains, three conditions, four editing edges and two human-only washout edges describe the protocol, not observations. No participants, outcome data, demonstrated effect or completed preregistration is claimed. Ethics, pilot and recruitment remain pending.

No public audio/MIDI demo file was found in the inspected Midi tree; the Audio Lab links the existing generation notebook and repository rather than claiming an audio sample. Existing project evidence and publication-status caveats below remain in force; this presentation work did not rerun the experiments.

Historical snapshot reviewed 9 September 2026; see the dated refresh above for current rechecked scope. Sources are repository documentation and PR metadata, not independently rerun project experiments. Only Portfolio was changed. Blackhorse Barber is deliberately excluded.

## Publication rule

Keep **implemented**, **measured**, **proposed in an open PR**, and **future experiment** separate. A merged infrastructure change does not establish a measured production outcome. Do not silently promote a PR's scope to a released feature when updating this page. Recheck the state and evidence together.

| Project | Current evidence | Intended / pending scope | Public source |
| --- | --- | --- | --- |
| Behavioural Demand Intelligence | 200 audited labels; 23 groups; preliminary group-CV PR-AUC 0.65 and Lift@10% 2.5; temporal/API/MMM code on main | Full-data forecasting, label expansion, independent annotation and a final untouched test set remain pending; synthetic MMM is a method demonstration | [README](https://github.com/Ghobi-A/kh4-demand-intel#readme), [merged PR #23](https://github.com/Ghobi-A/kh4-demand-intel/pull/23) |
| Distributed Image ML Pipeline | 3,670 flower images; single-runner local Spark preprocessing and five-repeat input benchmarks | Dataproc runtime/lifecycle work merged; genuine multi-worker scaling measurements pending | [README and results](https://github.com/Ghobi-A/Big-Data#readme) |
| Crestbound Duelists | Python simulation and Godot prototype; shared YAML/JSON data; stateful v2.2 evaluator | Open #18 targets longer 6–8-round fights; draft #21 expands Greymere while character animation/cohesion remain unfinished | [README](https://github.com/Ghobi-A/Crestbound-Duelists#readme), [#18](https://github.com/Ghobi-A/Crestbound-Duelists/pull/18), [#21](https://github.com/Ghobi-A/Crestbound-Duelists/pull/21) |
| Restaurant Ordering & Kitchen Operations | TanStack Start/TypeScript, Supabase, Stripe; server-authoritative order and payment architecture; public website | Automatic kitchen printing is an open, hardware-unverified proposal. Guest history is device-local; loyalty redemption disabled | [Public website](https://www.ukasiagrill.co.uk/); private source reviewed but not republished |
| Privacy–Utility and Fairness Audit | Five-seed DP-SGD benchmark, RDP accounting, task/proxy audit, supplementary attacks, subgroup analysis | No new measured outcome inferred from the existence of audit tooling | [README](https://github.com/Ghobi-A/dp-insurance#readme) |
| Creative Audio Lab | Deterministic MIDI generator, n-gram melody baseline, tokenisation, rights-aware local corpus pipeline | Real-corpus empirical comparison pending; neural work gated on baseline evidence | [README](https://github.com/Ghobi-A/Midi#readme), [experiment status](https://github.com/Ghobi-A/Midi/blob/main/docs/EXPERIMENT_RESULTS.md) |

## Source snapshots

README blob SHAs returned by GitHub during review (blob identity, not commit IDs):

- kh4-demand-intel: `87916e06ef9af810fdc2865811743fbcc97a2a78`
- Big-Data: `a3e20996bcba16c20d83cf3cf69b116e08b419b1`
- Crestbound-Duelists: `d70873418a6dfc856751c5747b0bfb5074bf324e`
- dp-insurance: `91fd45130d0c5e04a033afac2984f6d7b91e7a8c`
- Midi: `48857c4b376478701b655e2c0721be13963fa9cd`

Open PR heads at review:

- KH4 #23: `4b7ece77bc11e002cfaf949cc7862bfc953c44d8` (rechecked during the evidence/motion pass)
- Crestbound #18: `a33076ece1a3e4fe78f4816ec04fe2345a6b92b0`
- Crestbound draft #21: `14481c0147dfe3478c2791127a06d5f291413315`

## Visual derivations

- Hero: explicitly conceptual observations/fit/holdout illustration. No invented experimental series is implied.
- KH4: explanatory classification architecture. No fabricated trailer response, sentiment time series, causal lift, conversions or sales.
- Distributed pipeline: preprocessing 486.8 → 1,109.6 images/s (2.28×); input 2,179.1 → 9,978.1 samples/s (4.58×). The two panels have independent zero-based scales. Spark runs on one Actions runner. CNN epoch means 8.68 versus 8.54 seconds came from one seeded three-epoch run each, so input speedup is not labelled training speedup.
- Crestbound: shared-data architecture. Decorative matrix stands for matchup coverage, not fabricated win probabilities. The old separable payoff conclusion is not applied to v2.2 stateful combat.
- Restaurant: documented order lifecycle; no fabricated screenshots, traffic, revenue, transaction counts, printer acceptance or exactly-once physical-print claim. No private operational identifiers are included.
- Privacy: epsilon `.49`, `2`, `6` with mean AUC `.933`, `.944`, `.945`. Whiskers `.909–.957`, `.927–.960`, `.928–.961`; HGB reference `.953`. Five-seed 95% t intervals are not population uncertainty. `.933` is prediction AUC, **not attack AUC**. SVG axis has an explicitly disclosed truncated range. Accessible exact-value table is in the case study.
- Audio: scope progression rather than invented piano-roll output or unmeasured real-corpus performance. The default is rules; synthetic-bootstrap n-grams are not neural generation.

## Evidence / motion follow-up

Historical follow-up: the five README identities above and open-PR observations describe that earlier pass, not current status. The 22 October refresh supersedes KH4 #23's open status: its code is on main and the PR is merged. Forecasting still uses a demo-only, class-stratified 304-row extract; no model is recommended and no full-data or sales claim follows. Historical Crestbound PR states have not been rechecked in this recruitment pass. Restaurant diagrams retain their architectural scope.

Chart contract: the added partition plot asks how mean preprocessing throughput changes across the four tested partition categories. Eight measured rows, five runs per configuration, 3,670 images on one runner. Native SVG in the existing portfolio; ordered categorical x positions, zero-based 0–1,200 images/s y scale, rust solid Spark and sage dashed local baseline. Visible exact-value table provides a readable mobile/no-JS alternative. This shows local-mode partition scaling, never multi-worker scaling. Source: `Big-Data/reports/tables/benchmark_summary.csv`, blob `d4c12f145fee3b201ce3b966cc40cc74fd825a25`. Local means: 470.9964, 486.7626, 483.4392, 482.5676; Spark means: 446.8986, 806.8249, 1086.2015, 1109.5528. One decimal displayed; no significance claim. The source CSV retains standard deviations.

The added training comparison uses a zero-based shared bar scale: 8.68 s JPEG and 8.54 s TFRecord, from the README. These are three-epoch means from one seeded run per format. No general training-speedup conclusion is added. Other new visuals explain evaluation boundaries, stateful combat, trust boundaries, distinct audit questions and MIDI stages; they do not encode invented experimental observations.

## Links

Corrected the old Crestbound dashboard URL to `https://crestbound-balance-lab.streamlit.app/`, as documented by the repository. Creative Audio Lab now links to the existing Midi repository instead of claiming a repository is forthcoming. CV asset is unchanged and uses relative `/Portfolio/`-safe paths. External HTTP checks are separate from application acceptance tests; sleeping Streamlit apps or provider access restrictions must be reported as unverified, not treated as proof that an application is broken.

## 7 December 2026 refresh: KH4

KH4 now points to `Ghobi-A/kh4-demand-intel` (the `Demand-Intelligence` name was retired). Values re-read from that repository's `main`:

- Headline changed from a preliminary SVM ranking result to evaluation instability: average precision 0.653 (SVM) / 0.616 (rules) on original groups; 0.598 / 0.634 on near-duplicate-linked groups; paired SVM-minus-rules 95% interval −0.157 to +0.088 (`reports/ml/leakage_sensitivity/`).
- Review-queue counts use linked-group precision@20: rules 0.75, word+char SVM 0.72. The labelled sample was stratified on rule predictions.
- Event study (`docs/EVENT_STUDY_MEMO.md`): first-7-day actionable rate 7.2–7.7% (June, two videos) vs 2.9–4.6% (D23, three videos); mean VADER 0.114–0.142 vs 0.178–0.247; Google Trends 28-day excess 214 vs 209, peaks 100 vs 62. Rule-derived labels with unvalidated precision.
- Corpus: 22,159 deduplicated comments. Forecasting gate reported as blocked. Hosted dashboard confirmed publicly accessible on 7 December 2026 and linked from the site.
