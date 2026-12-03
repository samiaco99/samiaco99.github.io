# Content review — 3 December 2026

## Authority and decisions

Professional facts come from the supplied Samuele Iacono QA CV, supplemented by the user's explicit context. The attached brief describes the requested website; it is not evidence that a qualification or project feature exists. Public repositories supply technical project evidence. The reference portfolio supplies structural inspiration only.

No conflicting employer names, employment years, education dates or completed qualification years were found. The following differences and gaps were identified before finalizing content:

| Topic | Evidence and resolution |
| --- | --- |
| Professional title | CV headline says QA Automation Engineer; the Chiliz role is QA Engineer. User explicitly prefers the wider QA Engineer identity. The site uses QA Engineer and demonstrates automation through the work. |
| Six years | User and CV agree; employment starts in 2020. Keep this explicit claim rather than calculating exact tenure from years without months. |
| Chiliz timeline | 2022–present, QA Engineer; do not invent a separate promotion date for the transition into automation. Earlier role: Junior QA Engineer, Abstract srl, 2020–2022. |
| Public CV | Original includes a phone number and internal metrics. User explicitly selected a public version without those details. The original is not copied into the repository. Public CV uses Malta, professional email and supplied social links. |
| GenAI qualification | User says currently studying; not present in the CV. Label it ongoing, not completed. The brief's v1.1 is not independently verified, so the public label does not claim a syllabus version. |
| Verification links | Initially missing. User supplied two SkillsClub URLs; both were opened and matched to Samuele Iacono. Details below. |
| TAE naming | Credential page heading says “Test Automation Engineer”; its description, the CV and the user's brief say “Test Automation Engineering”. The card uses Engineering and links to the original verification page. Same CTAL-TAE v2.0 credential. |
| Portrait | Initially absent. User subsequently supplied their CV photo and requested design improvements. The hero now uses that photograph with responsive WebP output; no generated likeness or retouching. |
| Personal interests | Piano, philosophy, psychology and private Rogue Piano development come from the user's context. No source code, screenshots or public release are claimed. |
| Industry scope | Professional e-commerce, fintech and blockchain experience comes from the CV. iGaming is explicitly an independent domain study, not invented employment. |

## Verified qualifications

- **CTFL 4.0**: credential ID `25-CTFL 4-267349-12`, issued 29 September 2025, issuer displayed as Skillsclub iSQI. [Verification](https://app.skillsclub.com/credential/298604-16fc83c38ea287868ff4cd2eb2fb25a87cf560049d2f0f3dc3b5f2daf41f7644).
- **CTAL-TAE v2.0**: credential ID `26-CTAL-TAE v2-277272-12`, issued 11 May 2026, issuer displayed as Skillsclub iSQI. [Verification](https://app.skillsclub.com/credential/298318-59ed5c48b767ed8cfbd80a567649bd105f5ef68f3e3c5a10eccbba455889819b).

No certificate images were supplied. Cards use original typography and a generic check mark, not a recreated official badge. Credential IDs are public verification information, not authentication secrets.

## Repository evidence

| Project | Reviewed commit | Evidence used and limits |
| --- | --- | --- |
| Agentic QA Bench | `47a6c24c2df27eca7851d8821b16f6499d057caf` | README, published v0.2 Sonnet scorecard, scoring implementation and repository tree. 15/20 recall, 15/15 precision, 136.4 seconds, estimated $0.43 on 24 November 2026. One Sonnet and three Haiku runs are a small sample. Browser target and validated regression generation remain planned. Model names are those recorded in the artifacts. |
| E2E Automation Portfolio | `3944d0147121a6e70478e2486381584c5a37727d` | README, checkout-risk case study, workflow and source tree. Three browser engines are configured for scheduled/manual regression; mobile/visual are local. Configuration is not claimed as a fresh passing result. |
| Contract-Driven API Lab | `a0134a60f15291c3c0ea8b556a58260235313d47` | README, SQLite HTTP tests, schema/test tree. k6 figures are explicitly README-reported local baselines, not reproduced production capacity measurements. Schemathesis is advisory. |
| iGaming QA Lab | `b54e0ad4cd4b9111d95de840052370c3b1ab6060` | README, generated traceability matrix, domain/property-test tree and traceability generator. Odds, placement and settlement are implemented. Wallet, responsible gambling, casino, browser bet slip and performance scenarios remain planned. Mutation 83%→100% is attributed to the README, not a new portfolio-run measurement. The accumulator assumption remains disclosed. |
| API Automation / DummyJSON | `cf5b961b43b73380486d8f796e1ad37db655d5a1` | README, semantic validators and test tree. CRUD responses are simulated, not persisted. No invented pass rate or test total. |

The portfolio's own test evidence is generated independently of these repository claims. It begins as unavailable, becomes a clearly labelled local snapshot when validated locally, and is replaced by a provenance-bearing CI snapshot during deployment. Failed executions are never rewritten as success.

## Information architecture and visual decisions

Before implementation the structure was set as: introduction, about, expertise, certifications/education, professional timeline, selected work, QA Lab, approach, personal interests and contact. Five dedicated case-study pages carry the longer technical discussion. Recruiters can scan the homepage; technical reviewers can follow each decision to its source.

The design uses a cool neutral background, blue accent, readable self-hosted sans-serif text and serif display headings. Section numbering follows the user's brief. The reference site's source, biography, identity and illustrations were not copied. The personal section is intentionally small.

## Portrait design update

The user's supplied portrait replaces the opening notebook illustration. Project studies use wider editorial rows with concise architecture summaries, while the benchmark retains its featured evidence panel. The user would like to include their Bach Prelude in C major performance once they provide the file or URL. No player or performance link is published until that asset is supplied; the planned placement is in Beyond QA, with visitor-controlled playback and no autoplay.
