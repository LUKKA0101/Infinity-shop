import { PartialType } from "@nestjs/mapped-types";
import { Exclude, Expose, Type } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Min,
} from "class-validator";

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 120)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 5000)
  description!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  price!: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  stock?: number;

  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @IsString()
  @IsOptional()
  categorySlug?: string;
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class CategoryProductResponseDto {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  slug!: string;
}

export class ProductResponseDto {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string;

  @Expose()
  price!: number;

  @Expose()
  stock!: number;

  @Expose()
  slug!: string;

  @Expose()
  imageUrl?: string;

  @Expose()
  active!: boolean;

  @Expose()
  @Type(() => CategoryProductResponseDto)
  category?: CategoryProductResponseDto | null;

  @Exclude()
  createdAt!: Date;

  @Exclude()
  updatedAt!: Date;
}
