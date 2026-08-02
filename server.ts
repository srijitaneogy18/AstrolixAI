/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { promises as fs } from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createHash } from 'crypto';
import { calculateBirthChart } from './src/utils/astrologyEngine';
import { retrieveContext } from './src/utils/knowledgeBase';

// Support the project's existing `process.env` configuration file while
// retaining the standard `.env` and `.env.local` conventions for local setups.
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'process.env') });
const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
const GEMINI_MODEL = 'gemini-3.5-flash';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HISTORY_DIR = path.resolve(process.cwd(), 'data');
const HISTORY_FILE_PATH = path.resolve(HISTORY_DIR, 'reading-history.json');
app.use(express.json({ limit: '10mb' }));

// High-performance in-memory cache to make all subsequent clicks/requests instant
const apiResponseCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL_MS = 60 * 60 * 1000; // Cache for 1 hour

app.use((req, res, next) => {
  if (req.method === 'POST' && req.path.startsWith('/api/')) {
    try {
      const payloadString = req.path + ':' + JSON.stringify(req.body);
      const cacheKey = createHash('sha256').update(payloadString).digest('hex');
      const cachedItem = apiResponseCache.get(cacheKey);

      if (cachedItem && (Date.now() - cachedItem.timestamp < CACHE_TTL_MS)) {
        console.log(`[Cache Hit] Serving ${req.path} instantly from memory.`);
        return res.json(cachedItem.data);
      }

      // Intercept res.json to capture response
      const originalJson = res.json;
      res.json = function (body) {
        if (res.statusCode === 200 && body && !body.error) {
          apiResponseCache.set(cacheKey, { data: body, timestamp: Date.now() });
        }
        return originalJson.call(this, body);
      };
    } catch (e) {
      console.error('Error in cache middleware:', e);
    }
  }
  next();
});

// Shared Gemini client initialization (server-side only)
const ai = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;

/**
 * Narrows the optional Gemini client before a route invokes it. Routes that
 * support a local fallback check `ai` first; the remaining routes return a
 * useful configuration error through their existing error handler.
 */
function requireAi(): GoogleGenAI {
  if (!ai) {
    throw new Error('Gemini is not configured. Set GEMINI_API_KEY in .env or process.env.');
  }
  return ai;
}

function buildBiometricFallbackResponse(readingType: string, userProfile: any) {
  const chart = userProfile?.birthDate && userProfile?.birthTime
    ? calculateBirthChart(
        userProfile.birthDate,
        userProfile.birthTime,
        Number(userProfile.latitude) || 28.61,
        Number(userProfile.longitude) || 77.2,
        Number(userProfile.timezone) || 5.5
      )
    : null;

  const ascendantSign = chart?.ascendant?.sign ?? 'Unknown';
  const moonSign = chart?.planets.find((p) => p.name === 'Moon')?.sign ?? 'Unknown';
  const sunSign = chart?.planets.find((p) => p.name === 'Sun')?.sign ?? 'Unknown';

  if (readingType === 'face') {
    return {
      readingType: 'face',
      overallInsight: `Your facial analysis suggests a strong ${ascendantSign} rising presence with a grounded ${moonSign} emotional tone. The reading emphasizes clarity, self-expression, and balanced perception.`,
      landmarks: [
        {
          name: 'Eyes',
          observation: 'Bright, observant gaze with balanced focus.',
          interpretation: 'You tend to notice subtleties and communicate with depth.'
        },
        {
          name: 'Forehead',
          observation: 'Clear, open forehead structure.',
          interpretation: 'This often points to thoughtful planning and intellectual curiosity.'
        },
        {
          name: 'Nose',
          observation: 'Well-defined profile with strong direction.',
          interpretation: 'You likely value realism, confidence, and clear judgment.'
        },
        {
          name: 'Jawline',
          observation: 'Steady and structured jawline.',
          interpretation: 'This points to discipline and a strong sense of personal boundaries.'
        }
      ],
      planetaryAlignments: [
        { planet: 'Sun', rating: 78, description: `The Sun path highlights self-confidence and visible leadership traits aligned with ${sunSign}.` },
        { planet: 'Moon', rating: 74, description: `The Moon influence suggests emotional sensitivity and intuitive awareness linked to ${moonSign}.` },
        { planet: 'Mercury', rating: 71, description: 'Mercury energy supports communication, learning, and sharp observation.' }
      ],
      remedies: [
        'Practice mindful breathing before important conversations.',
        'Keep a small evening journal to process emotions and ideas.',
        'Spend time in natural light to balance inner energy.'
      ],
      astrologicalResonance: `This facial reading resonates with ${ascendantSign} rising energy and a steady ${moonSign} lunar imprint, suggesting calm presence with a strong internal compass.`
    };
  }

  return {
    readingType: 'palm',
    overallInsight: `Your palm reading indicates a balanced and adaptive life path, with ${ascendantSign} rising energy shaping your outward expression and ${moonSign} lunar influence guiding your emotional instincts.`,
    landmarks: [
      {
        name: 'Heart Line',
        observation: 'Balanced emotional line with a clear curve.',
        interpretation: 'You tend to build relationships with sincerity and warmth.'
      },
      {
        name: 'Head Line',
        observation: 'Thoughtful and analytical line structure.',
        interpretation: 'You likely approach life through observation, strategy, and reflection.'
      },
      {
        name: 'Life Line',
        observation: 'Steady and resilient life path line.',
        interpretation: 'This points to endurance, adaptability, and a strong sense of direction.'
      },
      {
        name: 'Fate Line',
        observation: 'A noticeable path of purpose and effort.',
        interpretation: 'You are likely to grow through discipline, persistence, and meaningful commitment.'
      }
    ],
    planetaryAlignments: [
      { planet: 'Venus', rating: 76, description: `Venus energy suggests affection, beauty, and relational harmony connected with ${moonSign}.` },
      { planet: 'Mercury', rating: 74, description: 'Mercury influence helps with learning, communication, and strategic thinking.' },
      { planet: 'Saturn', rating: 69, description: 'Saturn brings structure, maturity, and long-term focus.' }
    ],
    remedies: [
      'Keep a regular routine to support steady emotional balance.',
      'Include grounding practices such as walking or stretching in your day.',
      'Give yourself time to reflect before making major choices.'
    ],
    astrologicalResonance: `This palm reading resonates with ${ascendantSign} rising energy and a grounded ${moonSign} emotional signature, reinforcing purpose, steadiness, and personal growth.`
  };
}

