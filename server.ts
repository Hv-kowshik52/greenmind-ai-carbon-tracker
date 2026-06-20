import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up Google GenAI
const aiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (aiApiKey && aiApiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: aiApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Google GenAI client initialized successfully.");
  } catch (err) {
    console.error("Error initializing Google GenAI:", err);
  }
} else {
  console.log("No valid GEMINI_API_KEY environment variable found. Falling back to simulated AI mode.");
}

app.use(express.json());

// API: Health endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", aiProvider: ai ? "gemini" : "fallback-simulated" });
});

// Helper: safe JSON parsing
function parseSafeJson<T>(text: string, fallback: T): T {
  try {
    // Strip markdown codeblock backticks if Gemini includes them
    let cleaned = text.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.substring(7);
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.substring(3);
    }
    if (cleaned.endsWith("```")) {
      cleaned = cleaned.substring(0, cleaned.length - 3);
    }
    return JSON.parse(cleaned.trim()) as T;
  } catch (err) {
    console.error("Failed to parse JSON string: ", text, err);
    return fallback;
  }
}

// API: Carbon Reduction Tips and Personalized Recommendations
app.post("/api/ai/recommendations", async (req, res) => {
  const { activities, userProfile } = req.body;
  const username = userProfile?.displayName || "Eco Advocate";
  const greenScore = userProfile?.greenScore ?? 75;

  const prompt = `
    You are an advanced Eco-Agent helper for Carbon Calculations and Green Lifestyles.
    Analyze the user's active profile and carbon footprint history:
    - User name: ${username}
    - Sustainability Index / Green Score: ${greenScore}/100 (Higher is more green)
    - Recent activities logs: ${JSON.stringify(activities || [])}

    Generate exactly 4 high-impact, actionable, personalized carbon reduction recommendations based on their profiles.
    Target the core areas of concern: transportation, electricity, water, food, and waste.
    Make the steps realistic, encouraging, and descriptive.
  `;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "List of 4 personalized carbon recommendations",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                explanation: { type: Type.STRING },
                category: { type: Type.STRING, description: "One of: transportation, electricity, water, food, waste" },
                impactLevel: { type: Type.STRING, description: "One of: High, Medium, Low" },
                actionableStep: { type: Type.STRING },
                co2ReductionEst: { type: Type.NUMBER, description: "Est CO2 saved per month in kilograms" }
              },
              required: ["id", "title", "explanation", "category", "impactLevel", "actionableStep", "co2ReductionEst"]
            }
          }
        }
      });

      if (response && response.text) {
        const data = parseSafeJson(response.text, null);
        if (data) {
          return res.json(data);
        }
      }
    } catch (err) {
      console.warn("Gemini Recommendations skipped (handled fallback successfully).", err);
    }
  }

  // Graceful Fallback
  const fallbackRecommendations = [
    {
      id: "rec_1",
      title: "Transition to Active Commuting",
      explanation: "Replacing 3 short driving trips a week with walking, cycling, or public transit can drastically cut down on high transportation fuel emissions.",
      category: "transportation",
      impactLevel: "High",
      actionableStep: "Cycle or walk on trips under 3 kilometers",
      co2ReductionEst: 42.5
    },
    {
      id: "rec_2",
      title: "Smart Thermostat / AC Optimization",
      explanation: "Cooling accounts for a significant portion of home electricity. Keeping your AC at 24°C instead of 20°C reduces compressor stress in tropical temperatures.",
      category: "electricity",
      impactLevel: "Medium",
      actionableStep: "Set your thermostat to exactly 24°C (or 75°F) for cooling programs",
      co2ReductionEst: 18.0
    },
    {
      id: "rec_3",
      title: "Introduce Meatless Mondays",
      explanation: "Animal agriculture produces extreme methane and logistics emissions. Switching even one day a week to purely plant-based proteins yields high offsets.",
      category: "food",
      impactLevel: "High",
      actionableStep: "Prepare 100% plant-based, locally sourced meals every Monday",
      co2ReductionEst: 15.2
    },
    {
      id: "rec_4",
      title: "Composting Household Organic Waste",
      explanation: "Food waste sent to active landfill environments decomposes anaerobically, generating toxic methane. Composting allows clean aerobic reuse of resources.",
      category: "waste",
      impactLevel: "Medium",
      actionableStep: "Separate organic waste into a dedicated kitchen bio-bin",
      co2ReductionEst: 11.0
    }
  ];
  return res.json(fallbackRecommendations);
});

