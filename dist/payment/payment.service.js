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
var PaymentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const razorpay_1 = require("razorpay");
const prisma_service_1 = require("../prisma.service");
let PaymentService = PaymentService_1 = class PaymentService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(PaymentService_1.name);
        this.razorpayClient = null;
        this.hasRazorpay = false;
        const keyId = process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (keyId && keySecret) {
            this.razorpayClient = new razorpay_1.default({
                key_id: keyId,
                key_secret: keySecret,
            });
            this.hasRazorpay = true;
            this.logger.log('Razorpay payment gateway successfully configured.');
        }
        else {
            this.logger.warn('Razorpay credentials missing. Running payment gateway in sandbox simulation.');
        }
    }
    async createSubscriptionCheckout(businessId, planName) {
        const plan = await this.prisma.plan.findUnique({
            where: { name: planName },
        });
        if (!plan) {
            throw new common_1.NotFoundException(`Plan ${planName} not found in database.`);
        }
        if (plan.price === 0) {
            return this.activateFreePlan(businessId, plan.id);
        }
        if (!this.hasRazorpay) {
            this.logger.log(`[Sandbox] Generating simulated checkout for business ${businessId} and plan ${planName}`);
            return {
                id: `sim_sub_${Date.now()}`,
                short_url: `/dashboard?tab=subscription&sim_checkout=true&businessId=${businessId}&planName=${planName}&amount=${plan.price}`,
                amount: plan.price,
                status: 'created',
            };
        }
        try {
            const razorpayPlanId = process.env[`RAZORPAY_PLAN_${planName.toUpperCase()}`] || 'plan_default';
            const subscription = await this.razorpayClient.subscriptions.create({
                plan_id: razorpayPlanId,
                total_count: 12,
                quantity: 1,
                customer_notify: 1,
            });
            return {
                id: subscription.id,
                short_url: subscription.short_url,
                amount: plan.price,
                status: subscription.status,
            };
        }
        catch (err) {
            this.logger.error('Razorpay subscription creation failed:', err);
            throw err;
        }
    }
    async activateFreePlan(businessId, planId) {
        const start = new DateTime();
        const end = new DateTime();
        end.setMonth(start.getMonth() + 12);
        const updated = await this.prisma.subscription.upsert({
            where: { businessId },
            create: {
                businessId,
                planId,
                status: 'ACTIVE',
                currentPeriodStart: start,
                currentPeriodEnd: end,
            },
            update: {
                planId,
                status: 'ACTIVE',
                currentPeriodStart: start,
                currentPeriodEnd: end,
            },
        });
        return { id: 'free_sub', status: 'active', sub: updated };
    }
    async handleWebhookPayment(payload) {
        this.logger.log('Razorpay webhook event caught:', JSON.stringify(payload));
        return true;
    }
    async simulateWebhookActivation(businessId, planName) {
        const plan = await this.prisma.plan.findUnique({
            where: { name: planName },
        });
        if (!plan) {
            throw new common_1.NotFoundException('Plan name not found.');
        }
        const start = new Date();
        const end = new Date();
        end.setMonth(start.getMonth() + 1);
        const sub = await this.prisma.subscription.upsert({
            where: { businessId },
            create: {
                businessId,
                planId: plan.id,
                status: 'ACTIVE',
                currentPeriodStart: start,
                currentPeriodEnd: end,
                razorpaySubscriptionId: `razor_sub_${Date.now()}`,
            },
            update: {
                planId: plan.id,
                status: 'ACTIVE',
                currentPeriodStart: start,
                currentPeriodEnd: end,
                razorpaySubscriptionId: `razor_sub_${Date.now()}`,
            },
        });
        const invoiceNum = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const invoice = await this.prisma.invoice.create({
            data: {
                subscriptionId: sub.id,
                invoiceNumber: invoiceNum,
                amount: plan.price,
                currency: 'INR',
                status: 'PAID',
                billingDate: new Date(),
                pdfUrl: `/invoices/${invoiceNum}.pdf`,
            },
        });
        await this.prisma.payment.create({
            data: {
                businessId,
                amount: plan.price,
                razorpayPaymentId: `pay_razor_${Date.now()}`,
                status: 'SUCCESS',
            },
        });
        return { sub, invoice };
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = PaymentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PaymentService);
class DateTime extends Date {
    setMonth(m) {
        return super.setMonth(m);
    }
}
//# sourceMappingURL=payment.service.js.map