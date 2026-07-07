export declare class EmailService {
    private readonly logger;
    private resendClient;
    constructor();
    sendMail(to: string, subject: string, html: string): Promise<boolean>;
    sendOtpEmail(to: string, otpCode: string, name: string): Promise<boolean>;
    sendResetPasswordEmail(to: string, otpCode: string, name: string): Promise<boolean>;
}
