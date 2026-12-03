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
import { Category } from "../category/category.entity";
import { CreateProductDto } from "./dto/product.dto";
import { UpdateProductDto } from "./dto/product.dto";
import { ProductResponseDto } from "./dto/product.dto";
import { Product } from "./product.entity";

/**
 * Serviço responsável pelas operações de produto no banco de dados.
 * O controller recebe as requisições HTTP e chama os métodos desta classe.
 */
@Injectable()
export class ProductService {
  /**
   * O NestJS injeta os repositórios configurados para Product e Category.
   * Eles oferecem métodos para consultar, criar, atualizar e remover registros.
   */
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  /**
   * Cria um produto. Os dados recebidos são validados pelo CreateProductDto.
   * Se categoryId for informado, associa o produto a uma categoria existente.
   */
  async createProduct(createProductDto: CreateProductDto) {
    // Separa o Slug da categoria dos campos que pertencem diretamente ao produto.
    const { categorySlug, ...productData } = createProductDto;

    // Procura a categoria apenas quando um slug foi enviado.
    const category = categorySlug
      ? await this.categoryRepository.findOneBy({ slug: categorySlug })
      : undefined;

    if (categorySlug && !category) {
      throw new NotFoundException(
        `Category with slug ${categorySlug} not found`,
      );
    }

    // Impede criar um produto com o mesmo nome de outro já existente.
    const existingProduct = await this.productRepository.findOne({
      where: { name: productData.name },
    });

    // Lança um erro se já existir um produto com o mesmo nome.
    if (existingProduct) {
      throw new ConflictException(
        `The product named ${productData.name} already exists; please use the stock update endpoint.`,
      );
    }

    // Cria a entidade em memória; o save abaixo é que grava no banco.
    const product = this.productRepository.create({
      ...productData,
      slug: slugify(productData.name, { lower: true, strict: true }),
      category,
    });

    // Salva o produto no banco de dados.
    await this.productRepository.save(product);

    // Retorna o produto criado, transformado em DTO para não expor campos sensíveis.
    return toResponse(ProductResponseDto, product);
  }

  /** Busca todos os produtos e carrega também a categoria associada a cada um. */
  async getAllProducts(
    page = 1,
  ): Promise<PaginatedResponse<ProductResponseDto>> {
    const limit = 10;
    const [products, totalItems] = await this.productRepository.findAndCount({
      relations: { category: true },
      order: { name: "ASC" },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: products.map((product) => toResponse(ProductResponseDto, product)),
      meta: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    };
  }

  /** Busca os produtos pelo Slug */
  async getProductBySlug({ slug }: { slug: string }) {
    const product = await this.productRepository.findOne({
      where: { slug },
      relations: { category: true },
    });

    if (!product) {
      throw new NotFoundException(`Product with slug ${slug} not found`);
    }

    return toResponse(ProductResponseDto, product);
  }

  /** Busca um produto pelo ID, incluindo sua categoria; lança 404 se não existir. */
  async getProductById(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: { category: true },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return toResponse(ProductResponseDto, product);
  }

  /**
   * Atualiza apenas os campos enviados no DTO.
   * A categoria só é alterada quando categoryId estiver presente no DTO.
   */
  async updateProduct(id: string, updateProductDto: UpdateProductDto) {
    // Primeiro confirma que o produto a atualizar existe.
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    // Separa categorySlug porque a relação exige buscar a entidade Category.
    const { categorySlug, ...productData } = updateProductDto;

    // Copia para a entidade encontrada somente os campos recebidos.
    this.productRepository.merge(product, productData);

    // undefined significa que o cliente não pediu para alterar a categoria.
    if (categorySlug !== undefined) {
      const category = await this.categoryRepository.findOneBy({
        slug: categorySlug,
      });

      if (!category) {
        throw new NotFoundException(
          `Category with slug ${categorySlug} not found`,
        );
      }

      product.category = category;
    }

    //Atualiza o slug do produto se o nome for alterado.
    if (updateProductDto.name !== undefined) {
      product.slug = slugify(updateProductDto.name, {
        lower: true,
        strict: true,
      });
    }

    const productUpdated = await this.productRepository.save(product);

    return toResponse(ProductResponseDto, productUpdated);
  }

  /** Busca um produto pelo ID e o remove do banco; lança 404 se não existir. */
  async deleteProduct(id: string) {
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    await this.productRepository.softRemove(product);

    return { message: `Product with ID ${id} has been deleted successfully.` };
  }
}
