import { Controller, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthUserResponse } from '../auth/interfaces/auth-response.interface';
import { AiService } from './ai.service';

@Controller('ai/consultations')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post(':id/summary')
  generateSummary(
    @CurrentUser() user: AuthUserResponse,
    @Param('id') id: string,
  ) {
    return this.aiService.generateSummary(user.id, id);
  }

  @Post(':id/follow-up')
  generateFollowUp(
    @CurrentUser() user: AuthUserResponse,
    @Param('id') id: string,
  ) {
    return this.aiService.generateFollowUp(user.id, id);
  }
}
