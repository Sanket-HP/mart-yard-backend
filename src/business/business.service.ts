import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';

@Injectable()
export class BusinessService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateBusinessDto, ownerId: string) {
    const seoUrl = dto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existing = await this.prisma.business.findUnique({ where: { seoUrl } });
    if (existing) {
      throw new ConflictException('Business name/seoUrl already exists. Please choose a unique name.');
    }

    const { hours, gallery, ...businessData } = dto;

    return this.prisma.business.create({
      data: {
        ...businessData,
        seoUrl,
        ownerId,
        hours: {
          create: hours || [],
        },
        gallery: {
          create: gallery || [],
        },
      },
      include: {
        hours: true,
        gallery: true,
      },
    });
  }

  async update(id: string, dto: UpdateBusinessDto, userId: string, isAdmin = false) {
    const business = await this.prisma.business.findUnique({
      where: { id },
    });
    if (!business) {
      throw new NotFoundException('Business not found');
    }
    if (business.ownerId !== userId && !isAdmin) {
      throw new ForbiddenException('You do not own this business');
    }

    const { hours, gallery, isVerified, ...updateData } = dto;

    // Delete old hours and gallery first
    await this.prisma.businessHours.deleteMany({ where: { businessId: id } });
    await this.prisma.businessGallery.deleteMany({ where: { businessId: id } });

    return this.prisma.business.update({
      where: { id },
      data: {
        ...updateData,
        isVerified: isAdmin ? isVerified : business.isVerified,
        hours: {
          create: hours || [],
        },
        gallery: {
          create: gallery || [],
        },
      },
      include: {
        hours: true,
        gallery: true,
      },
    });
  }

  async verify(id: string, isVerified: boolean) {
    const business = await this.prisma.business.findUnique({
      where: { id },
    });
    if (!business) {
      throw new NotFoundException('Business not found');
    }
    return this.prisma.business.update({
      where: { id },
      data: { isVerified },
    });
  }

  async findOne(idOrSeo: string) {
    const business = await this.prisma.business.findFirst({
      where: {
        OR: [
          { id: idOrSeo },
          { seoUrl: idOrSeo },
        ],
      },
      include: {
        category: true,
        subcategory: true,
        gallery: true,
        hours: true,
        products: {
          include: { images: true },
        },
        services: {
          include: { gallery: true },
        },
        reviews: {
          include: {
            customer: { select: { name: true } },
            images: true,
            reply: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        subscription: {
          include: { plan: true },
        },
      },
    });
    if (!business) {
      throw new NotFoundException('Business not found');
    }
    return business;
  }

  async findAll(query: {
    search?: string;
    category?: string;
    city?: string;
    state?: string;
    isVerified?: string;
    rating?: string;
    openNow?: string;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (query.category) {
      where.category = {
        slug: { equals: query.category, mode: 'insensitive' },
      };
    }
    if (query.city) {
      where.city = { equals: query.city, mode: 'insensitive' };
    }
    if (query.state) {
      where.state = { equals: query.state, mode: 'insensitive' };
    }
    if (query.isVerified !== undefined) {
      where.isVerified = query.isVerified === 'true';
    }
    if (query.rating) {
      where.rating = { gte: parseFloat(query.rating) };
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { address: { contains: query.search, mode: 'insensitive' } },
        { category: { name: { contains: query.search, mode: 'insensitive' } } },
        { subcategory: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    // Filter by Open Now
    if (query.openNow === 'true') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const today = days[new Date().getDay()];
      where.hours = {
        some: {
          day: today,
          isClosed: false,
        },
      };
    }

    const limit = query.limit ? Number(query.limit) : 20;
    const offset = query.offset ? Number(query.offset) : 0;

    const [total, data] = await Promise.all([
      this.prisma.business.count({ where }),
      this.prisma.business.findMany({
        where,
        take: limit,
        skip: offset,
        include: {
          category: true,
          subcategory: true,
          gallery: true,
          hours: true,
        },
        orderBy: { rating: 'desc' },
      }),
    ]);

    return { total, limit, offset, data };
  }

  async findByOwner(ownerId: string) {
    return this.prisma.business.findMany({
      where: { ownerId },
      include: {
        category: true,
        subcategory: true,
        subscription: { include: { plan: true } },
      },
    });
  }

  async toggleBookmark(businessId: string, userId: string): Promise<{ bookmarked: boolean }> {
    const existing = await this.prisma.bookmark.findUnique({
      where: {
        userId_businessId: { userId, businessId },
      },
    });

    if (existing) {
      await this.prisma.bookmark.delete({
        where: { id: existing.id },
      });
      return { bookmarked: false };
    } else {
      await this.prisma.bookmark.create({
        data: { userId, businessId },
      });
      return { bookmarked: true };
    }
  }

  async findBookmarksByUser(userId: string) {
    return this.prisma.bookmark.findMany({
      where: { userId },
      include: {
        business: {
          include: {
            category: true,
            subcategory: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string, isAdmin = false) {
    const business = await this.prisma.business.findUnique({
      where: { id },
    });
    if (!business) {
      throw new NotFoundException('Business not found');
    }
    if (business.ownerId !== userId && !isAdmin) {
      throw new ForbiddenException('You do not own this business');
    }
    await this.prisma.business.delete({ where: { id } });
    return { success: true };
  }
}