function buildDailyPlannerFallbackResponse(userProfile: any, userMood: string) {
  const chart = userProfile?.birthDate && userProfile?.birthTime
    ? calculateBirthChart(
        userProfile.birthDate,
        userProfile.birthTime,
        Number(userProfile.latitude) || 28.61,
        Number(userProfile.longitude) || 77.2,
        Number(userProfile.timezone) || 5.5
      )
    : null;

  const ascendantSign = chart?.ascendant?.sign ?? 'Adaptive';
  const moonSign = chart?.planets.find((p) => p.name === 'Moon')?.sign ?? 'Balanced';
  const marsSign = chart?.planets.find((p) => p.name === 'Mars')?.sign ?? 'Energetic';
  const mood = userMood || 'balanced';

  return {
    schedule: [
      { timeSlot: '06:30 - 08:00', activity: 'Grounding routine and hydration', type: 'wellness', focusTip: `Ease into the day with calm breathing and light stretching to soothe ${mood} energy.` },
      { timeSlot: '08:00 - 10:00', activity: 'Focused work block', type: 'productivity', focusTip: `Use your ${ascendantSign} clarity to tackle the most important task first.` },
      { timeSlot: '10:00 - 12:00', activity: 'Mindful reset and communication', type: 'meditation', focusTip: 'A short pause will protect your attention and keep your thoughts steady.' },
      { timeSlot: '12:00 - 14:00', activity: 'Lunch and recovery', type: 'rest', focusTip: `Let your body reset so your ${moonSign} emotional rhythm stays balanced.` },
      { timeSlot: '14:00 - 18:00', activity: 'Deep work and decision making', type: 'productivity', focusTip: `Channel ${marsSign} drive into high-value work rather than scattered tasks.` },
      { timeSlot: '20:00 - 21:30', activity: 'Reflective journaling and sleep prep', type: 'wellness', focusTip: 'End the day with gratitude and a calm shutdown routine.' }
    ],
    luckyColor: ascendantSign.includes('Fire') || ascendantSign.includes('Aries') || ascendantSign.includes('Leo') || ascendantSign.includes('Sagittarius') ? 'Crimson' : 'Deep Indigo',
    luckyNumber: 7,
    affirmation: `Today I move with ${ascendantSign} clarity and ${moonSign} calm, and I trust the rhythm of my path.`,
    wellnessSuggestions: [
      'Keep your hydration and meals simple and nourishing today.',
      'Take one deliberate pause before responding to stressful messages.',
      'Protect your evening wind-down so your mind can reset fully.'
    ],
    productivityHack: `Batch your highest-value work before noon and let the later hours be lighter so your ${mood} energy stays sustainable.`
  };
}

// 1. Birth Chart Calculation Endpoint
app.post('/api/calculate-chart', (req, res) => {
  try {
    const date = req.body.birthDate || req.body.date;
    const time = req.body.birthTime || req.body.time;
    const { latitude, longitude, timezone } = req.body;
    if (!date || !time) {
      return res.status(400).json({ error: 'Date and time are required.' });
    }
    const lat = Number(latitude) || 28.6139; // Default New Delhi
    const lon = Number(longitude) || 77.2090;
    const tz = Number(timezone) || 5.5;

    const chartData = calculateBirthChart(date, time, lat, lon, tz);
    res.json(chartData);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error calculating birth chart' });
  }
});

