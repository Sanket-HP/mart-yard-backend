export declare class BusinessHoursDto {
    day: string;
    openTime?: string;
    closeTime?: string;
    isClosed?: boolean;
}
export declare class BusinessGalleryDto {
    url: string;
    type?: string;
}
export declare class CreateBusinessDto {
    name: string;
    categoryId: string;
    subcategoryId: string;
    description: string;
    about?: string;
    facilities?: string[];
    address: string;
    city: string;
    district: string;
    state: string;
    phone: string;
    whatsapp?: string;
    email: string;
    website?: string;
    gstNumber?: string;
    logoUrl?: string;
    coverUrl?: string;
    hours?: BusinessHoursDto[];
    gallery?: BusinessGalleryDto[];
}
export declare class UpdateBusinessDto extends CreateBusinessDto {
    isVerified?: boolean;
}
