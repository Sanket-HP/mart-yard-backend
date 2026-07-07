import { PrismaService } from '../prisma.service';
export declare class LeadsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: any): Promise<{
        email: string;
        name: string;
        phone: string;
        id: string;
        createdAt: Date;
        businessId: string;
        status: import(".prisma/client").$Enums.LeadStatus;
        message: string;
        notes: string | null;
    }>;
    findByBusiness(businessId: string, userId: string): Promise<{
        email: string;
        name: string;
        phone: string;
        id: string;
        createdAt: Date;
        businessId: string;
        status: import(".prisma/client").$Enums.LeadStatus;
        message: string;
        notes: string | null;
    }[]>;
    updateLead(id: string, updateData: {
        status?: any;
        notes?: string;
    }, userId: string): Promise<{
        email: string;
        name: string;
        phone: string;
        id: string;
        createdAt: Date;
        businessId: string;
        status: import(".prisma/client").$Enums.LeadStatus;
        message: string;
        notes: string | null;
    }>;
}
