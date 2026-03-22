import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';

dotenv.config();

async function diagnose() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('No GEMINI_API_KEY found in .env');
    return;
  }

  console.log('--- Gemini Diagnosis ---');
  console.log(`API Key starts with: ${apiKey.substring(0, 10)}...`);

  const genAI = new GoogleGenerativeAI(apiKey);
  
  try {
    console.log('\nFetching models via v1...');
    // @ts-ignore - access internal client for diagnosis if needed or just use standard
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`);
    const data = await response.json();
    
    if (data.error) {
      console.error('API Error:', data.error.message);
    } else {
      console.log('Available models (v1):');
      data.models?.forEach((m: any) => console.log(` - ${m.name} (Supports: ${m.supportedGenerationMethods})`));
    }
  } catch (e) {
    console.error('Fetch failed:', (e as Error).message);
  }
}

diagnose();
