import { PrismaService } from '../prisma.service';
export declare class PaymentService {
    private prisma;
    private readonly logger;
    private razorpayClient;
    private hasRazorpay;
    constructor(prisma: PrismaService);
    createSubscriptionCheckout(businessId: string, planName: string): Promise<any>;
    private activateFreePlan;
    handleWebhookPayment(payload: any): Promise<boolean>;
    simulateWebhookActivation(businessId: string, planName: string): Promise<any>;
}
