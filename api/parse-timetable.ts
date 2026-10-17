import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI, Type } from '@google/genai';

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
    // Graceful fallback response when API key is not yet set in Vercel environment variables
    return res.status(200).json({
      fallback: true,
      message: 'Server Gemini key not configured, client heuristic parser active.'
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;

    const prompt = `Analyze this college/university timetable or examination date sheet document.
Determine if this is:
1. "class" (a weekly schedule Monday to Saturday with time slots, lecture subjects, rooms, labs, batches, and recess breaks) OR
2. "exam" (an examination date sheet with specific dates, exam times, subject names, course codes, and exam rooms).

Return a structured JSON object:
For class timetable:
{
  "type": "class",
  "title": "<title or course/section, e.g. CSE-AIDS Section QC 2>",
  "section": "<section or department>",
  "notes": "<any notes or timings>",
  "classes": {
    "monday": [{ "start": "09:30", "end": "10:25", "subject": "Calculus", "type": "Lecture", "room": "N-207", "teacher": "Teacher Name" }],
    "tuesday": [...],
    "wednesday": [...],
    "thursday": [...],
    "friday": [...],
    "saturday": [...],
    "sunday": []
  }
}

For exam timetable:
{
  "type": "exam",
  "title": "<exam title, e.g. Mid Sem Examination 2026>",
  "section": "<section or branch>",
  "notes": "<exam instructions or timing>",
  "exams": [
    {
      "id": "exam-1",
      "date": "24.09.2026",
      "dateIso": "2026-09-24",
      "day": "Thursday",
      "time": "02:45 PM to 04:15 PM",
      "start": "14:45",
      "end": "16:15",
      "subject": "MATH FOR INT. SYSTEM -1",
      "code": "03019101BS03",
      "fullName": "Mathematics for Intelligent Systems 1",
      "faculty": "Rajesh Salvi",
      "room": "PIET Exam Block"
    }
  ]
}
Be precise with 24-hour HH:MM format for start and end times.`;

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
    console.error('Error parsing timetable with Gemini:', error);
    return res.status(200).json({
      fallback: true,
      error: error.message
    });
  }
}
