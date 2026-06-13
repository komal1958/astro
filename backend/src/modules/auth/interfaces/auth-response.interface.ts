import { UserRole } from '../../../database/schemas/user.schema';

export interface AuthUserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUserResponse;
}
