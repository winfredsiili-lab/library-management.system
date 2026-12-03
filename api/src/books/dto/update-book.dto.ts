import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class UpdateBookDto {
  @IsOptional() @IsString() @IsNotEmpty() title?: string;
  @IsOptional() @IsString() @IsNotEmpty() author?: string;
  @IsOptional() @IsString() isbn?: string;
  @IsOptional() @IsInt() @Min(0) publishedYear?: number;
  @IsOptional() @IsInt() genreId?: number;
}
