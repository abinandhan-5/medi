import { GROQ_API_KEY, GROQ_MODEL, SYSTEM_PROMPT } from './config.js';

export async function callGroq(messages) {
  if (!GROQ_API_KEY || GROQ_API_KEY === 'YOUR_GROQ_API_KEY_HERE') {
    throw new Error('Please set your Groq API key in src/config.js');
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages,
      ],
      max_tokens: 2048,
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const msg = error?.error?.message || `API error ${response.status}`;
    if (response.status === 401) throw new Error('Invalid API key. Check src/config.js');
    if (response.status === 429) throw new Error('Rate limit reached. Please wait a moment.');
    throw new Error(msg);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
