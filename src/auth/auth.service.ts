import { Injectable, ConflictException, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { EmailService } from '../email/email.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto, VerifyOtpDto, ForgotPasswordDto, ResetPasswordDto, RefreshTokenDto } from './dto/auth.dto';
import { Role, OTPType } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private emailService: EmailService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        name: dto.name,
        role: dto.role || Role.CUSTOMER,
        phone: dto.phone,
        isVerified: false,
      },
    });

    // Send verification OTP
    await this.generateAndSendOtp(user.email, user.name, OTPType.REGISTER);

    return {
      message: 'Registration successful. Verification OTP sent to email.',
      email: user.email,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const otpRecord = await this.prisma.oTP.findFirst({
      where: {
        email: dto.email,
        code: dto.code,
        type: OTPType.REGISTER,
        verified: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired OTP code.');
    }

    // Mark OTP as verified
    await this.prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    // Mark User as verified
    const user = await this.prisma.user.update({
      where: { email: dto.email },
      data: { isVerified: true },
    });

    // Generate tokens and start session
    return this.createSession(user.id, user.email, user.role, 'Web Browser', '0.0.0.0');
  }

  async login(dto: LoginDto, deviceName = 'Web Browser', ipAddress = '0.0.0.0') {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isVerified) {
      // Re-trigger OTP
      await this.generateAndSendOtp(user.email, user.name, OTPType.REGISTER);
      throw new UnauthorizedException('Account not verified. OTP code sent to your email.');
    }

    return this.createSession(user.id, user.email, user.role, deviceName, ipAddress);
  }

  async refreshToken(dto: RefreshTokenDto) {
    const session = await this.prisma.session.findUnique({
      where: { refreshToken: dto.refreshToken },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await this.prisma.session.delete({ where: { id: session.id } });
      }
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    // Rotate refresh token
    const newAccessToken = this.signToken(session.user.id, session.user.email, session.user.role);
    const newRefreshToken = this.jwtService.sign(
      { sub: session.user.id },
      { expiresIn: '30d' }
    );

    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);

    // Update session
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

  async logout(refreshToken: string) {
    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
    });
    if (session) {
      await this.prisma.session.delete({ where: { id: session.id } });
    }
    return { success: true };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      throw new NotFoundException('User with this email does not exist.');
    }

    await this.generateAndSendOtp(user.email, user.name, OTPType.FORGOT_PASSWORD);
    return { message: 'Password reset OTP code sent to email.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const otpRecord = await this.prisma.oTP.findFirst({
      where: {
        email: dto.email,
        code: dto.code,
        type: OTPType.FORGOT_PASSWORD,
        verified: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired OTP code.');
    }

    // Mark OTP as verified
    await this.prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    // Update password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.newPassword, salt);

    await this.prisma.user.update({
      where: { email: dto.email },
      data: { passwordHash },
    });

    return { message: 'Password reset successful. You can now login.' };
  }

  // Helper methods
  private async generateAndSendOtp(email: string, name: string, type: OTPType) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 10); // 10 minutes validation

    await this.prisma.oTP.create({
      data: {
        email,
        code,
        type,
        expiresAt: expiry,
      },
    });

    if (type === OTPType.REGISTER) {
      await this.emailService.sendOtpEmail(email, code, name);
    } else {
      await this.emailService.sendResetPasswordEmail(email, code, name);
    }
  }

  private async createSession(userId: string, email: string, role: Role, deviceName: string, ipAddress: string) {
    const accessToken = this.signToken(userId, email, role);
    const refreshToken = this.jwtService.sign({ sub: userId }, { expiresIn: '30d' });

    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30); // 30 days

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

  private signToken(userId: string, email: string, role: Role): string {
    return this.jwtService.sign({ sub: userId, email, role });
  }
}