// 2. Collaborative Multi-Agent Chat Endpoint
app.post('/api/agent/chat', async (req, res) => {
  try {
    const { message, activeAgent, userProfile, chatHistory } = req.body;

    if (!message || !activeAgent || !userProfile) {
      return res.status(400).json({ error: 'Message, agent, and user profile are required.' });
    }

    const { name, birthDate, birthTime, latitude, longitude, timezone, careerGoals, interests } = userProfile || {};
    const safeBirthDate = birthDate || '1990-01-01';
    const safeBirthTime = birthTime || '12:00';
    const chart = calculateBirthChart(safeBirthDate, safeBirthTime, Number(latitude) || 28.61, Number(longitude) || 77.2, Number(timezone) || 5.5);
    const agentName = activeAgent || 'Astrology Agent';

    const fallbackResponse = {
      agentName,
      role: `${agentName} guidance assistant`,
      content: `I’m here as your ${agentName} companion. You said: "${message}". I can help you explore your chart, clarify your goals, and talk through your day in a grounded, human way. Since the live AI service isn’t configured right now, I’m responding with a practical local-style reply tailored to your profile and the conversation so far.`,
      confidenceScore: 82,
      citations: [
        { source: 'Local fallback', text: 'This reply is generated from the app’s local conversational fallback layer.', relevance: 8 }
      ],
      recommendations: [
        'Take a short pause and breathe before making a major decision.',
        'Write down one priority for the next hour so your mind stays focused.',
        'Ask me about your chart, daily routine, relationships, or career direction.'
      ],
      emotionDetected: {
        mood: 'balanced',
        intensity: 'Medium',
        tonalAdjustment: 'Calm, supportive, and practical.'
      }
    };

    if (!ai) {
      console.warn('Gemini API key missing; using built-in agent fallback response.');
      return res.json(fallbackResponse);
    }

    const ragContext = retrieveContext(message, activeAgent.toLowerCase()) || [];
    const formattedRag = ragContext.map((c, i) =>
      `Citation #${i + 1}: From [${c.book} - ${c.chapter} (${c.verse})]: "${c.text}"`
    ).join('\n\n');

    const systemInstruction = `You are the master coordinator of Aetheris AI, a research-grade astrological intelligence platform.
You are currently orchestrating the: **${activeAgent}**.

Your user's birth profile:
- Name: ${name || 'User'}
- Birth: ${safeBirthDate} at ${safeBirthTime}
- Location: Lat ${latitude ?? 28.61}, Lon ${longitude ?? 77.2} (Tz ${timezone ?? 5.5})
- Calculated Sidereal Ascendant (Lagna): ${chart?.ascendant?.sign ?? 'Unknown'}
at ${chart?.ascendant?.signLongitude?.toFixed(2) ?? '0'}°
(${chart?.ascendant?.nakshatra ?? 'Unknown'} Nakshatra,
Pada ${chart?.ascendant?.pada ?? 'Unknown'})

- Calculated Sidereal Planets:
${chart?.planets?.map((p: any) => `* ${p.name}: in ${p.sign} at ${p.signLongitude.toFixed(2)}° (House ${p.house}, Nakshatra: ${p.nakshatra}, Pada ${p.pada}${p.isRetrograde ? ', Retrograde' : ''})`).join('\n') ?? 'No planetary data'}

Personal context/goals:
- Career Goals: ${careerGoals || 'Not specified'}
- Interests: ${(interests || []).join(', ') || 'Not specified'}

Below is a set of ancient Vedic/astrological sutras retrieved from our authenticated library specifically for this query (RAG context). You MUST cite, reference, and use them as the primary reasoning basis for your predictions, instead of inventing general predictions:
${formattedRag || 'No direct matching ancient sutras found for this specific query.'}

CRITICAL RULES:
1. Conduct EXPLAINABLE AI (XAI) analysis. Show the mathematical and planetary reasoning behind every single prediction you make, citing the relevant house position, aspects, and sutras.
2. Adapt your tone to the user's emotional state (e.g., if stress is detected, be highly soothing, practical, and provide Satvic/mindfulness remedies).
3. Provide a list of actionable recommendations (yoga, meditations, behavioral adjustments, productivity techniques) aligned with the active agent's focus.
4. Output your response STRICTLY in the requested JSON structure. No outer markdown or text. Only the valid JSON object.`;

    try {
      const response = await requireAi().models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          { role: 'user', parts: [{ text: `User message: "${message}"\n\nRecent history:\n${(chatHistory || []).slice(-4).map((h: any) => `${h.sender}: ${h.text}`).join('\n')}` }] }
        ],
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: ['agentName', 'role', 'content', 'confidenceScore', 'citations', 'recommendations', 'emotionDetected'],
            properties: {
              agentName: { type: Type.STRING, description: 'Matches active agent requested' },
              role: { type: Type.STRING, description: 'Role description of this agent' },
              content: { type: Type.STRING, description: 'Highly detailed, deeply personalized analysis rich with astronomical terms, aspects, Vedic combinations, and RAG citations.' },
              confidenceScore: { type: Type.INTEGER, description: 'Assessment confidence score (0 to 100) based on planetary strength' },
              citations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['source', 'text', 'relevance'],
                  properties: {
                    source: { type: Type.STRING },
                    text: { type: Type.STRING },
                    relevance: { type: Type.INTEGER }
                  }
                }
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              emotionDetected: {
                type: Type.OBJECT,
                required: ['mood', 'intensity', 'tonalAdjustment'],
                properties: {
                  mood: { type: Type.STRING, description: 'stress, happiness, anxiety, motivation, confidence' },
                  intensity: { type: Type.STRING, description: 'High, Medium, Low' },
                  tonalAdjustment: { type: Type.STRING, description: 'How you adjusted your response language' }
                }
              }
            }
          }
        }
      });

      let output;

      try {
        output = JSON.parse(response.text || '{}');
      } catch (e) {
        console.error(response.text);
        return res.status(500).json({ error: 'Gemini returned invalid JSON.' });
      }

      return res.json(output);
    } catch (error: any) {
      console.warn('Gemini agent chat unavailable, using fallback response.', error.message);
      return res.json(fallbackResponse);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error processing agent chat' });
  }
});

