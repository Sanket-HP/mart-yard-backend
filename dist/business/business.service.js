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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let BusinessService = class BusinessService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, ownerId) {
        const seoUrl = dto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const existing = await this.prisma.business.findUnique({ where: { seoUrl } });
        if (existing) {
            throw new common_1.ConflictException('Business name/seoUrl already exists. Please choose a unique name.');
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
    async update(id, dto, userId, isAdmin = false) {
        const business = await this.prisma.business.findUnique({
            where: { id },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business not found');
        }
        if (business.ownerId !== userId && !isAdmin) {
            throw new common_1.ForbiddenException('You do not own this business');
        }
        const { hours, gallery, isVerified, ...updateData } = dto;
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
    async verify(id, isVerified) {
        const business = await this.prisma.business.findUnique({
            where: { id },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business not found');
        }
        return this.prisma.business.update({
            where: { id },
            data: { isVerified },
        });
    }
    async findOne(idOrSeo) {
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
            throw new common_1.NotFoundException('Business not found');
        }
        return business;
    }
    async findAll(query) {
        const where = {};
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
    async findByOwner(ownerId) {
        return this.prisma.business.findMany({
            where: { ownerId },
            include: {
                category: true,
                subcategory: true,
                subscription: { include: { plan: true } },
            },
        });
    }
    async toggleBookmark(businessId, userId) {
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
        }
        else {
            await this.prisma.bookmark.create({
                data: { userId, businessId },
            });
            return { bookmarked: true };
        }
    }
    async findBookmarksByUser(userId) {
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
    async remove(id, userId, isAdmin = false) {
        const business = await this.prisma.business.findUnique({
            where: { id },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business not found');
        }
        if (business.ownerId !== userId && !isAdmin) {
            throw new common_1.ForbiddenException('You do not own this business');
        }
        await this.prisma.business.delete({ where: { id } });
        return { success: true };
    }
};
exports.BusinessService = BusinessService;
exports.BusinessService = BusinessService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BusinessService);
//# sourceMappingURL=business.service.js.map