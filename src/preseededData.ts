import { UseCase } from './types';

// Let's implement the core scoring and recommendation engine function so we can use it to determine the values
export function evaluateUseCase(data: {
  reach: number;
  impact: number;
  feasibility: number;
  riskEthics: number;
}): { score: number; status: UseCase['status'] } {
  const { reach, impact, feasibility, riskEthics } = data;
  
  // Scoring formula: Reach (20%), Impact (35%), Feasibility (25%), Risk Opportunity (inverted 6 - Risk) (20%)
  const invertedRisk = 6 - riskEthics; // 1 becomes 5 (excellent), 5 becomes 1 (poor)
  const score = parseFloat(
    ((reach * 0.20) + (impact * 0.35) + (feasibility * 0.25) + (invertedRisk * 0.20)).toFixed(2)
  );
  
  const avgImpactReach = (reach + impact) / 2;
  
  // Rule-based status selection:
  let status: UseCase['status'] = 'Pilot'; // Default placeholder
  
  if (avgImpactReach < 2.5 || riskEthics >= 4) {
    status = 'Park';
  } else if (avgImpactReach >= 3.5 && feasibility >= 3.5 && riskEthics <= 2) {
    status = 'Pursue';
  } else if (avgImpactReach >= 3.5 && (feasibility < 3.5 || riskEthics >= 3)) {
    status = 'Refine';
  } else {
    // moderate impact, high or moderate feasibility, moderate risk
    status = 'Pilot';
  }
  
  return { score, status };
}

