import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Cart } from "../cart/cart.entity";
import { CartModule } from "../cart/cart.module";
import { CartItemController } from "../cart-item/cart-item.controller";
import { CartItem } from "../cart-item/cart-item.entity";
import { CartItemService } from "../cart-item/cart-item.service";
import { Product } from "../product/product.entity";
@Module({
  imports: [TypeOrmModule.forFeature([Cart, CartItem, Product]), CartModule],
  controllers: [CartItemController],
  providers: [CartItemService],
})
export class CartItemModule {}
