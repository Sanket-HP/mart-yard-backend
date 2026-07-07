import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) {}

  async createCategory(name: string, icon?: string) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existing = await this.prisma.category.findUnique({ where: { slug } });
    if (existing) {
      throw new ConflictException('Category slug already exists');
    }
    return this.prisma.category.create({
      data: { name, slug, icon },
    });
  }

  async createSubcategory(categoryId: string, name: string) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existing = await this.prisma.subcategory.findUnique({ where: { slug } });
    if (existing) {
      throw new ConflictException('Subcategory slug already exists');
    }
    return this.prisma.subcategory.create({
      data: { categoryId, name, slug },
    });
  }

  async findAll() {
    return this.prisma.category.findMany({
      include: { subcategories: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { subcategories: true },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async deleteCategory(id: string) {
    await this.findOne(id);
    return this.prisma.category.delete({ where: { id } });
  }

  async deleteSubcategory(id: string) {
    const sub = await this.prisma.subcategory.findUnique({ where: { id } });
    if (!sub) {
      throw new NotFoundException('Subcategory not found');
    }
    return this.prisma.subcategory.delete({ where: { id } });
  }
}
