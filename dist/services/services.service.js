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
exports.ServicesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let ServicesService = class ServicesService {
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
        const { gallery, ...serviceData } = dto;
        return this.prisma.service.create({
            data: {
                ...serviceData,
                gallery: {
                    create: (gallery || []).map((url) => ({ url })),
                },
            },
            include: { gallery: true },
        });
    }
    async update(id, dto, userId) {
        const service = await this.prisma.service.findUnique({
            where: { id },
            include: { business: true },
        });
        if (!service) {
            throw new common_1.NotFoundException('Service not found');
        }
        if (service.business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized ownership access');
        }
        const { gallery, ...serviceData } = dto;
        await this.prisma.serviceGallery.deleteMany({ where: { serviceId: id } });
        return this.prisma.service.update({
            where: { id },
            data: {
                ...serviceData,
                gallery: {
                    create: (gallery || []).map((url) => ({ url })),
                },
            },
            include: { gallery: true },
        });
    }
    async remove(id, userId) {
        const service = await this.prisma.service.findUnique({
            where: { id },
            include: { business: true },
        });
        if (!service) {
            throw new common_1.NotFoundException('Service not found');
        }
        if (service.business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized ownership access');
        }
        await this.prisma.service.delete({ where: { id } });
        return { success: true };
    }
    async findByBusiness(businessId) {
        return this.prisma.service.findMany({
            where: { businessId },
            include: { gallery: true },
        });
    }
};
exports.ServicesService = ServicesService;
exports.ServicesService = ServicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ServicesService);
//# sourceMappingURL=services.service.js.map