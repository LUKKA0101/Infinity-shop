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

/** Service responsible for sign-up, authentication and token issuance. */
@Injectable()
export class AuthService {
  /**
   * NestJS injects the user and cart repositories, plus the password
   * hashing service.
   */
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    private readonly passwordService: PasswordService,
  ) {}

  /**
   * Registers a user with a hashed password and creates their cart.
   * Throws 409 if an account with the same email already exists.
   */
  async signUp(userDto: CreateUserDto): Promise<User> {
    const userEmailExists = await this.userRepository.exists({
      where: { email: userDto.email },
    });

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

  /**
   * Validates email and password, restores the account if it was soft-deleted
   * and returns an authentication token.
   */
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

    // Reactivates a previously deleted account after successful authentication.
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
