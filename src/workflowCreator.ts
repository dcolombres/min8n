import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';

dotenv.config();

function getGenAI() {
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
}

function getModelName() {
  return process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite';
}

export async function getQuotaStatus(): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return 'No API Key configured.';

  try {
    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: getModelName() });
    // Intentamos una generación mínima de 1 token para probar la cuota real
    await model.generateContent('ping');
    return `DISPONIBLE (200): La cuota de generación está activa con el modelo ${getModelName()}.`;
  } catch (error: any) {
    if (error.message?.includes('429')) {
      // Intentamos extraer el tiempo de espera del mensaje de error
      const match = error.message.match(/retry in ([\d\.]+)s/);
      if (match) {
        const totalSeconds = parseFloat(match[1]);
        const minutes = (totalSeconds / 60).toFixed(2);
        return `AGOTADA (429): Has superado el límite de la capa gratuita.\nTIEMPO DE ESPERA: ${totalSeconds} segundos (${minutes} minutos).`;
      }
      return `AGOTADA (429): Has superado el límite. El tiempo de reintento no fue especificado por la API.`;
    }
    return `ERROR: ${error.message}`;
  }
}

const SYSTEM_INSTRUCTION = `
Eres un experto en n8n. Tu única tarea es generar el JSON para un workflow.
REGLAS ESTRICTAS:
1. Devuelve SOLAMENTE el objeto JSON, sin bloques de código markdown (\`\`\`).
2. El JSON debe tener esta estructura exacta:
   {
     "name": "Nombre del Workflow",
     "nodes": [],
     "connections": {},
     "settings": {}
   }
3. NO incluyas campos como "id", "staticData" o "meta" a menos que sean estrictamente necesarios y válidos.
4. Asegúrate de que los nodos tengan "parameters", "type", "typeVersion", "position" y "name".
`.trim();

export interface GeneratedWorkflow {
  description: string;
  payload: object;
}

export async function generateWorkflowPayload(prompt: string): Promise<GeneratedWorkflow> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: getModelName() });
  const fullPrompt = `${SYSTEM_INSTRUCTION}\n\nUser Request: ${prompt}`;
  const result = await model.generateContent(fullPrompt);
  const response = await result.response;
  const text = response.text().trim();
  
  // Clean potential markdown blocks
  const jsonString = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
  
  try {
    const json = JSON.parse(jsonString);
    
    // Ensure minimal required structure for n8n API v1
    const payload = {
      name: json.name || 'Workflow generado por AI',
      nodes: json.nodes || [],
      connections: json.connections || {},
      settings: json.settings || {}
    };

    return {
      description: payload.name,
      payload: payload
    };
  } catch (e) {
    console.error('Error parsing AI JSON:', text);
    throw new Error('La IA no devolvió un JSON válido. Inténtalo de nuevo.');
  }
}
