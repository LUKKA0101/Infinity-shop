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
import { AuthGuard } from "../../middlewares/auth.guard";
import { RolesGuard } from "../../middlewares/roles.guard";
import { Role } from "../../shared/enums/role.enum";
import type { AuthenticatedRequest } from "../../types/express";
import { UpdateUserDto } from "./dto/user.dto";
import { UserService } from "./user.service";

@Controller("/user")
export class UserControler {
  constructor(private readonly userService: UserService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get("/:id")
  getUserById(@Param("id") id: string) {
    return this.userService.getUserById(id);
  }

  @UseGuards(AuthGuard)
  @Roles(Role.USER, Role.ADMIN)
  @Get("/me")
  getMe(@Req() req: AuthenticatedRequest) {
    return this.userService.getUserById(req.user.id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get("/all")
  getAllUsers() {
    return this.userService.getAllUsers();
  }

  @UseGuards(AuthGuard)
  @Roles(Role.USER, Role.ADMIN)
  @Patch("/me")
  patchMe(
    @Body() updateUserData: UpdateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.userService.patchUser(req.user.id, updateUserData);
  }

  @UseGuards(AuthGuard)
  @Roles(Role.USER, Role.ADMIN)
  @Delete("/me/delete")
  softDeleteMe(@Req() req: AuthenticatedRequest) {
    return this.userService.softDeleteUser(req.user.id);
  }
}
