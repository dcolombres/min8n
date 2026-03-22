import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { N8nClient } from './n8nClient';
import { generateWorkflowPayload, getQuotaStatus } from './workflowCreator';

const rl = readline.createInterface({ input, output });

/**
 * Updates the .env file with a new Gemini API Key
 */
export async function updateGeminiKey(newKey: string) {
  const envPath = path.join(process.cwd(), '.env');
  let content = '';
  try {
    content = fs.readFileSync(envPath, 'utf8');
  } catch (e) {}
  
  if (content.includes('GEMINI_API_KEY=')) {
    content = content.replace(/GEMINI_API_KEY=.*/, `GEMINI_API_KEY=${newKey}`);
  } else {
    content += `\nGEMINI_API_KEY=${newKey}`;
  }
  
  fs.writeFileSync(envPath, content.trim() + '\n');
  process.env.GEMINI_API_KEY = newKey; // Update current process
}

/**
 * Updates the .env file with a new Gemini Model
 */
export async function updateGeminiModel(modelName: string) {
  const envPath = path.join(process.cwd(), '.env');
  let content = '';
  try {
    content = fs.readFileSync(envPath, 'utf8');
  } catch (e) {}
  
  if (content.includes('GEMINI_MODEL=')) {
    content = content.replace(/GEMINI_MODEL=.*/, `GEMINI_MODEL=${modelName}`);
  } else {
    content += `\nGEMINI_MODEL=${modelName}`;
  }
  
  fs.writeFileSync(envPath, content.trim() + '\n');
  process.env.GEMINI_MODEL = modelName; // Update current process
}

/**
 * Validates a Gemini API Key by listing models
 */
export async function validateGeminiKey(key: string): Promise<boolean> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${key}`);
    const data = await response.json();
    return !data.error;
  } catch {
    return false;
  }
}

/**
 * Lists available Gemini models
 */
export async function listModels(key: string): Promise<string[]> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${key}`);
    const data = await response.json();
    if (data.models) {
      return data.models
        .filter((m: any) => m.name.startsWith('models/'))
        .map((m: any) => m.name.replace('models/', ''));
    }
    return [];
  } catch {
    return [];
  }
}

async function processPrompt(client: N8nClient, description: string) {
  try {
    console.log(`\n--- Thinking... Generating workflow for: "${description}" ---`);
    const { description: aiDescription, payload } = await generateWorkflowPayload(description);
    
    console.log(`\nAI Description: ${aiDescription}`);
    console.log('--- Creating workflow in n8n... ---');
    
    const result = await client.createWorkflow(payload);
    
    if (result && result.id) {
      const baseUrl = process.env.N8N_URL?.replace('/api/v1', '');
      console.log('SUCCESS: Workflow created!');
      console.log(`ID: ${result.id}`);
      console.log(`URL: ${baseUrl}/workflow/${result.id}`);
    } else {
      console.error('ERROR: Could not create workflow in n8n.');
    }
  } catch (error) {
    console.error(`\nERROR: ${(error as Error).message}`);
  }
}

async function main() {
  const client = new N8nClient();

  console.log('--- min8n Interactive CLI ---');
  console.log('Connecting to n8n...');
  const isConnected = await client.testConnection();
  
  if (!isConnected) {
    console.error('ERROR: Unauthorized. Check MY_N8N_API_KEY in .env');
    process.exit(1);
  }
  console.log('SUCCESS: Connected to n8n.\n');

  console.log('Available Commands:');
  console.log('  /prompt <desc>  - Generate and create an n8n workflow');
  console.log('  /auth <key>    - Update Gemini API Key');
  console.log('  /models        - Choose Gemini model');
  console.log('  /quota         - Check Gemini API usage and limits');
  console.log('  /exit          - Close the application\n');

  while (true) {
    const answer = await rl.question('min8n> ');
    const trimmed = answer.trim();

    if (trimmed.toLowerCase() === '/exit') break;

    if (trimmed.startsWith('/quota')) {
      console.log('\n--- Checking Gemini Quota Status... ---');
      const status = await getQuotaStatus();
      console.log(status + '\n');
      continue;
    }

    if (trimmed.startsWith('/models')) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.error('ERROR: GEMINI_API_KEY not found. Use /auth first.');
        continue;
      }

      console.log('Fetching available models...');
      const models = await listModels(apiKey);
      if (models.length === 0) {
        console.error('ERROR: Could not fetch models.');
        continue;
      }

      console.log('\nAvailable Models:');
      models.forEach((m, i) => console.log(`${i + 1}. ${m}`));
      console.log(`Current model: ${process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite'}`);
      
      const choice = await rl.question('\nSelect model number or name (leave empty to cancel): ');
      const choiceTrimmed = choice.trim();
      
      if (!choiceTrimmed) continue;

      let selectedModel = '';
      const index = parseInt(choiceTrimmed) - 1;
      if (!isNaN(index) && index >= 0 && index < models.length) {
        selectedModel = models[index];
      } else if (models.includes(choiceTrimmed)) {
        selectedModel = choiceTrimmed;
      } else {
        console.error('ERROR: Invalid choice.');
        continue;
      }

      await updateGeminiModel(selectedModel);
      console.log(`SUCCESS: Model updated to ${selectedModel}\n`);
      continue;
    }

    if (trimmed.startsWith('/auth ')) {
      const newKey = trimmed.slice(6).trim();
      console.log('Validating new API Key...');
      if (await validateGeminiKey(newKey)) {
        await updateGeminiKey(newKey);
        console.log('SUCCESS: Gemini API Key updated and saved to .env');
      } else {
        console.error('ERROR: Invalid API Key. Not saved.');
      }
      continue;
    }

    if (trimmed.startsWith('/prompt ')) {
      const prompt = trimmed.slice(8).trim();
      if (prompt) await processPrompt(client, prompt);
      else console.log('Error: Provide a description.');
    } else if (trimmed) {
      console.log(`Unknown command. Use /prompt, /auth, /quota or /exit.`);
    }
  }

  console.log('Goodbye!');
  rl.close();
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