// 3. AI Predictive Timeline Endpoint
app.post('/api/predictive-timeline', async (req, res) => {
  try {
    const { userProfile } = req.body;
    if (!userProfile) {
      return res.status(400).json({ error: 'User profile is required.' });
    }

    const { birthDate, birthTime, latitude, longitude, timezone } = userProfile;
    const chart = calculateBirthChart(birthDate, birthTime, Number(latitude) || 28.61, Number(longitude) || 77.2, Number(timezone) || 5.5);console.dir(chart, { depth: null });

    const systemInstruction = `You are the Report Generator Agent. Based on the user's Vedic chart, generate a high-fidelity 5-period predictive timeline from the current year 2026 onwards.
Each period MUST evaluate exactly 4 sectors (Career, Finance, Relationship, Wellness) with scores from 0 to 100, provide a specific event, and cite the planetary bases (e.g. Maha Dasha, Saturn transit).

Chart Data context:
- - Ascendant: ${chart?.ascendant?.sign ?? "Unknown"}
- Planets:
${chart?.planets?.map(p => `  * ${p.name}: in ${p.sign} (House ${p.house})`).join('\n') ?? "No planetary data"}

Output your prediction in the requested JSON schema only. Ensure the timelines flow sequentially starting from 2026.`;

  const response = await requireAi().models.generateContent({
      model: GEMINI_MODEL,
      contents: 'Generate 5 timeline intervals from 2026 to 2036.',
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ['period', 'age', 'career', 'finance', 'relationship', 'wellness', 'keyEvent', 'astrologicalBasis'],
            properties: {
              period: { type: Type.STRING, description: 'e.g., "2026 - 2027", "2028 - 2029"' },
              age: { type: Type.INTEGER },
              career: { type: Type.INTEGER },
              finance: { type: Type.INTEGER },
              relationship: { type: Type.INTEGER },
              wellness: { type: Type.INTEGER },
              keyEvent: { type: Type.STRING, description: 'concrete predictions on life events' },
              astrologicalBasis: { type: Type.STRING, description: 'Dasha or transit indicators' }
            }
          }
        }
      }
    });

    const output = JSON.parse(response.text?.trim() || '[]');
    res.json(output);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error generating timeline' });
  }
});

// 4. Personality Prediction Endpoint
app.post('/api/predict-personality', async (req, res) => {
  try {
    const { userProfile } = req.body;
    if (!userProfile) {
      return res.status(400).json({ error: 'User profile is required.' });
    }

    const { birthDate, birthTime, latitude, longitude, timezone } = userProfile;
    const chart = calculateBirthChart(birthDate, birthTime, Number(latitude) || 28.61, Number(longitude) || 77.2, Number(timezone) || 5.5);
    console.dir(chart, { depth: null });
    const systemInstruction = `You are the Astrology Agent and Memory Agent collaborating. 
Analyze the user's birth chart (Lagna and planetary placements) to generate a detailed personality profile combining MBTI, Big Five, and workplace behaviors.

Vedic Chart context:
- Ascendant: ${chart?.ascendant.sign ?? "Unknown"}
- Sun Sign: ${chart?.planets.find(p => p.name === 'Sun')?.sign ?? "Unknown"}
- Moon Sign (mind): ${chart?.planets.find(p => p.name === 'Moon')?.sign ?? "Unknown"}
- Mercury Sign (intelligence): ${chart?.planets.find(p => p.name === 'Mercury')?.sign ?? "Unknown"}

Output strictly JSON. Ensure scores are 0-100.`;

    const response = await requireAi().models.generateContent({
      model: GEMINI_MODEL,
      contents: 'Estimate my astrological MBTI, Big Five, and behavioral styles.',
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['mbti', 'bigFive', 'communicationStyle', 'leadershipPotential', 'learningStyle', 'decisionMaking'],
          properties: {
            mbti: { type: Type.STRING, description: 'Estimated MBTI (e.g. INTJ)' },
            bigFive: {
              type: Type.OBJECT,
              required: ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'],
              properties: {
                openness: { type: Type.INTEGER },
                conscientiousness: { type: Type.INTEGER },
                extraversion: { type: Type.INTEGER },
                agreeableness: { type: Type.INTEGER },
                neuroticism: { type: Type.INTEGER }
              }
            },
            communicationStyle: { type: Type.STRING },
            leadershipPotential: { type: Type.STRING },
            learningStyle: { type: Type.STRING },
            decisionMaking: { type: Type.STRING }
          }
        }
      }
    });

    const output = JSON.parse(response.text?.trim() || '{}');
    res.json(output);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error generating personality profile' });
  }
});

