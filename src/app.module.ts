import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { BusinessModule } from './business/business.module';
import { ProductsModule } from './products/products.module';
import { ServicesModule } from './services/services.module';
import { ReviewsModule } from './reviews/reviews.module';
import { LeadsModule } from './leads/leads.module';
import { CategoryModule } from './category/category.module';
import { UploadModule } from './upload/upload.module';
import { PaymentModule } from './payment/payment.module';
import { NotificationModule } from './notification/notification.module';
import { EmailModule } from './email/email.module';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    BusinessModule,
    ProductsModule,
    ServicesModule,
    ReviewsModule,
    LeadsModule,
    CategoryModule,
    UploadModule,
    PaymentModule,
    NotificationModule,
    EmailModule,
  ],
  providers: [PrismaService],
})
export class AppModule {}
