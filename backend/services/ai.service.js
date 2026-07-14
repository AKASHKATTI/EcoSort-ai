// services/geminiWasteService.js
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const wasteAnalysisSchema = {
  type: "object",
  properties: {
    name: { type: "string", description: "Detected waste item name" },
    aliases: {
      type: "array",
      items: { type: "string" },
      description: "Alternative names of the object"
    },
    material: { type: "string", description: "Primary material of the waste item" },
    category: { type: "string", description: "Waste category such as Recyclable, Organic, Hazardous, General Waste" },
    confidence: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      description: "Confidence score from 0 to 100"
    },
    bin: { type: "string", description: "Recommended disposal bin" },
    recyclable: { type: "boolean" },
    compostable: { type: "boolean" },
    reusable: { type: "boolean" },
    hazardous: { type: "boolean" },
    description: { type: "string" },
    preparation: {
      type: "array",
      items: { type: "string" }
    },
    recyclingProcess: {
      type: "array",
      items: { type: "string" }
    },
    disposalInstructions: {
      type: "array",
      items: { type: "string" }
    },
    ecoFriendlyAlternatives: {
      type: "array",
      items: { type: "string" }
    },
    healthHazards: {
      type: "array",
      items: { type: "string" }
    },
    environmentalImpact: { type: "string" },
    carbonSaving: { type: "string" },
    decompositionTime: { type: "string" },
    facts: {
      type: "array",
      items: { type: "string" }
    }
  },
  required: [
    "name",
    "aliases",
    "material",
    "category",
    "confidence",
    "bin",
    "recyclable",
    "compostable",
    "reusable",
    "hazardous",
    "description",
    "preparation",
    "recyclingProcess",
    "disposalInstructions",
    "ecoFriendlyAlternatives",
    "healthHazards",
    "environmentalImpact",
    "carbonSaving",
    "decompositionTime",
    "facts"
  ],
  additionalProperties: false
};

const analyzeWasteImage = async ({ imageUrl, mimeType = "image/jpeg" }) => {
  const prompt = `
You are an environmental waste management expert.

Analyze the uploaded waste image.

Identify the object and classify it.

Return ONLY valid JSON.
Do not return markdown.
Do not explain.
Return only JSON.
`;

  const response = await ai.interactions.create({
    model: "gemini-3.5-flash",
    input: [
      { type: "text", text: prompt },
      {
        type: "image",
        uri: imageUrl,
        mime_type: mimeType,
      },
    ],
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: wasteAnalysisSchema,
    },
  });

  const parsed = JSON.parse(response.output_text);

  return parsed;
};

module.exports = {
  analyzeWasteImage,
};