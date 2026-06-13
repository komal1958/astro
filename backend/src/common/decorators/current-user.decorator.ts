import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUserResponse } from '../../modules/auth/interfaces/auth-response.interface';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUserResponse => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthUserResponse }>();
    return request.user;
  },
);
