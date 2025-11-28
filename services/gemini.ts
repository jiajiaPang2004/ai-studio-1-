
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ModelType, StorySegment, SearchResult } from '../types';

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Story Generation ---

const storySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    narrative: { type: Type.STRING },
    options: { type: Type.ARRAY, items: { type: Type.STRING } },
    healthDelta: { type: Type.INTEGER },
    manaDelta: { type: Type.INTEGER },
  },
  required: ['narrative', 'options'],
};

export const generateStorySegment = async (
  history: { role: string; parts: { text: string }[] }[],
  userChoice: string
): Promise<{ segment: StorySegment; healthDelta: number; manaDelta: number }> => {
  const ai = getClient();
  const model = ModelType.TEXT_COMPLEX; // Using Flash 2.5 for speed and simplicity

  try {
    const chat = ai.chats.create({
      model,
      history: history,
      config: {
        responseMimeType: 'application/json',
        responseSchema: storySchema,
        systemInstruction: "你现在是《仙剑奇侠传一》的剧情导演。请严格按照原著剧情推进，语言精炼，古风武侠。必须确保选项能有效推动故事发展，禁止无意义的循环对话或过于冗长的无关描述。请务必返回原始 JSON 格式。",
      },
    });

    const response = await chat.sendMessage({ message: userChoice });
    const text = response.text || "{}";
    const data = JSON.parse(text);

    return {
      segment: {
        text: data.narrative || "迷雾遮蔽了你的视线...",
        options: data.options || ["环顾四周"],
      },
      healthDelta: data.healthDelta || 0,
      manaDelta: data.manaDelta || 0,
    };
  } catch (error) {
    console.error("Story generation error:", error);
    return {
      segment: {
        text: "灵气紊乱，由于未知的力量，你暂时失去了与世界的联系。",
        options: ["再试一次"],
      },
      healthDelta: 0,
      manaDelta: 0,
    };
  }
};

// --- Image Generation ---

export const generateGameImage = async (
  prompt: string
): Promise<string | null> => {
  const ai = getClient();
  try {
    // gemini-2.5-flash-image does not support imageSize config, only aspectRatio
    const response = await ai.models.generateContent({
      model: ModelType.IMAGE_GEN,
      contents: {
        parts: [{ text: `Digital art, chinese ink painting style, wuxia, fantasy, high detail, masterpiece. Scene description: ${prompt}` }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image gen error:", error);
    // Don't throw, just return null so game flow continues
    return null;
  }
};

// --- Search Grounding ---

export const searchGameLore = async (query: string): Promise<{ answer: string; sources: SearchResult[] }> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: ModelType.SEARCH,
      contents: `Please answer this question about 'Sword and Fairy 1' (Chinese Paladin / Xianjian Qixia Zhuan) game lore in Chinese (Simplified). User Question: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const answer = response.text || "未找到相关信息。";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sources: SearchResult[] = chunks
      .map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri && web.title)
      .map((web: any) => ({
        title: web.title,
        uri: web.uri,
      }));

    return { answer, sources };
  } catch (error) {
    console.error("Search error:", error);
    return { answer: "天书暂时无法解读。", sources: [] };
  }
};
