// Email service for agent email system
import { GoogleGenAI } from '@google/genai';

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const generateAgentEmail = async (agentType, userContext, topic) => {
  const agentPersonalities = {
    ceo: {
      tone: 'strategic, visionary, executive-level',
      style: 'formal but inspiring',
      signature: 'Best regards,\nYour CEO'
    },
    cfo: {
      tone: 'analytical, precise, data-driven',
      style: 'professional with numbers and metrics',
      signature: 'Regards,\nYour CFO'
    },
    cso: {
      tone: 'energetic, results-focused, sales-driven',
      style: 'action-oriented with clear next steps',
      signature: 'Cheers,\nYour CSO'
    },
    cmo: {
      tone: 'creative, brand-conscious, growth-focused',
      style: 'engaging with marketing insights',
      signature: 'Best,\nYour CMO'
    },
    cto: {
      tone: 'technical, innovative, solution-focused',
      style: 'detail-oriented with technical depth',
      signature: 'Technical regards,\nYour CTO'
    }
  };

  const personality = agentPersonalities[agentType] || agentPersonalities.ceo;

  const prompt = `You are the ${agentType.toUpperCase()} of ${userContext.company}.
    
Business context: ${userContext.businessDescription}

Write a professional email to the founder about: ${topic}

Tone: ${personality.tone}
Style: ${personality.style}

The email should:
1. Have a compelling subject line
2. Start with a brief greeting
3. Provide 2-3 key insights or updates
4. Include specific actionable recommendations
5. End with ${personality.signature}

Keep it under 300 words. Be helpful and professional.`;

  try {
    const result = await genAI.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt
    });

    const text = result.text;
    const lines = text.split('\n');
    const subjectLine = lines.find(l => l.toLowerCase().includes('subject'))?.replace(/subject: /i, '') || 
                       lines[0].replace(/^#+ /, '').trim();
    
    return {
      subject: subjectLine,
      content: text.replace(/subject:.*\n/i, '').trim(),
      agentType
    };
  } catch (error) {
    console.error('Email generation error:', error);
    return {
      subject: `Update from your ${agentType.toUpperCase()}`,
      content: `I wanted to share some insights about ${topic}. Let me know when you'd like to discuss this further.\n\n${personality.signature}`,
      agentType
    };
  }
};

export const generateTaskFromEmail = async (emailContent, agentType) => {
  const prompt = `Based on this email from a ${agentType.toUpperCase()}, extract actionable tasks:

Email: ${emailContent}

Return a JSON array of tasks with title and priority (high/medium/low).
Example: [{"title": "Review Q3 financial projections", "priority": "high"}]`;

  try {
    const result = await genAI.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt
    });

    const jsonMatch = result.text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return [];
  } catch (error) {
    return [];
  }
};

export const generateAutoReply = async (agentType, originalEmail, userContext) => {
  const prompt = `As ${agentType.toUpperCase()} of ${userContext.company}, write a brief acknowledgment reply to:

"${originalEmail}"

Keep it under 100 words. Be professional and suggest next steps.`;

  try {
    const result = await genAI.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt
    });
    return result.text;
  } catch (error) {
    return `Thank you for your message. I'll review this and get back to you with specific recommendations shortly.\n\nBest regards,\nYour ${agentType.toUpperCase()}`;
  }
};
