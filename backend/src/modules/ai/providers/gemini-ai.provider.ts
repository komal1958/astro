import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  AiProvider,
  FollowUpInput,
  SummaryInput,
} from '../interfaces/ai-provider.interface';
import { buildFollowUpPrompt, buildSummaryPrompt } from '../prompts/ai-prompts';

@Injectable()
export class GeminiAiProvider implements AiProvider {
  private readonly logger = new Logger(GeminiAiProvider.name);
  constructor(private readonly configService: ConfigService) {}

  async generateSummary(input: SummaryInput): Promise<string> {
    return this.generate(buildSummaryPrompt(input));
  }

  async generateFollowUp(input: FollowUpInput): Promise<string> {
    return this.generate(buildFollowUpPrompt(input));
  }

  private async generate(prompt: string): Promise<string> {
    const apiKey = this.configService.getOrThrow<string>('gemini.apiKey');
    const client = new GoogleGenerativeAI(apiKey);
    const modelName =
      this.configService.get<string>('gemini.model') ?? 'gemini-2.5-flash';
    const model = client.getGenerativeModel({ model: modelName });

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();

      if (!text) {
        throw new Error('Empty response from Gemini');
      }

      return text;
    } catch (error) {
      this.logger.error('Gemini API call failed', error);
      throw error;
    }
  }
}
