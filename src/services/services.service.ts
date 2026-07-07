import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ServicesService {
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

    const { gallery, ...serviceData } = dto;

    return this.prisma.service.create({
      data: {
        ...serviceData,
        gallery: {
          create: (gallery || []).map((url: string) => ({ url })),
        },
      },
      include: { gallery: true },
    });
  }

  async update(id: string, dto: any, userId: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: { business: true },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    if (service.business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized ownership access');
    }

    const { gallery, ...serviceData } = dto;

    // Delete old gallery
    await this.prisma.serviceGallery.deleteMany({ where: { serviceId: id } });

    return this.prisma.service.update({
      where: { id },
      data: {
        ...serviceData,
        gallery: {
          create: (gallery || []).map((url: string) => ({ url })),
        },
      },
      include: { gallery: true },
    });
  }

  async remove(id: string, userId: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: { business: true },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    if (service.business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized ownership access');
    }

    await this.prisma.service.delete({ where: { id } });
    return { success: true };
  }

  async findByBusiness(businessId: string) {
    return this.prisma.service.findMany({
      where: { businessId },
      include: { gallery: true },
    });
  }
}
