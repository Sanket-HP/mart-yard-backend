"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const auth_service_1 = require("./auth.service");
const prisma_service_1 = require("../prisma.service");
const jwt_1 = require("@nestjs/jwt");
const email_service_1 = require("../email/email.service");
const client_1 = require("@prisma/client");
describe('AuthService', () => {
    let service;
    let prismaMock;
    let emailMock;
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
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: prisma_service_1.PrismaService, useValue: prismaMock },
                { provide: jwt_1.JwtService, useValue: { sign: () => 'token_123' } },
                { provide: email_service_1.EmailService, useValue: emailMock },
            ],
        }).compile();
        service = module.get(auth_service_1.AuthService);
    });
    it('should register a new user successfully and send an OTP code', async () => {
        prismaMock.user.findUnique.mockResolvedValue(null);
        prismaMock.user.create.mockResolvedValue({
            id: 'u1',
            email: 'test@martyard.in',
            name: 'Test Account',
            role: client_1.Role.CUSTOMER,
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
//# sourceMappingURL=auth.service.spec.js.map