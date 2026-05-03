const env = require('../config/env');

// Base class (Interface) for AI Providers
class AIProvider {
  async ask(message, context) {
    throw new Error('Not implemented');
  }
}

// Concrete Strategy: Anthropic API
class AnthropicProvider extends AIProvider {
  constructor(apiKey) {
    super();
    this.apiKey = apiKey;
  }

  async ask(message, context) {
    const prompt = [
      'You are a practical farm advisor for smallholder operations in East Africa.',
      'Use concise actionable recommendations.',
      `Context JSON: ${JSON.stringify(context || {})}`,
      `User question: ${message}`,
    ].join('\n');

    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 220,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Anthropic API error: ${resp.status} ${text}`);
    }

    const data = await resp.json();
    return data?.content?.[0]?.text;
  }
}

// Concrete Strategy: Simulated Mock AI
class SimulatedAIProvider extends AIProvider {
  async ask(message, context) {
    const msgLower = message.toLowerCase();
    
    // Parse live telemetry data 
    const soil = Number(context?.soil) || 30;
    const temp = Number(context?.temp) || 75;
    const harvest = Number(context?.harvest) || 50;

    let reply = `[Simulated AI Analysis] `;

    // 1. Dynamic Soil Analysis
    if (msgLower.includes('water') || msgLower.includes('irrigation') || soil < 40) {
      if (soil < 40) {
        reply += `Your soil moisture is quite low (${soil}%). I recommend starting a drip irrigation cycle. `;
      } else if (soil > 80) {
        reply += `Soil moisture is very high (${soil}%). Hold off on watering to prevent waterlogging and root rot. `;
      } else {
        reply += `Your soil moisture is currently optimal (${soil}%). `;
      }
    }

    // 2. Dynamic Temperature Analysis
    if (temp > 85 || msgLower.includes('heat') || msgLower.includes('sun')) {
      reply += `Temperatures are running high (${temp}°). Watch out for heat stress on your delicate crops, consider temporary shading if possible. `;
    } else if (temp < 60) {
      reply += `It's cooler than usual (${temp}°). Monitor closely for any frost risks in early mornings. `;
    } else if (!reply.includes('moisture')) {
      reply += `Temperatures are optimal (${temp}°). `;
    }

    // 3. Keyword / Agrarian Knowledge injection
    if (msgLower.includes('maize')) {
      reply += `For maize cultivation in your region, planting at the onset of the rains yields the best results. `;
    } else if (msgLower.includes('coffee')) {
      reply += `For coffee, ensure you prune regularly and maintain good canopy cover for shade. `;
    } else if (msgLower.includes('pest') || msgLower.includes('bug') || msgLower.includes('sick')) {
      reply += `Considering the current weather conditions, keep an eye out for fungal infections or pests. An organic neem-based spray is highly effective right now. `;
    } else if (msgLower.includes('harvest')) {
      if (harvest > 75) {
        reply += `Your telemetry shows crop readiness at ${harvest}%. Your crops look ready! Prepare your storage facilities and begin standard harvesting protocols. `;
      } else {
        reply += `Telemetry shows crop readiness at ${harvest}%. The crops aren't quite ready for harvest yet. Give them a bit more time to mature to maximize bulk yield. `;
      }
    } else if (!reply.includes('irrigation') && !reply.includes('heat')) {
      // Default fallback
      reply += `I am continuously monitoring your farm. Everything seems to be progressing normally. Let me know if you have specific crop concerns! `;
    }

    return reply;
  }
}

// Service class configuring the Strategy Pattern
class AIService {
  constructor() {
    this.provider = this._resolveProvider();
  }

  _resolveProvider() {
    // Check if key is configured and NOT a dummy key
    if (env.aiProvider === 'anthropic' && env.anthropicApiKey && !env.anthropicApiKey.includes('dummy')) {
      return new AnthropicProvider(env.anthropicApiKey);
    }
    // Fall back to our dynamic smart simulator
    return new SimulatedAIProvider();
  }

  async askAssistant(message, context) {
    try {
      const response = await this.provider.ask(message, context);
      return response || new SimulatedAIProvider().ask(message, context);
    } catch (err) {
      console.warn(`[AI Service Error]: ${err.message}. Falling back to simulated AI.`);
      return new SimulatedAIProvider().ask(message, context);
    }
  }
}

const aiService = new AIService();

module.exports = {
  askAssistant: aiService.askAssistant.bind(aiService),
};
