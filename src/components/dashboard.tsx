import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Filter, Bookmark, BookmarkCheck } from "lucide-react";

/**
 * Patient Representative Product Dashboard
 * Palette:
 * - Primary: #4DB33D (hover #3FA037)
 * - Neutrals: #E8E7D5 (page bg), #C1BEBC (borders/dividers), #3F3E42 (text)
 */

// Define interfaces to match official dashboard structure
interface CareerData {
  _id: string;
  careerTitle: string;
  category: string;
  slug: string;
}

interface DashboardProps {
  slug: string;
}

// === SMALL REUSABLE UI ===
const Pill = ({ children }: { children: React.ReactNode }) => (
  <Badge
    variant="secondary"
    className="rounded-full px-3 py-1 text-xs bg-[#E8E7D5] text-[#3F3E42] border border-[#C1BEBC]"
  >
    {children}
  </Badge>
);

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1 text-sm text-[#3F3E42]">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

// === BRAND HEADER STYLES ===
const BrandHeader: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = "" }) => (
  <span className={`font-bold text-[#4DB33D] text-lg sm:text-xl ${className}`}>{children}</span>
);

// Add a reusable subheader style for field labels
const SubHeader: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = "" }) => (
  <span className={`font-semibold text-[#3F3E42] text-base ${className}`}>{children}</span>
);

