import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common";

import { Roles } from "../../decorators/roles.decorator";
import { AuthGuard } from "../../middlewares/guards/auth.guard";
import { RolesGuard } from "../../middlewares/guards/roles.guard";
import { Role } from "../../shared/enums/role.enum";
import type { AuthenticatedRequest } from "../../types/express";
import { UpdateUserDto } from "./dto/user.dto";
import { UserService } from "./user.service";

@Controller("/user")
@UseGuards(AuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Retrieves the currently authenticated user's information.
   * Route: `GET /user/me`.
   * Requires authentication and either the user or admin role.
   * @param req The authenticated request containing user information.
   * @returns The authenticated user's information.
   */
  @Roles(Role.USER, Role.ADMIN)
  @Get("/me")
  getMe(@Req() req: AuthenticatedRequest) {
    return this.userService.getUserById(req.user.id);
  }

  /**
   * Retrieves all users.
   * Route: `GET /user/all`.
   * Requires authentication and the admin role.
   * @returns A list of all users.
   */

  @Roles(Role.ADMIN)
  @Get("/all")
  getAllUsers() {
    return this.userService.getAllUsers();
  }

  /**
   * Retrieves a user by their ID.
   * Route: `GET /user/:id`.
   * Requires authentication and the admin role.
   * @param id The ID of the user to retrieve.
   * @returns The user information for the specified ID.
   */

  @Roles(Role.ADMIN)
  @Get("/:id")
  getUserById(@Param("id") id: string) {
    return this.userService.getUserById(id);
  }

  /**
   * Updates the currently authenticated user's information.
   * Route: `PATCH /user/me`.
   * Requires authentication and either the user or admin role.
   * @param updateUserData The data to update for the authenticated user.
   * @param req The authenticated request containing user information.
   * @returns The updated user information.
   */

  @Roles(Role.USER, Role.ADMIN)
  @Patch("/me")
  patchMe(
    @Body() updateUserData: UpdateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.userService.patchUser(req.user.id, updateUserData);
  }

  /**
   * Soft-deletes the currently authenticated user's account.
   * Route: `DELETE /user/me/delete`.
   * Requires authentication and either the user or admin role.
   * @param req The authenticated request containing user information.
   * @returns A message indicating the user has been soft deleted.
   */

  @Roles(Role.USER, Role.ADMIN)
  @Delete("/me/delete")
  softDeleteMe(@Req() req: AuthenticatedRequest) {
    return this.userService.softDeleteUser(req.user.id);
  }
}
