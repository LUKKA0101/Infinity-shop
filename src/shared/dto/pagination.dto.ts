import { Type } from "class-transformer";
import { IsInt, Min } from "class-validator";

/** Query parameters shared by paginated endpoints. */
export class PaginationDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;
}

/** Standard response format for a paginated collection. */
export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
