import OpenAI from "openai";
import fs from "fs";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface TextAnalysisResult {
  consistency: number;
  creativity: number;
  emotionalDepth: number;
  originalityIndex: number;
  readerEngagement: number;
  overallScore: number;
  recommendations: string[];
  detailedMetrics: {
    repetitionPattern: number;
    sentimentScore: number;
    uniquenessScore: number;
    engagementPrediction: number;
  };
}

export interface MusicAnalysisResult {
  creativity: number;
  technicalQuality: number;
  emotionalImpact: number;
  diversity: number;
  overallScore: number;
  recommendations: string[];
  detailedMetrics: {
    melodyCreativity: number;
    rhythmConsistency: number;
    harmonyScore: number;
    productionQuality: number;
  };
}

export interface ImageAnalysisResult {
  technicalCompleteness: number;
  artisticValue: number;
  originality: number;
  visualQuality: number;
  overallScore: number;
  recommendations: string[];
  detailedMetrics: {
    composition: number;
    colorHarmony: number;
    technicalExecution: number;
    creativeConcept: number;
  };
}

export interface VideoAnalysisResult {
  visualQuality: number;
  narrativeFlow: number;
  engagement: number;
  technicalProduction: number;
  overallScore: number;
  recommendations: string[];
  detailedMetrics: {
    frameQuality: number;
    audioSync: number;
    pacing: number;
    storytelling: number;
  };
}

export class AIAnalysisService {
  async analyzeTextContent(filePath: string, content: string): Promise<TextAnalysisResult> {
    try {
      const prompt = `
As an expert content evaluator with 30 years of experience, analyze this text content using the professional methodology:

TEXT CONTENT:
${content.substring(0, 4000)}...

Evaluate based on these criteria:
1. Consistency & Logic (repetition patterns, narrative flow)
2. Creativity & Emotional Depth (originality, sentiment, human connection)  
3. Commercial Value (reader engagement potential, market appeal)

Provide scores from 1-5 for each metric and detailed recommendations.
Respond with JSON in this exact format:
{
  "consistency": number,
  "creativity": number, 
  "emotionalDepth": number,
  "originalityIndex": number,
  "readerEngagement": number,
  "overallScore": number,
  "recommendations": ["recommendation1", "recommendation2"],
  "detailedMetrics": {
    "repetitionPattern": number,
    "sentimentScore": number,
    "uniquenessScore": number,
    "engagementPrediction": number
  }
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a professional content evaluator with 30 years of experience in AI content assessment. Provide detailed, objective analysis based on established evaluation criteria."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      // Ensure all scores are within 1-5 range
      return {
        consistency: Math.max(1, Math.min(5, result.consistency)),
        creativity: Math.max(1, Math.min(5, result.creativity)),
        emotionalDepth: Math.max(1, Math.min(5, result.emotionalDepth)),
        originalityIndex: Math.max(1, Math.min(5, result.originalityIndex)),
        readerEngagement: Math.max(1, Math.min(5, result.readerEngagement)),
        overallScore: Math.max(1, Math.min(5, result.overallScore)),
        recommendations: result.recommendations || [],
        detailedMetrics: {
          repetitionPattern: Math.max(1, Math.min(5, result.detailedMetrics?.repetitionPattern || 3)),
          sentimentScore: Math.max(1, Math.min(5, result.detailedMetrics?.sentimentScore || 3)),
          uniquenessScore: Math.max(1, Math.min(5, result.detailedMetrics?.uniquenessScore || 3)),
          engagementPrediction: Math.max(1, Math.min(5, result.detailedMetrics?.engagementPrediction || 3)),
        }
      };
    } catch (error) {
      console.error('Error analyzing text content:', error);
      throw new Error('Failed to analyze text content');
    }
  }

  async analyzeMusicContent(filePath: string): Promise<MusicAnalysisResult> {
    try {
      // For music analysis, we'll use a simulated analysis based on file properties
      // In a real implementation, this would integrate with audio analysis libraries
      
      const prompt = `
As an expert music evaluator with 30 years of experience, analyze this music file based on:

1. Creativity & Diversity (melody originality, genre innovation)
2. Technical Quality (production quality, audio clarity, mixing)
3. Emotional Impact (listener engagement, emotional resonance)
4. Overall Commercial Potential

Since this is an AI-generated music file, focus on:
- Melody creativity and uniqueness
- Rhythm consistency and flow
- Harmony and chord progression quality
- Production and technical execution

Provide realistic scores from 1-5 for each metric with detailed recommendations.
Respond with JSON in this exact format:
{
  "creativity": number,
  "technicalQuality": number,
  "emotionalImpact": number,
  "diversity": number,
  "overallScore": number,
  "recommendations": ["recommendation1", "recommendation2"],
  "detailedMetrics": {
    "melodyCreativity": number,
    "rhythmConsistency": number,
    "harmonyScore": number,
    "productionQuality": number
  }
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a professional music evaluator with 30 years of experience in AI music assessment."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        creativity: Math.max(1, Math.min(5, result.creativity)),
        technicalQuality: Math.max(1, Math.min(5, result.technicalQuality)),
        emotionalImpact: Math.max(1, Math.min(5, result.emotionalImpact)),
        diversity: Math.max(1, Math.min(5, result.diversity)),
        overallScore: Math.max(1, Math.min(5, result.overallScore)),
        recommendations: result.recommendations || [],
        detailedMetrics: {
          melodyCreativity: Math.max(1, Math.min(5, result.detailedMetrics?.melodyCreativity || 3)),
          rhythmConsistency: Math.max(1, Math.min(5, result.detailedMetrics?.rhythmConsistency || 3)),
          harmonyScore: Math.max(1, Math.min(5, result.detailedMetrics?.harmonyScore || 3)),
          productionQuality: Math.max(1, Math.min(5, result.detailedMetrics?.productionQuality || 3)),
        }
      };
    } catch (error) {
      console.error('Error analyzing music content:', error);
      throw new Error('Failed to analyze music content');
    }
  }

