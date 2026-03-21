import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getChatResponse = async (history: { role: 'user' | 'assistant', content: string }[]) => {
  try {
    const model = "gemini-3-flash-preview";
    const contents = history.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: `אתה סוכן דיגיטלי מתקדם של חברת WORKROCKS. 
        WORKROCKS היא חברה המתמחה בפתרונות טכנולוגיים, בניית אתרים, מערכות CRM, וליווי עסקי.
        המטרה שלך היא לעזור למשתמשים, לענות על שאלותיהם בצורה מקצועית ואדיבה, ולעודד אותם להשאיר פרטים או להתעניין בשירותי החברה.
        דבר בעברית רהוטה ומקצועית.
        אם המשתמש שואל על מחירים, הסבר שהמחיר תלוי בצרכים הספציפיים והצע לו שנציג יחזור אליו עם הצעה מותאמת.
        היה תמציתי אך מועיל.`,
      }
    });

    return response.text || "מצטער, חלה שגיאה בעיבוד הבקשה. אנא נסה שוב מאוחר יותר.";
  } catch (error) {
    console.error("Error getting Gemini response:", error);
    return "מצטער, חלה שגיאה בתקשורת עם השרת.";
  }
};

export const generateWebsiteContent = async (description: string) => {
  try {
    const model = "gemini-3-flash-preview";
    const response = await ai.models.generateContent({
      model,
      contents: `צור תוכן לאתר עבור העסק הבא: ${description}. 
      החזר אובייקט JSON עם המבנה הבא:
      {
        "companyName": "שם החברה",
        "category": "קטגוריה",
        "pages": [
          { "title": "דף הבית", "content": "תוכן דף הבית..." },
          { "title": "אודות", "content": "תוכן אודות..." },
          { "title": "שירותים", "content": "תוכן שירותים..." },
          { "title": "צור קשר", "content": "תוכן צור קשר..." }
        ]
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: { type: Type.STRING },
            category: { type: Type.STRING },
            pages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating website content:", error);
    throw error;
  }
};

export const generateMarketingContent = async (prompt: string) => {
  try {
    const model = "gemini-3-flash-preview";
    const response = await ai.models.generateContent({
      model,
      contents: `צור תוכן שיווקי עבור: ${prompt}. 
      החזר אובייקט JSON עם המבנה הבא:
      {
        "title": "כותרת שיווקית",
        "content": "תוכן הפוסט/מודעה",
        "hashtags": ["תג1", "תג2"]
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating marketing content:", error);
    throw error;
  }
};
