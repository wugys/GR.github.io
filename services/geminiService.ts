import { GoogleGenAI, Type } from "@google/genai";
import { ProposalData } from "../types";

const apiKey = process.env.API_KEY;
const modelName = "gemini-3-pro-preview";

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export const generateProposal = async (
  pdfFile: File,
  manualPrice: string,
  leadTime: string,
  quantity: string,
  scenarioFiles: File[]
): Promise<ProposalData> => {
  if (!apiKey) throw new Error("API Key not found");

  const ai = new GoogleGenAI({ apiKey });
  const pdfBase64 = await fileToBase64(pdfFile);
  
  const systemInstruction = `
    你是「銓宏國際 Proposal Tool」的提案生成引擎。
    輸出規範：
    1) 一律使用【繁體中文】。
    2) 嚴格依照提供的內容，不可杜撰不存在的規格。
    3) 內容要像高端廣告設計公司的簡潔提案：清楚、短句、條列。
  `;

  const prompt = `
    請分析上傳的產品 PDF 內容。
    報價單價：${manualPrice}
    建議數量：${quantity}
    預計工期：${leadTime}

    請輸出 JSON：
    - productName: 產品名稱
    - tagline: 一句精準的行銷標語
    - specs: 規格列表 (4-5點，格式為 "名稱: 內容")
    - features: 產品亮點 (4點)
    - reasons: 為什麼推薦這個產品給企業客戶 (3點)
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          { inlineData: { mimeType: "application/pdf", data: pdfBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            productName: { type: Type.STRING },
            tagline: { type: Type.STRING },
            specs: { type: Type.ARRAY, items: { type: Type.STRING } },
            features: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasons: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["productName", "tagline", "specs", "features", "reasons"]
        },
        systemInstruction: systemInstruction,
      },
    });

    const parsedData = JSON.parse(response.text);

    return {
      ...parsedData,
      price: manualPrice,
      quantity: quantity,
      leadTime: leadTime,
      userScenarioImages: await Promise.all(scenarioFiles.map(fileToDataUrl))
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