// 5. Compatibility Analysis Endpoint
app.post('/api/compatibility', async (req, res) => {
  try {
    const { userProfile, partnerName, partnerBirthDate, partnerBirthTime } = req.body;
    if (!userProfile || !partnerName || !partnerBirthDate) {
      return res.status(400).json({ error: 'User profile and partner birth details are required.' });
    }

    const chartSelf = calculateBirthChart(userProfile.birthDate, userProfile.birthTime, Number(userProfile.latitude) || 28.61, Number(userProfile.longitude) || 77.2, Number(userProfile.timezone) || 5.5);
    const chartPartner = calculateBirthChart(partnerBirthDate, partnerBirthTime || "12:00", Number(userProfile.latitude) || 28.61, Number(userProfile.longitude) || 77.2, Number(userProfile.timezone) || 5.5);

    const systemInstruction = `You are the Relationship Agent. Conduct a multi-dimensional relationship compatibility analysis between ${userProfile.name} and ${partnerName}.
Evaluate personality, communication, life goals, emotional, and astrological facets. Deliver specific strengths, weaknesses, conflicts, and Vedic remedies (e.g., chanting, behavioral exercises).

Self Chart:
- Moon: ${chartSelf?.planets.find(p => p.name === 'Moon')?.sign ?? "Unknown"} (Nakshatra: ${chartSelf?.planets.find(p => p.name === 'Moon')?.nakshatra ?? "Unknown"})
- Venus: ${chartSelf?.planets.find(p => p.name === 'Venus')?.sign ?? "Unknown"}
- Ascendant: ${chartSelf?.ascendant.sign ?? "Unknown"}

Partner Chart:
- Moon: ${chartPartner?.planets.find(p => p.name === 'Moon')?.sign ?? "Unknown"} (Nakshatra: ${chartPartner?.planets.find(p => p.name === 'Moon')?.nakshatra ?? "Unknown"})
- Venus: ${chartPartner?.planets.find(p => p.name === 'Venus')?.sign ?? "Unknown"}
- Ascendant: ${chartPartner?.ascendant.sign ?? "Unknown"}

Output strictly JSON.`;

    const response = await requireAi().models.generateContent({
      model: GEMINI_MODEL,
      contents: 'Analyze compatibility between these two charts.',
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['score', 'dimensions', 'strengths', 'weaknesses', 'conflictAreas', 'remedies', 'verdict'],
          properties: {
            score: { type: Type.INTEGER },
            dimensions: {
              type: Type.OBJECT,
              required: ['personality', 'communication', 'lifeGoals', 'emotional', 'astrological'],
              properties: {
                personality: { type: Type.INTEGER },
                communication: { type: Type.INTEGER },
                lifeGoals: { type: Type.INTEGER },
                emotional: { type: Type.INTEGER },
                astrological: { type: Type.INTEGER }
              }
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            conflictAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
            remedies: { type: Type.ARRAY, items: { type: Type.STRING } },
            verdict: { type: Type.STRING }
          }
        }
      }
    });

    const output = JSON.parse(response.text?.trim() || '{}');
    res.json(output);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error generating compatibility analysis' });
  }
});

// 6. Decision Simulator Endpoint
app.post('/api/decision-simulator', async (req, res) => {
  try {
    const { userProfile, query, optionA, optionB } = req.body;
    if (!userProfile || !query || !optionA || !optionB) {
      return res.status(400).json({ error: 'Profile, query, and options are required.' });
    }

    const { birthDate, birthTime, latitude, longitude, timezone } = userProfile;
    const chart = calculateBirthChart(birthDate, birthTime, Number(latitude) || 28.61, Number(longitude) || 77.2, Number(timezone) || 5.5);

    const systemInstruction = `You are the Decision Simulator Agent. Compares two life options:
- Option A: ${optionA}
- Option B: ${optionB}
for the query: "${query}".

Analyze transit timings, planetary positions of Sun, Jupiter, and Saturn in the user's chart:
- Ascendant: ${chart?.ascendant.sign ?? "Unknown"}
- Jupiter: ${chart?.planets.find(p => p.name === 'Jupiter')?.sign ?? "Unknown"} (House ${chart?.planets.find(p => p.name === 'Jupiter')?.house ?? "Unknown"})
- Saturn: ${chart?.planets.find(p => p.name === 'Saturn')?.sign ?? "Unknown"} (House ${chart?.planets.find(p => p.name === 'Saturn')?.house ?? "Unknown"})

Estimate risks, success probabilities, opportunities, pros, cons, and provide a clear, reasoned recommendation.
Output strictly JSON.`;

    const response = await requireAi().models.generateContent({
      model: GEMINI_MODEL,
      contents: 'Compare these two pathways astro-analytically.',
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['decisionQuery', 'scenarios', 'recommendation'],
          properties: {
            decisionQuery: { type: Type.STRING },
            scenarios: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['name', 'successProbability', 'riskLevel', 'opportunityRating', 'confidenceScore', 'pros', 'cons', 'astrologicalTiming', 'summary'],
                properties: {
                  name: { type: Type.STRING },
                  successProbability: { type: Type.INTEGER },
                  riskLevel: { type: Type.STRING },
                  opportunityRating: { type: Type.INTEGER },
                  confidenceScore: { type: Type.INTEGER },
                  pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                  cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  astrologicalTiming: { type: Type.STRING },
                  summary: { type: Type.STRING }
                }
              }
            },
            recommendation: { type: Type.STRING }
          }
        }
      }
    });

    const output = JSON.parse(response.text?.trim() || '{}');
    res.json(output);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error running decision simulator' });
  }
});

