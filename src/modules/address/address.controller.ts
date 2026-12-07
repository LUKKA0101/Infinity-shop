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

  /**
   * Creates a new address for the currently authenticated user.
   * Route: `POST /address/create`.
   * Requires authentication and either the user or admin role.
   * @param createAddressDto The data for creating the new address.
   * @param request The authenticated request containing user information.
   * @returns The created address.
   */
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

  /**
   * Retrieves the address for the currently authenticated user.
   * Route: `GET /address/me`.
   * Requires authentication and either the user or admin role.
   * @param request The authenticated request containing user information.
   * @returns The address for the user.
   */
  @Roles(Role.USER, Role.ADMIN)
  @Get("/me")
  async getAddressByUserId(@Req() request: AuthenticatedRequest) {
    return await this.addressService.getAddressByUserId(request.user.id);
  }

  /**
   * Retrieves a specific address by its ID for the currently authenticated user.
   * Route: `GET /address/me/:id`.
   * Requires authentication and either the user or admin role.
   * @param id The ID of the address to retrieve.
   * @param request The authenticated request containing user information.
   * @returns The address with the specified ID for the user.
   */
  @Roles(Role.USER, Role.ADMIN)
  @Get("/me/:id")
  async getAddressUsedById(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return await this.addressService.getAddressUsedById(id, request.user.id);
  }

  /**
   * Updates a specific address by its ID for the currently authenticated user.
   * Route: `PATCH /address/:id`.
   * Requires authentication and either the user or admin role.
   * @param id The ID of the address to update.
   * @param updateAddressDto The data for updating the address.
   * @param request The authenticated request containing user information.
   * @returns The updated address.
   */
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

  /**
   * Sets a specific address as the default address for the currently authenticated user.
   * Route: `PATCH /address/default/:id`.
   * Requires authentication and either the user or admin role.
   * @param id The ID of the address to set as default.
   * @param request The authenticated request containing user information.
   * @returns A message indicating the default address has been updated.
   */
  @Roles(Role.USER, Role.ADMIN)
  @Patch("/default/:id")
  async setDefaultAddress(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.addressService.updateDefaultAddress(id, request.user.id);
  }

  /**
   * Deletes a specific address by its ID for the currently authenticated user.
   * Route: `DELETE /address/:id`.
   * Requires authentication and either the user or admin role.
   * @param id The ID of the address to delete.
   * @param request The authenticated request containing user information.
   * @returns A message indicating the address has been deleted.
   */
  @Roles(Role.USER, Role.ADMIN)
  @Delete("/me/delete/:id")
  async deleteAddress(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.addressService.deleteAddress(id, request.user.id);
  }
}
