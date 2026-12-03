import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CartItem } from "../cart-item/cart-item.entity";
import { Category } from "../category/category.entity";
import { ProductController } from "./product.controller";
import { Product } from "./product.entity";
import { ProductService } from "./product.service";

@Module({
  imports: [TypeOrmModule.forFeature([Product, Category, CartItem])],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
