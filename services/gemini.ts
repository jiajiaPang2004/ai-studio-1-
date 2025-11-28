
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
    bgmMood: { type: Type.STRING, enum: ['intro', 'town', 'sad', 'battle', 'dream', 'mystery', 'default'] }
  },
  required: ['narrative', 'options'],
};

export const generateStorySegment = async (
  history: { role: string; parts: { text: string }[] }[],
  userChoice: string
): Promise<{ segment: StorySegment; healthDelta: number; manaDelta: number }> => {
  const ai = getClient();
  const model = ModelType.TEXT_COMPLEX; 

  try {
    const chat = ai.chats.create({
      model,
      history: history,
      config: {
        responseMimeType: 'application/json',
        responseSchema: storySchema,
        systemInstruction: "你是一个严格执行《仙剑奇侠传一》原版剧本的AI。你的任务是引导玩家重温经典剧情。任何回复都必须基于原版游戏（DOS/98版）。严禁编造。关键角色（李逍遥、赵灵儿、酒剑仙）的对话要原汁原味。遇到关键剧情点（如酒剑仙传艺）必须输出定场诗。如果玩家偏离原著，请将其拉回主线。必须根据剧情选择合适的背景音乐情绪(bgmMood)。",
      },
    });

    const response = await chat.sendMessage({ message: userChoice });
    const text = response.text || "{}";
    const data = JSON.parse(text);

    return {
      segment: {
        text: data.narrative || "迷雾遮蔽了你的视线...",
        options: data.options || ["环顾四周"],
        bgmMood: data.bgmMood
      },
      healthDelta: data.healthDelta || 0,
      manaDelta: data.manaDelta || 0,
    };
  } catch (error) {
    console.error("Story generation error:", error);
    return {
      segment: {
        text: "灵气紊乱，请再试一次。",
        options: ["继续"],
      },
      healthDelta: 0,
      manaDelta: 0,
    };
  }
};

// --- Image Retrieval / Generation ---

export const generateGameImage = async (
  prompt: string
): Promise<string | null> => {
  const ai = getClient();
  
  try {
    // 1. Search for visual reference strictly from the DOS/98 version
    const searchResponse = await ai.models.generateContent({
      model: ModelType.SEARCH,
      contents: `Describe the visual composition of the scene '${prompt}' from the 1995 DOS game "Legend of Sword and Fairy" (Chinese Paladin 1). Focus on the pixel art style, color palette, and specific layout of this scene in the original game.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const searchContext = searchResponse.text;
    
    // 2. Generate Image with strict style constraints
    const genResponse = await ai.models.generateContent({
      model: ModelType.IMAGE_GEN,
      contents: {
        parts: [{ text: `
          Generate a retro pixel art screenshot.
          Subject: ${prompt}
          Style Reference: Legend of Sword and Fairy 1 (1995 DOS Version).
          Context: ${searchContext}
          
          Strict Visual Constraints:
          - Resolution: 320x240 low-res aesthetic.
          - Style: 16-bit RPG, VGA 256 colors.
          - Chinese Isometric RPG style.
          - NO modern lighting, NO 3D rendering, NO HD smoothness.
          - Pixelated edges must be visible.
          - Colors: Warm, slightly sepia-toned traditional Chinese palette.
        ` }],
      },
      config: {
        imageConfig: {
          aspectRatio: "4:3", // 4:3 is more authentic to CRT/DOS monitors
        }
      }
    });

    for (const part of genResponse.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("Image gen error:", error);
  }
  return null;
};

// --- Search Grounding ---

export const searchGameLore = async (query: string): Promise<{ answer: string; sources: SearchResult[] }> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: ModelType.SEARCH,
      contents: `Answer this about 'Sword and Fairy 1' game lore in Chinese. Query: ${query}`,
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