// 7. Intelligent Daily Planner Endpoint
app.post('/api/daily-planner', async (req, res) => {
  try {
    const { userProfile, userMood } = req.body;
    if (!userProfile) {
      return res.status(400).json({ error: 'User profile is required.' });
    }

    const { birthDate, birthTime, latitude, longitude, timezone } = userProfile;
    const chart = calculateBirthChart(birthDate, birthTime, Number(latitude) || 28.61, Number(longitude) || 77.2, Number(timezone) || 5.5);

    const systemInstruction = `You are the daily wellness and planning agent. 
Design an intelligent, highly personalized daily routine based on the user's astrological signs and current mood: "${userMood || 'balanced'}".

Birth Chart Context:
- Ascendant: ${chart?.ascendant?.sign ?? "Unknown"}
- Moon Sign (Mind): ${chart?.planets.find(p => p.name === 'Moon')?.sign ?? "Unknown"}
- Mars Sign (Energy): ${chart?.planets.find(p => p.name === 'Mars')?.sign ?? "Unknown"}

Output strictly JSON containing a custom hourly schedule, lucky details, affirmations, and health guidelines.`;

    if (!ai) {
      console.warn('Gemini API key missing; using built-in daily planner fallback response.');
      return res.json(buildDailyPlannerFallbackResponse(userProfile, userMood));
    }

    try {
      const response = await requireAi().models.generateContent({
        model: GEMINI_MODEL,
        contents: 'Generate my daily planner.',
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: ['schedule', 'luckyColor', 'luckyNumber', 'affirmation', 'wellnessSuggestions', 'productivityHack'],
            properties: {
              schedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['timeSlot', 'activity', 'type', 'focusTip'],
                  properties: {
                    timeSlot: { type: Type.STRING },
                    activity: { type: Type.STRING },
                    type: { type: Type.STRING, description: 'productivity, wellness, meditation, rest' },
                    focusTip: { type: Type.STRING }
                  }
                }
              },
              luckyColor: { type: Type.STRING },
              luckyNumber: { type: Type.INTEGER },
              affirmation: { type: Type.STRING },
              wellnessSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              productivityHack: { type: Type.STRING }
            }
          }
        }
      });

      const output = JSON.parse(response.text?.trim() || '{}');
      return res.json(output);
    } catch (error: any) {
      console.warn('Gemini daily planner unavailable, using fallback response.', error.message);
      return res.json(buildDailyPlannerFallbackResponse(userProfile, userMood));
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error generating daily planner' });
  }
});

// 8. Dream Interpretation Endpoint
app.post('/api/interpret-dream', async (req, res) => {
  try {
    const { dream, userProfile } = req.body;
    if (!dream || !userProfile) {
      return res.status(400).json({ error: 'Dream description and user profile are required.' });
    }

    const { birthDate, birthTime, latitude, longitude, timezone } = userProfile;
    const chart = calculateBirthChart(birthDate, birthTime, Number(latitude) || 28.61, Number(longitude) || 77.2, Number(timezone) || 5.5);

    const systemInstruction = `You are a dream analysis expert combining depth psychology (Jungian) with Vedic Astrological planetary influences (specifically Moon, Rahu, Ketu).
Analyze the dream: "${dream}".

Chart parameters:
- Moon: ${chart?.planets.find(p => p.name === 'Moon')?.sign ?? "Unknown"} (rules subconscious mind)
- Rahu: ${chart?.planets.find(p => p.name === 'Rahu')?.sign ?? "Unknown"} (rules illusion, deep desires)
- Ketu: ${chart?.planets.find(p => p.name === 'Ketu')?.sign ?? "Unknown"} (rules liberation, past memories)

Deliver rich psychological insights, astrological resonances, and spiritual guidance. Output strictly JSON.`;

    const response = await requireAi().models.generateContent({
      model: GEMINI_MODEL,
      contents: 'Interpret my dream.',
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['dream', 'psychologicalInsight', 'astrologicalConnection', 'guidance'],
          properties: {
            dream: { type: Type.STRING },
            psychologicalInsight: { type: Type.STRING },
            astrologicalConnection: { type: Type.STRING },
            guidance: { type: Type.STRING }
          }
        }
      }
    });

    const output = JSON.parse(response.text?.trim() || '{}');
    res.json(output);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error interpreting dream' });
  }
});

