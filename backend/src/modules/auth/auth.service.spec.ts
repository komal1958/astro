import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '../../database/schemas/user.schema';
import { UsersRepository } from '../../database/repositories/users.repository';
import { AuthService } from './auth.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password'),
  compare: jest.fn().mockResolvedValue(true),
}));

import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockUser = {
    _id: { toString: () => 'user-id-123' },
    name: 'Paras Kapoor',
    email: 'paras@example.com',
    passwordHash: 'hashed-password',
    role: UserRole.ASTROLOGER,
  };

  const usersRepository = {
    create: jest.fn(),
    findByEmail: jest.fn(),
    findById: jest.fn(),
  };

  const jwtService = {
    sign: jest.fn().mockReturnValue('jwt-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersRepository, useValue: usersRepository },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
  });

  it('signs up a new user', async () => {
    usersRepository.findByEmail.mockResolvedValue(null);
    usersRepository.create.mockResolvedValue(mockUser);

    const result = await service.signup({
      name: 'Paras Kapoor',
      email: 'paras@example.com',
      password: 'password123',
    });

    expect(result).toEqual({
      accessToken: 'jwt-token',
      user: {
        id: 'user-id-123',
        name: 'Paras Kapoor',
        email: 'paras@example.com',
        role: UserRole.ASTROLOGER,
      },
    });
  });

  it('throws when email already exists', async () => {
    usersRepository.findByEmail.mockResolvedValue(mockUser);

    await expect(
      service.signup({
        name: 'Paras Kapoor',
        email: 'paras@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in with valid credentials', async () => {
    usersRepository.findByEmail.mockResolvedValue(mockUser);

    const result = await service.login({
      email: 'paras@example.com',
      password: 'password123',
    });

    expect(result.accessToken).toBe('jwt-token');
    expect(result.user.email).toBe('paras@example.com');
  });

  it('throws when login credentials are invalid', async () => {
    usersRepository.findByEmail.mockResolvedValue(null);

    await expect(
      service.login({
        email: 'paras@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('returns profile for existing user', async () => {
    usersRepository.findById.mockResolvedValue(mockUser);

    const result = await service.getProfile('user-id-123');

    expect(result).toEqual({
      id: 'user-id-123',
      name: 'Paras Kapoor',
      email: 'paras@example.com',
      role: UserRole.ASTROLOGER,
    });
  });
});
