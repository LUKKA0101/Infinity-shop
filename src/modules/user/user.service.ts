import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { toResponse } from "../../shared/utils/to-dto";
import { UserResponseDto } from "./dto/user.dto";
import { UpdateUserDto } from "./dto/user.dto";
import { User } from "./user.entity";

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async getUserById(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    return toResponse(UserResponseDto, user);
  }

  async getAllUsers() {
    const users = await this.userRepository.find();
    return users.map((user) => toResponse(UserResponseDto, user));
  }

  async patchUser(userId: string, updateUserData: UpdateUserDto) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    Object.assign(user, updateUserData);
    const updatedUser = await this.userRepository.save(user);
    return toResponse(UserResponseDto, updatedUser);
  }

  async softDeleteUser(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    await this.userRepository.softDelete(userId);
    return { message: `User with ID ${userId} has been soft deleted` };
  }
}
