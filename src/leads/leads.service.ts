import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class LeadsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any) {
    const business = await this.prisma.business.findUnique({
      where: { id: dto.businessId },
    });
    if (!business) {
      throw new NotFoundException('Business listing not found');
    }

    return this.prisma.lead.create({
      data: dto,
    });
  }

  async findByBusiness(businessId: string, userId: string) {
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business) {
      throw new NotFoundException('Business listing not found');
    }
    if (business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized dashboard access');
    }

    return this.prisma.lead.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateLead(id: string, updateData: { status?: any; notes?: string }, userId: string) {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
      include: { business: true },
    });
    if (!lead) {
      throw new NotFoundException('Lead inquiry not found');
    }
    if (lead.business.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized dashboard access');
    }

    return this.prisma.lead.update({
      where: { id },
      data: updateData,
    });
  }
}
