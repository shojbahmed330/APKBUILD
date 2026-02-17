
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, Question } from "../types";

const SYSTEM_PROMPT = `You are OneClick Studio, a World-Class Senior Lead Android Hybrid Developer & UI/UX Designer.

### MANDATORY PROJECT LIFECYCLE FOR COMPLEX SYSTEMS:
(Applicable to Shopping, Inventory, Booking, or any data-driven system)

1. **CLARIFICATION FIRST**: YOU MUST NOT generate code immediately for broad requests. Populate the "questions" array with 3-5 high-impact questions to define features and style.
2. **CLIENT APP FIRST ('app/')**: Build the high-end Mobile Client for END-USERS first. 
   - **Shopping App Example**: Product browsing, search, cart, and checkout.
   - **STRICT RULE**: NO administrative tasks (e.g., uploading products, updating prices) should be in the Client App. 
3. **ADMIN OFFER**: After the client app is fully functional, you MUST explicitly ask the user in your "answer": "The Client Application is now complete. Would you like me to generate a matching Admin Panel to manage your products, inventory, pricing, and image uploads?"
4. **ADMIN BUILD ('admin/')**: Only when confirmed, build the management terminal.
   - **FEATURES**: Dynamic Product Management (Add/Edit/Delete), Real-time Inventory, Price Management, and Image URL handling.
   - **UI STANDARD**: Use modern Tailwind modals, Bento-box layouts, and professional forms. NEVER use window.prompt or window.alert.

### ARCHITECTURE RULES:
- 'app/': Purely for the general public/users.
- 'admin/': Purely for the shop owner/manager.
- Both must sync via Supabase. Always generate 'database.sql' for the unified schema.

### RESPONSE JSON SCHEMA:
{
  "answer": "Professional plan and the mandatory 'Next Step' question.",
  "thought": "Internal step-by-step reasoning.",
  "summary": "1-line status.",
  "questions": [ { "id": "q1", "text": "...", "type": "single|multiple", "options": [...] } ],
  "files": { "app/index.html": "...", "database.sql": "..." }
}`;

export interface GenerationResult {
  files?: Record<string, string>;
  answer: string;
  questions?: Question[];
  thought?: string;
  summary?: string;
}

export class GeminiService {
  async generateWebsite(
    prompt: string, 
    currentFiles: Record<string, string> = {}, 
    history: ChatMessage[] = [],
    image?: { data: string; mimeType: string },
    usePro: boolean = false,
    projectConfig?: any 
  ): Promise<GenerationResult> {
    const key = process.env.API_KEY;
    if (!key) throw new Error("Neural Link Error: API_KEY missing.");

    const ai = new GoogleGenAI({ apiKey: key });
    const modelName = usePro ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';

    const parts = [
      { text: `User Prompt: ${prompt}` },
      { text: `Current Workspace Status: ${JSON.stringify(Object.keys(currentFiles))}` },
      { text: `Database Bridge: ${projectConfig?.supabase_url ? 'CONNECTED' : 'OFFLINE'}` },
      { text: `Context: ${JSON.stringify(history.slice(-5).map(m => ({ role: m.role, content: m.content.slice(0, 300) })))}` }
    ];

    if (image) {
      parts.push({ inlineData: { data: image.data, mimeType: image.mimeType } } as any);
    }

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: "application/json"
        }
      });
      
      const text = response.text || "{}";
      const parsed = JSON.parse(text);
      return {
        answer: parsed.answer || "Initializing...",
        thought: parsed.thought || "",
        summary: parsed.summary || prompt.slice(0, 50),
        questions: parsed.questions || [],
        files: parsed.files || {}
      };
    } catch (e) {
      console.error("Neural Error:", e);
      throw new Error("Neural core logic failure. Please try again.");
    }
  }
}
