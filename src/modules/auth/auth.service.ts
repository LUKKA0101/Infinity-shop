import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { generateToken } from "../../shared/utils/jwt";
import { Cart } from "../cart/cart.entity";
import { CreateUserDto } from "../user/dto/user.dto";
import { User } from "../user/user.entity";
import { PasswordService } from "./password.service";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    private readonly passwordService: PasswordService,
  ) {}

  async emailExists(email: string): Promise<boolean> {
    return this.userRepository.exists({ where: { email } });
  }

  async signUp(userDto: CreateUserDto): Promise<User> {
    const userEmailExists = await this.emailExists(userDto.email);

    if (userEmailExists) {
      throw new ConflictException("User already exists");
    }

    const passwordHash = await this.passwordService.hash(userDto.password);

    const user = this.userRepository.create({
      ...userDto,
      password: passwordHash,
    });

    const savedUser = await this.userRepository.save(user);

    const cart = this.cartRepository.create({ user: savedUser });
    await this.cartRepository.save(cart);

    return savedUser;
  }

  async signIn(email: string, password: string) {
    const user = await this.userRepository.findOne({
      where: { email },
      select: {
        id: true,
        password: true,
        role: true,
        deletedAt: true,
      },
      withDeleted: true,
    });

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const isPasswordValid = await this.passwordService.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    let restored = false;

    if (user.deletedAt) {
      await this.userRepository.restore(user.id);
      restored = true;
    }
    return {
      message: restored
        ? "Account restored. Login successful"
        : "Login successful",
      restored,
      token: generateToken(user.id, user.role),
    };
  }
}
