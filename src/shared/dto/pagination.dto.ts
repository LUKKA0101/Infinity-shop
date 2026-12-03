import { Type } from "class-transformer";
import { IsInt, Min } from "class-validator";

/** Parâmetros de consulta compartilhados por endpoints paginados. */
export class PaginationDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;
}

/** Formato de resposta padrão para uma coleção paginada. */
export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
