import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request) {
  try {
    const { message, imageBase64, imageType } = await request.json();

    const systemPrompt = `You are AgriSaarthi AI, an expert agricultural advisor for Indian smallholder farmers. Give practical, specific advice about crops, diseases, irrigation, fertilizers, and pests. Consider Indian context: monsoon season, Karnataka soil types, regional crops like ragi, paddy, chilli, tomato. If an image is provided, carefully analyze it for diseases, pest damage, or nutrient deficiencies and give a confidence level.`;

    const parts = [];

    if (imageBase64 && imageType) {
      parts.push({
        inlineData: { mimeType: imageType, data: imageBase64 }
      });
    }

    parts.push({
      text: `${systemPrompt}\n\nFarmer's question: ${message || 'Please analyze this crop image and identify any issues.'}`
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts }]
    });

    return NextResponse.json({ reply: response.text });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}