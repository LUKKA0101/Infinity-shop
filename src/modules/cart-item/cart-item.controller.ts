import {
  Body,
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import { AuthGuard } from "../../middlewares/guards/auth.guard";
import type { AuthenticatedRequest } from "../../types/express";
import { CartItemService } from "./cart-item.service";
import { AddCartItemDto } from "./dto/cart-item.dto";
import { UpdateCartItemDto } from "./dto/cart-item.dto";

@UseGuards(AuthGuard)
@Controller("cart-item")
export class CartItemController {
  constructor(private readonly cartItemService: CartItemService) {}

  @Post("/")
  async addCartItem(
    @Body() addCartItemDto: AddCartItemDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.cartItemService.addCartItem(addCartItemDto, req.user.id);
  }

  @Patch("/:productId/quantity")
  async addCartItemQuantity(
    @Param("productId", new ParseUUIDPipe({ version: "4" }))
    productId: string,
    @Req() req: AuthenticatedRequest,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    return await this.cartItemService.addCartItemQuantity(
      productId,
      updateCartItemDto.quantity || 1,
      req.user.id,
    );
  }

  @Delete("/:productId/quantity")
  async removeCartItemQuantity(
    @Param("productId", new ParseUUIDPipe({ version: "4" })) productId: string,
    @Req() req: AuthenticatedRequest,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    return await this.cartItemService.removeCartItemQuantity(
      productId,
      updateCartItemDto.quantity || 1,
      req.user.id,
    );
  }

  @Delete("/:productId")
  async removeCartItem(
    @Param("productId", new ParseUUIDPipe({ version: "4" })) productId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.cartItemService.removeCartItem(productId, req.user.id);
  }
}
