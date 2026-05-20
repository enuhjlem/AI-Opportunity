import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { UseCase, AuditLog } from './src/types.js';
import { PRESEEDED_USE_CASES, evaluateUseCase } from './src/preseededData.js';
import { GoogleGenAI, Type } from '@google/genai';

// Derive __dirname in ES Modules context
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy-initialized GoogleGenAI client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not defined. Please add it to the Secrets configuration panel.');
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- IN-MEMORY DATABASE STATE ---
  let useCases: UseCase[] = [...PRESEEDED_USE_CASES];
  let auditLogs: AuditLog[] = [
    {
      id: 'initial-setup-log',
      action: 'Created',
      useCaseTitle: 'System Initialization',
      changedBy: 'System Administrator',
      timestamp: new Date(2026, 4, 15, 9, 0).toISOString(),
      details: 'Preseeded 30 Departmental Quick-Win AI Use Cases with foundational governance attributes.'
    }
  ];

  // Helper function to append to audit logs
  function logActivity(
    action: AuditLog['action'],
    useCaseTitle: string,
    changedBy: string,
    details: string,
    useCaseId?: string,
    oldStatus?: string,
    newStatus?: string
  ) {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      useCaseId,
      useCaseTitle,
      action,
      changedBy,
      timestamp: new Date().toISOString(),
      details,
      oldStatus,
      newStatus
    };
    auditLogs.unshift(newLog); // Prepend so latest shows up first
    return newLog;
  }

  // --- API ROUTES FIRST ---

  // Healthcheck endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  // GET all use cases
  app.get('/api/usecases', (req, res) => {
    res.json(useCases);
  });

  // GET specific use case details
  app.get('/api/usecases/:id', (req, res) => {
    const item = useCases.find((u) => u.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Use case not found' });
      return;
    }
    res.json(item);
  });

  // POST create a new use case
  app.post('/api/usecases', (req, res) => {
    const {
      title,
      description,
      problemStatement,
      proposedTech,
      dataAvailability,
      businessValue,
      department,
      reach,
      impact,
      feasibility,
      riskEthics,
      changedBy = 'Executive User'
    } = req.body;

    // Validate inputs
    if (
      !title ||
      !description ||
      !problemStatement ||
      !proposedTech ||
      !dataAvailability ||
      !businessValue ||
      !department ||
      reach === undefined ||
      impact === undefined ||
      feasibility === undefined ||
      riskEthics === undefined
    ) {
       res.status(400).json({ error: 'Missing required use case fields.' });
       return;
    }

    // Compute scores
    const r = parseInt(reach);
    const i = parseInt(impact);
    const f = parseInt(feasibility);
    const re = parseInt(riskEthics);

    if (isNaN(r) || isNaN(i) || isNaN(f) || isNaN(re) || r < 1 || r > 5 || i < 1 || i > 5 || f < 1 || f > 5 || re < 1 || re > 5) {
       res.status(400).json({ error: 'Numeric parameters (reach, impact, feasibility, riskEthics) must be between 1 and 5.' });
       return;
    }

    const { score, status } = evaluateUseCase({ reach: r, impact: i, feasibility: f, riskEthics: re });

    const newUseCase: UseCase = {
      id: `uc-${Date.now()}`,
      title,
      description,
      problemStatement,
      proposedTech,
      dataAvailability,
      businessValue,
      department,
      reach: r,
      impact: i,
      feasibility: f,
      riskEthics: re,
      score,
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    useCases.unshift(newUseCase); // Add to the top of list
    
    // Log in governance audits
    logActivity(
      'Created',
      title,
      changedBy,
      `Submitted AI initiative and scored as RIFE rating [${score}/5.0], mapped automatically to: ${status}.`,
      newUseCase.id,
      undefined,
      status
    );

    res.status(201).json(newUseCase);
  });

  // PUT update a use case
  app.put('/api/usecases/:id', (req, res) => {
    const id = req.params.id;
    const index = useCases.findIndex((u) => u.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Use case not found' });
       return;
    }

    const currentCase = useCases[index];
    const {
      title,
      description,
      problemStatement,
      proposedTech,
      dataAvailability,
      businessValue,
      department,
      reach,
      impact,
      feasibility,
      riskEthics,
      changedBy = 'Executive User'
    } = req.body;

    const r = reach !== undefined ? parseInt(reach) : currentCase.reach;
    const i = impact !== undefined ? parseInt(impact) : currentCase.impact;
    const f = feasibility !== undefined ? parseInt(feasibility) : currentCase.feasibility;
    const re = riskEthics !== undefined ? parseInt(riskEthics) : currentCase.riskEthics;

    // Evaluate new score & status
    const { score, status } = evaluateUseCase({ reach: r, impact: i, feasibility: f, riskEthics: re });
    const oldStatus = currentCase.status;

    const updatedCase: UseCase = {
      ...currentCase,
      title: title || currentCase.title,
      description: description || currentCase.description,
      problemStatement: problemStatement || currentCase.problemStatement,
      proposedTech: proposedTech || currentCase.proposedTech,
      dataAvailability: dataAvailability || currentCase.dataAvailability,
      businessValue: businessValue || currentCase.businessValue,
      department: department || currentCase.department,
      reach: r,
      impact: i,
      feasibility: f,
      riskEthics: re,
      score,
      status,
      updatedAt: new Date().toISOString()
    };

    useCases[index] = updatedCase;

    // Detect changes for detailed logging
    let details = `Updated core properties. Core metrics evaluated to [${score}/5.0].`;
    if (oldStatus !== status) {
      details = `Re-evaluated metrics. Status updated from [${oldStatus}] to [${status}]. Score adjusted to [${score}/5.0].`;
      logActivity('Status Change', updatedCase.title, changedBy, details, id, oldStatus, status);
    } else {
      logActivity('Updated', updatedCase.title, changedBy, details, id);
    }

    res.json(updatedCase);
  });

  // DELETE a use case
  app.delete('/api/usecases/:id', (req, res) => {
    const id = req.params.id;
    const index = useCases.findIndex((u) => u.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Use case not found' });
       return;
    }

    const removedCase = useCases[index];
    useCases.splice(index, 1);

    logActivity(
      'Deleted',
      removedCase.title,
      req.query.changedBy?.toString() || 'Executive User',
      `Removed AI use case initiative from governance library.`,
      id
    );

    res.json({ success: true, id });
  });

  // GET all audit/governance logs
  app.get('/api/audits', (req, res) => {
    res.json(auditLogs);
  });

  // Reset to default preseeded state
  app.post('/api/reset', (req, res) => {
    useCases = [...PRESEEDED_USE_CASES];
    auditLogs = [
      {
        id: 'initial-setup-log',
        action: 'Restored',
        useCaseTitle: 'System Hard Reset',
        changedBy: 'System Administrator',
        timestamp: new Date().toISOString(),
        details: 'Restored library state to pristine 30 preseeded department initiatives and wiped manual entries.'
      }
    ];
    res.json({ success: true, message: 'State successfully reset.' });
  });

  // --- GEMINI AI PROXY ENDPOINTS ---

  // POST generate AI Use Case Draft
  app.post('/api/gemini/generate-usecase', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string') {
       res.status(400).json({ error: 'A text prompt is required to generate a use case.' });
       return;
    }

    try {
      const ai = getGeminiClient();
      const systemInstruction = `You are an expert enterprise AI strategist and corporate architect.
Your task is to draft a cohesive, highly professional AI Opportunity Use Case based on the user's brief seed input.
Make sure to:
- Select a logical target department from the strictly permitted list:
  "Information Technology", "Human Resources", "Finance", "Customer Operations", "Legal & Compliance", "Marketing & Creative", "Supply Chain & Logistics", "Engineering & R&D"
- Provide a clear, scannable, elite-quality corporate "description" (2-3 sentences max).
- Formulate a precise "problemStatement" outlining the concrete friction or overhead bottleneck being solved (1-2 sentences).
- Propose a modern "proposedTech" stack featuring professional APIs, SDKs (like @google/genai, Gemini 2.5 Flash), or custom ML pipelines.
- Formulate a measurable, impressive "businessValue" return/ROI statement.
- Under "dataAvailability", select exactly one of: "Public", "Internal", "Proprietary".
- Assign realistic integer scores from 1 to 5 for "reach", "impact", "feasibility", and "riskEthics" based on corporate risk and complexity standards.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Draft an AI Use Case details for: ${prompt}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Short professional title for the AI initiative' },
              department: { type: Type.STRING, description: 'Target business department' },
              description: { type: Type.STRING, description: 'High-level business summary' },
              problemStatement: { type: Type.STRING, description: 'Direct organizational bottleneck solved' },
              proposedTech: { type: Type.STRING, description: 'Proposed AI models, tech, or SDK stack' },
              businessValue: { type: Type.STRING, description: 'Measurable metric value / estimated annual ROI benefits' },
              dataAvailability: { type: Type.STRING, description: 'Data classification: Public, Internal, or Proprietary' },
              reach: { type: Type.INTEGER, description: 'Organizational reach (1 to 5)' },
              impact: { type: Type.INTEGER, description: 'Commercial impact (1 to 5)' },
              feasibility: { type: Type.INTEGER, description: 'Technical feasibility (1 to 5)' },
              riskEthics: { type: Type.INTEGER, description: 'Compliance risk index (1 to 5, high values mean high concern)' }
            },
            required: [
              'title', 'department', 'description', 'problemStatement', 'proposedTech', 
              'businessValue', 'dataAvailability', 'reach', 'impact', 'feasibility', 'riskEthics'
            ]
          }
        }
      });

      if (!response.text) {
        throw new Error('Gemini API returned an empty response.');
      }

      const generatedData = JSON.parse(response.text.trim());
      res.json(generatedData);
    } catch (err: any) {
      console.error('Error in /api/gemini/generate-usecase:', err);
      res.status(500).json({ 
        error: err.message || 'Failed to generate use case assessment. Ensure GEMINI_API_KEY is configured correctly.' 
      });
    }
  });

  // POST evaluate and audit AI Use Case Risks
  app.post('/api/gemini/review-usecase', async (req, res) => {
    const { useCase } = req.body;
    if (!useCase || typeof useCase !== 'object') {
       res.status(400).json({ error: 'A usecase object is required to run the review.' });
       return;
    }

    try {
      const ai = getGeminiClient();
      const systemInstruction = `You are a Chief Compliance & AI Ethics Officer at a premier global enterprise.
Perform a clinical, rigorous ethical risk and regulatory assessment of the provided AI Initiative.
Return standard, scannable regulatory classifications and guidelines.
Provide exactly:
1. "euAiActClass": The legal classification (Minimal Risk, Limited Risk, High Risk, or Prohibited) with a short rationale.
2. "ethicsAnalysis": Detailed assessment of bias, transparency, user data protection, and social impacts.
3. "regulatoryImplications": Relevant global regulations (such as GDPR, CCPA, or specific auditing mandates) that may trigger compliance work.
4. "securityControls": Precise recommended safety policies, human-in-the-loop validation checkpoints, or rate-limiting guards to deploy.
5. "deploymentRecommendation": A bulleted checklist of corporate rollout guidelines, scaling boundaries, and sandbox milestones.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Review the following AI Use Case:\n${JSON.stringify(useCase, null, 2)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              euAiActClass: { type: Type.STRING },
              ethicsAnalysis: { type: Type.STRING },
              regulatoryImplications: { type: Type.STRING },
              securityControls: { type: Type.STRING },
              deploymentRecommendation: { type: Type.STRING }
            },
            required: ['euAiActClass', 'ethicsAnalysis', 'regulatoryImplications', 'securityControls', 'deploymentRecommendation']
          }
        }
      });

      if (!response.text) {
        throw new Error('Gemini API returned an empty response.');
      }

      const reviewData = JSON.parse(response.text.trim());
      res.json(reviewData);
    } catch (err: any) {
      console.error('Error in /api/gemini/review-usecase:', err);
      res.status(500).json({ 
        error: err.message || 'Failed to review the AI use case. Ensure GEMINI_API_KEY is configured correctly.' 
      });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Opportunity Hub app serving on port ${PORT}`);
  });
}

startServer();
