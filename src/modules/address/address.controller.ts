import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import { Roles } from "../../decorators/roles.decorator";
import { AuthGuard } from "../../middlewares/guards/auth.guard";
import { RolesGuard } from "../../middlewares/guards/roles.guard";
import { Role } from "../../shared/enums/role.enum";
import type { AuthenticatedRequest } from "../../types/express";
import { AddressService } from "./address.service";
import { CreateAddressDto, UpdateAddressDto } from "./dto/address.dto";

@UseGuards(AuthGuard, RolesGuard)
@Controller("address")
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Roles(Role.USER, Role.ADMIN)
  @Post("/create")
  async createAddress(
    @Body() createAddressDto: CreateAddressDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return await this.addressService.createAddress(
      createAddressDto,
      request.user.id,
    );
  }

  @Roles(Role.USER, Role.ADMIN)
  @Get("/me")
  async getAddressByUserId(@Req() request: AuthenticatedRequest) {
    return await this.addressService.getAddressByUserId(request.user.id);
  }

  @Roles(Role.USER, Role.ADMIN)
  @Get("/me/:id")
  async getAddressUsedById(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return await this.addressService.getAddressUsedById(id, request.user.id);
  }

  @Roles(Role.USER, Role.ADMIN)
  @Patch(":id")
  async updateAddress(
    @Param("id") id: string,
    @Body() updateAddressDto: UpdateAddressDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return await this.addressService.updateAddress(
      id,
      updateAddressDto,
      request.user.id,
    );
  }

  @Roles(Role.USER, Role.ADMIN)
  @Patch("/default/:id")
  async setDefaultAddress(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.addressService.updateDefaultAddress(id, request.user.id);
  }

  @Roles(Role.USER, Role.ADMIN)
  @Delete("/me/delete/:id")
  async deleteAddress(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.addressService.deleteAddress(id, request.user.id);
  }
}