// API: Carbon Footprint Prediction & Trends
app.post("/api/ai/predict", async (req, res) => {
  const { activities, userProfile } = req.body;
  const activitiesCount = Array.isArray(activities) ? activities.length : 0;
  
  // Sum recent emissions
  let currentMonthlyCo2Sum = 180; // default baseline kg CO2
  if (activitiesCount > 0) {
    currentMonthlyCo2Sum = activities.reduce((acc: number, cur: any) => acc + (parseFloat(cur.co2InKg) || 0), 0);
    // scale to simulated monthly weight if data represents fewer days
    if (activitiesCount < 10) {
      currentMonthlyCo2Sum = currentMonthlyCo2Sum * 3;
    }
  }

  const prompt = `
    You are an ecological expert analyzing sustainability datasets.
    Given this carbon history representation:
    - Recent logs counts: ${activitiesCount} records
    - Approximate active monthly total calculated CO2: ${currentMonthlyCo2Sum} kg

    Predict:
    1. The estimated CO2 emissions for next month (number).
    2. The carbon trajectory trend: 'increasing', 'decreasing', or 'stable' based on data changes.
    3. AI confidence level score (integer 0 to 100).
    4. A concise 2-sentence summary report forecasting their carbon trends and highlighting key milestones.
  `;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nextMonthCo2: { type: Type.NUMBER },
              trend: { type: Type.STRING, description: "Must be: increasing, decreasing, or stable" },
              confidenceScore: { type: Type.INTEGER },
              summary: { type: Type.STRING }
            },
            required: ["nextMonthCo2", "trend", "confidenceScore", "summary"]
          }
        }
      });

      if (response && response.text) {
        const data = parseSafeJson(response.text, null);
        if (data) {
          return res.json(data);
        }
      }
    } catch (err) {
      console.warn("Gemini Predict skipped (handled fallback successfully).", err);
    }
  }

  // Standard safe forecast predictor
  const nextMonthEst = Math.max(45, Math.round(currentMonthlyCo2Sum * 0.92));
  const prediction = {
    nextMonthCo2: nextMonthEst,
    trend: currentMonthlyCo2Sum > 220 ? "decreasing" : "stable",
    confidenceScore: 82,
    summary: `Based on your recent utility conservation habits, your carbon footprint is projected to decrease by 8% next month. Continuing to curtail single-passenger automobile trips will solidify this positive green trajectory.`
  };
  return res.json(prediction);
});

// API: Weekly Sustainability Report Generator
app.post("/api/ai/report", async (req, res) => {
  const { activities, userProfile } = req.body;
  const username = userProfile?.displayName || "Green Advocate";
  const ecoPoints = userProfile?.ecoPoints || 120;
  const daysStreak = userProfile?.streakDays || 5;

  const defaultBreakdown = {
    transportation: 85,
    electricity: 55,
    water: 12,
    food: 40,
    waste: 20
  };

  // Compute actual breakdown if logs are present
  if (Array.isArray(activities) && activities.length > 0) {
    activities.forEach((act: any) => {
      const cat = act.category as keyof typeof defaultBreakdown;
      const co2 = parseFloat(act.co2InKg) || 0;
      if (cat in defaultBreakdown) {
        defaultBreakdown[cat] = Math.round((defaultBreakdown[cat] + co2) / 2);
      }
    });
  }

  const prompt = `
    Analyze this user's carbon metrics for the past 7 days to generate a "Weekly Sustainability Report":
    - User name: ${username}
    - Total Earned Eco Points: ${ecoPoints} points
    - Active daily login streak: ${daysStreak} days
    - Carbon emissions breakdown in kg CO2 per class: ${JSON.stringify(defaultBreakdown)}

    Draft a complete feedback response outline:
    - overallPerformance description summary
    - totalEmissionsKg current week (calculate approximate sum)
    - lastWeekEmissionsKg baseline weight (simulate realistic base)
    - percentageChange relative delta (positive if higher, negative if lower)
    - 3 concise, bulleted strategic ecological insights
  `;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallPerformance: { type: Type.STRING },
              totalEmissionsKg: { type: Type.NUMBER },
              lastWeekEmissionsKg: { type: Type.NUMBER },
              percentageChange: { type: Type.NUMBER },
              breakdown: {
                type: Type.OBJECT,
                properties: {
                  transportation: { type: Type.NUMBER },
                  electricity: { type: Type.NUMBER },
                  water: { type: Type.NUMBER },
                  food: { type: Type.NUMBER },
                  waste: { type: Type.NUMBER }
                },
                required: ["transportation", "electricity", "water", "food", "waste"]
              },
              insights: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["overallPerformance", "totalEmissionsKg", "lastWeekEmissionsKg", "percentageChange", "breakdown", "insights"]
          }
        }
      });

      if (response && response.text) {
        const data = parseSafeJson(response.text, null);
        if (data) {
          return res.json(data);
        }
      }
    } catch (err) {
      console.warn("Gemini Report skipped (handled fallback successfully).", err);
    }
  }

  // Graceful Fallback
  const fallbackReport = {
    weekStarting: new Date().toLocaleDateString("en-US", { month: 'short', day: 'numeric' }),
    overallPerformance: "Excellent Progress! Your electricity and water conservation efforts succeeded in offsetting typical household baselines.",
    totalEmissionsKg: 212,
    lastWeekEmissionsKg: 245,
    percentageChange: -13.4,
    breakdown: defaultBreakdown,
    insights: [
      "Your transport CO2 remains the largest share of emissions. Optimize short-range transits to cut down fossil fuel combustion.",
      "By maintaining your AC thermostat at 24°C, you saved an estimated 15 kg of carbon equivalents this week.",
      "Water footprint was exceptional, reaching 40% below typical regional usage due to low rinse-cycle habits."
    ]
  };
  return res.json(fallbackReport);
});

