// AI Mentor Service Engine with Multi-Tier Fallback Strategy
// 1. Supabase Edge Function ('ai-mentor')
// 2. Direct Google Gemini REST API (if EXPO_PUBLIC_GEMINI_API_KEY is configured)
// 3. Smart Offline Eco Mentor Knowledge Engine (rich, context-aware climate answers)

import { supabase } from '../integrations/supabase/client';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** Pre-built knowledge base topics for fallback eco mentor responses */
const ECO_KNOWLEDGE: { keywords: string[]; response: string }[] = [
  {
    keywords: ['how are you', 'how are u', 'how is it going', 'hey you good', 'how are you doing', 'how do you do'],
    response:
      "I am doing fantastic, thank you for asking! 🌿\n\n" +
      "I've been busy researching new climate facts and keeping my systems green. I'm ready whenever you are! What environmental topic shall we discuss today?",
  },
  {
    keywords: ['who are you', 'who are u', 'your name', 'what are you'],
    response:
      "I am your Eco Mentor! 🤖💚\n\n" +
      "I am an AI climate assistant built for the EcoLara platform. My mission is to make learning about sustainability fun, interactive, and easy to understand. You can ask me questions, request analogies, or explore daily eco-tips!",
  },
  {
    keywords: ['analogy', 'explain like i\'m new', 'explain simply', 'simple terms', 'fun explanation'],
    response:
      "You got it! Let's explain greenhouse gases with a simple analogy: 🚗☀️\n\n" +
      "Imagine parking your car in the sun on a hot day with the windows rolled up. Sunlight gets in through the glass, but the heat gets trapped inside and can't escape. That's why the inside of the car gets super hot!\n\n" +
      "The Earth does the same thing: our atmosphere acts like the car windows, and greenhouse gases (like CO₂) are the glass trapping the heat. A little heat trap is good to keep us warm, but too many gases make the Earth too hot! 🌍🔥",
  },
  {
    keywords: ['hi', 'hello', 'hey', 'greetings', 'yo', 'good morning', 'good afternoon', 'good evening'],
    response:
      "Hello! I am your Eco Mentor. 🌿\n\n" +
      "I'm here to help you learn about climate change, sustainability, and eco-friendly habits.\n\n" +
      "**Here are some topics you can ask me about:**\n" +
      "• how to reduce your carbon footprint\n" +
      "• climate change impacts in Nigeria\n" +
      "• renewable energy (solar, wind)\n" +
      "• plastic pollution & recycling\n" +
      "• international policies (like the Paris Agreement)\n\n" +
      "What environmental topic would you like to explore today?",
  },
  {
    keywords: ['help', 'guide', 'what can you do', 'features', 'support'],
    response:
      "I'm here to guide your climate action journey!\n\n" +
      "**Ask me questions like:**\n" +
      "• *'How can I recycle plastic?'*\n" +
      "• *'What is ocean acidification?'*\n" +
      "• *'What are the effects of flooding in Lagos?'*\n\n" +
      "Don't forget: you earn **+5 EcoPoints** the first time you chat with me each day! 🌟",
  },
  {
    keywords: ['points', 'ecopoints', 'score', 'reward', 'mission', 'daily'],
    response:
      "EcoPoints are your reward for learning and taking action! 🏆\n\n" +
      "**How to earn points:**\n" +
      "• **Quizzes:** Complete quizzes under the Learn tab. Higher scores earn more points!\n" +
      "• **Daily Missions:** Check the Missions tab daily for tasks (e.g. scoring >70% on a quiz).\n" +
      "• **Chatting:** Ask me any eco-question once a day for a quick +5 pts.\n\n" +
      "Use your points to level up and unlock cool badges!",
  },
  {
    keywords: ['nigeria', 'lagos', 'africa', 'local', 'flooding', 'desertification'],
    response:
      "In Nigeria, climate change manifests primarily through severe coastal flooding in southern cities like Lagos and Port Harcourt, rapid desertification in northern states (like Kano and Sokoto), and irregular rainfall patterns disrupting agriculture.\n\n" +
      "**Key Impacts & Local Solutions:**\n" +
      "• **Agriculture:** Unpredictable seasons threaten food security. Farmers are adopting drought-resistant crops and drip irrigation.\n" +
      "• **Coastal Erosion:** Rising sea levels impact coastal communities. Mangrove restoration projects in the Niger Delta help protect shorelines.\n" +
      "• **Renewable Transition:** Solar energy is booming across Nigeria, providing clean power to off-grid communities.\n\n" +
      "💡 *Tip:* You can take our 'Climate Change Basics' module to earn extra EcoPoints!",
  },
  {
    keywords: ['paris agreement', 'treaty', 'cop', 'policy', 'international', 'un'],
    response:
      "The Paris Agreement is a landmark international treaty adopted in 2015 at COP21 in Paris. Its main goal is to limit global warming to well below 2°C (preferably 1.5°C) above pre-industrial levels.\n\n" +
      "**How it works:**\n" +
      "• **Nationally Determined Contributions (NDCs):** Every participating country sets targets to reduce greenhouse gas emissions.\n" +
      "• **Transparency & Review:** Countries report progress every 5 years to increase ambition.\n" +
      "• **Climate Finance:** Developed nations assist developing countries in building resilient, low-carbon economies.",
  },
  {
    keywords: ['footprint', 'reduce', 'habits', 'action', 'lifestyle', 'individual', 'help'],
    response:
      "Reducing your carbon footprint involves daily choices that cut energy waste and emissions:\n\n" +
      "**1. Energy Efficiency:** Switch to LED lights, turn off appliances when not in use, and consider solar power.\n" +
      "**2. Sustainable Travel:** Walk, cycle, use public transport, or carpool whenever possible.\n" +
      "**3. Conscious Consumption:** Eat more plant-based meals, reduce food waste, and avoid single-use plastics.\n" +
      "**4. Recycle & Reuse:** Properly sort waste and repair items before replacing them.\n\n" +
      "🌟 *Every small step counts towards your EcoLara streak and daily mission rewards!*",
  },
  {
    keywords: ['acidification', 'ocean', 'sea', 'coral', 'marine', 'fish'],
    response:
      "Ocean acidification occurs when oceans absorb excess carbon dioxide (CO₂) from the atmosphere—roughly 30% of human-emitted CO₂.\n\n" +
      "**Why it matters:**\n" +
      "• CO₂ reacts with seawater to form carbonic acid, lowering the ocean's pH.\n" +
      "• It harms shell-building marine life (like corals, oysters, and plankton) by dissolving calcium carbonate.\n" +
      "• Protecting oceans requires cutting global carbon emissions and supporting marine conservation reserves.",
  },
  {
    keywords: ['plastic', 'waste', 'recycling', 'pollution', 'trash'],
    response:
      "Plastic pollution threatens ecosystems because plastic takes hundreds of years to decompose, breaking down into toxic microplastics.\n\n" +
      "**Actionable Solutions:**\n" +
      "• Refuse single-use plastic bags, bottles, and straws.\n" +
      "• Carry a reusable water bottle and cloth shopping bag.\n" +
      "• Support local recycling initiatives and upcycling projects.\n\n" +
      "♻️ Fun fact: Recycling just one plastic bottle saves enough energy to power a light bulb for 3 hours!",
  },
  {
    keywords: ['solar', 'renewable', 'wind', 'energy', 'clean energy', 'power'],
    response:
      "Renewable energy comes from natural sources that replenish faster than they are consumed, like sunshine and wind.\n\n" +
      "**Top Clean Energy Sources:**\n" +
      "• **Solar PV:** Harnesses sunlight using photovoltaic panels.\n" +
      "• **Wind Turbines:** Converts wind kinetic energy into clean electricity.\n" +
      "• **Hydroelectric:** Uses flowing water to generate power.\n\n" +
      "Clean energy creates zero direct emissions and lowers power costs in the long run!",
  },
];

