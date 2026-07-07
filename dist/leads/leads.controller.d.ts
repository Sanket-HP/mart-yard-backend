import { LeadsService } from './leads.service';
export declare class LeadsController {
    private leadsService;
    constructor(leadsService: LeadsService);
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
    findByBusiness(businessId: string, req: any): Promise<{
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
    updateLead(req: any, id: string, status?: string, notes?: string): Promise<{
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
