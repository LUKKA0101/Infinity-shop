import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AuthGuard } from "../../middlewares/guards/auth.guard";
import { RolesGuard } from "../../middlewares/guards/roles.guard";
import { UserController } from "./user.controller";
import { User } from "./user.entity";
import { UserService } from "./user.service";

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [AuthGuard, RolesGuard, UserService],
  controllers: [UserController],
})
export class UserModule {}