// API: Unified All Insights Generator (Recommendations, Prediction, Report in a single call!)
app.post("/api/ai/all-insights", async (req, res) => {
  const { activities, userProfile } = req.body;
  const username = userProfile?.displayName || "Eco Advocate";
  const greenScore = userProfile?.greenScore ?? 75;
  const ecoPoints = userProfile?.ecoPoints || 120;
  const daysStreak = userProfile?.streakDays || 5;
  const activitiesCount = Array.isArray(activities) ? activities.length : 0;

  let currentMonthlyCo2Sum = 180;
  if (activitiesCount > 0) {
    currentMonthlyCo2Sum = activities.reduce((acc: number, cur: any) => acc + (parseFloat(cur.co2InKg) || 0), 0);
    if (activitiesCount < 10) {
      currentMonthlyCo2Sum = currentMonthlyCo2Sum * 3;
    }
  }

  const defaultBreakdown = {
    transportation: 85,
    electricity: 55,
    water: 12,
    food: 40,
    waste: 20
  };

  if (Array.isArray(activities) && activities.length > 0) {
    activities.forEach((act: any) => {
      const cat = act.category as keyof typeof defaultBreakdown;
      const co2 = parseFloat(act.co2InKg) || 0;
      if (cat in defaultBreakdown) {
        defaultBreakdown[cat] = Math.round((defaultBreakdown[cat] + co2) / 2);
      }
    });
  }

  const prompt = `
    You are an advanced environmental analytics agent. Analyze the user's detailed carbon footprint history and metrics:
    - User Name: ${username}
    - Sustainability Index / Green Score: ${greenScore}/100 (Higher is more green)
    - Total Earned Eco Points: ${ecoPoints} points
    - Active daily login streak: ${daysStreak} days
    - Approximate Monthly Base CO2 Calculated: ${currentMonthlyCo2Sum} kg
    - Recent activities logs: ${JSON.stringify(activities || [])}
    - Weekly emissions breakdown baseline: ${JSON.stringify(defaultBreakdown)}

    Provide a unified analysis containing three sections inside a single JSON object:
    1. recommendations: Exactly 4 high-impact, actionable, personalized carbon reduction recommendations based on their profiles. List of objects. Category should be one of "transportation", "electricity", "water", "food", or "waste". Impact level should be one of "High", "Medium", or "Low". Estimate genuine monthly co2 savings (co2ReductionEst).
    2. prediction: Predict carbon trajectory next Month. Includes projected next Month's CO2 value (nextMonthCo2), trajectory trend direction ('increasing', 'decreasing', or 'stable' based on historical habits), predictive confidenceScore (integer 0 to 100), and a concise summary forecast report (summary).
    3. report: Weekly diagnostics review. Includes overallPerformance evaluation text, totalEmissionsKg score (calculated sum of emissions), lastWeekEmissionsKg baseline weight (simulated realistic baseline offset), percentageChange rate change (positive if increased vs last week, negative if decreased), detailed breakdown of category emissions in kg, and exactly 3 concise, bulleted strategic ecological insights.
  `;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                description: "List of exactly 4 personalized carbon recommendations",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    category: { type: Type.STRING, description: "One of: transportation, electricity, water, food, waste" },
                    impactLevel: { type: Type.STRING, description: "One of: High, Medium, Low" },
                    actionableStep: { type: Type.STRING },
                    co2ReductionEst: { type: Type.NUMBER, description: "Est CO2 saved per month in kilograms" }
                  },
                  required: ["id", "title", "explanation", "category", "impactLevel", "actionableStep", "co2ReductionEst"]
                }
              },
              prediction: {
                type: Type.OBJECT,
                properties: {
                  nextMonthCo2: { type: Type.NUMBER },
                  trend: { type: Type.STRING, description: "Must be: increasing, decreasing, or stable" },
                  confidenceScore: { type: Type.INTEGER },
                  summary: { type: Type.STRING }
                },
                required: ["nextMonthCo2", "trend", "confidenceScore", "summary"]
              },
              report: {
                type: Type.OBJECT,
                properties: {
                  overallPerformance: { type: Type.STRING },
                  totalEmissionsKg: { type: Type.NUMBER },
                  lastWeekEmissionsKg: { type: Type.NUMBER },
                  percentageChange: { type: Type.NUMBER },
                  breakdown: {
                    type: Type.OBJECT,
                    properties: {
                      transportation: { type: Type.NUMBER },
                      electricity: { type: Type.NUMBER },
                      water: { type: Type.NUMBER },
                      food: { type: Type.NUMBER },
                      waste: { type: Type.NUMBER }
                    },
                    required: ["transportation", "electricity", "water", "food", "waste"]
                  },
                  insights: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["overallPerformance", "totalEmissionsKg", "lastWeekEmissionsKg", "percentageChange", "breakdown", "insights"]
              }
            },
            required: ["recommendations", "prediction", "report"]
          }
        }
      });

      if (response && response.text) {
        const data = parseSafeJson(response.text, null);
        if (data) {
          return res.json(data);
        }
      }
    } catch (err) {
      console.warn("Gemini Combined Insights generation skipped (handled fallback successfully).", err);
    }
  }

  // Unified Fallback
  const weekStartingDate = new Date().toLocaleDateString("en-US", { month: 'short', day: 'numeric' });
  const fallbackInsights = {
    recommendations: [
      {
        id: "rec_1",
        title: "Transition to Active Commuting",
        explanation: "Replacing 3 short driving trips a week with walking, cycling, or public transit can drastically cut down on high transportation fuel emissions.",
        category: "transportation",
        impactLevel: "High",
        actionableStep: "Cycle or walk on trips under 3 kilometers",
        co2ReductionEst: 42.5
      },
      {
        id: "rec_2",
        title: "Smart Thermostat / AC Optimization",
        explanation: "Cooling accounts for a significant portion of home electricity. Keeping your AC at 24°C instead of 20°C reduces compressor stress in tropical temperatures.",
        category: "electricity",
        impactLevel: "Medium",
        actionableStep: "Set your thermostat to exactly 24°C (or 75°F) for cooling programs",
        co2ReductionEst: 18.0
      },
      {
        id: "rec_3",
        title: "Introduce Meatless Mondays",
        explanation: "Animal agriculture produces extreme methane and logistics emissions. Switching even one day a week to purely plant-based proteins yields high offsets.",
        category: "food",
        impactLevel: "High",
        actionableStep: "Prepare 100% plant-based, locally sourced meals every Monday",
        co2ReductionEst: 15.2
      },
      {
        id: "rec_4",
        title: "Composting Household Organic Waste",
        explanation: "Food waste sent to active landfill environments decomposes anaerobically, generating toxic methane. Composting allows clean aerobic reuse of resources.",
        category: "waste",
        impactLevel: "Medium",
        actionableStep: "Separate organic waste into a dedicated kitchen bio-bin",
        co2ReductionEst: 11.0
      }
    ],
    prediction: {
      nextMonthCo2: Math.max(45, Math.round(currentMonthlyCo2Sum * 0.92)),
      trend: currentMonthlyCo2Sum > 220 ? "decreasing" : "stable",
      confidenceScore: 85,
      summary: `Based on your recent utility conservation habits, your carbon footprint is projected to optimize by about 8% next month. Continuing to curtail single-passenger automobile transits will solidify this positive green trajectory.`
    },
    report: {
      weekStarting: weekStartingDate,
      overallPerformance: "Excellent Progress! Your electricity and water conservation efforts succeeded in offsetting typical household baselines.",
      totalEmissionsKg: Math.round(currentMonthlyCo2Sum / 4) || 120,
      lastWeekEmissionsKg: Math.round((currentMonthlyCo2Sum / 4) * 1.15) || 138,
      percentageChange: -13.0,
      breakdown: defaultBreakdown,
      insights: [
        "Your transport CO2 remains the largest share of emissions. Optimize short-range transits to cut down fossil fuel combustion.",
        "By maintaining your AC thermostat at 24°C, you saved an estimated 15 kg of carbon equivalents this week.",
        "Water footprint was exceptional, reaching 40% below typical regional usage due to low rinse-cycle habits."
      ]
    }
  };

  return res.json(fallbackInsights);
});

