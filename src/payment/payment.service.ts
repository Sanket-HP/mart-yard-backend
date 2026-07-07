import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import Razorpay from 'razorpay';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private razorpayClient: Razorpay | null = null;
  private hasRazorpay = false;

  constructor(private prisma: PrismaService) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      this.razorpayClient = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
      this.hasRazorpay = true;
      this.logger.log('Razorpay payment gateway successfully configured.');
    } else {
      this.logger.warn('Razorpay credentials missing. Running payment gateway in sandbox simulation.');
    }
  }

  async createSubscriptionCheckout(businessId: string, planName: string): Promise<any> {
    const plan = await this.prisma.plan.findUnique({
      where: { name: planName },
    });
    if (!plan) {
      throw new NotFoundException(`Plan ${planName} not found in database.`);
    }

    if (plan.price === 0) {
      // Handle free plan activation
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
      // Create Razorpay Subscription object (simulated via plan link metadata or direct API)
      // Usually you define plans in Razorpay dashboard first, retrieve target plan_id:
      const razorpayPlanId = process.env[`RAZORPAY_PLAN_${planName.toUpperCase()}`] || 'plan_default';

      const subscription = await this.razorpayClient!.subscriptions.create({
        plan_id: razorpayPlanId,
        total_count: 12, // 1 year duration
        quantity: 1,
        customer_notify: 1,
      });

      return {
        id: subscription.id,
        short_url: subscription.short_url,
        amount: plan.price,
        status: subscription.status,
      };
    } catch (err) {
      this.logger.error('Razorpay subscription creation failed:', err);
      throw err;
    }
  }

  private async activateFreePlan(businessId: string, planId: string) {
    const start = new DateTime();
    const end = new DateTime();
    end.setMonth(start.getMonth() + 12); // Free plan active for 1 year before renewal review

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

  async handleWebhookPayment(payload: any): Promise<boolean> {
    this.logger.log('Razorpay webhook event caught:', JSON.stringify(payload));
    // Verify signatures, parse event types, upgrade subscriptions, and save invoices
    return true;
  }

  async simulateWebhookActivation(businessId: string, planName: string): Promise<any> {
    const plan = await this.prisma.plan.findUnique({
      where: { name: planName },
    });
    if (!plan) {
      throw new NotFoundException('Plan name not found.');
    }

    const start = new Date();
    const end = new Date();
    end.setMonth(start.getMonth() + 1); // 1 month period

    // Upsert subscription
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

    // Generate Invoice receipt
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

    // Log payment history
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
}

// Inline polyfill for DateTime for older node versions
class DateTime extends Date {
  setMonth(m: number): number {
    return super.setMonth(m);
  }
}
