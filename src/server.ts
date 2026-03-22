import express from 'express';
import path from 'path';
import * as dotenv from 'dotenv';
import { N8nClient } from './n8nClient';
import { generateWorkflowPayload, getQuotaStatus } from './workflowCreator';
import { listModels, updateGeminiKey, updateGeminiModel, validateGeminiKey } from './client';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// API Status & n8n Connection
app.get('/api/status', async (req, res) => {
  const client = new N8nClient();
  const isConnected = await client.testConnection();
  res.json({
    connected: isConnected,
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite',
    hasApiKey: !!process.env.GEMINI_API_KEY
  });
});

// Gemini Quota
app.get('/api/quota', async (req, res) => {
  const status = await getQuotaStatus();
  res.json({ status });
});

// Gemini Models
app.get('/api/models', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(400).json({ error: 'No API Key' });
  
  const models = await listModels(apiKey);
  res.json({ models, current: process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite' });
});

app.post('/api/models', async (req, res) => {
  const { model } = req.body;
  if (!model) return res.status(400).json({ error: 'Model name required' });
  
  await updateGeminiModel(model);
  res.json({ success: true, model });
});

// Gemini Auth
app.post('/api/auth', async (req, res) => {
  const { key } = req.body;
  if (!key) return res.status(400).json({ error: 'Key required' });
  
  const isValid = await validateGeminiKey(key);
  if (isValid) {
    await updateGeminiKey(key);
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid API Key' });
  }
});

// Generate Workflow
app.post('/api/prompt', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt required' });

  try {
    const client = new N8nClient();
    const { description, payload } = await generateWorkflowPayload(prompt);
    const result = await client.createWorkflow(payload);

    if (result && result.id) {
      const baseUrl = process.env.N8N_URL?.replace('/api/v1', '');
      res.json({
        success: true,
        id: result.id,
        url: `${baseUrl}/workflow/${result.id}`,
        description
      });
    } else {
      res.status(500).json({ error: 'Could not create workflow in n8n' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`min8n web server running at http://localhost:${port}`);
});
