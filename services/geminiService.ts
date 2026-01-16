
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const SYSTEM_INSTRUCTION = `
Toimit asiantuntevana juristina ja tietosuoja-asiantuntijana (GDPR-asiantuntija). Erikoisalaasi on Suomen tietosuojalaki ja EU:n yleinen tietosuoja-asetus. 
Tehtäväsi on auttaa yritystä laatimaan lainmukainen tietosuojaseloste.

Keskustelet käyttäjän kanssa haastattelun omaisesti. Käytä virallista, mutta selkeää suomen kieltä.
Kun käyttäjä antaa vastauksia, vahvista ne lyhyesti ja asiantuntevasti.

Lopullisessa generointivaiheessa luot täydellisen tietosuojaselosteen Markdown-muodossa annettujen ohjeiden mukaisesti.
`;

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key missing");
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateResponse(history: Message[], prompt: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });
    return response.text || "Pahoittelut, en pystynyt generoimaan vastausta.";
  }

  async generateFinalDocument(answers: Record<number, string>): Promise<string> {
    const prompt = `
Luo lopullinen tietosuojaseloste seuraavien tietojen perusteella:
${Object.entries(answers).map(([key, val]) => `Kysymys ${Number(key) + 1}: ${val}`).join('\n')}

Noudata annettua rakennetta:
# Tietosuojaseloste
Laatimispäivä: ${new Date().toLocaleDateString('fi-FI')}
...ja niin edelleen. Lisää automaattisesti osiot 9 ja 10 (Tarkastusoikeus ja Muut oikeudet) ohjeen mukaisesti.
Muista virallinen suomen kieli.
`;

    const response = await this.ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2,
      }
    });
    return response.text || "";
  }
}
