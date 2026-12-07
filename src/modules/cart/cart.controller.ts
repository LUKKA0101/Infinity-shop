import { Controller, Get, Param, Req, UseGuards } from "@nestjs/common";

import { AuthGuard } from "../../middlewares/guards/auth.guard";
import type { AuthenticatedRequest } from "../../types/express";
import { CartService } from "./cart.service";

@UseGuards(AuthGuard)
@Controller("cart")
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get("/me")
  async getMyCart(@Req() req: AuthenticatedRequest) {
    return await this.cartService.getCartByUserId(req.user.id);
  }

  @Get(":id")
  async getCartById(@Param("id") id: string) {
    return await this.cartService.getCartById(id);
  }
}
