import {
  FollowUpInput,
  SummaryInput,
} from '../interfaces/ai-provider.interface';

export function buildSummaryPrompt(input: SummaryInput): string {
  const { customerContext } = input;

  return `You are an assistant helping an astrologer summarize a consultation.

Customer: ${input.customerName}
Gender: ${customerContext.gender}
Date of Birth: ${customerContext.dateOfBirth.toISOString().split('T')[0]}
Birth Time: ${customerContext.birthTime}
Birth Place: ${customerContext.birthPlace}
Remedies discussed: ${input.remedies.join(', ') || 'None'}

Consultation notes:
${input.consultationNotes}

Write a concise, professional summary with:
- Key themes discussed
- Remedies or guidance given
- Suggested next steps

Keep it under 200 words. Use bullet points.`;
}

export function buildFollowUpPrompt(input: FollowUpInput): string {
  return `You are an assistant helping an astrologer write a follow-up message to their client.

Customer: ${input.customerName}
Remedies discussed: ${input.remedies.join(', ') || 'None'}

Consultation notes:
${input.consultationNotes}

${input.aiSummary ? `Consultation summary:\n${input.aiSummary}\n` : ''}
Write a warm, professional follow-up message the astrologer can review and send.
Keep it under 150 words. Do not include placeholders.`;
}
