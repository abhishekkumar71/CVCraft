const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

module.exports.generateContent = async function (formData) {
  const prompt = `
You are a professional resume enhancer. Enhance only the professional content:
- Keep personal info (name, email, phone, title) exactly as provided.
- Enhance education, experience, projects, certifications, achievements for clarity and professionalism.
- Suggest up to 5 relevant skills based on experience/projects. Do NOT exceed 5 or remove existing skills.
- Keep all fields intact; do not add/remove objects in arrays.
- Return the result as valid JSON in the same structure as input.
  
Input Resume:
${JSON.stringify(formData)}
`;

  const response = await axios.post(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent",
    {
      contents: [{ parts: [{ text: prompt }] }],
    },
    { headers: { "X-Goog-Api-Key": GEMINI_API_KEY } }
  );

  // Extract the raw enhanced text
  const enhancedText =
    response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  // Extract JSON from markdown code block
  const jsonMatch = enhancedText.match(/```json\n([\s\S]*?)```/);
  const enhancedResume = jsonMatch ? JSON.parse(jsonMatch[1]) : {};

  return { ...formData, enhancedResume };
};
