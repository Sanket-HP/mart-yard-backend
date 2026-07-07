import { PaymentService } from './payment.service';
export declare class PaymentController {
    private paymentService;
    constructor(paymentService: PaymentService);
    createCheckout(businessId: string, planName: string): Promise<any>;
    handleWebhook(payload: any): Promise<{
        received: boolean;
        success: boolean;
    }>;
    simulateActivation(businessId: string, planName: string): Promise<any>;
}
