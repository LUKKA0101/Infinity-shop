import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Cart } from "./cart.entity";

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepository: Repository<Cart>,
  ) {}

  /**
   * Returns the user's cart by user ID.
   * @param id
   * @returns
   */
  async getCartByUserId(id: string) {
    const cart = await this.cartRepository.findOne({
      where: { user: { id } },
      relations: { items: { product: true } },
      select: {
        id: true,
        items: {
          id: true,
          quantity: true,
          unitPrice: true,
          product: {
            id: true,
            name: true,
            price: true,
          },
        },
      },
    });
    if (!cart) {
      throw new Error(`No cart found for user with ID ${id}`);
    }

    const total =
      Math.round(
        cart.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) * 100,
      ) / 100;

    cart.items.forEach((item) => {
      // A soft-deleted product is not loaded by the relation (comes back null).
      if (item.product) {
        item.product.price = item.unitPrice;
      }
    });

    return { cart, total };
  }

  /**
   * Returns the cart by cart ID.
   * @param id
   * @returns
   */
  async getCartById(id: string) {
    const cart = await this.cartRepository.findOneBy({ id });
    if (!cart) {
      throw new Error(`Cart with ID ${id} not found`);
    }
    return cart;
  }
}
