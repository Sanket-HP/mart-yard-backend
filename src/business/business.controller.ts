import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BusinessService } from './business.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Businesses')
@Controller('businesses')
export class BusinessController {
  constructor(private businessService: BusinessService) {}

  @Get()
  @ApiOperation({ summary: 'Find and filter businesses' })
  async findAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('city') city?: string,
    @Query('state') state?: string,
    @Query('isVerified') isVerified?: string,
    @Query('rating') rating?: string,
    @Query('openNow') openNow?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ) {
    return this.businessService.findAll({ search, category, city, state, isVerified, rating, openNow, limit, offset });
  }

  @Get('my-listings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BUSINESS_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user owned business profiles' })
  async getMyListings(@Request() req) {
    return this.businessService.findByOwner(req.user.id);
  }

  @Get('bookmarks')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get bookmarked businesses for user' })
  async getBookmarks(@Request() req) {
    return this.businessService.findBookmarksByUser(req.user.id);
  }

  @Get(':idOrSeo')
  @ApiOperation({ summary: 'Get details of a single business profile by ID or SEO slug' })
  async findOne(@Param('idOrSeo') idOrSeo: string) {
    return this.businessService.findOne(idOrSeo);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BUSINESS_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new business listing' })
  async create(@Body() dto: CreateBusinessDto, @Request() req) {
    return this.businessService.create(dto, req.user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BUSINESS_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update business profile details' })
  async update(@Param('id') id: string, @Body() dto: UpdateBusinessDto, @Request() req) {
    const isAdmin = req.user.role === Role.ADMIN;
    return this.businessService.update(id, dto, req.user.id, isAdmin);
  }

  @Post(':id/bookmark')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle bookmarks for user' })
  async toggleBookmark(@Param('id') id: string, @Request() req) {
    return this.businessService.toggleBookmark(id, req.user.id);
  }

  @Patch(':id/verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify business profile listing' })
  async verify(@Param('id') id: string, @Body('isVerified') isVerified: boolean) {
    return this.businessService.verify(id, isVerified);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BUSINESS_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete business listing' })
  async remove(@Param('id') id: string, @Request() req) {
    const isAdmin = req.user.role === Role.ADMIN;
    return this.businessService.remove(id, req.user.id, isAdmin);
  }
}
