import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { toResponse } from "../../shared/utils/to-dto";
import { User } from "../user/user.entity";
import { Address } from "./address.entity";
import { CreateAddressDto } from "./dto/address.dto";
import { AddressResponseDto, UpdateAddressDto } from "./dto/address.dto";

/**
 * Service responsible for address operations and for linking addresses
 * to users.
 */
@Injectable()
export class AddressService {
  /** NestJS injects the repositories used to query and persist data. */
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Creates an address for the given user.
   * Throws 404 if the user does not exist and returns the serialized address.
   */
  async createAddress(createAddress: CreateAddressDto, userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    const newAddress = this.addressRepository.create({
      ...createAddress,
      user,
    });

    await this.addressRepository.save(newAddress);

    return toResponse(AddressResponseDto, newAddress);
  }

  /** Finds a user's addresses; throws 404 if the user has none. */
  async getAddressByUserId(userId: string) {
    const address = await this.addressRepository.find({
      where: { user: { id: userId } },
      relations: { user: true },
    });

    if (address.length === 0) {
      throw new NotFoundException(`No addresses found for user ${userId}`);
    }

    return address.map((item) => toResponse(AddressResponseDto, item));
  }

  /** Finds an address owned by the given user and serializes the result. */
  async getAddressUsedById(addressId: string, userId: string) {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, user: { id: userId } },
      relations: { user: true },
    });

    if (!address) {
      throw new NotFoundException(`Address ${addressId} not found`);
    }

    return toResponse(AddressResponseDto, address);
  }

  /** Updates the provided fields of an address owned by the user. */
  async updateAddress(
    addressId: string,
    updateAddressDto: UpdateAddressDto,
    userId: string,
  ) {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, user: { id: userId } },
      relations: { user: true },
    });

    if (!address) {
      throw new NotFoundException(`Address ${addressId} not found`);
    }

    Object.assign(address, updateAddressDto);
    await this.addressRepository.save(address);

    return toResponse(AddressResponseDto, address);
  }

  /**
   * Sets the given address as default and unsets the flag on the user's
   * other addresses.
   */
  async updateDefaultAddress(addressId: string, userId: string) {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, user: { id: userId } },
      relations: { user: true },
    });

    if (!address) {
      throw new NotFoundException(`Address ${addressId} not found`);
    }

    // First, unset the default flag on all addresses.
    await this.addressRepository.update(
      { user: { id: userId } },
      { isDefault: false },
    );

    // Then mark the selected address as default.
    address.isDefault = true;
    await this.addressRepository.save(address);

    return toResponse(AddressResponseDto, address);
  }

  /** Removes an address owned by the user and returns a confirmation message. */
  async deleteAddress(addressId: string, userId: string) {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, user: { id: userId } },
      relations: { user: true },
    });

    if (!address) {
      throw new NotFoundException(`Address ${addressId} not found`);
    }

    const addressDelete = await this.addressRepository.remove(address);

    return {
      addressDelete,
      message: `Address ${addressId} deleted successfully`,
    };
  }
}
