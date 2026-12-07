import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Cart } from "../cart/cart.entity";
import { CartService } from "../cart/cart.service";
import { Product } from "../product/product.entity";
import { CartItem } from "./cart-item.entity";
import { AddCartItemDto } from "./dto/cart-item.dto";

/**
 * Service responsible for the items in a user's cart: adding products,
 * changing quantities and removing items.
 * Every operation is scoped to the logged-in user's cart, so a user
 * cannot change items that belong to another user's cart.
 */
@Injectable()
export class CartItemService {
  /**
   * NestJS injects CartService (used to find the user's cart) and the
   * repositories for CartItem, Cart and Product.
   */
  constructor(
    private readonly cartService: CartService,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  /**
   * Adds a product to the user's cart.
   * If the product is already in the cart, increases its quantity instead of
   * creating a duplicate item. Throws 404 if the product does not exist and
   * 409 if it is inactive or there is not enough stock.
   * The unit price is copied from the product at the moment it is added.
   */
  async addCartItem(addCartItemDto: AddCartItemDto, userId: string) {
    // Finds the logged-in user's cart.
    const { cart } = await this.cartService.getCartByUserId(userId);

    // Extra safety check; getCartByUserId already throws when there is no cart.
    if (!cart) {
      throw new NotFoundException(`No cart found for user with ID ${userId}`);
    }

    // Finds the product that will be added.
    const product = await this.productRepository.findOneBy({
      id: addCartItemDto.productId,
    });

    if (!product) {
      throw new NotFoundException(
        `Product with ID ${addCartItemDto.productId} not found or unavailable`,
      );
    }

    // Inactive products cannot be added to the cart.
    if (!product.active) {
      throw new ConflictException("This product is unavailable");
    }

    // Checks whether the product is already in the cart, to update it instead of duplicating it.
    const existingCartItem = await this.cartItemRepository.findOne({
      where: {
        cart: { id: cart.id },
        product: { id: product.id },
      },
    });

    // Rejects the request if the requested quantity alone is greater than the stock.
    if (product.stock < addCartItemDto.quantity) {
      throw new ConflictException(
        `Insufficient stock for product ${product.name}. Available stock: ${product.stock}`,
      );
    }

    // Adds what is already in the cart to what is being added and compares it with the stock.
    const quantityInCart =
      (existingCartItem?.quantity ?? 0) + addCartItemDto.quantity;

    if (quantityInCart > product.stock) {
      throw new ConflictException(
        `Insufficient stock for product ${product.name}. ` +
          `Available stock: ${product.stock}; quantity in cart would be: ${quantityInCart}.`,
      );
    }

    // Product already in the cart: only increases the quantity.
    if (existingCartItem) {
      existingCartItem.quantity += addCartItemDto.quantity;
      await this.cartItemRepository.save(existingCartItem);
    } else {
      // New item: stores the current product price as unitPrice,
      // so later price changes do not affect what is already in the cart.
      const cartItem = this.cartItemRepository.create({
        cart,
        product,
        quantity: addCartItemDto.quantity,
        unitPrice: product.price,
      });
      await this.cartItemRepository.save(cartItem);
    }

    // Returns the updated cart with the recalculated total.
    return await this.cartService.getCartByUserId(userId);
  }

  /**
   * Increases the quantity of an item that is already in the user's cart.
   * Throws 404 if the item is not in the user's cart and 409 if the stock
   * is lower than the quantity being added.
   */
  async addCartItemQuantity(
    productId: string,
    quantity: number,
    userId: string,
  ) {
    const { cart } = await this.cartService.getCartByUserId(userId);

    if (!cart) {
      throw new NotFoundException(`No cart found for user with ID ${userId}`);
    }

    const cartItem = await this.cartItemRepository.findOne({
      // Searches only inside the user's cart and loads the product to check its stock.
      where: {
        cart: { id: cart.id },
        product: { id: productId },
      },
      relations: { product: true },
    });

    if (!cartItem) {
      throw new NotFoundException(
        `Product with ID ${productId} is not in the cart`,
      );
    }

    // Compares the stock only with the quantity being added, not with the new total in the cart.
    if (cartItem.product.stock < quantity) {
      throw new ConflictException(
        `Insufficient stock for product ${cartItem.product.name}. Available stock: ${cartItem.product.stock}`,
      );
    }

    // Increases the quantity and saves the item.
    cartItem.quantity += quantity;
    await this.cartItemRepository.save(cartItem);
  }

  /**
   * Removes a quantity of an item from the user's cart.
   * If the quantity to remove is equal to or greater than the quantity in the
   * cart, the whole item is removed. Throws 404 if the item is not in the user's cart.
   */
  async removeCartItemQuantity(
    productId: string,
    quantity: number,
    userId: string,
  ) {
    const { cart } = await this.cartService.getCartByUserId(userId);

    if (!cart) {
      throw new Error(`No cart found for user with ID ${userId}`);
    }

    const cartItem = await this.cartItemRepository.findOne({
      where: {
        cart: { id: cart.id },
        product: { id: productId },
      },
    });

    if (!cartItem) {
      throw new NotFoundException(
        `Product with ID ${productId} is not in the cart`,
      );
    }

    // Removing everything (or more) deletes the item; otherwise only decreases the quantity.
    if (quantity >= cartItem.quantity) {
      await this.cartItemRepository.remove(cartItem);
    } else {
      cartItem.quantity -= quantity;
      await this.cartItemRepository.save(cartItem);
    }
  }

  /**
   * Removes an item from the user's cart, regardless of its quantity.
   * Throws 404 if the item is not in the user's cart.
   */
  async removeCartItem(productId: string, userId: string) {
    // Finds the user's cart by user ID
    const { cart } = await this.cartService.getCartByUserId(userId);

    // Checks that the cart exists
    if (!cart) {
      throw new Error(`No cart found for user with ID ${userId}`);
    }

    // Finds the cart item by product ID inside the user's cart
    const cartItem = await this.cartItemRepository.findOne({
      where: {
        cart: { id: cart.id },
        product: { id: productId },
      },
    });

    // Checks that the cart item exists
    if (!cartItem) {
      throw new NotFoundException(
        `Product with ID ${productId} is not in the cart`,
      );
    }

    // Removes the item from the cart
    await this.cartItemRepository.remove(cartItem);
  }
}