export const PRESEEDED_USE_CASES_RAW = [
  // --- IT ---
  {
    title: "Level 1 Help Desk Automation (Chatbots)",
    description: "Conversational AI agent to resolve common IT tier-1 requests automatically (password resets, simple software accesses, wifi troubleshooting).",
    problemStatement: "Help Desk is overwhelmed with basic, repetitive tickets, resulting in high wait times for critical human-assistance cases.",
    proposedTech: "NLP Semantic Chatbot / Retrieval-Augmented Generation (RAG) with ServiceNow API Integrations.",
    dataAvailability: "Internal" as const,
    businessValue: "Reduces Tier 1 support costs by 40% and lowers mean time to resolution (MTTR) for fundamental workspace inquiries.",
    department: "Information Technology",
    reach: 4,
    impact: 4,
    feasibility: 5,
    riskEthics: 1
  },
  {
    title: "Automated Code Review & Generation AI Assistants",
    description: "Equip developers with real-time AI coding assistants to enforce standard style rules, auto-complete common patterns, and identify standard security issues.",
    problemStatement: "Code review backlogs delay software releases. Inconsistent development syntax leads to maintenance difficulties.",
    proposedTech: "GitHub Copilot / GitLab Duo integrated into developer IDEs with custom enterprise AST rules.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Increases development velocity by 25% and improves baseline code health by auditing vulnerabilities before continuous integration.",
    department: "Information Technology",
    reach: 3,
    impact: 4,
    feasibility: 4,
    riskEthics: 2
  },
  {
    title: "Log Analysis and Anomaly Detection",
    description: "Machine learning analytics running across cloud and server network logs to detect unusual spikes or patterns indicating potential intrusions.",
    problemStatement: "Vast network log sizes make manually checking for security anomalies impossible, leaving the network vulnerable to slow hacks.",
    proposedTech: "Elasticsearch anomaly detection / Splunk AI / unsupervised isolated forest models.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Early detection of security threads, minimizing data breach risks and preventing system service disruptions.",
    department: "Information Technology",
    reach: 5,
    impact: 4,
    feasibility: 3,
    riskEthics: 2
  },
  {
    title: "Intelligent Support Ticket Routing",
    description: "Classification of incoming employee support requests into categories, automatic priority adjustments, and forwarding to appropriate staff queues.",
    problemStatement: "Manual triage of support tickets takes 4-12 hours, introducing structural delays before technical review begins.",
    proposedTech: "Support Vector Machines (SVM) / Fine-tuned light LLM classifier for categorical routing.",
    dataAvailability: "Internal" as const,
    businessValue: "Speeds up initial support assignment latency by 90% and eliminates manual routing human labor entirely.",
    department: "Information Technology",
    reach: 4,
    impact: 3,
    feasibility: 5,
    riskEthics: 1
  },
  {
    title: "Automated Software QA Testing",
    description: "Generates automated functional end-to-end user testing scripts from design mockups and UI updates on web features.",
    problemStatement: "Each feature release requires manual QA checks that take several days, leading to production bottlenecking.",
    proposedTech: "AI-driven automated regression tools (Playwright + vision LLM agent executors).",
    dataAvailability: "Internal" as const,
    businessValue: "Shrinks standard browser release verification cycles from 3 days to 45 minutes, allowing near instant updates.",
    department: "Information Technology",
    reach: 2,
    impact: 3,
    feasibility: 4,
    riskEthics: 1
  },

  // --- HR ---
  {
    title: "Resume Screening and Shortlisting Agent",
    description: "Scrapes resume PDFs against dynamic job requirements to rank candidate credentials and suggest shortlists.",
    problemStatement: "Recruiters manually view hundreds of resumes per open requisition, spending up to 30 hours per role in initial screenings.",
    proposedTech: "Llama-3 text extractors with prompt-engineered rating scorecards.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Reduces screening durations by 80%, but carries compliance questions regarding demographic algorithmic bias.",
    department: "Human Resources",
    reach: 3,
    impact: 4,
    feasibility: 4,
    riskEthics: 4 // Note: High Risk
  },
  {
    title: "Onboarding Chatbot Assistant",
    description: "An internal HR concierge answering questions about benefits, corporate policies, payroll scheduling, and initial training checklists.",
    problemStatement: "HR personnel spend half of their day answering the exact same onboarding and corporate policy questions for new hires.",
    proposedTech: "Corporate handbook RAG (Retrieval-Augmented Generation) system utilizing Vector Search databases.",
    dataAvailability: "Internal" as const,
    businessValue: "Improves onboarding satisfaction scoring by 35% and gives HR representatives immediate relief from repetitive admin emails.",
    department: "Human Resources",
    reach: 3,
    impact: 3,
    feasibility: 5,
    riskEthics: 1
  },
  {
    title: "Automated Interview Scheduling",
    description: "Synchronizes applicant availability with hiring manager calendar slots via automated natural-language conversations.",
    problemStatement: "Scheduling interviews involves 5 to 7 emails back and forth, dragging recruiting pipelines out unnecessarily.",
    proposedTech: "Calendar APIs matched with contextual email automation widgets.",
    dataAvailability: "Internal" as const,
    businessValue: "Cuts calendar coordination overhead by 95% and prevents candidates from abandoning offers due to delay.",
    department: "Human Resources",
    reach: 3,
    impact: 2,
    feasibility: 5,
    riskEthics: 1
  },
  {
    title: "Employee Sentiment & Morale Analysis",
    description: "Analyzes anonymous feedback responses, quarterly polls, and internal team workspaces to identify team morale issues.",
    problemStatement: "Management is unaware of department burnout rates until high-value staff resign unexpectedly.",
    proposedTech: "VADER sentiment evaluation on text datasets with anonymization aggregations.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Provides proactive early warnings for high-turnover risks, though privacy protections must be strictly enforced.",
    department: "Human Resources",
    reach: 4,
    impact: 4,
    feasibility: 3,
    riskEthics: 3
  },
  {
    title: "Personalized Employee Learning Paths",
    description: "Generates tailored training courses and educational recommendations matching employee skills gaps and career paths.",
    problemStatement: "Static corporate training catalogs fail to engage staff, leading to low completion rates and stagnant development progress.",
    proposedTech: "Collaborative filtering recommendation algorithms paired with modular training APIs.",
    dataAvailability: "Internal" as const,
    businessValue: "Boosts skill acquisition tracking and upsells employee engagement with minimal centralized management costs.",
    department: "Human Resources",
    reach: 4,
    impact: 3,
    feasibility: 4,
    riskEthics: 1
  },

  // --- Sales ---
  {
    title: "Lead Scoring and Convertibility Prioritization",
    description: "Analyzes client demographics, click histories, and interactions to rank prospect lead conversion probability.",
    problemStatement: "Sales representatives chase poor quality marketing leads, under-allocating high-potential sales accounts.",
    proposedTech: "XGBoost Classification Models running on CRM account histories.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Boosts sales team victory conversion metrics by 30% by keeping representatives focused on high-scoring prospects.",
    department: "Sales",
    reach: 4,
    impact: 5,
    feasibility: 4,
    riskEthics: 2
  },
  {
    title: "Client Email Personalization & Pitch Drafting",
    description: "Generative drafts matching prospects' latest LinkedIn activities or industry announcements with core value statements.",
    problemStatement: "Generic email templates receive low response rates, but writing individual manual custom outreach takes forever.",
    proposedTech: "GPT-4 style API with real-time web search integrations for company data.",
    dataAvailability: "Public" as const,
    businessValue: "Multiplies outbound appointment booking rates by 3x while decreasing drafting labor by 70%.",
    department: "Sales",
    reach: 3,
    impact: 4,
    feasibility: 4,
    riskEthics: 2
  },
  {
    title: "Enterprise Sales Forecasting Engine",
    description: "Combines actual sales pipelines, payment speed histories, and seasonality factors to forecast monthly revenue goals.",
    problemStatement: "Sales pipeline predictions rely on subjective seller confidence values rather than factual data, leading to bad financial forecasts.",
    proposedTech: "Prophet or ARIMA forecasting networks loaded with historical ERP tables.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Improves corporate resource allocations by correcting forecast errors from 18% variance down to 4%.",
    department: "Sales",
    reach: 5,
    impact: 4,
    feasibility: 3,
    riskEthics: 1
  },
  {
    title: "Meeting Transcription and Automated Task Extraction",
    description: "Real-time speech-to-text recording during customer consults with automated creation of followup tasks, questions, and summaries.",
    problemStatement: "Account executives focus on typing manual call notes during live pitches instead of listening carefully to clients.",
    proposedTech: "Whisper speech-to-text paired with summary prompts mapping directly back to the CRM database.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Saves CRM administration logs up to 5 hours per week per seller and ensures clients' specific details are never forgotten.",
    department: "Sales",
    reach: 3,
    impact: 3,
    feasibility: 5,
    riskEthics: 2
  },
  {
    title: "Automated CRM Record Entry and Activity Loggers",
    description: "Syncs customer inbox replies, calendar logs, and call notes to the official CRM database logs without manual logging actions.",
    problemStatement: "Sales databases are heavily outdated because representatives neglect manual administrative updates.",
    proposedTech: "Contextual email scraper and CRM API sync pipeline.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Enforces accurate corporate client intelligence databases automatically, resolving internal knowledge silos.",
    department: "Sales",
    reach: 4,
    impact: 3,
    feasibility: 4,
    riskEthics: 2
  },

  // --- Marketing ---
  {
    title: "Social Media Multi-Channel Post Copy Generator",
    description: "Drafts short platform-optimal (LinkedIn, X, Facebook) social copy variations from single company press releases.",
    problemStatement: "Formulating promotional text tailored across three to four distinct social channels drains marketing resources weekly.",
    proposedTech: "Instruction-tuned generative language model APIs with local tone templates.",
    dataAvailability: "Public" as const,
    businessValue: "Accelerates outbound marketing collateral iterations, saving creators 10+ hours of drafting every week.",
    department: "Marketing",
    reach: 3,
    impact: 3,
    feasibility: 5,
    riskEthics: 1
  },
  {
    title: "Automated Ad Copy Optimizer (Scaling A/B Checks)",
    description: "Performs continuous variations, testing, and micro-budget placements for pay-per-click search ad headers.",
    problemStatement: "Manual A/B test setups are slow and small, missing micro-trends and wasting budget on low-performing layouts.",
    proposedTech: "Multi-armed bandit algorithms paired with search-engine automation controllers.",
    dataAvailability: "Public" as const,
    businessValue: "Maximizes operational return-on-ad-spend (ROAS) optimization by 18% automatically over active digital budgets.",
    department: "Marketing",
    reach: 4,
    impact: 4,
    feasibility: 3,
    riskEthics: 1
  },
  {
    title: "Customer Behavioral Segmentation Engine",
    description: "Partitions extensive purchase histories, demographic traits, and click trends into distinct psychological buyer avatars.",
    problemStatement: "Generic marketing emails target everyone simultaneously, resulting in disappointing engagement levels.",
    proposedTech: "K-Means Clustering models powered by customer data platforms.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Permits premium micro-targeted campaign flows, swelling digital conversion metrics by up to 22%.",
    department: "Marketing",
    reach: 5,
    impact: 4,
    feasibility: 4,
    riskEthics: 2
  },
  {
    title: "AI-Powered SEO Content Improver",
    description: "Examines active drafting layouts, checks competing pages, and suggests structural keywords to boost organic search placements.",
    problemStatement: "Writers make unoptimized blog releases and discover poor ranking performance long after publishing.",
    proposedTech: "Semantic search vector calculations paired with web scrape engines.",
    dataAvailability: "Public" as const,
    businessValue: "Generates predictable high-volume Google search arrivals directly to services without ongoing paid media costs.",
    department: "Marketing",
    reach: 3,
    impact: 3,
    feasibility: 4,
    riskEthics: 1
  },
  {
    title: "Predictive Customer Churn Forecasting",
    description: "Spots subtle drops in platform interactions that happen before a client cancels their annual recurring subscription.",
    problemStatement: "SaaS client cancellations are discovered too late to attempt retention campaigns, increasing customer turnaround costs.",
    proposedTech: "Random Forest binary classifiers tracking app usage metadata.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Enables customer success managers to deploy specialized retention incentives, reducing cancel rates by 15%.",
    department: "Marketing",
    reach: 5,
    impact: 5,
    feasibility: 4,
    riskEthics: 2
  },

  // --- Accounting & Finance ---
  {
    title: "Automated Invoice Processing (OCR & Classification)",
    description: "Extracts vendor, payment rates, line breakdowns, and tax columns automatically from digital invoice sheets.",
    problemStatement: "Accounts Payable staff spend days typing data from thousands of paper or PDF invoices.",
    proposedTech: "Tesseract OCR / AWS Textract coupled with fine-tuned token classifiers.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Cuts ledger accounting input errors by 98% and saves hundreds of processing hours monthly.",
    department: "Accounting & Finance",
    reach: 4,
    impact: 4,
    feasibility: 5,
    riskEthics: 2
  },
  {
    title: "Intelligent Corporate Expense Auditing",
    description: "Scans corporate card receipt photos for policy deviations, duplicates, and suspicious luxury item entries.",
    problemStatement: "Manual checks of employee receipts are tedious and mostly check small margins, overlooking minor pattern fraud.",
    proposedTech: "Vision transformers paired with natural language matchers.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Automates policy assurance and discovers non-compliant costs instantly before standard reimbursement payout.",
    department: "Accounting & Finance",
    reach: 4,
    impact: 3,
    feasibility: 4,
    riskEthics: 1
  },
  {
    title: "Automated Account Ledger Reconciliation",
    description: "Auto-reconciles bank deposit files against internal invoice tables, highlighting minor unmatched variances.",
    problemStatement: "EOM account reconciliations are extremely stressful, requiring intense manual searches for mismatch errors.",
    proposedTech: "Rule-based scoring with fuzzy text match modeling.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Saves finance teams up to a week of tedious verification tracking during complex corporate tax quarters.",
    department: "Accounting & Finance",
    reach: 5,
    impact: 4,
    feasibility: 4,
    riskEthics: 1
  },
  {
    title: "Corporate Cash Flow Forecasting Engine",
    description: "Aggregates outstanding client invoices, payment terms, and utility patterns to project immediate available liquidity reserves.",
    problemStatement: "Traditional cash tracking looks backward, forcing teams to guess if they have immediate liquidity for investment decisions.",
    proposedTech: "Long Short-Term Memory (LSTM) recurrent neural network models.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Provides accurate weekly cash flow projections to safe-keep treasury funds, improving investment returns.",
    department: "Accounting & Finance",
    reach: 5,
    impact: 4,
    feasibility: 3,
    riskEthics: 1
  },
  {
    title: "Supplier & Vendor Compliance Risk Analyst",
    description: "Continuously reviews legal publications, local tax reports, and global regulatory updates for partner warnings.",
    problemStatement: "Subcontractors file bankruptcy or receive export flags without corporate knowledge, delaying manufacturing lines.",
    proposedTech: "Semantic news web monitors with sentiment flagging trackers.",
    dataAvailability: "Public" as const,
    businessValue: "Acts as a shield against vendor structural collapse, suggesting secondary material sources early.",
    department: "Accounting & Finance",
    reach: 3,
    impact: 3,
    feasibility: 4,
    riskEthics: 2
  },

  // --- Supply Chain ---
  {
    title: "AI Demand & Inventory Forecasting Engine",
    description: "Integrates climate predictions, structural market indices, and sales trends to forecast dynamic warehouse stocking requirements.",
    problemStatement: "Stockouts of high-demand inventory cause missed sales, while over-stocking ties up valuable cash in dusty boxes.",
    proposedTech: "Time-series transformer architectures using exogenous variables.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Decreases excess warehouse footprint holds by 20% and prevents client inventory stockout delays.",
    department: "Supply Chain & Logistics",
    reach: 5,
    impact: 5,
    feasibility: 3,
    riskEthics: 1
  },
  {
    title: "Dynamic Dispatch Route Optimizer",
    description: "Refines multi-stop delivery pathways dynamically in response to active traffic accidents, construction, and client windows.",
    problemStatement: "Fixed courier delivery routes are highly inefficient during bad weather, pushing fuel consumption and overtime higher.",
    proposedTech: "Genetic heuristics combined with open route APIs.",
    dataAvailability: "Internal" as const,
    businessValue: "Decreases total fleet fuel requirements by 15% and ensures reliable, predictable client arrivals.",
    department: "Supply Chain & Logistics",
    reach: 4,
    impact: 4,
    feasibility: 4,
    riskEthics: 1
  },
  {
    title: "Fleet Machinery Predictive Maintenance",
    description: "Triggers preventative maintenance bookings when engine vibration, heat, or operating hours suggest part failures.",
    problemStatement: "Unexpected vehicle break-downs during transit double repair rates and require expensive backup cargo transfers.",
    proposedTech: "Deep anomaly detectors fed by active IoT sensors.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Saves massive replacement machinery costs and maintains shipping routes without operational interruptions.",
    department: "Supply Chain & Logistics",
    reach: 3,
    impact: 4,
    feasibility: 3,
    riskEthics: 1
  },
  {
    title: "Automated Computer Vision Inventory Scanner",
    description: "Examines warehouse camera feeds or shelf scanners to confirm warehouse inventory volumes and register item placements.",
    problemStatement: "Employees must count bin stock manually, taking hours and introducing human count inaccuracies.",
    proposedTech: "YOLO (You Only Look Once) custom image filters.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Maintains real-time database accuracy of logistics warehouses, locating misplaced boxes instantly.",
    department: "Supply Chain & Logistics",
    reach: 3,
    impact: 3,
    feasibility: 3,
    riskEthics: 2
  },
  {
    title: "Supplier Lead-Time Predictor",
    description: "Estimates material arrival time variances based on previous delivery speeds, global cargo congestion, and shipping lanes.",
    problemStatement: "Static supplier promise durations are highly inaccurate, causing assembly lines to sit idle waiting for parts.",
    proposedTech: "Regression-based random forest classifiers on history databases.",
    dataAvailability: "Proprietary" as const,
    businessValue: "Provides reliable manufacturing start schedules, reducing production line downtime expenses.",
    department: "Supply Chain & Logistics",
    reach: 4,
    impact: 3,
    feasibility: 4,
    riskEthics: 1
  }
];

export const PRESEEDED_USE_CASES: UseCase[] = PRESEEDED_USE_CASES_RAW.map((raw, index) => {
  const id = `preseeded-case-${index + 1}`;
  const { score, status } = evaluateUseCase(raw);
  const now = new Date(2026, 4, 15, 9, index).toISOString(); // Pre-loaded in May 2026
  
  return {
    ...raw,
    id,
    score,
    status,
    createdAt: now,
    updatedAt: now,
    isPreseeded: true
  };
});
