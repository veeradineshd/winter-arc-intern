const getOpenRouterClient = require('../config/openrouter');

async function askAi(req, res) {
  const { prompt } = req.body;

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'A prompt is required.' });
  }

  const trimmedPrompt = prompt.trim();
  if (trimmedPrompt.length > 2000) {
    return res.status(400).json({ error: 'Prompt must be 2000 characters or fewer.' });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(503).json({ error: 'AI service is not configured.' });
  }

  try {
    const response = await getOpenRouterClient().chat.completions.create({
      model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
      messages: [{ role: 'user', content: trimmedPrompt }],
      max_tokens: 1000,
    });
    const answer = response.choices[0]?.message?.content;

    if (typeof answer !== 'string' || !answer.trim()) {
      throw new Error('AI service returned an empty response.');
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error('AI service request failed:', error.message);
    return res.status(502).json({ error: 'AI service request failed. Please try again.' });
  }
}

module.exports = { askAi };
