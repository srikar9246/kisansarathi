
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzePlantHealth = async (base64Data: string, language: string = "English") => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
        { text: `Identify the plant health issue in this image. TALK TO A FARMER: Use very simple words. Short sentences. No technical terms. Language: ${language}. Return ONLY JSON: {"result": "Simple name of disease/issue", "status": "Optimal" or "Action", "advice": ["Step 1", "Step 2"], "treatments": ["Spray/Item 1"]}` }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          result: { type: Type.STRING },
          status: { type: Type.STRING },
          advice: { type: Type.ARRAY, items: { type: Type.STRING } },
          treatments: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["result", "status", "advice", "treatments"]
      }
    }
  });
  try {
    const data = JSON.parse(response.text || "{}");
    return { result: data.result || "Unknown Issue", status: data.status || "Action", advice: Array.isArray(data.advice) ? data.advice : [], treatments: Array.isArray(data.treatments) ? data.treatments : [] };
  } catch (e) {
    return { result: "Analysis Error", status: "Action", advice: [], treatments: [] };
  }
};

export const getCropAdvice = async (soilType: string, region: string, season: string, weatherData: any, language: string = "English") => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Agricultural consultant. Region: ${region}, Soil: ${soilType}, Season: ${season}, Weather: ${JSON.stringify(weatherData)}. Recommend 3-4 crops. Simple words. Language: ${language}. Return JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            cropName: { type: Type.STRING },
            reason: { type: Type.STRING },
            expectedYield: { type: Type.STRING },
            riskFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
            marketDemand: { type: Type.STRING }
          },
          required: ["cropName", "reason", "expectedYield", "riskFactors", "marketDemand"]
        }
      }
    }
  });
  try {
    return Array.isArray(JSON.parse(response.text || "[]")) ? JSON.parse(response.text) : [];
  } catch (e) {
    return [];
  }
};

export const getEnvironmentalParams = async (location: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: `Identify soil and season for: ${location}. Today: ${new Date().toLocaleDateString()}. Return JSON: {"soilType": "LOAMY/CLAY/SANDY", "cycle": "Kharif/Rabi/Zaid"}`,
    config: { responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { soilType: { type: Type.STRING }, cycle: { type: Type.STRING } }, required: ["soilType", "cycle"] } }
  });
  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    return {};
  }
};

export const getMarketData = async (crop: string, location: string, language: string = "English") => {
  try {
    // Step 1: Get data from Tavily
    const tavilyResponse = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: process.env.VITE_TAVILY_API_KEY,
        query: `${crop} prices ${location} state mandi rates MSP`,
        search_depth: "advanced",
        include_answer: true,
        max_results: 3,
      }),
    });

    if (!tavilyResponse.ok) throw new Error(`Tavily error`);
    const searchData = await tavilyResponse.json();
    const sources = (searchData.results || []).map((r: any) => ({ title: r.title, uri: r.url }));

    // Step 2: Format with Gemini (with retry on 429)
    const formatData = async (attempt = 1): Promise<string> => {
      try {
        const today = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Create market report for ${crop} in ${location} with MORE DATA.

OUTPUT:
# ${crop}
## ${location}
**${today}**

---

[2-3 sentences: current prices, trends, market sentiment]

---

## 📊 State/Regional Prices

| **State/Region** | **Price (₹/Qtl)** | **Range** |
|:-----------------|:-----------------:|:----------|
| **[State 1]** | **₹[X,XXX]** | ₹[Low]-[High] |
| **[State 2]** | **₹[X,XXX]** | ₹[Low]-[High] |
| **[State 3]** | **₹[X,XXX]** | ₹[Low]-[High] |
| **[State 4]** | **₹[X,XXX]** | ₹[Low]-[High] |
| **[State 5]** | **₹[X,XXX]** | ₹[Low]-[High] |

*Extract 5-8 locations from data*

---

## 🏪 Major Mandi Prices

| **Mandi** | **State** | **Price (₹/Qtl)** |
|:----------|:----------|:-----------------:|
| [Mandi 1] | [State] | **₹[X,XXX]** |
| [Mandi 2] | [State] | **₹[X,XXX]** |
| [Mandi 3] | [State] | **₹[X,XXX]** |

*Extract actual mandi names*

---

## 💰 Price Highlights

- **Highest:** **[Location]** - **₹[X,XXX]** per quintal
- **Lowest:** **[Location]** - **₹[X,XXX]** per quintal
- **Average:** **₹[X,XXX]** per quintal
- **MSP (Govt):** **₹[X,XXX]** per quintal

---

## 📈 Market Trends

- **Supply:** [High/Medium/Low - brief reason]
- **Demand:** [High/Medium/Low - brief reason]
- **Outlook:** [Price trend forecast]

---

RULES: Bold ALL prices. Extract REAL data. Use actual location/mandi names.

DATA: ${searchData.answer} ${JSON.stringify(searchData.results?.map(r => r.content?.substring(0, 400)))}`
        });
        return response.text || searchData.answer || "No data";
      } catch (error: any) {
        if (error.message?.includes('429') && attempt === 1) {
          console.log('Rate limit. Waiting 60s...');
          await new Promise(r => setTimeout(r, 60000));
          return formatData(2);
        }
        throw error;
      }
    };

    try {
      const text = await formatData();
      return { text, sources };
    } catch {
      const today = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
      return { text: `# ${crop}\n## ${location}\n**${today}**\n\n${searchData.answer || 'Data unavailable'}`, sources };
    }
  } catch (error: any) {
    return { text: "Could not fetch prices.", sources: [] };
  }
};

export const getLocationFromCoords = async (lat: number, lng: number) => {
  const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: `City and country for Lat: ${lat}, Lng: ${lng}. Max 3 words.` });
  return response.text?.trim() || "Location Detected";
};

/**
 * AI Weather Analysis
 */
export const getWeatherInsights = async (weatherData: any, location: string, language: string = "English") => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are an expert agronomist. Analyze this weather forecast for ${location}: ${JSON.stringify(weatherData)}.
    
    TASK: Provide actionable farming advice and alerts.
    LANGUAGE: ${language}.
    
    RETURN JSON:
    {
      "alerts": ["Alert 1", "Alert 2"],
      "advice": ["Farming Tip 1", "Farming Tip 2"]
    }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          alerts: { type: Type.ARRAY, items: { type: Type.STRING } },
          advice: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["alerts", "advice"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{"alerts": [], "advice": []}');
  } catch (e) {
    return { alerts: [], advice: [] };
  }
};
