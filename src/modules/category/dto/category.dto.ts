import { PartialType } from "@nestjs/mapped-types";
import { Expose, Type } from "class-transformer";
import { IsNotEmpty, IsOptional, IsString, Length } from "class-validator";

import { ProductResponseDto } from "../../product/dto/product.dto";

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 30)
  name!: string;

  @IsString()
  @IsOptional()
  @Length(0, 500)
  description?: string;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

export class CategoryResponseDto {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  slug!: string;

  @Expose()
  description?: string | null;

  @Expose()
  @Type(() => ProductResponseDto)
  products?: ProductResponseDto[];
}
