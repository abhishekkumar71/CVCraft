const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

module.exports.generateContent = async function (formData) {
  const prompt = `
You are a professional resume enhancer. Enhance only the professional content.

Rules:
1. Do NOT modify personal info (name, email, phone, title) or remove/add fields.
2. Improve clarity, grammar, and professionalism in:
   - Education
   - Experience
   - Projects
   - Certifications
   - Achievements
3. Suggest up to 5 relevant skills based on projects/experience; do NOT repeat or remove existing skills.
4. Keep all arrays intact; do not add/remove objects.
5. Return the result as valid JSON with the same structure as input.
6. Keep descriptions concise and professional, with a maximum of **30 words per description**.
7. Do NOT exceed the length of input significantly.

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
