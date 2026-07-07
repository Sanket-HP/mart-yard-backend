import { Controller, Post, Put, Body, Param, Patch, Delete, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Write a new review' })
  async create(@Body() dto: any, @Request() req) {
    return this.reviewsService.create(dto, req.user.id);
  }

  @Put(':id/reply')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BUSINESS_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit owner reply to a review' })
  async reply(@Param('id') id: string, @Body('replyText') replyText: string, @Request() req) {
    return this.reviewsService.reply(id, replyText, req.user.id);
  }

  @Patch(':id/like')
  @ApiOperation({ summary: 'Like a review' })
  async like(@Param('id') id: string) {
    return this.reviewsService.like(id);
  }

  @Patch(':id/report')
  @ApiOperation({ summary: 'Report review content' })
  async report(@Param('id') id: string) {
    return this.reviewsService.report(id);
  }

  @Get('reported')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get reported reviews for moderation (Admin only)' })
  async findReported() {
    return this.reviewsService.findReported();
  }

  @Delete(':id/moderate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Moderate review (DELETE or APPROVE) (Admin only)' })
  async moderate(@Param('id') id: string, @Body('action') action: 'DELETE' | 'APPROVE') {
    return this.reviewsService.moderate(id, action);
  }
}
