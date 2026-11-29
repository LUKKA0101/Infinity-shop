import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AuthGuard } from "../../middlewares/auth.guard";
import { RolesGuard } from "../../middlewares/roles.guard";
import { UserControler } from "./user.controller";
import { User } from "./user.entity";
import { UserService } from "./user.service";

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [AuthGuard, RolesGuard, UserService],
  controllers: [UserControler],
})
export class UserModule {}
