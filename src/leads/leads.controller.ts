import { Controller, Post, Get, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LeadsService } from './leads.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Leads')
@Controller('leads')
export class LeadsController {
  constructor(private leadsService: LeadsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a new customer inquiry / contact form' })
  async create(@Body() dto: any) {
    return this.leadsService.create(dto);
  }

  @Get('business/:businessId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BUSINESS_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get leads list for a business' })
  async findByBusiness(@Param('businessId') businessId: string, @Request() req) {
    return this.leadsService.findByBusiness(businessId, req.user.id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BUSINESS_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update lead status and administrative notes' })
  async updateLead(
    @Request() req: any,
    @Param('id') id: string,
    @Body('status') status?: string,
    @Body('notes') notes?: string
  ) {
    const userId = req.user.id;
    return this.leadsService.updateLead(id, { status, notes }, userId);
  }
}
