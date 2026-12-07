import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import slugify from "slugify";
import { Repository } from "typeorm";

import { PaginatedResponse } from "../../shared/dto/pagination.dto";
import { toResponse } from "../../shared/utils/to-dto";
import { Category } from "./category.entity";
import { CreateCategoryDto } from "./dto/category.dto";
import { UpdateCategoryDto } from "./dto/category.dto";
import { CategoryResponseDto } from "./dto/category.dto";

/** Service responsible for querying and managing categories. */
@Injectable()
export class CategoryService {
  /** NestJS injects the repository used to access categories in the database. */
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  /**
   * Creates a category with a slug generated from its name.
   * Throws 409 if a category with the same name already exists.
   */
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

  /** Finds all categories. */
  async getAllCategories(
    page = 1,
  ): Promise<PaginatedResponse<CategoryResponseDto>> {
    const limit = 10;
    const [categories, totalItems] = await this.categoryRepository.findAndCount(
      {
        skip: (page - 1) * limit,
        take: limit,
        order: { name: "ASC" },
      },
    );

    return {
      items: categories.map((category) =>
        toResponse(CategoryResponseDto, category),
      ),
      meta: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    };
  }

  /** Finds a category by slug, including its products; throws 404 if not found. */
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

  /** Finds a category by ID and serializes the result; throws 404 if not found. */
  async getCategoryById(id: string) {
    const category = await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return toResponse(CategoryResponseDto, category);
  }

  /**
   * Updates the provided fields and recalculates the slug if the name changes.
   */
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

  /** Removes a category by ID. */
  async deleteCategory(id: string) {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new Error(`Category with ID ${id} not found`);
    }

    return await this.categoryRepository.remove(category);
  }
}
