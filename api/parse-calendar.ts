import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { base64Data, mimeType = 'image/jpeg', fileName } = req.body || {};

  if (!base64Data) {
    return res.status(400).json({ error: 'Missing base64Data' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      fallback: true,
      message: 'Server Gemini key not configured, default events loaded.'
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;

    const prompt = `Analyze this university/college Academic Calendar circular document.
Extract all key academic events, milestones, examinations, vacations, and submission dates.

Return a JSON object:
{
  "title": "<e.g. Academic Calendar 2026-27>",
  "academicYear": "<e.g. ACY 2026-27>",
  "events": [
    {
      "id": "event-1",
      "title": "<e.g. Commencement of Classes>",
      "type": "term" | "exam" | "holiday" | "event" | "submission",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "description": "<brief description>"
    }
  ]
}
Ensure dates are strictly in YYYY-MM-DD format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: cleanBase64
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsedJson = JSON.parse(response.text || '{}');
    return res.status(200).json(parsedJson);
  } catch (error: any) {
    console.error('Error parsing calendar with Gemini:', error);
    return res.status(200).json({
      fallback: true,
      error: error.message
    });
  }
}
