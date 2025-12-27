const axios = require('axios');

class ClaudeService {
  constructor() {
    this.apiUrl = 'https://api.anthropic.com/v1/messages';
    this.model = 'claude-sonnet-4-20250514';
    this.maxTokens = 1024;
  }

  /**
   * Make a request to Claude API
   * @param {string} prompt - The prompt to send to Claude
   * @param {string} systemPrompt - Optional system prompt for context
   * @returns {Promise<string>} - Claude's response
   */
  async makeRequest(prompt, systemPrompt = '') {
    try {
      const messages = [
        {
          role: 'user',
          content: prompt
        }
      ];

      const requestBody = {
        model: this.model,
        max_tokens: this.maxTokens,
        messages: messages
      };

      // Add system prompt if provided
      if (systemPrompt) {
        requestBody.system = systemPrompt;
      }

      const response = await axios.post(this.apiUrl, requestBody, {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        }
      });

      // Extract text from response
      const text = response.data.content
        .filter(block => block.type === 'text')
        .map(block => block.text)
        .join('\n');

      return text;
    } catch (error) {
      console.error('Claude API Error:', error.response?.data || error.message);
      throw new Error(`AI service error: ${error.message}`);
    }
  }

  /**
   * Analyze ride data and provide recommendations
   * @param {Array} rides - Array of ride objects
   * @param {Object} userPreferences - User preferences object
   * @returns {Promise<Object>} - AI recommendations
   */
  async analyzeRides(rides, userPreferences = {}) {
    const systemPrompt = `You are an expert ride-sharing advisor. Analyze ride options and provide clear, concise recommendations. 
    Always respond in valid JSON format only, with no markdown formatting or additional text.`;

    const prompt = `
Analyze these ride options and provide recommendations:

Rides:
${JSON.stringify(rides, null, 2)}

User Preferences:
${JSON.stringify(userPreferences, null, 2)}

Provide a JSON response with:
1. "bestValue": The ride offering best value for money
2. "fastest": The quickest ride option
3. "mostReliable": Based on ratings
4. "recommendation": Your top recommendation with reasoning (2-3 sentences)
5. "insights": Array of 3 key insights about these options

Format: Return ONLY valid JSON, no markdown.`;

    const response = await this.makeRequest(prompt, systemPrompt);
    
    try {
      // Remove markdown code blocks if present
      const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanResponse);
    } catch (error) {
      console.error('Failed to parse AI response:', response);
      throw new Error('Invalid AI response format');
    }
  }

  /**
   * Analyze sentiment of reviews
   * @param {Array} reviews - Array of review objects
   * @returns {Promise<Object>} - Sentiment analysis results
   */
  async analyzeSentiment(reviews) {
    const systemPrompt = `You are a sentiment analysis expert. Analyze ride-sharing reviews and provide insights.
    Always respond in valid JSON format only.`;

    const prompt = `
Analyze the sentiment of these reviews:

${JSON.stringify(reviews, null, 2)}

Provide a JSON response with:
1. "overallSentiment": "positive", "neutral", or "negative"
2. "score": Number between -1 (very negative) to 1 (very positive)
3. "keyPositives": Array of top 3 positive points
4. "keyNegatives": Array of top 3 negative points
5. "summary": 2-sentence summary

Format: Return ONLY valid JSON, no markdown.`;

    const response = await this.makeRequest(prompt, systemPrompt);
    
    try {
      const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanResponse);
    } catch (error) {
      console.error('Failed to parse sentiment response:', response);
      throw new Error('Invalid sentiment response format');
    }
  }

  /**
   * Process natural language query
   * @param {string} query - User's natural language query
   * @param {Array} availableRides - Available rides to search from
   * @returns {Promise<Object>} - Structured query result
   */
  async processNaturalLanguageQuery(query, availableRides) {
    const systemPrompt = `You are a helpful ride-sharing assistant. Convert natural language queries into structured search criteria.
    Always respond in valid JSON format only.`;

    const prompt = `
User query: "${query}"

Available rides:
${JSON.stringify(availableRides, null, 2)}

Convert this query into a JSON response with:
1. "intent": What the user wants (e.g., "find_cheapest", "find_fastest", "compare_providers")
2. "filters": Object with extracted filters (minPrice, maxPrice, provider, vehicleType, etc.)
3. "recommendations": Array of ride IDs that best match the query
4. "explanation": 1-2 sentence explanation of your recommendation

Format: Return ONLY valid JSON, no markdown.`;

    const response = await this.makeRequest(prompt, systemPrompt);
    
    try {
      const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanResponse);
    } catch (error) {
      console.error('Failed to parse NL query response:', response);
      throw new Error('Invalid query response format');
    }
  }

  /**
   * Predict price trends
   * @param {Array} historicalData - Historical price data
   * @param {string} route - Route string (pickup|destination)
   * @returns {Promise<Object>} - Price trend prediction
   */
  async predictPriceTrends(historicalData, route) {
    const systemPrompt = `You are a data analyst specializing in ride-sharing price trends.
    Always respond in valid JSON format only.`;

    const prompt = `
Analyze price trends for route: ${route}

Historical data:
${JSON.stringify(historicalData, null, 2)}

Provide a JSON response with:
1. "trend": "increasing", "decreasing", or "stable"
2. "prediction": Predicted average price for next hour
3. "confidence": Percentage confidence in prediction (0-100)
4. "factors": Array of 3 factors affecting the trend
5. "recommendation": "book_now" or "wait" with reasoning

Format: Return ONLY valid JSON, no markdown.`;

    const response = await this.makeRequest(prompt, systemPrompt);
    
    try {
      const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanResponse);
    } catch (error) {
      console.error('Failed to parse price trend response:', response);
      throw new Error('Invalid trend response format');
    }
  }
}

module.exports = new ClaudeService();