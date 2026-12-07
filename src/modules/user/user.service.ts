import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { toResponse } from "../../shared/utils/to-dto";
import { UserResponseDto } from "./dto/user.dto";
import { UpdateUserDto } from "./dto/user.dto";
import { User } from "./user.entity";

/** Service responsible for querying, updating and deactivating users. */
@Injectable()
export class UserService {
  /** NestJS injects the repository used to access users in the database. */
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  /** Finds a user by ID; throws 404 if not found and serializes the response. */
  async getUserById(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    return toResponse(UserResponseDto, user);
  }

  /** Finds all users and converts each result to the response DTO. */
  async getAllUsers() {
    const users = await this.userRepository.find();
    return users.map((user) => toResponse(UserResponseDto, user));
  }

  /** Updates only the received fields and returns the serialized user. */
  async patchUser(userId: string, updateUserData: UpdateUserDto) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    Object.assign(user, updateUserData);
    const updatedUser = await this.userRepository.save(user);
    return toResponse(UserResponseDto, updatedUser);
  }

  /** Soft-deletes the user; throws 404 if not found. */
  async softDeleteUser(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    await this.userRepository.softDelete(userId);
    return { message: `User with ID ${userId} has been soft deleted` };
  }
}
