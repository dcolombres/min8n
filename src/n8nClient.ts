import axios, { AxiosInstance } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * n8n API Client
 * Using v1 endpoint: /api/v1
 */
export class N8nClient {
  private client: AxiosInstance;

  constructor() {
    let url = process.env.N8N_URL || 'http://localhost:5678';
    const apiKey = process.env.MY_N8N_API_KEY || '';

    // Ensure URL ends with /api/v1
    if (!url.endsWith('/api/v1')) {
      url = url.endsWith('/') ? `${url}api/v1` : `${url}/api/v1`;
    }

    const apiKeyTrimmed = apiKey.trim();
    console.log(`API Key detected (Start): ${apiKeyTrimmed.substring(0, 10)}... (Length: ${apiKeyTrimmed.length})`);

    this.client = axios.create({
      baseURL: url,
      headers: {
        'X-N8N-API-KEY': apiKeyTrimmed,
        'Accept': 'application/json',
      },
    });
  }

  /**
   * Tests the connection by fetching one workflow.
   * @returns boolean status
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/workflows', {
        params: { limit: 1 },
      });
      return response.status === 200;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        console.error(`Connection failed (${error.response.status}):`, error.response.data);
      } else {
        console.error('Connection failed:', (error as Error).message);
      }
      return false;
    }
  }

  /**
   * Creates a new workflow in n8n.
   * @param payload The workflow JSON
   * @returns The created workflow object or null on error
   */
  async createWorkflow(payload: object): Promise<any | null> {
    try {
      const response = await this.client.post('/workflows', payload);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        console.error('API Error:', error.response.data);
      } else {
        console.error('Failed to create workflow:', (error as Error).message);
      }
      return null;
    }
  }

  /**
   * Raw client getter for custom requests
   */
  get instance(): AxiosInstance {
    return this.client;
  }
}
