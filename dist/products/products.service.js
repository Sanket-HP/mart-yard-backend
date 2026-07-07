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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let ProductsService = class ProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, userId) {
        const business = await this.prisma.business.findUnique({
            where: { id: dto.businessId },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business listing not found');
        }
        if (business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized ownership access');
        }
        const { images, ...productData } = dto;
        return this.prisma.product.create({
            data: {
                ...productData,
                images: {
                    create: (images || []).map((url) => ({ url })),
                },
            },
            include: { images: true },
        });
    }
    async update(id, dto, userId) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { business: true },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        if (product.business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized ownership access');
        }
        const { images, ...productData } = dto;
        await this.prisma.productImage.deleteMany({ where: { productId: id } });
        return this.prisma.product.update({
            where: { id },
            data: {
                ...productData,
                images: {
                    create: (images || []).map((url) => ({ url })),
                },
            },
            include: { images: true },
        });
    }
    async remove(id, userId) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { business: true },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        if (product.business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized ownership access');
        }
        await this.prisma.product.delete({ where: { id } });
        return { success: true };
    }
    async findByBusiness(businessId) {
        return this.prisma.product.findMany({
            where: { businessId },
            include: { images: true },
        });
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map