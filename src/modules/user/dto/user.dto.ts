import { OmitType, PartialType } from "@nestjs/mapped-types";
import {
  Exclude,
  Expose,
  Transform,
  type TransformFnParams,
  Type,
} from "class-transformer";
import {
  IsDate,
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

import { Role } from "../../../shared/enums/role.enum";
import { MinAge } from "../user.min-age.validator";

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 70)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 70)
  lastName!: string;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(64)
  @IsNotEmpty()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).*$/, {
    message:
      "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character",
  })
  password!: string;

  @Type(() => Date)
  @IsDate()
  @MinAge(16)
  dateOfBirth!: Date;
}

export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ["email", "password"] as const),
) {}
export class UserResponseDto {
  @Expose()
  id!: string;
  @Expose()
  name!: string;
  @Expose()
  lastName!: string;
  @Expose()
  email!: string;
  @Exclude()
  password!: string;
  @Expose()
  @Transform(({ value }: TransformFnParams): string => {
    const date =
      value instanceof Date
        ? value
        : typeof value === "string"
          ? new Date(value)
          : null;

    if (!date || Number.isNaN(date.getTime())) {
      return "";
    }

    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC",
    }).format(date);
  })
  dateOfBirth!: Date;
  @Expose()
  role!: Role;
  isActive!: boolean;
  @Expose()
  @Transform(({ value }: TransformFnParams): string => {
    const date =
      value instanceof Date
        ? value
        : typeof value === "string"
          ? new Date(value)
          : null;

    if (!date || Number.isNaN(date.getTime())) {
      return "";
    }

    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC",
    }).format(date);
  })
  createdAt!: Date;
  @Exclude()
  updatedAt!: Date;
}
