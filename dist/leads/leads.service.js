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
exports.LeadsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let LeadsService = class LeadsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const business = await this.prisma.business.findUnique({
            where: { id: dto.businessId },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business listing not found');
        }
        return this.prisma.lead.create({
            data: dto,
        });
    }
    async findByBusiness(businessId, userId) {
        const business = await this.prisma.business.findUnique({
            where: { id: businessId },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business listing not found');
        }
        if (business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized dashboard access');
        }
        return this.prisma.lead.findMany({
            where: { businessId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateLead(id, updateData, userId) {
        const lead = await this.prisma.lead.findUnique({
            where: { id },
            include: { business: true },
        });
        if (!lead) {
            throw new common_1.NotFoundException('Lead inquiry not found');
        }
        if (lead.business.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized dashboard access');
        }
        return this.prisma.lead.update({
            where: { id },
            data: updateData,
        });
    }
};
exports.LeadsService = LeadsService;
exports.LeadsService = LeadsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LeadsService);
//# sourceMappingURL=leads.service.js.map