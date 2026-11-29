import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import slugify from "slugify";
import { Repository } from "typeorm";

import { toResponse } from "../../shared/utils/to-dto";
import { Category } from "./category.entity";
import { CreateCategoryDto } from "./dto/category.dto";
import { UpdateCategoryDto } from "./dto/category.dto";
import { CategoryResponseDto } from "./dto/category.dto";

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async createCategory(createCategoryDto: CreateCategoryDto) {
    const existingCategory = await this.categoryRepository.findOneBy({
      name: createCategoryDto.name,
    });

    if (existingCategory) {
      throw new ConflictException(
        `Category with name ${createCategoryDto.name} already exists`,
      );
    }
    const category = this.categoryRepository.create({
      ...createCategoryDto,
      slug: slugify(createCategoryDto.name, { lower: true, strict: true }),
    });

    await this.categoryRepository.save(category);

    return toResponse(CategoryResponseDto, category);
  }

  async getAllCategories() {
    const categories = await this.categoryRepository.find();
    return categories;
  }

  async findBySlug({ slug }: { slug: string }) {
    const category = await this.categoryRepository.findOne({
      where: { slug },
      relations: { products: true },
    });
    if (!category) {
      throw new NotFoundException(`Category with slug ${slug} not found`);
    }
    return toResponse(CategoryResponseDto, category);
  }

  async getCategoryById(id: string) {
    const category = await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return toResponse(CategoryResponseDto, category);
  }

  async updateCategory(id: string, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new NotFoundException(`Category ${id} not found`);
    }

    Object.assign(category, updateCategoryDto);

    if (updateCategoryDto.name !== undefined) {
      category.slug = slugify(updateCategoryDto.name, {
        lower: true,
        strict: true,
      });
    }

    return this.categoryRepository.save(category);
  }

  async deleteCategory(id: string) {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new Error(`Category with ID ${id} not found`);
    }

    return await this.categoryRepository.remove(category);
  }
}