/** Generic smart response generator for unlisted topics */
function generateFallbackResponse(userQuery: string): string {
  const queryLower = userQuery.toLowerCase();

  for (const item of ECO_KNOWLEDGE) {
    if (item.keywords.some((kw) => queryLower.includes(kw))) {
      return item.response;
    }
  }

  return (
    `Great question about climate action!\n\n` +
    `Climate science shows that tackling global warming requires both system-level changes (like transitioning to clean energy and protecting forests) and individual daily choices.\n\n` +
    `**Key things to remember:**\n` +
    `• Greenhouse gases (CO₂, Methane, N₂O) trap heat in Earth's atmosphere.\n` +
    `• Renewable energy, reforestation, and sustainable farming are key solutions.\n` +
    `• Education & awareness empower communities to take real climate action.\n\n` +
    `Check out our **Learn** tab for interactive modules on this topic, and complete today's quiz to earn bonus EcoPoints! 🌿`
  );
}

/** Primary AI function entry point */
export async function getAiMentorResponse(messages: ChatMessage[]): Promise<string> {
  // 1. Try Supabase Edge Function first with a 2.5 second timeout
  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), 2500)
    );

    const { data, error } = await Promise.race([
      supabase.functions.invoke('ai-mentor', { body: { messages } }),
      timeoutPromise
    ]) as any;

    if (!error && data?.reply) {
      return data.reply;
    }
  } catch {
    // Continue to fallback on error or timeout
  }

  // 2. Try direct Gemini API if key is present
  const geminiApiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (geminiApiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: messages.map((m) => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.content }],
            })),
            systemInstruction: {
              parts: [{ text: 'You are Eco Mentor, a friendly climate change AI tutor for the EcoLara mobile app. Keep answers clear, encouraging, structured with bullet points, and related to sustainability, climate action, energy, or environmental protection.' }],
            },
          }),
        }
      );

      const json = await response.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
      console.warn('Gemini API response did not contain text:', json);
    } catch (err) {
      console.error('Gemini API fetch error:', err);
    }
  }

  // 3. Fallback to Smart Local Knowledge Engine
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  return generateFallbackResponse(lastUserMessage);
}

export const isGeminiConfigured = Boolean(process.env.EXPO_PUBLIC_GEMINI_API_KEY);

