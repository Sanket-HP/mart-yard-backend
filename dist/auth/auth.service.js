"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma.service");
const email_service_1 = require("../email/email.service");
const bcrypt = require("bcrypt");
const client_1 = require("@prisma/client");
let AuthService = class AuthService {
    constructor(prisma, jwtService, emailService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }
    async register(dto) {
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existing) {
            throw new common_1.ConflictException('Email already registered');
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(dto.password, salt);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                passwordHash,
                name: dto.name,
                role: dto.role || client_1.Role.CUSTOMER,
                phone: dto.phone,
                isVerified: false,
            },
        });
        await this.generateAndSendOtp(user.email, user.name, client_1.OTPType.REGISTER);
        return {
            message: 'Registration successful. Verification OTP sent to email.',
            email: user.email,
        };
    }
    async verifyOtp(dto) {
        const otpRecord = await this.prisma.oTP.findFirst({
            where: {
                email: dto.email,
                code: dto.code,
                type: client_1.OTPType.REGISTER,
                verified: false,
            },
            orderBy: { createdAt: 'desc' },
        });
        if (!otpRecord || otpRecord.expiresAt < new Date()) {
            throw new common_1.BadRequestException('Invalid or expired OTP code.');
        }
        await this.prisma.oTP.update({
            where: { id: otpRecord.id },
            data: { verified: true },
        });
        const user = await this.prisma.user.update({
            where: { email: dto.email },
            data: { isVerified: true },
        });
        return this.createSession(user.id, user.email, user.role, 'Web Browser', '0.0.0.0');
    }
    async login(dto, deviceName = 'Web Browser', ipAddress = '0.0.0.0') {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.isVerified) {
            await this.generateAndSendOtp(user.email, user.name, client_1.OTPType.REGISTER);
            throw new common_1.UnauthorizedException('Account not verified. OTP code sent to your email.');
        }
        return this.createSession(user.id, user.email, user.role, deviceName, ipAddress);
    }
    async refreshToken(dto) {
        const session = await this.prisma.session.findUnique({
            where: { refreshToken: dto.refreshToken },
            include: { user: true },
        });
        if (!session || session.expiresAt < new Date()) {
            if (session) {
                await this.prisma.session.delete({ where: { id: session.id } });
            }
            throw new common_1.UnauthorizedException('Invalid or expired refresh token.');
        }
        const newAccessToken = this.signToken(session.user.id, session.user.email, session.user.role);
        const newRefreshToken = this.jwtService.sign({ sub: session.user.id }, { expiresIn: '30d' });
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);
        await this.prisma.session.update({
            where: { id: session.id },
            data: {
                refreshToken: newRefreshToken,
                expiresAt: expiry,
            },
        });
        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            user: {
                id: session.user.id,
                email: session.user.email,
                name: session.user.name,
                role: session.user.role,
            },
        };
    }
    async logout(refreshToken) {
        const session = await this.prisma.session.findUnique({
            where: { refreshToken },
        });
        if (session) {
            await this.prisma.session.delete({ where: { id: session.id } });
        }
        return { success: true };
    }
    async forgotPassword(dto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (!user) {
            throw new common_1.NotFoundException('User with this email does not exist.');
        }
        await this.generateAndSendOtp(user.email, user.name, client_1.OTPType.FORGOT_PASSWORD);
        return { message: 'Password reset OTP code sent to email.' };
    }
    async resetPassword(dto) {
        const otpRecord = await this.prisma.oTP.findFirst({
            where: {
                email: dto.email,
                code: dto.code,
                type: client_1.OTPType.FORGOT_PASSWORD,
                verified: false,
            },
            orderBy: { createdAt: 'desc' },
        });
        if (!otpRecord || otpRecord.expiresAt < new Date()) {
            throw new common_1.BadRequestException('Invalid or expired OTP code.');
        }
        await this.prisma.oTP.update({
            where: { id: otpRecord.id },
            data: { verified: true },
        });
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(dto.newPassword, salt);
        await this.prisma.user.update({
            where: { email: dto.email },
            data: { passwordHash },
        });
        return { message: 'Password reset successful. You can now login.' };
    }
    async generateAndSendOtp(email, name, type) {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date();
        expiry.setMinutes(expiry.getMinutes() + 10);
        await this.prisma.oTP.create({
            data: {
                email,
                code,
                type,
                expiresAt: expiry,
            },
        });
        if (type === client_1.OTPType.REGISTER) {
            await this.emailService.sendOtpEmail(email, code, name);
        }
        else {
            await this.emailService.sendResetPasswordEmail(email, code, name);
        }
    }
    async createSession(userId, email, role, deviceName, ipAddress) {
        const accessToken = this.signToken(userId, email, role);
        const refreshToken = this.jwtService.sign({ sub: userId }, { expiresIn: '30d' });
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);
        await this.prisma.session.create({
            data: {
                userId,
                refreshToken,
                deviceName,
                ipAddress,
                expiresAt: expiry,
            },
        });
        return {
            accessToken,
            refreshToken,
            user: {
                id: userId,
                email,
                role,
            },
        };
    }
    signToken(userId, email, role) {
        return this.jwtService.sign({ sub: userId, email, role });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map