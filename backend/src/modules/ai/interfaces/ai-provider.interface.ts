export interface CustomerContext {
  name: string;
  dateOfBirth: Date;
  birthTime: string;
  birthPlace: string;
  gender: string;
}

export interface SummaryInput {
  consultationNotes: string;
  customerName: string;
  customerContext: CustomerContext;
  remedies: string[];
}

export interface FollowUpInput {
  consultationNotes: string;
  customerName: string;
  aiSummary?: string;
  remedies: string[];
}

export interface AiProvider {
  generateSummary(input: SummaryInput): Promise<string>;
  generateFollowUp(input: FollowUpInput): Promise<string>;
}