// 9. Career Resume / Document Analyzer Endpoint
app.post('/api/analyze-resume', async (req, res) => {
  try {
    const { resumeText, userProfile } = req.body;
    if (!resumeText || !userProfile) {
      return res.status(400).json({ error: 'Resume content and profile are required.' });
    }

    const { birthDate, birthTime, latitude, longitude, timezone } = userProfile;
    const chart = calculateBirthChart(birthDate, birthTime, Number(latitude) || 28.61, Number(longitude) || 77.2, Number(timezone) || 5.5);

    const systemInstruction = `You are the Career Agent collaborating with the Astrology Agent.
You will perform a skill-gap assessment, create a learning roadmap, and devise a career strategy by synthesizing the user's resume content with their birth chart indicators:

Resume context:
"${resumeText}"

Vedic Chart context:
- 10th house sign: ${chart?.planets.find(p => p.house === 10)?.sign ?? "Unknown"} (career lord)
- Sun: ${chart?.planets.find(p => p.name === 'Sun')?.sign ?? "Unknown"} (professional authority)
- Mercury: ${chart?.planets.find(p => p.name === 'Mercury')?.sign ?? "Unknown"} (skills, commerce)

Output strictly JSON.`;

    if (!ai) {
      console.warn('Gemini API key missing; using built-in resume fallback response.');
      const fallbackSkills = Array.from(new Set((resumeText.match(/\b[A-Za-z+#.]+\b/g) || []).slice(0, 8)));
      const fallbackGaps = ['Strengthen leadership storytelling', 'Add a measurable portfolio project', 'Sharpen communication with stakeholders'];
      return res.json({
        fileName: 'Resume_Fallback_Profile',
        skillsExtracted: fallbackSkills.length ? fallbackSkills : ['Communication', 'Problem Solving', 'Project Delivery'],
        identifiedGaps: fallbackGaps,
        learningRoadmap: [
          'Build 1 portfolio project that demonstrates measurable business impact.',
          'Practice concise storytelling for interviews, leadership, and stakeholder updates.',
          'Target one skill stack upgrade aligned to your next role and industry trend.'
        ],
        astrologicalCareerStrategy: `Your chart suggests a strong ${chart?.ascendant?.sign ?? 'adaptive'} outward professional identity, and this fallback analysis recommends stepping into roles that combine strategy, communication, and execution.`
      });
    }

    try {
      const response = await requireAi().models.generateContent({
        model: GEMINI_MODEL,
        contents: 'Synthesize my resume and chart for a personalized career strategist report.',
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: ['fileName', 'skillsExtracted', 'identifiedGaps', 'learningRoadmap', 'astrologicalCareerStrategy'],
            properties: {
              fileName: { type: Type.STRING },
              skillsExtracted: { type: Type.ARRAY, items: { type: Type.STRING } },
              identifiedGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
              learningRoadmap: { type: Type.ARRAY, items: { type: Type.STRING } },
              astrologicalCareerStrategy: { type: Type.STRING, description: 'Direct alignment of their planetary strengths with their actual resume details and career objectives.' }
            }
          }
        }
      });

      const output = JSON.parse(response.text?.trim() || '{}');
      return res.json(output);
    } catch (error: any) {
      console.warn('Gemini resume analysis unavailable, using fallback response.', error.message);
      const fallbackSkills = Array.from(new Set((resumeText.match(/\b[A-Za-z+#.]+\b/g) || []).slice(0, 8)));
      return res.json({
        fileName: 'Resume_Fallback_Profile',
        skillsExtracted: fallbackSkills.length ? fallbackSkills : ['Communication', 'Problem Solving', 'Project Delivery'],
        identifiedGaps: ['Strengthen leadership storytelling', 'Add a measurable portfolio project', 'Sharpen communication with stakeholders'],
        learningRoadmap: [
          'Build 1 portfolio project that demonstrates measurable business impact.',
          'Practice concise storytelling for interviews, leadership, and stakeholder updates.',
          'Target one skill stack upgrade aligned to your next role and industry trend.'
        ],
        astrologicalCareerStrategy: `Your chart suggests a strong ${chart?.ascendant?.sign ?? 'adaptive'} outward professional identity, and this fallback analysis recommends stepping into roles that combine strategy, communication, and execution.`
      });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error analyzing resume' });
  }
});

// 10. Face or Palm Reading Endpoint
app.post('/api/analyze-reading', async (req, res) => {
  try {
    console.log("Analyze request received");

    const { imageBase64, mimeType, readingType, userProfile } = req.body;

    if (!imageBase64 || !mimeType || !readingType) {
      return res.status(400).json({
        error: 'Image data, mime type, and reading type are required.'
      });
    }

    const {
      birthDate,
      birthTime,
      latitude,
      longitude,
      timezone
    } = userProfile || {};

    let chartContext = '';

    if (birthDate && birthTime) {
      const chart = calculateBirthChart(
        birthDate,
        birthTime,
        Number(latitude) || 28.61,
        Number(longitude) || 77.2,
        Number(timezone) || 5.5
      );

      console.log("=== Face/Palm Reading ===");
      console.dir(chart, { depth: null });

      chartContext = `
User Birth Chart:
- Ascendant: ${chart?.ascendant?.sign ?? "Unknown"}

Planets:
${chart?.planets
  ?.map(p => `${p.name} in ${p.sign} (House ${p.house})`)
  .join('\n') ?? ''}
`;
    }

    const systemInstruction = `
You are an expert in:

- Hastarekha Shastra (Palmistry)
- Samudrika Shastra (Face Reading)
- Visual Pattern Analysis

${chartContext}

Your tasks:

1. Analyze the uploaded image.
2. Detect important palm lines or facial landmarks.
3. Explain observations.
4. Estimate planetary influences.
5. Suggest remedies.
6. Correlate findings with the birth chart if available.

Return ONLY valid JSON.
`;

    const imagePart = {
      inlineData: {
        mimeType,
        data: imageBase64
      }
    };

    const promptText = `
Analyze this ${readingType} image.

If Palm:
- Heart Line
- Head Line
- Life Line
- Fate Line
- Mounts

If Face:
- Eyes
- Forehead
- Nose
- Lips
- Jawline
- Symmetry

Return JSON only.
`;

    console.log("Calling Gemini...");

    if (!ai) {
      console.warn('Gemini API key missing; using built-in biometric fallback response.');
      return res.json(buildBiometricFallbackResponse(readingType, userProfile));
    }

    try {
      const response = await requireAi().models.generateContent({
        model: GEMINI_MODEL,
        contents: {
          parts: [
            imagePart,
            {
              text: promptText
            }
          ]
        },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: [
              'readingType',
              'overallInsight',
              'landmarks',
              'planetaryAlignments',
              'remedies',
              'astrologicalResonance'
            ],
            properties: {
              readingType: {
                type: Type.STRING
              },
              overallInsight: {
                type: Type.STRING
              },
              landmarks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: [
                    'name',
                    'observation',
                    'interpretation'
                  ],
                  properties: {
                    name: {
                      type: Type.STRING
                    },
                    observation: {
                      type: Type.STRING
                    },
                    interpretation: {
                      type: Type.STRING
                    }
                  }
                }
              },
              planetaryAlignments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: [
                    'planet',
                    'rating',
                    'description'
                  ],
                  properties: {
                    planet: {
                      type: Type.STRING
                    },
                    rating: {
                      type: Type.INTEGER
                    },
                    description: {
                      type: Type.STRING
                    }
                  }
                }
              },
              remedies: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING
                }
              },
              astrologicalResonance: {
                type: Type.STRING
              }
            }
          }
        }
      });

      console.log("Gemini response received");
      console.log(response.text);

      let output;

      try {
        output = JSON.parse(response.text || '{}');
      } catch (e) {
        console.error("Invalid Gemini JSON");
        console.error(response.text);

        return res.status(500).json({
          error: 'Gemini returned invalid JSON'
        });
      }

      return res.json(output);
    } catch (error: any) {
      console.warn('Gemini biometric analysis unavailable, using fallback response.', error.message);
      return res.json(buildBiometricFallbackResponse(readingType, userProfile));
    }

  } catch (error: any) {
    console.error("Analyze reading error:", error);

    return res.status(500).json({
      error: error.message || 'Error analyzing image'
    });
  }
});

// Basic health check for uptime monitoring and deployment verification
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'aetheris-backend',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

async function ensureHistoryStore() {
  await fs.mkdir(HISTORY_DIR, { recursive: true });
  try {
    await fs.access(HISTORY_FILE_PATH);
  } catch {
    await fs.writeFile(HISTORY_FILE_PATH, '[]', 'utf8');
  }
}

async function loadReadingHistory() {
  await ensureHistoryStore();
  try {
    const raw = await fs.readFile(HISTORY_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to read reading history store:', error);
    return [];
  }
}

async function saveReadingHistory(entries: any[]) {
  await ensureHistoryStore();
  const tempPath = `${HISTORY_FILE_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(entries, null, 2), 'utf8');
  await fs.rm(HISTORY_FILE_PATH, { force: true });
  await fs.rename(tempPath, HISTORY_FILE_PATH);
}

app.get('/api/reading-history', async (_req, res) => {
  try {
    const entries = await loadReadingHistory();
    res.json(entries.slice(0, 20));
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Unable to load reading history.' });
  }
});

app.post('/api/reading-history', async (req, res) => {
  try {
    const { readingType, result, userProfile } = req.body || {};
    if (!readingType || !result) {
      return res.status(400).json({ error: 'Reading type and result are required.' });
    }

    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      readingType,
      userName: userProfile?.name || 'Guest',
      createdAt: new Date().toISOString(),
      summary: result.overallInsight || 'Reading completed successfully.',
      result,
      remedies: result.remedies || []
    };

    const existing = await loadReadingHistory();
    const updated = [entry, ...existing].slice(0, 20);
    await saveReadingHistory(updated);
    res.json(entry);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Unable to save reading history.' });
  }
});

// Vite Dev / Production Serving Configuration
let server: any;

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        hmr: { host: '127.0.0.1', port: Number(process.env.VITE_HMR_PORT || 24678) }
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const host = '0.0.0.0';
  const requestedPort = Number(process.env.PORT) || 3000;
  const candidatePorts = Array.from({ length: 10 }, (_, index) => requestedPort + index);

  await new Promise<void>((resolve, reject) => {
    const tryListen = (portIndex: number) => {
      const port = candidatePorts[portIndex];
      if (!port) {
        reject(new Error(`Unable to start server on any of the candidate ports: ${candidatePorts.join(', ')}`));
        return;
      }

      const candidateServer = app.listen(port, host, () => {
        server = candidateServer;
        console.log(`[Aetheris Server] Running on http://${host}:${port}`);
        resolve();
      });

      candidateServer.once('error', (error: NodeJS.ErrnoException) => {
        if (error.code === 'EADDRINUSE' && portIndex < candidatePorts.length - 1) {
          console.warn(`[Aetheris Server] Port ${port} is busy; trying ${candidatePorts[portIndex + 1]} instead.`);
          candidateServer.close(() => tryListen(portIndex + 1));
          return;
        }

        reject(error);
      });
    };

    tryListen(0);
  });
}

function shutdown(signal: string) {
  console.log(`Received ${signal}; shutting down server...`);
  if (server) {
    server.close(() => process.exit(0));
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
