import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Payments')
@Controller('payments')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Razorpay subscription checkout link' })
  async createCheckout(@Body('businessId') businessId: string, @Body('planName') planName: string) {
    return this.paymentService.createSubscriptionCheckout(businessId, planName);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Razorpay webhook callback listener' })
  async handleWebhook(@Body() payload: any) {
    const success = await this.paymentService.handleWebhookPayment(payload);
    return { received: true, success };
  }

  @Post('simulate-activate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Simulate successful webhook transaction (for testing/development)' })
  async simulateActivation(@Body('businessId') businessId: string, @Body('planName') planName: string) {
    return this.paymentService.simulateWebhookActivation(businessId, planName);
  }
}