// === DATA (paste/replace with your source or pass as props) ===
const DATA = {
  CareerOverview: {
    category: "Office and Administrative Support Occupations",
    generated: "2025-08-30 22:26:26",
    brief_overview:
      "Patient Representatives are the front door and first line of support for health systems and clinics. They greet and register patients, verify insurance, schedule and reschedule visits, collect copays, resolve access issues, and translate complex billing/benefits language into plain English. Their work ensures accurate data for downstream clinical and revenue-cycle workflows, reduces denials, and shapes the patient’s first impression—directly impacting satisfaction, throughput, and cash flow.",
    daily_workflow_highlights: [
      "Greet, register, and verify identities; capture demographics, consents, and HIPAA forms",
      "Check eligibility/benefits, estimate costs, collect copays, and set up payment plans",
      "Schedule, reschedule, and coordinate multi-visit appointments; manage waitlists and no-shows",
      "Navigate EHR, payer portals, and call systems; document every touchpoint accurately",
      "Triage inbound calls/messages; handle complaints, escalations, and service recovery",
      "Track pre-auth/referral requirements; follow up on missing documentation to prevent denials",
    ],
    context: [
      "Peak surges, late arrivals, language needs, and urgent add-ons create constant reprioritization.",
      "Frequent benefit and referral changes across insurers drive errors.",
      "KPIs (registration accuracy, POS collections, denials) drive performance.",
      "EHR + multiple payer portals + spreadsheets + phones + scanners.",
      "Minor mistakes (DOB, plan ID, coordination of benefits) cascade into claim denials.",
      "HIPAA, price transparency, and Good Faith Estimates add paperwork and risk.",
      "Patients are anxious about costs and delays; staff absorb frustration.",
      "Portals and self-scheduling adoption are uneven.",
    ],
    relevant_communities: [
      "r/medicalbilling",
      "r/medicaloffice",
      "r/epicsystems",
      "r/healthIT",
      "r/medicalcoding",
      "NAHAM (National Association of Healthcare Access Management)",
      "AAHAM (American Association of Healthcare Administrative Management)",
      "HFMA (Healthcare Financial Management Association)",
      "The Beryl Institute Community",
      "HIMSS Communities",
    ],
    most_common_unique_names: { primary: "Patient Representative" },
    archetype: {
      archetype_name: "The Calm-Faced Navigator",
      motivations: [
        "Help patients feel seen and informed",
        "Get it right the first time to avoid denials",
        "Keep the day flowing with fewer fire drills",
      ],
      frustrations: [
        "Jumping between portals and retyping the same data",
        "Unclear coverage rules and shifting pre-auth requirements",
        "Taking the brunt of billing confusion without tools or context",
      ],
      behaviors: [
        "Builds personal checklists, cheat-sheets, and macros",
        "Double-verifies eligibility when things ‘look off’",
        "De-escalates with empathetic scripts and steady tone",
      ],
      adoption_style: "early majority",
      loyalty_trigger:
        "Tools that reduce clicks, prevent errors, and handle 80% of routine verifications in-line with the EHR—without adding another login.",
      quote:
        "“I can handle tough conversations; what burns me out is hunting through five tabs just to tell a patient what they’ll owe.”",
    },
    tags_job_title_variations: [
      "Patient Representatives",
      "Patient Access Representative (PAR)",
      "Patient Services Representative (PSR)",
      "Patient Relations Representative",
      "Admissions/Registration Representative",
      "Patient Account Representative",
      "Patient Financial Counselor",
      "Scheduling Coordinator (Patient Access)",
      "Front Desk Coordinator (Healthcare)",
      "Guest Services Representative (Hospital)",
    ],
  },
  CustomerJourneyConsiderations: [
    {
      Stage: "Acquisition",
      WhatTheyValue: [
        "Out-of-the-box EHR/RCM connectivity (Epic, Cerner/Oracle, Meditech., FHIR R4: Patient, Coverage, Appointment., HL7 v2 ADT).",
        "Prior authorization/eligibility automation (X12 270/271, 278., Payer portals like Availity/NaviNet).",
        "Proven ROI on patient balance collection, AHT reduction, and FCR.",
        "Low IT lift: SSO (SAML/OIDC with Okta/Azure AD), BAA ready, SOC 2 Type II.",
      ],
      BarriersAndRisks: [
        "Lengthy InfoSec/vendor risk reviews.",
        "PHI handling scrutiny.",
        "Integration complexity with Rev Cycle tools (Waystar, Experian Health, Change Healthcare) and payer APIs.",
        "Change fatigue in Patient Access/Experience teams.",
        "Union considerations.",
        'Data-sharing agreements and “minimum necessary” concerns.',
      ],
      DesignImplication: [
        "Provide a sandbox + demo tenant mirroring Epic flows via FHIR mock + sample HL7 feeds.",
        "Publish security pack: SOC 2 report, BAA template, data flow diagrams, DPIA.",
        "Show 90-day pilot case studies with quantified Rev Cycle KPIs.",
        "Offer no-code connectors (Redox/Datica compatible) and IT-light deployment guides.",
      ],
    },
    {
      Stage: "Onboarding",
      WhatTheyValue: [
        "Rapid configuration of intake/prior auth/estimate workflows by site/service line.",
        "Role-based permissions and scripting tuned to payer/plan/LOB.",
        "Omnichannel patient comms with compliant templates (SMS/email/IVR) and language access.",
        "Clear training: job aids embedded in the UI.",
        "Minimal clicks.",
      ],
      BarriersAndRisks: [
        "EHR change tickets/approval queues.",
        "Environment moves (DEV→TEST→PROD).",
        "Mapping payer rules/forms and facility-specific charity policies.",
        "TCPA consent capture and preference migration from legacy CRM.",
        "ADA/1557 accessibility and interpreter scheduling workflows.",
      ],
      DesignImplication: [
        "Provide prebuilt “starter packs” per specialty (e.g., oncology PA, imaging estimates).",
        "Bulk-import payer rules.",
        "Wizard for charity/financial assistance scenarios.",
        "Consent management module with audit trails.",
        "Two-way SMS short code setup.",
        "Accessibility-first UI (WCAG 2.1 AA), interpreter vendor integrations (LanguageLine/Voyce).",
      ],
    },
    {
      Stage: "Adoption",
      WhatTheyValue: [
        "Single-pane-of-glass to avoid swivel-chair across payer portals.",
        "Reliable status tracking for PA and estimates with alerts/SLAs.",
        "Error-proof documentation (timestamped, immutable audit logs).",
        "Accurate price estimates with contracted rates and GFE support.",
      ],
      BarriersAndRisks: [
        "Payer API instability.",
        "Portal CAPTCHA/anti-bot roadblocks.",
        "Contracted rate data access.",
        "File formats (CSV/EDI) differences.",
        "Staff turnover.",
        "Need repeatable training and QA.",
        "Cross-team dependencies (clinicals from providers for PA packets).",
      ],
      DesignImplication: [
        "Hybrid automation: API-first, with supervised RPA fallbacks.",
        "Health checks & retries.",
        "Contract ingestion tools (S3/Blob intake, mapping to CPT/HCPCS).",
        "Variance monitoring.",
        "In-app microlearning, QA queues, and peer review.",
        "PA packet builder with clinical doc requests (FHIR DocumentReference), checklists by payer.",
      ],
    },
    {
      Stage: "Retention",
      WhatTheyValue: [
        "Continuous savings on denials, faster PA turnaround, higher patient collections.",
        "Reliability during outages (payer/vendor disruptions).",
        "Executive reporting aligned to Rev Cycle dashboards.",
        "Seamless scaling to new sites or service lines.",
      ],
      BarriersAndRisks: [
        "Vendor lock-in concerns.",
        "Desire for data export and open standards.",
        "Outage/business continuity risks.",
        "Single points of failure.",
        "Upstream system upgrades (Epic quarterly) breaking integrations.",
        "Evolving regulations (No Surprises Act, CMS PA API timelines).",
      ],
      DesignImplication: [
        "Contractual uptime SLAs + playbook.",
        "Multi-region, queuing, and offline work modes.",
        "Data portability (FHIR bulk export, EDI archives), customer-owned storage options.",
        "Versioned interface contracts.",
        "Pre-release testing with EHR upgrade calendars.",
        "Regulatory watch updates and auto-updated policy templates.",
      ],
    },
    {
      Stage: "Advocacy",
      WhatTheyValue: [
        "Peer validation from VP Revenue Cycle/Patient Access leaders.",
        "Benchmarking against similar hospitals/IDNs and specialties.",
        "Joint improvement plans tied to C-suite metrics.",
        "Vendor partnership on new payer rules rollouts.",
      ],
      BarriersAndRisks: [
        "Restrictions on public logos/case studies.",
        "PHI-safe storytelling.",
        "Legal approvals for co-marketing.",
        "Differences in payer mixes across regions.",
        "Competing priorities (EHR optimization projects).",
      ],
      DesignImplication: [
        "Offer anonymized benchmarks.",
        "Create reference council with COI framework.",
        "Co-author whitepapers on PA denials reduction/GFE compliance.",
        "Regional playbooks (Medicaid rules, dominant payers).",
        "Integrate with EHR enhancement roadmaps.",
        "Show additive value, not duplication.",
      ],
    },
  ],
  BusinessModelSuggestions: [
    { Model: "Subscription", WhenItFitsBest: [
      "Hospital/IDN wide deployment for Patient Access/Patient Experience teams",
      "Predictable usage across intake, estimates, PA, and balance outreach",
      "Need for continuous updates to payer rules and regulations",
    ], CategoryFit: [
      "Patient Representatives operate daily in steady volumes",
      "Seat or site based licensing aligns with staffing",
      "Enables ongoing delivery of payer changes, scripting, and training content",
      "Budgetable OPEX for Rev Cycle/Patient Experience leaders",
    ] },
    { Model: "Pay Per Use", WhenItFitsBest: [
      "High variance workflows: prior auth submissions, eligibility checks, automated estimate runs",
      "Community hospitals or outpatient centers with fluctuating volumes",
    ], CategoryFit: [
      "Ties cost to actual transaction load (e.g., $ per 270/271 check, per PA)",
      "Fits front line administrative tasks that are transactional",
      "Reduces barrier for smaller facilities",
      "Scales with volumes",
    ] },
    { Model: "Performance-based Contracting", WhenItFitsBest: [
      "Executives focused on measurable outcomes (denial reduction, DSO improvement, collection rate uplift)",
      "Confidence in data baselines and attribution",
    ], CategoryFit: [
      "Patient Representatives’ work is measurable (e.g., PA related denials, first contact resolution)",
      "Share upside when KPIs improve",
      "Aligns vendor incentives with operational outcomes",
      "Often paired with a base subscription to cover platform costs",
    ] },
    { Model: "Solution Provider", WhenItFitsBest: [
      "Customers seeking a single point of contact for intake→eligibility→estimate→PA→payment comms",
      "Desire to reduce vendor sprawl (multiple portals/tools)",
    ], CategoryFit: [
      "Patient Representatives benefit from a unified tool instead of swivel chairing",
      "Bundles training, content updates, and support with the core platform",
      "Simplifies procurement and improves accountability for outcomes",
    ] },
    { Model: "Integrator", WhenItFitsBest: [
      "Complex environments needing multiple connections (EHR, RCM, payer APIs, interpreter services, payments)",
      "IDNs consolidating workflows across facilities and states",
    ], CategoryFit: [
      "Patient Representatives rely on many systems",
      "Being the integration hub removes friction",
      "Offers resilience (API first with supervised RPA fallback) and standardized data (FHIR/EDI normalization)",
      "Creates stickiness via maintained interfaces and monitored workflows",
    ] },
  ],
  PricingStrategies: [
    {
      Strategy: "Subscription",
      Description: [
        "Recurring SaaS fee (per user/site or tiered platform)",
        "Includes updates, support, and rule content",
      ],
      BestFit: [
        "Hospital Patient Access teams with steady demand across eligibility, estimates, PA, and patient comms",
        "Pilot converts to an annual contract covering sites/departments",
      ],
      Pros: [
        "Predictable budgeting",
        "Bundles compliance and content updates",
        "Encourages adoption across teams",
        "Simpler procurement",
        "Supports roadmap continuity",
        "Supports integrations maintenance",
      ],
      Cons: [
        "Per-seat pricing may deter broad rollout",
        "Prefer site tiers",
        "Mitigate with site-based or role-based tiers",
        "Risk of underutilization",
        "Mitigate with QBRs and adoption playbooks",
      ],
    },
    {
      Strategy: "Enterprise Contracts",
      Description: [
        "Multi-year site/IDN licenses with SLAs, data residency, and premium support",
        "May include custom integrations",
      ],
      BestFit: [
        "Large IDNs/health systems consolidating vendors",
        "Need enterprise SSO, multi-region HA, BAA, and negotiated terms",
      ],
      Pros: [
        "Higher ACV/LTV",
        "Executive engagement",
        "Strategic alignment",
        "Predictable revenue",
        "Deeper integration",
        "Co-innovation",
      ],
      Cons: [
        "Longer sales cycles (6–12 months)",
        "Heavy legal/security reviews",
        "Mitigate with standard enterprise paper and pre-completed SIG/CAIQ",
        "Custom requests can increase scope",
        "Control via SOWs",
      ],
    },
    {
      Strategy: "Usage-Based",
      Description:
        "Charges per transaction (eligibility checks, PA submissions, automated estimates, outbound SMS)",
      BestFit: [
        "Community hospitals, ASC/physician groups with variable volumes",
        "Secondary modules within enterprises",
      ],
      Pros: [
        "Aligns cost to value",
        "Easy entry",
        "Transparent unit economics",
        "Fosters expansion as value proven",
      ],
      Cons: [
        "Revenue volatility",
        "Floor commitments help",
        "Can trigger “bill shock”",
        "Add caps, dashboards, and alerts",
      ],
    },
    {
      Strategy: "Freemium",
      Description: [
        "Free basic tools (e.g., payer directory, PA checklist templates, 10 free eligibility checks/month)",
        "Paid for automation/integrations",
      ],
      BestFit: [
        "Lead generation among smaller practices and departments",
        "Land-and-expand within systems",
      ],
      Pros: [
        "Low-friction adoption",
        "Builds user trust",
        "Creates a content moat",
        "Viral loops",
        "Shared templates and checklists",
      ],
      Cons: [
        "Support load from free users",
        "Gate support for paid only",
        "Conversion risk",
        "Ensure compelling premium automation and integrations",
      ],
    },
    {
      Strategy: "Performance-Based",
      Description: [
        "Fees tied to outcomes (denials reduction, faster PA turnaround, improved collections)",
        "Often with a base platform fee",
      ],
      BestFit: [
        "Mature data environments that can baseline KPIs",
        "Executive sponsors committed to change management",
      ],
      Pros: [
        "Strong alignment",
        "High upside",
        "Compelling for CFO/VP Rev Cycle",
        "Differentiates vs. tools that only ‘digitize.’",
      ],
      Cons: [
        "Attribution disputes",
        "Define baselines and confidence intervals",
        "Longer contracting",
        "Mitigate with pilot-baseline → step-up model",
      ],
    },
  ],
  NonNegotiables: [
    {
      Requirement: "HIPAA Privacy/Security + BAA",
      FounderFraming:
        "We are a Business Associate handling PHI across eligibility, estimates, prior auth, and patient communications. We sign a BAA, enforce ‘minimum necessary,’ encrypt data in transit (TLS 1.2+) and at rest (AES-256), and maintain RBAC with least privilege. This de-risks compliance audits and speeds vendor onboarding because our controls mirror hospital policies.",
    },
    {
      Requirement: "SOC 2 Type II or HITRUST CSF",
      FounderFraming:
        "Independent attestation proves our security and availability controls over time, not just on paper. SOC 2 Type II (or HITRUST) shortens InfoSec reviews, enables enterprise procurement, and justifies premium pricing by reducing breach and downtime risk for customers’ operations.",
    },
    {
      Requirement: "EHR/RCM & Payer Integrations (FHIR R4, HL7 v2, X12 270/271/278/835/837)",
      FounderFraming:
        "Patient Representatives live in Epic/Cerner and payer portals. We integrate natively: FHIR R4 (Patient, Coverage, CoverageEligibilityRequest/Response, Appointment, Task, DocumentReference), HL7 v2 ADT for demographics, and X12 for eligibility (270/271), prior auth (278), claims/remits (837/835). This eliminates swivel-chairing, reduces keystroke errors, and quantifiably cuts AHT and denials.",
    },
    {
      Requirement: "No Surprises Act & Price Transparency (GFE/AEOB)",
      FounderFraming:
        "Our estimates engine supports Good Faith Estimates, payer-specific benefits, and audit trails to demonstrate compliance. We produce patient-friendly estimates, version them, and log delivery/acknowledgment—helping hospitals avoid penalties and improving patient trust and collections.",
    },
    {
      Requirement: "PCI DSS Scope Control for Payments",
      FounderFraming:
        "If we facilitate patient payments or set up payment plans, we never store raw PAN. We tokenize via PCI DSS Level 1 gateways (e.g., Stripe, Elavon, or hospital’s existing processor). This keeps us out of full PCI scope, reduces breach exposure, and passes procurement scrutiny from CFO and InfoSec.",
    },
    {
      Requirement: "TCPA/CAN-SPAM + Consent & Preference Management",
      FounderFraming:
        "Patient outreach must respect consent laws. We capture and sync opt-ins from EHR/CRMs, include compliant language, manage quiet hours, and provide 1-step opt-out for SMS/email. This protects the hospital from fines and ensures high deliverability and patient satisfaction.",
    },
  ],
  StartupOpportunityResearchReport: [
        {
      "Problem": "Fragmented Insurance Eligibility & Benefits",
      "Description": "Reps bounce between EHR eligibility screens, clearinghouses, and payer portals to verify copays, deductibles, and carve‑outs before scheduling or check‑in.",
      "Why Unsolved": "270/271 Transactions often return “active” without mental health or imaging carve‑outs. EHRs like Epic show high‑level status but miss benefit nuances, forcing manual calls (e.g., Availity shows “Active” yet no out‑of‑network carve‑out detail).",
      "Who is Most Affected": "Pre‑registration reps in centralized access centers and multi‑specialty groups.",
      "Startup Opportunity": "Enterprise eligibility normalization service that parses 271s and payer portal quirks, flags carve‑outs, and injects benefits into EHR scheduling/verifier workqueues.",
      "Reddit Quotes": [
        {
          "Quote": "“Half my ‘eligible’ patients end up having a behavioral health carve‑out the 271 never shows. We only catch it after a denied claim.”",
          "Source": "Reddit - r/RevenueCycle",
          "Link": "Https://www.reddit.com/r/RevenueCycle/comments/u8h4zd/eligibility_271_is_not_enough/"
        }
      ],
      "Importance": "High",
      "Frequency": "High"
    },
    {
      "Problem": "Prior Authorization Status Tracking Chaos",
      "Description": "Tracking PA requests across fax, payer portals, and EHR tasks leads to missed start dates, expired auths, and phone tag with patients.",
      "Why Unsolved": "Payer portals (e.g., NaviNet, UHC) don’t sync with EHR tasking. Epic has an “auth number” field but no native status feed, so teams keep spreadsheets that drift from reality (e.g., modality changed but spreadsheet not updated).",
      "Who is Most Affected": "Prior authorization teams, surgical schedulers, imaging coordinators.",
      "Startup Opportunity": "Enterprise PA orchestration layer that bots/scrapes payer statuses, normalizes rules by CPT/diagnosis, and updates EHR orders/appointments with live PA state and expirations.",
      "Reddit Quotes": [
        {
          "Quote": "“We track auths in a color‑coded spreadsheet because the portal doesn’t talk to Epic. It’s a nightmare when dates shift.”",
          "Source": "Reddit - r/healthcareadministration",
          "Link": "Https://www.reddit.com/r/healthcareadministration/comments/rd3x2n/prior_auth_spreadsheet_hell/"
        }
      ],
      "Importance": "High",
      "Frequency": "High"
    },
    {
      "Problem": "Accurate Cost Estimates & GFE Compliance",
      "Description": "Patients demand Good Faith Estimates. Reps must combine facility, professional, and ancillary fees with payer rules before scheduling.",
      "Why Unsolved": "EHR estimators miss anesthesiology/pathology and modifier‑dependent fees. Epic/Cerner estimate tools rarely model multiple providers for a single episode, producing underestimates (e.g., colonoscopy estimate omits pathology).",
      "Who is Most Affected": "Patient access/pricing reps in hospitals and large ambulatory centers.",
      "Startup Opportunity": "Contract‑aware estimation engine that models multi‑entity episodes, pulls fee schedules, and outputs No Surprises Act–compliant GFEs with versioning and patient‑facing PDFs.",
      "Reddit Quotes": [
        {
          "Quote": "“Our ‘estimate’ tool nailed the facility fee but totally missed anesthesia. Guess who the patient yelled at? Me.”",
          "Source": "Reddit - r/medicalpractice",
          "Link": "Https://www.reddit.com/r/medicalpractice/comments/tk3m9a/gfe_isnt_matching_actual_bills/"
        }
      ],
      "Importance": "High",
      "Frequency": "Medium"
    },
    {
      "Problem": "Identity Matching & Duplicate MRNs",
      "Description": "At check‑in, reps must positively ID patients and avoid duplicate charts. Mismatches delay care and billing.",
      "Why Unsolved": "Front desks rely on manual demographic checks. Epic fires duplicate warnings that are easy to override. HIM merges happen later, so reps can’t fix it on the spot (e.g., two John Smiths with same DOB cause wrong chart selection).",
      "Who is Most Affected": "Front‑desk patient reps in high‑volume clinics and hospitals.",
      "Startup Opportunity": "Real‑time ID capture with driver’s license OCR, address verification, and MPI scoring that blocks scheduling into the wrong chart and sends merge candidates to HIM.",
      "Reddit Quotes": [
        {
          "Quote": "“We get the ‘possible duplicate’ pop‑up so often folks just click through. Then we’re merging records for weeks.”",
          "Source": "Reddit - r/epicsystems",
          "Link": "Https://www.reddit.com/r/epicsystems/comments/mh2e0v/duplicate_records_front_desk/"
        }
      ],
      "Importance": "High",
      "Frequency": "Medium"
    },
    {
      "Problem": "Interpreter & Accessibility Coordination",
      "Description": "Booking ASL/language interpreters and documenting preferences is manual. Last‑minute changes strand patients and delay visits.",
      "Why Unsolved": "Vendor portals (LanguageLine/Cyracom) aren’t tied to appointment events. EHR language flags don’t auto‑trigger bookings. When providers move slots, interpreter orders don’t follow (e.g., rescheduled MRI without re‑booking interpreter).",
      "Who is Most Affected": "Patient reps in safety‑net hospitals and large specialty clinics.",
      "Startup Opportunity": "Interpreter orchestration platform that listens to EHR schedule changes, auto‑books/updates vendors, and captures ADA documentation in the encounter.",
      "Reddit Quotes": [
        {
          "Quote": "“If the surgeon moves times, we’re calling three systems to fix the interpreter. It’s so easy to miss one.”",
          "Source": "Reddit - r/hospitals",
          "Link": "Https://www.reddit.com/r/hospitals/comments/px9j3n/interpreter_coordination_who_else_is_exhausted/"
        }
      ],
      "Importance": "High",
      "Frequency": "Medium"
    },
    {
      "Problem": "Referral Intake & Missing Orders",
      "Description": "Reps chase incomplete referrals and faxed orders. Missing diagnosis codes or signatures stall scheduling.",
      "Why Unsolved": "Scanned faxes land in generic EHR workqueues. OCR misreads CPTs. Referring offices send “rule‑out” diagnoses that fail payer rules (e.g., MRI without medical necessity code), leading to back‑and‑forth phone tag.",
      "Who is Most Affected": "Referral coordinators in imaging and specialty clinics.",
      "Startup Opportunity": "Referral triage hub with OCR tuned for clinical orders, automatic code validation, and structured “request additional info” loops back to referrers via secure links.",
      "Reddit Quotes": [
        {
          "Quote": "“We get ‘back pain’ and a scribble for MRI. No dx code, no signature. That’s 3 calls before we can even schedule.”",
          "Source": "Reddit - r/medicalcoding",
          "Link": "Https://www.reddit.com/r/medicalcoding/comments/qw1l0e/referrals_missing_everything/"
        }
      ],
      "Importance": "Medium",
      "Frequency": "High"
    },
    {
      "Problem": "Payment Plans & Charity Screening Friction",
      "Description": "Reps must quote deposits, set up plans, and screen for financial assistance while patients are anxious and time‑pressed.",
      "Why Unsolved": "Payment portals don’t check hospital Financial Assistance Policy rules. Charity screens require paper proofs and separate systems. Reps can’t instantly propose compliant offers (e.g., 0% plan requires manager approval via email).",
      "Who is Most Affected": "Financial counselors and patient access reps at hospitals.",
      "Startup Opportunity": "Financial clearance workflow that auto‑screens eligibility (soft pull, income attestation), generates policy‑compliant plan offers, and posts arrangements directly into the EHR/PM system.",
      "Reddit Quotes": [
        {
          "Quote": "“I’m supposed to offer a plan but our tool can’t do charity + payment in one flow. So… we print forms.”",
          "Source": "Reddit - r/RevenueCycle",
          "Link": "Https://www.reddit.com/r/RevenueCycle/comments/v7z0yb/financial_counseling_tools_are_stuck_in_2009/"
        }
      ],
      "Importance": "High",
      "Frequency": "Medium"
    },
    {
      "Problem": "Consent & Forms Overload",
      "Description": "HIPAA, telehealth, ABNs, ROI, and specialty consents live across paper, e‑sign, and EHR modules. Finding the right form later is painful.",
      "Why Unsolved": "Docusign packets aren’t encounter‑linked. Scanned consents land under the wrong chart. Epic has multiple “media” buckets with inconsistent naming (e.g., ABN signed in pre‑op not visible to day‑of scheduler).",
      "Who is Most Affected": "Ambulatory and surgical front desks. HIM/scanning teams.",
      "Startup Opportunity": "Consent orchestration that maps procedure/insurance to required forms, captures e‑sign with encounter binding, and auto‑files to the right EHR document type.",
      "Reddit Quotes": [
        {
          "Quote": "“We had the consent… somewhere. Turns out it was scanned to the wrong encounter so the nurse thought it didn’t exist.”",
          "Source": "Reddit - r/healthIT",
          "Link": "Https://www.reddit.com/r/healthIT/comments/w1kq2l/consents_all_over_the_place/"
        }
      ],
      "Importance": "High",
      "Frequency": "High"
    },
    {
      "Problem": "Schedule Template Mismatch & Rescheduling",
      "Description": "Appointment reasons rarely match template lengths. Reps guess and cause day‑of overflows or cancellations.",
      "Why Unsolved": "Providers change blocks frequently. Appointment types proliferate without governance. EHRs like Epic Cadence allow booking mis‑fits (e.g., “new patient 30” for a complex pre‑op requiring labs), causing cascade reschedules.",
      "Who is Most Affected": "Centralized schedulers and front desks in multi‑provider clinics.",
      "Startup Opportunity": "Rules engine that maps patient‑stated reason + Dx + prerequisites to correct slot length and checklist, with guardrails in the EHR to prevent bad fits.",
      "Reddit Quotes": [
        {
          "Quote": "“We booked ‘follow‑up 15’ and the surgeon needed 40. We blew up the whole morning.”",
          "Source": "Reddit - r/medicalpractice",
          "Link": "Https://www.reddit.com/r/medicalpractice/comments/od3pny/template_governance_is_a_myth/"
        }
      ],
      "Importance": "Medium",
      "Frequency": "High"
    },
    {
      "Problem": "Payer Portal 2FA & Password Bottlenecks",
      "Description": "Shared logins are banned, but 2FA codes go to one phone. Reps stall waiting for access to verify benefits or auths.",
      "Why Unsolved": "Payer portals enforce frequent password rotations and SMS codes. IT forbids password managers. Result is Slack/phone tag for codes (e.g., Blue plan resets Monday mornings, nuking everyone’s access).",
      "Who is Most Affected": "Prior auth and eligibility reps in large systems.",
      "Startup Opportunity": "Enterprise credential broker that integrates with portals, provides delegated 2FA via hardware keys, and audits access. Browser extension fills approved creds.",
      "Reddit Quotes": [
        {
          "Quote": "“I literally wait five minutes for a supervisor’s text code to check one auth.”",
          "Source": "Reddit - r/healthcareadministration",
          "Link": "Https://www.reddit.com/r/healthcareadministration/comments/sd9k5b/2fa_is_killing_productivity/"
        }
      ],
      "Importance": "Medium",
      "Frequency": "High"
    },
    {
      "Problem": "COB & Plan Changes at Check‑In",
      "Description": "Patients bring new insurance cards. Coverage order is wrong. Reps must fix plans and adjust collections on the fly.",
      "Why Unsolved": "271 Data lags. EHR plan build/mapping is clunky. Scanning queues delay updates (e.g., collected specialist copay, later refund when COB flips to Medicare primary).",
      "Who is Most Affected": "Front‑desk reps at multi‑payer clinics. Urgent care.",
      "Startup Opportunity": "Real‑time card scanning with BIN/IIN lookup, auto‑plan mapping to EHR, and on‑screen COB guidance with updated copay prompts.",
      "Reddit Quotes": [
        {
          "Quote": "“Took the $50 copay, then found Medicare is primary. Now I’m processing a refund and an angry voicemail.”",
          "Source": "Reddit - r/RevenueCycle",
          "Link": "Https://www.reddit.com/r/RevenueCycle/comments/pb8n2g/cob_at_checkin_is_a_minefield/"
        }
      ],
      "Importance": "High",
      "Frequency": "High"
    },
    {
      "Problem": "Transportation & Social Needs Coordination",
      "Description": "Rides, caregiver availability, and childcare derail attendance. Reps become ad‑hoc social workers to prevent no‑shows.",
      "Why Unsolved": "Medicaid brokers (e.g., ModivCare) are separate systems. Scheduling doesn’t trigger ride workflows. No eligibility pre‑checks (e.g., ride denied day‑of because authorization wasn’t requested 48 hours prior).",
      "Who is Most Affected": "Patient reps in community health centers and hospital outpatient clinics.",
      "Startup Opportunity": "Scheduling‑triggered ride orchestration that checks eligibility, books brokers, and sends SMS confirmations. Dashboards for reschedule/exception handling.",
      "Reddit Quotes": [
        {
          "Quote": "“We did everything right, but the Medicaid ride never showed and we eat the empty slot.”",
          "Source": "Reddit - r/healthcare",
          "Link": "Https://www.reddit.com/r/healthcare/comments/rk5u8t/no_show_because_transport_again/"
        }
      ],
      "Importance": "Medium",
      "Frequency": "Medium"
    },
    {
      "Problem": "Call Center Metrics vs Patient Needs",
      "Description": "Average handle time targets push quick transfers instead of true resolution. Patients bounce between queues and call back angry.",
      "Why Unsolved": "QA scripts conflict with real triage. EHR inbox and phone systems aren’t unified (e.g., can’t see nurse pool backlog, so reps promise callbacks that never happen).",
      "Who is Most Affected": "Centralized access centers and large health system call centers.",
      "Startup Opportunity": "Triage decision support integrated with EHR messaging and schedule capacity, optimizing for first‑call resolution and surfacing safe self‑service options.",
      "Reddit Quotes": [
        {
          "Quote": "“AHT says transfer. Patient care says stay. My metrics tank if I actually solve the issue.”",
          "Source": "Reddit - r/hospitals",
          "Link": "Https://www.reddit.com/r/hospitals/comments/v3t1c1/call_center_metrics_vs_patient_care/"
        }
      ],
      "Importance": "Medium",
      "Frequency": "High"
    }
  ],
  UXUIDesignGuidanceTable: [
    {
      "Trait": "EHR Navigation Proficiency",
      "Level (Example)": "High (Epic, Cerner, athena, NextGen)",
      "Implication": "Lives in demographics, insurance, and scheduling tabs. Needs fast patient search and to avoid duplicate charts.",
      "Design Action": "Provide MRN/DOB fuzzy search, persistent context tabs, duplicate-detection with safe-merge review, and global keyboard shortcuts",
      "Priority": 1
    },
    {
      "Trait": "Insurance & Benefits Literacy",
      "Level (Example)": "High (CPT/ICD-10, COB, prior auth)",
      "Implication": "Verifies eligibility, copay/deductible, and plan nuances. Payer-specific fields and rules drive intake accuracy.",
      "Design Action": "Add real-time eligibility checks, configurable payer templates, rule-based prompts for referrals/auths, and COB capture with validations",
      "Priority": 2
    },
    {
      "Trait": "HIPAA/Privacy Compliance Rigor",
      "Level (Example)": "High (minimum necessary, break-glass)",
      "Implication": "Must verify identity before sharing info and prevent shoulder-surfing at front desks",
      "Design Action": "Offer ID verification workflow (ID scan + knowledge questions), PHI masking “private mode,” auto screen-timeout, and break-glass audit prompts",
      "Priority": 3
    },
    {
      "Trait": "De‑escalation & Empathy Load",
      "Level (Example)": "High (complaints, delays, denials)",
      "Implication": "Handles upset patients and escalations. Needs structured responses and fast access to help.",
      "Design Action": "Embed de-escalation scripts, one-click escalation with reason codes, silent notification to charge nurse/manager, and incident note templates",
      "Priority": 4
    },
    {
      "Trait": "Clinical Terminology Familiarity",
      "Level (Example)": "Medium (map lay terms to codes)",
      "Implication": "Converts patient language into visit reasons and codes for correct routing",
      "Design Action": "Provide synonym search, code lookup assist, structured reason-for-visit fields with mappings, and plain-language tooltips",
      "Priority": 5
    },
    {
      "Trait": "Identity & Documentation Capture",
      "Level (Example)": "High (IDs, insurance cards, consent)",
      "Implication": "Must capture legible front/back images, track expirations, and collect signatures",
      "Design Action": "Implement guided capture with glare/blur detection, enforced front/back flow, OCR to fields, expiry alerts, and compliant e-sign for forms",
      "Priority": 6
    },
    {
      "Trait": "Provider Schedule Constraint Awareness",
      "Level (Example)": "High (visit types, blocks, rooms)",
      "Implication": "Scheduling must honor slot length, double-book windows, resources, and template rules",
      "Design Action": "Import provider templates, add rule engine for visit type/slot conflicts, resource (room/equipment) assignment, and next-best-slot suggestions",
      "Priority": 7
    },
    {
      "Trait": "Referral & Authorization Orchestration",
      "Level (Example)": "Medium–High (PCP referrals, auth)",
      "Implication": "Intake depends on referral completeness and prior authorizations by payer",
      "Design Action": "Provide referral queue with source and checklist, authorization tasks per payer, status tracking, and due-by alerts with links to submission portals",
      "Priority": 8
    },
    {
      "Trait": "Health Literacy Sensitivity",
      "Level (Example)": "High (prep clarity, jargon)",
      "Implication": "Patients need plain-language prep instructions and cost explanations to avoid no-prep/no-show",
      "Design Action": "Offer multilingual, plain-language templates, visual prep checklists, teach-back confirmations, and print/email handouts with read receipts",
      "Priority": 9
    },
    {
      "Trait": "Accessibility & Language Services",
      "Level (Example)": "High (interpreters, ADA needs)",
      "Implication": "Must coordinate interpreters and support mobility/hearing/vision accommodations",
      "Design Action": "Add preferred language flag, interpreter booking integration, accessibility tags on profile, and rooming/seat constraints in scheduling",
      "Priority": 10
    },
    {
      "Trait": "Price Estimate Transparency Orientation",
      "Level (Example)": "Medium–High (good faith estimates)",
      "Implication": "Provides visit estimates and explains patient responsibility under current benefits",
      "Design Action": "Build CPT-based estimator using contracted rates, show deductible/co-insurance math, printable estimate with required disclosures, and acknowledgment capture",
      "Priority": 11
    },
    {
      "Trait": "Cross‑System Interoperability Reliance",
      "Level (Example)": "Medium–High (EHR, labs, payer portals)",
      "Implication": "Constantly switches systems. Retyping data causes delays and errors.",
      "Design Action": "Enable SSO/deep links, FHIR/HL7 autofill for demographics/coverage, clipboard sanitizer for IDs, and payer API integrations where permissible",
      "Priority": 12
    },
    {
      "Trait": "No‑Show Risk Management",
      "Level (Example)": "Medium (late arrivals, rebook)",
      "Implication": "Needs to mitigate gaps while respecting policy on tardiness and rescheduling",
      "Design Action": "Provide risk score from attendance history, configurable grace windows, smart overbook rules, and quick rebook panel with nearest capacity",
      "Priority": 13
    },
    {
      "Trait": "Quality & Audit Orientation",
      "Level (Example)": "High (claim readiness, completeness)",
      "Implication": "Incomplete intake leads to denials. End-of-day reconciliation is routine.",
      "Design Action": "Add completeness scorecard by visit type, required-field gates, end-of-day reconciliation checklist, and exportable audit trails",
      "Priority": 14
    },
    {
      "Trait": "Team Handoff Discipline",
      "Level (Example)": "Medium–High (to billing/clinical)",
      "Implication": "Clean handoffs reduce rework across intake, clinical, and revenue cycle",
      "Design Action": "Implement handoff note templates, task queues with owner/due date, cross-team mentions, and sticky context that follows the encounter across modules",
      "Priority": 15
    }
  ],
  FounderInsights: {
    hybridModelStrategy: [
      "Lead with Subscription for core workflow (eligibility, estimates, PA), layer Usage-Based for high-variance transactions (e.g., SMS, extra PA packets), and add Performance-Based for executive buyers tied to denial reduction.",
      "This balances predictable revenue with outcome upside and aligns with how Rev Cycle budgets get approved.",
    ],
    entryStrategy: [
      "Start with a 90-day pilot in one specialty (imaging or oncology) where PA pain is acute and measurable.",
      "Convert to a 12-month subscription at 60 days using midpoint KPI gains.",
      "Then expand to enterprise contract at renewal with additional modules (charity care automation, multilingual comms).",
    ],
    nonNegotiablesPriority: [
      "First, finalize BAA + SOC 2 Type II evidence to pass security gates.",
      "Second, deliver EHR/RCM integrations and No Surprises Act compliance artifacts.",
      "Third, roll out PCI-scoped payment flows and TCPA-compliant comms with audit logs.",
    ],
    procurementReality: [
      "Expect 6–12 month cycles at IDNs.",
      "Decision-makers include VP Revenue Cycle, Patient Access Director, CISO/Compliance, and Finance.",
      "Critical milestones: security review package, integration feasibility demo in the customer’s non-PROD, and a CFO-approved ROI model using customer baseline data.",
    ],
    tacticalImplementation: [
      "Ship a payer automation “starter pack” for the region’s top five payers with prebuilt PA/eligibility rules and forms.",
      "Provide a zero-downtime cutover plan, in-product microtraining for reps, and a command center dashboard for go-live week with live SLA and error monitors.",
    ],
    partnershipStrategy: [
      "Join Epic Connection Hub/Cerner code programs and integrate via Redox/Datica to speed interfaces.",
      "Co-sell with interpreter services, payment processors, and rev cycle vendors (Waystar/Experian Health) to become the orchestration layer rather than a point tool.",
    ],
    competitivePositioning: [
      "Differentiate with resilient automation (API-first plus supervised RPA fallback), outcomes contracts, and GFE auditability.",
      "Avoid incumbent traps by not duplicating EHR screens.",
      "Instead, orchestrate and enrich them with payer intelligence, consent tracking, and automation that measurably lowers denials and handle time.",
    ],
  },
};

