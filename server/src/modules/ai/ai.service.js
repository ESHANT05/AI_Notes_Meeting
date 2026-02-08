const fetch = require("node-fetch");

/**
 * Extract JSON safely even if wrapped in ```json blocks
 */
function extractJSON(text) {
  if (!text) {
    throw new Error("Empty AI response");
  }

  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleaned);
}

async function generateSummaryAndTasks(transcript) {
  const prompt = `
You are an AI meeting assistant.

Given the following meeting transcript:

"${transcript}"

Return ONLY valid JSON.
DO NOT include markdown.
DO NOT include explanation.

Format strictly like this:
{
  "summary": "short paragraph summary",
  "actionItems": [
    { "task": "task description" }
  ]
}
`;

  const response = await fetch(
    "https://api.mistral.ai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "mistral-small",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
      }),
    }
  );

  const data = await response.json();
  const rawText = data?.choices?.[0]?.message?.content;

  try {
    return extractJSON(rawText);
  } catch (err) {
    console.error("❌ AI RAW OUTPUT:", rawText);
    throw new Error("AI returned invalid JSON");
  }
}

module.exports = { generateSummaryAndTasks };
