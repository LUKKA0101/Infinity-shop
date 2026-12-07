import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { PasswordService } from "../../../modules/auth/password.service";
import { Cart } from "../../../modules/cart/cart.entity";
import { User } from "../../../modules/user/user.entity";

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    private readonly passwordService: PasswordService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedUsers();
  }

  async seedUsers(): Promise<void> {
    const userData = {
      name: "Lucas",
      lastName: "Soares",
      email: "lucas.teste@example.com",
      password: "12345678@Test",
      dateOfBirth: new Date("1990-01-02"),
    };

    let user = await this.userRepository.findOneBy({
      email: userData.email,
    });

    if (!user) {
      const password = await this.passwordService.hash(userData.password);
      user = await this.userRepository.save(
        this.userRepository.create({ ...userData, password }),
      );
    }

    const existingCart = await this.cartRepository.findOneBy({
      user: { id: user.id },
    });

    if (!existingCart) {
      await this.cartRepository.save(this.cartRepository.create({ user }));
    }
  }
}
