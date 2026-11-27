/**
 * Call the external AI service using Node's native Fetch API with AI_API_KEY from .env.
 * Falls back to a structured response built from matched FAQ entries when no API key is configured.
 */
const generateFaqAnswer = async (question, matchedFaqs) => {
  if (!matchedFaqs || matchedFaqs.length === 0) {
    return {
      answer:
        "I couldn't find a matching entry in the campus FAQ knowledge base for that question. Your question has been logged for the college admin team to review and add.",
      aiUsed: false,
    };
  }

  const contextBlock = matchedFaqs
    .map((faq, idx) => `${idx + 1}. [${faq.category}] Q: ${faq.question}\n   A: ${faq.answer}`)
    .join('\n\n');

  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  if (apiKey && apiKey !== 'your_ai_api_key_here') {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content:
                'You are AskCampus, a helpful college FAQ assistant. Answer the student question clearly and concisely using ONLY the provided campus FAQ entries.',
            },
            {
              role: 'user',
              content: `Student Question: ${question}\n\nRelevant Campus FAQs:\n${contextBlock}`,
            },
          ],
          temperature: 0.3,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiText = data?.choices?.[0]?.message?.content?.trim();
        if (aiText) {
          return { answer: aiText, aiUsed: true };
        }
      }
    } catch (_err) {
      // Fall back to matched FAQ summary if external AI service is unreachable
    }
  }

  const topFaq = matchedFaqs[0];
  const extraRefs =
    matchedFaqs.length > 1
      ? `\n\nRelated FAQ (${matchedFaqs[1].category}): ${matchedFaqs[1].answer}`
      : '';

  return {
    answer: `Based on our ${topFaq.category} FAQ:\n${topFaq.answer}${extraRefs}`,
    aiUsed: false,
  };
};

module.exports = { generateFaqAnswer };