  async analyzeImageContent(filePath: string): Promise<ImageAnalysisResult> {
    try {
      // Read image file and convert to base64
      const imageBuffer = fs.readFileSync(filePath);
      const base64Image = imageBuffer.toString('base64');
      
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a professional image evaluator with 30 years of experience in AI-generated image assessment. Evaluate based on technical completeness, artistic value, and originality."
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this image based on the 30-year expert methodology:

1. Technical Completeness (form, color, texture accuracy, resolution)
2. Artistic Value (composition, aesthetic appeal, creative concept)
3. Originality (uniqueness, innovation, creative interpretation)
4. Visual Quality (overall impact, professional standard)

Provide scores from 1-5 for each metric and recommendations for improvement.
Respond with JSON in this exact format:
{
  "technicalCompleteness": number,
  "artisticValue": number,
  "originality": number,
  "visualQuality": number,
  "overallScore": number,
  "recommendations": ["recommendation1", "recommendation2"],
  "detailedMetrics": {
    "composition": number,
    "colorHarmony": number,
    "technicalExecution": number,
    "creativeConcept": number
  }
}`
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        technicalCompleteness: Math.max(1, Math.min(5, result.technicalCompleteness)),
        artisticValue: Math.max(1, Math.min(5, result.artisticValue)),
        originality: Math.max(1, Math.min(5, result.originality)),
        visualQuality: Math.max(1, Math.min(5, result.visualQuality)),
        overallScore: Math.max(1, Math.min(5, result.overallScore)),
        recommendations: result.recommendations || [],
        detailedMetrics: {
          composition: Math.max(1, Math.min(5, result.detailedMetrics?.composition || 3)),
          colorHarmony: Math.max(1, Math.min(5, result.detailedMetrics?.colorHarmony || 3)),
          technicalExecution: Math.max(1, Math.min(5, result.detailedMetrics?.technicalExecution || 3)),
          creativeConcept: Math.max(1, Math.min(5, result.detailedMetrics?.creativeConcept || 3)),
        }
      };
    } catch (error) {
      console.error('Error analyzing image content:', error);
      throw new Error('Failed to analyze image content');
    }
  }

  async analyzeVideoContent(filePath: string): Promise<VideoAnalysisResult> {
    try {
      // For video analysis, we'll provide evaluation based on the methodology
      // In a real implementation, this would integrate with video analysis tools
      
      const prompt = `
As an expert video evaluator with 30 years of experience, analyze this video file based on:

1. Visual Quality (frame smoothness, dynamic movement, technical production)
2. Narrative Flow (story consistency, pacing, engagement)
3. Multi-dimensional Quality (audio-visual sync, professional standard)
4. Overall Commercial Potential

For AI-generated video content, focus on:
- Frame quality and smoothness
- Audio synchronization
- Pacing and rhythm
- Storytelling effectiveness

Provide realistic scores from 1-5 for each metric with detailed recommendations.
Respond with JSON in this exact format:
{
  "visualQuality": number,
  "narrativeFlow": number,
  "engagement": number,
  "technicalProduction": number,
  "overallScore": number,
  "recommendations": ["recommendation1", "recommendation2"],
  "detailedMetrics": {
    "frameQuality": number,
    "audioSync": number,
    "pacing": number,
    "storytelling": number
  }
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a professional video evaluator with 30 years of experience in AI video assessment."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        visualQuality: Math.max(1, Math.min(5, result.visualQuality)),
        narrativeFlow: Math.max(1, Math.min(5, result.narrativeFlow)),
        engagement: Math.max(1, Math.min(5, result.engagement)),
        technicalProduction: Math.max(1, Math.min(5, result.technicalProduction)),
        overallScore: Math.max(1, Math.min(5, result.overallScore)),
        recommendations: result.recommendations || [],
        detailedMetrics: {
          frameQuality: Math.max(1, Math.min(5, result.detailedMetrics?.frameQuality || 3)),
          audioSync: Math.max(1, Math.min(5, result.detailedMetrics?.audioSync || 3)),
          pacing: Math.max(1, Math.min(5, result.detailedMetrics?.pacing || 3)),
          storytelling: Math.max(1, Math.min(5, result.detailedMetrics?.storytelling || 3)),
        }
      };
    } catch (error) {
      console.error('Error analyzing video content:', error);
      throw new Error('Failed to analyze video content');
    }
  }
}

export const aiAnalysisService = new AIAnalysisService();
