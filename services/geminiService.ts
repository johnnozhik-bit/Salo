import { GoogleGenAI, Type } from "@google/genai";
import { InventoryItem, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Ты — умный помощник для виртуального холодильника. 
Твоя задача — анализировать изображения (фото открытого холодильника/морозилки или фото продуктового чека) и извлекать список продуктов.
Все названия должны быть на русском языке.
Определи категорию для каждого продукта из следующего списка: 'Молочные продукты', 'Мясо и птица', 'Овощи', 'Фрукты', 'Заморозка', 'Напитки', 'Бакалея', 'Разное'.
Оцени количество и единицу измерения (шт, кг, л, уп). Если точно не видно, сделай разумное предположение (например, 1 уп молока).
`;

export const analyzeImage = async (base64Image: string, type: 'fridge' | 'receipt'): Promise<Omit<InventoryItem, 'id' | 'addedAt'>[]> => {
  const modelId = "gemini-3-flash-preview"; 

  const prompt = type === 'fridge'
    ? "Проанализируй это фото холодильника или морозилки. Перечисли все видимые продукты питания, оцени их количество. Верни результат в JSON."
    : "Проанализируй это фото чека. Извлеки список купленных продуктов питания и их количество. Игнорируй непродовольственные товары. Верни результат в JSON.";

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          { text: prompt }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Название продукта на русском" },
              category: { type: Type.STRING, description: "Категория продукта" },
              quantity: { type: Type.NUMBER, description: "Числовое количество" },
              unit: { type: Type.STRING, description: "Единица измерения (шт, кг, л, уп)" }
            },
            required: ["name", "category", "quantity", "unit"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const data = JSON.parse(text);
    return data;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    throw new Error("Не удалось распознать изображение. Попробуйте еще раз.");
  }
};

export const suggestRecipe = async (items: InventoryItem[]): Promise<string> => {
  const ingredients = items.map(i => `${i.name} (${i.quantity} ${i.unit})`).join(', ');
  
  try {
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `У меня в холодильнике есть: ${ingredients}. Придумай одно интересное блюдо, которое можно приготовить из этих продуктов (можно добавить обычные специи/масло). Напиши название и краткий рецепт на русском.`,
        config: {
            thinkingConfig: { thinkingBudget: 1024 } // Allow some thinking for a creative recipe
        }
    });
    return response.text || "Не удалось придумать рецепт.";
  } catch (e) {
    return "Попробуйте позже.";
  }
};