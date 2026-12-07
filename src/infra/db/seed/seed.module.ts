import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { PasswordService } from "../../../modules/auth/password.service";
import { Cart } from "../../../modules/cart/cart.entity";
import { User } from "../../../modules/user/user.entity";
import { SeedService } from "./seed.auth";

@Module({
  imports: [TypeOrmModule.forFeature([User, Cart])],
  controllers: [],
  providers: [SeedService, PasswordService],
})
export class SeedModule {}
