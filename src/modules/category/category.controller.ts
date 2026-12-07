import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";

import { Roles } from "../../decorators/roles.decorator";
import { AuthGuard } from "../../middlewares/guards/auth.guard";
import { RolesGuard } from "../../middlewares/guards/roles.guard";
import { PaginationDto } from "../../shared/dto/pagination.dto";
import { Role } from "../../shared/enums/role.enum";
import { CategoryService } from "./category.service";
import { CreateCategoryDto, UpdateCategoryDto } from "./dto/category.dto";

@Controller("/categories")
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  /**
   * Creates a new category.
   * Route: `POST categories/`.
   * Requires authentication and the admin role.
   * @param createCategoryDto Data for the new category.
   * @returns The created category.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post("/")
  async createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    return await this.categoryService.createCategory(createCategoryDto);
  }

  /**
   * Retrieves all categories.
   * Route: `GET /categories/`.
   * @returns A list of all categories.
   */
  @Get("/")
  async getAllCategories(@Query() paginattion: PaginationDto) {
    return await this.categoryService.getAllCategories(paginattion.page);
  }

  /**
   * Retrieves a category by slug.
   * Route: `GET /categories/:slug`.
   * @param slug Slug of the category to retrieve.
   * @returns The category found.
   */
  @Get("/slug/:slug")
  async getCategoryBySlug(@Param("slug") slug: string) {
    const category = await this.categoryService.findBySlug({ slug });
    return category;
  }

  /**
   * Retrieves a category by ID.
   * Route: `GET /categories/:id`.
   * @param id ID of the category to retrieve.
   * @returns The category found.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get(":id")
  async getCategoryById(@Param("id") id: string) {
    return await this.categoryService.getCategoryById(id);
  }

  /**
   * Updates an existing category.
   * Route: `PATCH /categories/:id`.
   * Requires authentication and the admin role.
   * @param id ID of the category to update.
   * @param updateCategoryDto Data to update the category.
   * @returns The updated category.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(":id")
  async updateCategory(
    @Param("id") id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return await this.categoryService.updateCategory(id, updateCategoryDto);
  }

  /**
   * Deletes an existing category.
   * Route: `DELETE /categories/:id`.
   * Requires authentication and the admin role.
   * @param id ID of the category to delete.
   * @returns The deleted category.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(":id")
  async deleteCategory(@Param("id") id: string) {
    return await this.categoryService.deleteCategory(id);
  }
}