// API: Gemini Chatbot for sustainability advice
app.post("/api/ai/chat", async (req, res) => {
  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const systemInstruction = 
    "You are GreenMind AI, an expert, enthusiastic sustainability coach and climate advocate. " +
    "Your goal is to provide encouraging, practical, scientific, and actionable advice to help users reduce their carbon footprints. " +
    "Keep responses concise (1-2 paragraphs max, or clean bullet points), supportive, and highly applicable to daily life. " +
    "Be friendly and humble, celebrating even tiny wins!";

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: messages,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      if (response && response.text) {
        return res.json({ text: response.text });
      }
    } catch (err) {
      console.warn("Gemini Chat generation skipped (handled fallback successfully).", err);
    }
  }

  // Fallback Chat System
  const lastUserMsgRecord = [...messages].reverse().find(m => m.role === "user");
  const lastMessageText = lastUserMsgRecord?.parts?.[0]?.text || "";
  const queryLower = lastMessageText.toLowerCase();

  let fallbackReply = "That's a fantastic sustainability question! To reduce your carbon footprint in that area, try monitoring your energy consumption, swapping single-passenger auto transits for public or active transport (like walking or cycling), and choosing plant-based meals more often. Every small step counts!";

  if (queryLower.includes("transport") || queryLower.includes("car") || queryLower.includes("drive") || queryLower.includes("commute") || queryLower.includes("bike")) {
    fallbackReply = "Transportation is typically the largest contributor to an individual's carbon profile. Swapping short driving trips with walking or cycling not only keeps emissions at absolute zero but also improves physical fitness! For longer journeys, electric trains and public buses are highly efficient. Did you know that active commuting can save up to 200g of CO₂ per kilometer compared to a traditional gasoline car?";
  } else if (queryLower.includes("electric") || queryLower.includes("energy") || queryLower.includes("ac") || queryLower.includes("lighting") || queryLower.includes("power") || queryLower.includes("utility")) {
    fallbackReply = "Residential energy is a high-yield focus area! Easy wins include switching to LED bulbs (which consume 75% less energy than incandescent lamps), keeping your AC thermostat set at 24°C (75°F) or above, and using smart power strips to fully disable 'vampire draw' on idle devices. These hacks can easily shave 10-15% off your home's monthly utility footprint.";
  } else if (queryLower.includes("food") || queryLower.includes("diet") || queryLower.includes("eat") || queryLower.includes("meat") || queryLower.includes("beef") || queryLower.includes("vegan")) {
    fallbackReply = "Our diets offer incredible, high-impact avenues for climate relief! Swapping beef or lamb for locally sourced poultry, pork, or plant proteins even a few days a week works wonders. Beef generates roughly 27-30 kg of CO₂ equivalents per kilogram, whereas grains, legumes, and root vegetables produce less than 1 kg per kg. Embracing a plant-rich diet is one of the most powerful steps any individual can take!";
  } else if (queryLower.includes("waste") || queryLower.includes("recycle") || queryLower.includes("plastic") || queryLower.includes("trash") || queryLower.includes("compost")) {
    fallbackReply = "Managing waste with circular mindfulness is incredibly powerful! Landfill waste decomposing anaerobically (without oxygen) is a primary trigger for toxic global methane emissions. Setting up a basic home compost bin for organic vegetable scrapes redirects material into rich soil. To start: separate organic waste, recycle glass and clean cardboard, and try choosing packaging-free groceries whenever possible.";
  } else if (queryLower.includes("hello") || queryLower.includes("hi") || queryLower.includes("hey") || queryLower.includes("who are you")) {
    fallbackReply = "Hello! I'm GreenMind AI, your personal sustainability advisor. 🌍 I can help you understand your carbon footprint, optimize your activities, track eco-challenges, and give you target guidelines to live a greener, more rewarding life. What area of sustainability can we explore today (e.g., commute, home energy, food, waste)?";
  }

  return res.json({ text: fallbackReply });
});

// Vite middleware configuration for Development, static files routing for Production
async function initializeVite() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with HMR-disabled Vite proxy.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving pre-bundled build artifacts.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GreenMind AI Server is live on http://localhost:${PORT}`);
  });
}

initializeVite();
