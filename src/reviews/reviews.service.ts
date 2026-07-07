import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any, customerId: string) {
    const { images, ...reviewData } = dto;

    const review = await this.prisma.review.create({
      data: {
        ...reviewData,
        customerId,
        images: {
          create: (images || []).map((url: string) => ({ url })),
        },
      },
      include: { images: true },
    });

    await this.updateBusinessRating(dto.businessId);
    return review;
  }

  async reply(id: string, message: string, userId: string) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: { business: true },
    });
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    if (review.business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized reply access');
    }

    return this.prisma.reviewReply.upsert({
      where: { reviewId: id },
      create: {
        reviewId: id,
        userId,
        message,
      },
      update: {
        message,
      },
    });
  }

  async like(id: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    return this.prisma.review.update({
      where: { id },
      data: { likesCount: { increment: 1 } },
    });
  }

  async report(id: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    return this.prisma.review.update({
      where: { id },
      data: { isReported: true },
    });
  }

  async moderate(id: string, action: 'DELETE' | 'APPROVE') {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (action === 'DELETE') {
      await this.prisma.review.delete({ where: { id } });
      await this.updateBusinessRating(review.businessId);
      return { success: true, message: 'Review deleted successfully' };
    } else {
      return this.prisma.review.update({
        where: { id },
        data: { isReported: false, isModerated: true, isApproved: true },
      });
    }
  }

  async findReported() {
    return this.prisma.review.findMany({
      where: { isReported: true },
      include: {
        business: { select: { name: true } },
        customer: { select: { name: true, email: true } },
      },
    });
  }

  private async updateBusinessRating(businessId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { businessId },
      select: { rating: true },
    });

    if (reviews.length === 0) {
      await this.prisma.business.update({
        where: { id: businessId },
        data: { rating: 0.0, reviewCount: 0 },
      });
      return;
    }

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = parseFloat((totalRating / reviews.length).toFixed(1));

    await this.prisma.business.update({
      where: { id: businessId },
      data: { rating: avgRating, reviewCount: reviews.length },
    });
  }
}
