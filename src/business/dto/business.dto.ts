import { IsString, IsNotEmpty, IsOptional, IsEmail, IsArray, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class BusinessHoursDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  day: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  openTime?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  closeTime?: string;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isClosed?: boolean;
}

export class BusinessGalleryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  type?: string; // IMAGE or VIDEO
}

export class CreateBusinessDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  subcategoryId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  about?: string;

  @ApiProperty({ required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  facilities?: string[];

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  district: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  whatsapp?: string;

  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  website?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  gstNumber?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  logoUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  coverUrl?: string;

  @ApiProperty({ type: [BusinessHoursDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BusinessHoursDto)
  @IsOptional()
  hours?: BusinessHoursDto[];

  @ApiProperty({ type: [BusinessGalleryDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BusinessGalleryDto)
  @IsOptional()
  gallery?: BusinessGalleryDto[];
}

export class UpdateBusinessDto extends CreateBusinessDto {
  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;
}
