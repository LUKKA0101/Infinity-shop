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
import { CreateProductDto, UpdateProductDto } from "./dto/product.dto";
import { ProductService } from "./product.service";

@Controller("product")
/**
 * HTTP endpoints for product operations.
 * The base route of this controller is `/product`.
 */
export class ProductController {
  /** Injects the service responsible for product operations and business rules. */
  constructor(private readonly productService: ProductService) {}

  /**
   * Creates a product with the data sent in the request body.
   * Route: `POST /product/add`.
   * Requires authentication and the admin role.
   * @param createProductDto Data for the new product.
   * @returns Promise with the created product.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post("/add")
  async createProduct(@Body() createProductDto: CreateProductDto) {
    return await this.productService.createProduct({
      ...createProductDto,
    });
  }

  /**
   * Lists registered products.
   * Route: `GET /product/`.
   * Public route.
   * @returns Promise with the list of products.
   */
  @Get("/")
  async getAllProducts(@Query() pagination: PaginationDto) {
    return await this.productService.getAllProducts(pagination.page);
  }

  /**
   * Finds a product by its UUID.
   * Route: `GET /product/:id`.
   * Requires authentication and the admin role.
   * @param id Product UUID.
   * @returns Promise with the product data.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get("/:id")
  async getProductById(@Param("id") id: string) {
    return await this.productService.getProductById(id);
  }

  /**
   * Finds a product by slug.
   * Route: `GET /product/slug/:slug`.
   * Does not require authentication.
   * @param slug Product slug.
   * @returns Promise with the product data.
   */
  @Get("/slug/:slug")
  async findBySlug(@Param("slug") slug: string) {
    return await this.productService.getProductBySlug({ slug });
  }

  /**
   * Updates the provided fields of an existing product.
   * Route: `PATCH /product/:id`.
   * Requires authentication and the admin role.
   * @param id UUID of the product to update.
   * @param updateProductDto Product fields to update.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch("/:id")
  async updateProduct(
    @Param("id") id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return await this.productService.updateProduct(id, updateProductDto);
  }

  /**
   * Removes a product by its UUID.
   * Route: `DELETE /product/:id`.
   * Requires authentication and the admin role.
   * @param id UUID of the product to remove.
   * @returns Promise with the removed product.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete("/delete/:id")
  async deleteProduct(@Param("id") id: string) {
    return await this.productService.deleteProduct(id);
  }
}
