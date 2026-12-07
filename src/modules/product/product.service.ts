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
 * Service responsible for product operations in the database.
 * The controller receives HTTP requests and calls this class's methods.
 */
@Injectable()
export class ProductService {
  /**
   * NestJS injects the repositories configured for Product and Category.
   * They provide methods to query, create, update and remove records.
   */
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  /**
   * Creates a product. Incoming data is validated by CreateProductDto.
   * If categoryId is provided, links the product to an existing category.
   */
  async createProduct(createProductDto: CreateProductDto) {
    // Separates the category slug from the fields that belong to the product itself.
    const { categorySlug, ...productData } = createProductDto;

    // Looks up the category only when a slug was sent.
    const category = categorySlug
      ? await this.categoryRepository.findOneBy({ slug: categorySlug })
      : undefined;

    if (categorySlug && !category) {
      throw new NotFoundException(
        `Category with slug ${categorySlug} not found`,
      );
    }

    // Prevents creating a product with the same name as an existing one.
    const existingProduct = await this.productRepository.findOne({
      where: { name: productData.name },
    });

    // Throws an error if a product with the same name already exists.
    if (existingProduct) {
      throw new ConflictException(
        `The product named ${productData.name} already exists; please use the stock update endpoint.`,
      );
    }

    // Creates the entity in memory; the save below writes it to the database.
    const product = this.productRepository.create({
      ...productData,
      slug: slugify(productData.name, { lower: true, strict: true }),
      category,
    });

    // Saves the product to the database.
    await this.productRepository.save(product);

    // Returns the created product as a DTO so sensitive fields are not exposed.
    return toResponse(ProductResponseDto, product);
  }

  /** Finds all products and loads each one's category. */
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

  /** Finds products by slug. */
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

  /** Finds a product by ID, including its category; throws 404 if not found. */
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
   * Updates only the fields sent in the DTO.
   * The category is only changed when categoryId is present in the DTO.
   */
  async updateProduct(id: string, updateProductDto: UpdateProductDto) {
    // First, confirm that the product to update exists.
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    // Separates categorySlug because the relation requires loading the Category entity.
    const { categorySlug, ...productData } = updateProductDto;

    // Copies only the received fields onto the found entity.
    this.productRepository.merge(product, productData);

    // undefined means the client did not ask to change the category.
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

    // Updates the product slug if the name changes.
    if (updateProductDto.name !== undefined) {
      product.slug = slugify(updateProductDto.name, {
        lower: true,
        strict: true,
      });
    }

    const productUpdated = await this.productRepository.save(product);

    return toResponse(ProductResponseDto, productUpdated);
  }

  /** Finds a product by ID and removes it; throws 404 if not found. */
  async deleteProduct(id: string) {
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    await this.productRepository.softRemove(product);

    return { message: `Product with ID ${id} has been deleted successfully.` };
  }
}