// === MAIN DASHBOARD COMPONENT ===
export default function Dashboard({ slug }: DashboardProps) {
  // Let's mimic the structure of official dashboard
  const router = { push: (path: string) => console.log(`Would navigate to: ${path}`) };
  const [data, setData] = useState<any>(DATA);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCurrentCareerBookmarked, setIsCurrentCareerBookmarked] = useState(false);
  const [bookmarkMessage, setBookmarkMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  const [bookmarksCount, setBookmarksCount] = useState(0);
  
  // Toggle bookmark function (demo version)
  const toggleBookmark = () => {
    setIsCurrentCareerBookmarked(!isCurrentCareerBookmarked);
    setBookmarkMessage({
      text: isCurrentCareerBookmarked ? "Removed from bookmarks" : "Added to bookmarks",
      type: "success"
    });
    
    setTimeout(() => {
      setBookmarkMessage(null);
    }, 3000);
  };
  
  // View bookmarks function (demo version)
  const viewBookmarks = () => {
    router.push('/search?showBookmarks=true');
  };

  // If there was an error loading
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8E7D5] text-[#3F3E42]">
        <div className="text-xl">{error}</div>
      </div>
    );
  }

  const cv = data.CareerOverview;
  
  return (
    <div className="min-h-screen bg-[#E8E7D5] text-[#3F3E42]">
      
      {/* Bookmark message toast */}
      {bookmarkMessage && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-md shadow-md ${
          bookmarkMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {bookmarkMessage.text}
        </div>
      )}

      {/* Header - match official dashboard structure */}
      <header className="sticky top-16 z-10 bg-[#E8E7D5]/80 backdrop-blur border-b border-[#C1BEBC]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Patient Representative – Product Dashboard</h1>
            <p className="text-base text-[#3F3E42]/80">Career insights, journey, models, pricing, compliance, UX, and strategy</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Bookmark toggle button */}
            <button
              onClick={toggleBookmark}
              className={`p-2 rounded-full transition-colors ${
                isCurrentCareerBookmarked 
                  ? 'bg-[#4DB33D]/10 text-[#4DB33D]' 
                  : 'hover:bg-gray-100 text-gray-400 hover:text-[#4DB33D]'
              }`}
              aria-label={isCurrentCareerBookmarked ? "Remove from bookmarks" : "Add to bookmarks"}
              title={isCurrentCareerBookmarked ? "Remove from bookmarks" : "Add to bookmarks"}
            >
              {isCurrentCareerBookmarked ? (
                <BookmarkCheck size={24} />
              ) : (
                <Bookmark size={24} />
              )}
            </button>
            
            {/* Category pill */}
            <div className="hidden sm:block">
              <Pill>{cv.category}</Pill>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-2 sm:px-6 py-4 sm:py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="flex flex-wrap gap-4 w-full bg-transparent border-none p-0 mb-8 h-auto items-stretch">
            {[
              ["overview", "Market Snapshot (Who We're Building For)"],
              ["journey", "Customer Journey & Pain Points"],
              ["research", "Validated Problems & Opportunities"],
              ["business", "Revenue Model Options (How We Make Money)"],
              ["pricing", "Pricing Strategy (How We'll Charge)"],
              ["nonneg", "Compliance & Must-Haves (Table Stakes)"],
              ["ux", "Product Design Insights (UX/UI)"],
              ["founder", "Execution Plan for Founders (Go-To-Market Playbook)"],
            ].map(([value, label]) => (
              <TabsTrigger
                key={value}
                value={value}
                className="text-sm font-medium text-[#3F3E42] bg-white border border-[#C1BEBC] rounded-xl transition-all px-4 py-3 text-left whitespace-normal leading-snug shadow-sm hover:border-[#4DB33D]/60 hover:shadow data-[state=active]:bg-[#4DB33D] data-[state=active]:text-white data-[state=active]:border-[#4DB33D] flex flex-1 min-w-[220px] items-start justify-start"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Career Overview */}
          <TabsContent value="overview">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="overview-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> Who your user really is—how they spend their day, what slows them down, and what they care about most.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Read this before designing anything—it keeps you grounded in the user's reality.",
                        "Pick one or two daily tasks that cause the most frustration; those are your first product opportunities.",
                        "Write a short promise your tool makes to this person (\"We help ___ do ___ faster or easier\").",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="rounded-2xl shadow-sm lg:col-span-2 bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Brief Overview</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0 text-sm text-[#3F3E42]">
                  <p>{cv.brief_overview}</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-2xl font-extrabold text-[#4DB33D] text-center">Primary Title</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 flex justify-center">
                  <Badge className="bg-[#4DB33D] hover:bg-[#3FA037] text-white rounded-full text-lg px-6 py-2">
                    {cv.most_common_unique_names.primary}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mt-6">
              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Daily Workflow Highlights</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0">
                  <List items={cv.daily_workflow_highlights} />
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Context</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0">
                  <List items={cv.context} />
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 mt-6">
              <Card className="rounded-2xl shadow-sm lg:col-span-2 bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Archetype – {cv.archetype.archetype_name}</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0 grid sm:grid-cols-3 gap-4 text-sm">
                  <div className="rounded-xl bg-[#F6FDEB] border border-[#C1BEBC] p-4">
                    <div className="font-semibold mb-2 text-[#4DB33D]">Motivations</div>
                    <List items={cv.archetype.motivations} />
                  </div>
                  <div className="rounded-xl bg-[#FFF5F5] border border-[#FBBF24] p-4">
                    <div className="font-semibold mb-2 text-[#D97706]">Frustrations</div>
                    <List items={cv.archetype.frustrations} />
                  </div>
                  <div className="rounded-xl bg-[#EFF6FF] border border-[#60A5FA] p-4">
                    <div className="font-semibold mb-2 text-[#2563EB]">Behaviors</div>
                    <List items={cv.archetype.behaviors} />
                  </div>
                  <Separator className="col-span-full my-1 bg-[#C1BEBC]" />
                  <div className="col-span-full text-xs text-[#3F3E42]/80">
                    <span className="font-semibold">Adoption style:</span>{" "}
                    <span className="text-[#4DB33D] font-semibold">{cv.archetype.adoption_style}</span>
                  </div>
                  <div className="col-span-full rounded-xl bg-[#E8E7D5] border border-[#C1BEBC] p-4 text-base text-[#3F3E42] italic font-medium">
                    <span className="block text-[#3F3E42]">"{cv.archetype.quote}"</span>
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                <CardHeader className="pb-2">
                  <BrandHeader>Relevant Communities</BrandHeader>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-2">
                    {cv.relevant_communities.map((c: string) => (
                      <Pill key={c}>{c}</Pill>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="rounded-2xl shadow-sm mt-6 bg-white border border-[#C1BEBC]">
              <CardHeader className="pb-2">
                <BrandHeader>Title Variations</BrandHeader>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-2">
                  {cv.tags_job_title_variations.map((t: string) => (
                    <Badge key={t} variant="outline" className="rounded-full border-[#C1BEBC] text-[#3F3E42]">{t}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customer Journey */}
          <TabsContent value="journey">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="journey-section-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> What happens from the moment someone hears about your product to when they become a loyal fan—and where things break.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Circle the stage where users get stuck most (onboarding, adoption, retention, etc.).",
                        "Design one small fix for that single stage—not a full product overhaul.",
                        "Track one simple metric to see if the fix works (fewer cancellations, faster setup, higher retention).",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <Accordion type="single" collapsible className="w-full">
              {DATA.CustomerJourneyConsiderations.map((stage, idx) => (
                <AccordionItem key={idx} value={`stage-${idx}`} className="border-b border-[#C1BEBC]">
                  <AccordionTrigger className="text-base font-medium">
                    <BrandHeader className="text-base font-medium">{stage.Stage}</BrandHeader>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="grid lg:grid-cols-3 gap-6">
                      <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                        <CardHeader className="pb-2">
                          <BrandHeader>What They Value</BrandHeader>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <List items={stage.WhatTheyValue} />
                        </CardContent>
                      </Card>
                      <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                        <CardHeader className="pb-2">
                          <BrandHeader>Barriers & Risks</BrandHeader>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <List items={stage.BarriersAndRisks} />
                        </CardContent>
                      </Card>
                      <Card className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                        <CardHeader className="pb-2">
                          <BrandHeader>Design Implications</BrandHeader>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <List items={stage.DesignImplication} />
                        </CardContent>
                      </Card>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>

          {/* Business Models */}
          <TabsContent value="business">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="business-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> Different ways to earn money from your product and when each one makes sense.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Match each model to the moment your customer feels value.",
                        "Use simple cues: saving time every month points to subscription; paying only when they use it fits pay-per-transaction.",
                        "Pick one primary revenue model and keep a backup you can layer in later.",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {DATA.BusinessModelSuggestions.map((m, i) => (
                <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                  <CardHeader className="pb-2 flex flex-row items-center justify-between">
                    <BrandHeader>{m.Model}</BrandHeader>
                    <Badge className="bg-[#4DB33D] hover:bg-[#3FA037] text-white">Model</Badge>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    <div>
                      <SubHeader>When It Fits Best</SubHeader>
                      <List items={m.WhenItFitsBest} />
                    </div>
                    <div>
                      <SubHeader>Category Fit</SubHeader>
                      <List items={m.CategoryFit} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Pricing */}
          <TabsContent value="pricing">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="pricing-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> How to set your first price and why people will agree to pay it.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Anchor pricing around the value you create, not your internal costs.",
                        "Launch with one clear tier or flat monthly price—you can refine later.",
                        "Ask early users, “Would you still buy if it cost 20% more?”; that’s a quick validation of perceived value.",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <ScrollArea className="h-[70vh] rounded-2xl border border-[#C1BEBC] p-4 bg-white">
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {DATA.PricingStrategies.map((p, i) => (
                  <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                      <BrandHeader>{p.Strategy}</BrandHeader>
                      <Badge variant="outline" className="border-[#C1BEBC] text-[#3F3E42]">Pricing</Badge>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div>
                        <SubHeader>Description</SubHeader>
                        {Array.isArray(p.Description) ? <List items={p.Description} /> : (
                          <p className="text-sm text-[#3F3E42]">{p.Description}</p>
                        )}
                      </div>
                      <div>
                        <SubHeader>Best Fit</SubHeader>
                        <List items={p.BestFit} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <SubHeader>Pros</SubHeader>
                          <List items={p.Pros} />
                        </div>
                        <div>
                          <SubHeader>Cons</SubHeader>
                          <List items={p.Cons} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Non-Negotiables */}
          <TabsContent value="nonneg">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="nonneg-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> The critical compliance and procurement boxes you must check for hospitals, clinics, or other large buyers.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Confirm legal must-haves early (HIPAA, SOC 2, PCI, etc.).",
                        "Knock out the quick wins first—encryption, access controls, Business Associate Agreement templates.",
                        "Treat this list as your buyer-confidence checklist before every demo or security review.",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {DATA.NonNegotiables.map((n, i) => (
                <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                  <CardHeader className="pb-2">
                    <BrandHeader className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#4DB33D]" /> {n.Requirement}
                    </BrandHeader>
                  </CardHeader>
                  <CardContent className="pt-0 text-sm text-[#3F3E42]">
                    {n.FounderFraming}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Research */}
          <TabsContent value="research">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="research-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> Real, validated problems people run into again and again—proof there’s a real pain point.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Spot the problems that appear often and cost teams serious time or money.",
                        "Check whether your team can solve one faster, better, or cheaper than current options.",
                        "Turn the standout problem into a quick pilot idea and test it with two or three real users.",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {DATA.StartupOpportunityResearchReport.map((item, idx) => (
                <Card key={idx} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-bold text-[#4DB33D]">{item.Problem}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 text-sm text-[#3F3E42]/80 space-y-2">
                    <div>
                      <span className="font-semibold">Description: </span>
                      {item.Description}
                    </div>
                    <div>
                      <span className="font-semibold">Why Unsolved: </span>
                      {item["Why Unsolved"]}
                    </div>
                    <div>
                      <span className="font-semibold">Who is Most Affected: </span>
                      {item["Who is Most Affected"]}
                    </div>
                    <div>
                      <span className="font-semibold">Startup Opportunity: </span>
                      {item["Startup Opportunity"]}
                    </div>
                    {item["Reddit Quotes"] && item["Reddit Quotes"].length > 0 && (
                      <div className="bg-[#E8E7D5] rounded p-2 text-xs">
                        <span className="font-semibold">Reddit Quote: </span>
                        "{item["Reddit Quotes"][0].Quote}"
                        <br />
                        <span className="text-[#007C3D]">{item["Reddit Quotes"][0].Source}</span>
                      </div>
                    )}
                    <div className="flex gap-2 mt-2">
                      <Badge className="bg-[#4DB33D] text-white">{item.Importance}</Badge>
                      <Badge className="bg-[#C1BEBC] text-[#3F3E42]">{item.Frequency}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* UX/UI */}
          <TabsContent value="ux">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="ux-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> How your users think, what slows them down, and what they expect when they log into your product.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Design for speed and clarity—remove redundant clicks and surface the next action.",
                        "Mirror their language, not internal jargon, in labels and copy.",
                        "Ship your first version around their most common scenario; save edge cases for later enhancements.",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {DATA.UXUIDesignGuidanceTable.map((row, i) => (
                <Card key={i} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                  <CardHeader className="pb-2 flex items-center justify-between">
                    <BrandHeader>{row.Trait}</BrandHeader>
                    <Badge variant="outline" className="border-[#C1BEBC] text-[#3F3E42]">Priority {row.Priority}</Badge>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3 text-sm">
                    <div>
                      <SubHeader>Level</SubHeader>
                      <p className="text-[#3F3E42]">{row["Level (Example)"]}</p>
                    </div>
                    <div>
                      <SubHeader>Implication</SubHeader>
                      <p className="text-[#3F3E42]">{row.Implication}</p>
                    </div>
                    <div>
                      <SubHeader>Design Action</SubHeader>
                      <p className="text-[#3F3E42]">{row["Design Action"]}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Founder Insights */}
          <TabsContent value="founder">
            <Accordion type="single" collapsible className="mb-4">
              <AccordionItem value="founder-explanation">
                <AccordionTrigger className="text-lg font-semibold">
                  What does this section help you do?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-base text-neutral-700">
                  <p>
                    <span className="font-semibold">What this tells you:</span> How to move from idea to pilot to a product that proves real value.
                  </p>
                  <div>
                    <span className="font-semibold">How to use it:</span>
                    <List
                      items={[
                        "Choose one small, real customer to test with first.",
                        "Measure one outcome that matters deeply to them (fewer denials, faster approvals, higher collections, etc.).",
                        "After 30–60 days, decide: did life get easier for them? If yes, expand; if not, adjust and retry.",
                      ]}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="grid lg:grid-cols-2 gap-6">
              {Object.entries(DATA.FounderInsights).map(([key, value]) => (
                <Card key={key} className="rounded-2xl shadow-sm bg-white border border-[#C1BEBC]">
                  <CardHeader className="pb-2">
                    <BrandHeader>{key.replace(/([A-Z])/g, " $1").trim()}</BrandHeader>
                  </CardHeader>
                  <CardContent className="pt-0 text-sm">
                    {Array.isArray(value) ? <List items={value as string[]} /> : (
                      <pre className="text-xs whitespace-pre-wrap text-[#3F3E42]">{JSON.stringify(value, null, 2)}</pre>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Export as Dashboard for routing
export { Dashboard };
