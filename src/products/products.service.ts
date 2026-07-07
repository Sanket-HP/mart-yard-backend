import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any, userId: string) {
    const business = await this.prisma.business.findUnique({
      where: { id: dto.businessId },
    });
    if (!business) {
      throw new NotFoundException('Business listing not found');
    }
    if (business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized ownership access');
    }

    const { images, ...productData } = dto;

    return this.prisma.product.create({
      data: {
        ...productData,
        images: {
          create: (images || []).map((url: string) => ({ url })),
        },
      },
      include: { images: true },
    });
  }

  async update(id: string, dto: any, userId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { business: true },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    if (product.business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized ownership access');
    }

    const { images, ...productData } = dto;

    // Delete old images
    await this.prisma.productImage.deleteMany({ where: { productId: id } });

    return this.prisma.product.update({
      where: { id },
      data: {
        ...productData,
        images: {
          create: (images || []).map((url: string) => ({ url })),
        },
      },
      include: { images: true },
    });
  }

  async remove(id: string, userId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { business: true },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    if (product.business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized ownership access');
    }

    await this.prisma.product.delete({ where: { id } });
    return { success: true };
  }

  async findByBusiness(businessId: string) {
    return this.prisma.product.findMany({
      where: { businessId },
      include: { images: true },
    });
  }
}
