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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let ReviewsService = class ReviewsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, customerId) {
        const { images, ...reviewData } = dto;
        const review = await this.prisma.review.create({
            data: {
                ...reviewData,
                customerId,
                images: {
                    create: (images || []).map((url) => ({ url })),
                },
            },
            include: { images: true },
        });
        await this.updateBusinessRating(dto.businessId);
        return review;
    }
    async reply(id, message, userId) {
        const review = await this.prisma.review.findUnique({
            where: { id },
            include: { business: true },
        });
        if (!review) {
            throw new common_1.NotFoundException('Review not found');
        }
        if (review.business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized reply access');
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
    async like(id) {
        const review = await this.prisma.review.findUnique({ where: { id } });
        if (!review) {
            throw new common_1.NotFoundException('Review not found');
        }
        return this.prisma.review.update({
            where: { id },
            data: { likesCount: { increment: 1 } },
        });
    }
    async report(id) {
        const review = await this.prisma.review.findUnique({ where: { id } });
        if (!review) {
            throw new common_1.NotFoundException('Review not found');
        }
        return this.prisma.review.update({
            where: { id },
            data: { isReported: true },
        });
    }
    async moderate(id, action) {
        const review = await this.prisma.review.findUnique({ where: { id } });
        if (!review) {
            throw new common_1.NotFoundException('Review not found');
        }
        if (action === 'DELETE') {
            await this.prisma.review.delete({ where: { id } });
            await this.updateBusinessRating(review.businessId);
            return { success: true, message: 'Review deleted successfully' };
        }
        else {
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
    async updateBusinessRating(businessId) {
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
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map