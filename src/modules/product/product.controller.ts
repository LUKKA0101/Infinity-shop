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
 * Endpoints HTTP para operações de produtos.
 * A rota base deste controller é `/product`.
 */
export class ProductController {
  /** Injeta o serviço responsável pelas operações e regras de negócio de produto. */
  constructor(private readonly productService: ProductService) {}

  /**
   * Cria um produto com os dados enviados no corpo da requisição.
   * Rota: `POST /product/add`.
   * Requer autenticação e o papel de administrador.
   * @param createProductDto Dados do novo produto.
   * @returns Promise com os dados do produto criado.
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
   * Lista os produtos cadastrados.
   * Rota: `GET /product/`.
   * Rota publica.
   * @returns Promise com a lista de produtos.
   */
  @Get("/")
  async getAllProducts(@Query() pagination: PaginationDto) {
    return await this.productService.getAllProducts(pagination.page);
  }

  /**
   * Busca um produto pelo identificador UUID.
   * Rota: `GET /product/:id`.
   * Requer autenticação e o papel de administrador.
   * @param id UUID do produto.
   * @returns Promise com os dados do produto.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get("/:id")
  async getProductById(@Param("id") id: string) {
    return await this.productService.getProductById(id);
  }

  /**
   * Busca um produto pelo slug.
   * Rota: `GET /product/slug/:slug`.
   * Não requer autenticação.
   * @param slug Slug do produto.
   * @returns Promise com os dados do produto.
   */
  @Get("/slug/:slug")
  async findBySlug(@Param("slug") slug: string) {
    return await this.productService.getProductBySlug({ slug });
  }

  /**
   * Atualiza os campos enviados para um produto existente.
   * Rota: `PATCH /product/:id`.
   * Requer autenticação e o papel de administrador.
   * @param id UUID do produto que será atualizado.
   * @param updateProductDto Campos do produto a atualizar.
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
   * Remove um produto pelo identificador UUID.
   * Rota: `DELETE /product/:id`.
   * Requer autenticação e o papel de administrador.
   * @param id UUID do produto que será removido.
   * @returns Promise com os dados do produto removido.
   */
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete("/delete/:id")
  async deleteProduct(@Param("id") id: string) {
    return await this.productService.deleteProduct(id);
  }
}
