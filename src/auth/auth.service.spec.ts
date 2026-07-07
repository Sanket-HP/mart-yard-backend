import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma.service';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../email/email.service';
import { Role } from '@prisma/client';

describe('AuthService', () => {
  let service: AuthService;
  let prismaMock: any;
  let emailMock: any;

  beforeEach(async () => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      oTP: {
        create: jest.fn(),
      },
    };

    emailMock = {
      sendOtpEmail: jest.fn().mockResolvedValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: { sign: () => 'token_123' } },
        { provide: EmailService, useValue: emailMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should register a new user successfully and send an OTP code', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: 'u1',
      email: 'test@martyard.in',
      name: 'Test Account',
      role: Role.CUSTOMER,
      isVerified: false,
    });

    const result = await service.register({
      email: 'test@martyard.in',
      password: 'password123',
      name: 'Test Account',
    });

    expect(result.message).toContain('Registration successful');
    expect(prismaMock.user.create).toHaveBeenCalled();
    expect(emailMock.sendOtpEmail).toHaveBeenCalled();
  });
});
