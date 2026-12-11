import { IsArray, IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  bookIds?: string[];

  @IsOptional()
  @IsString()
  bookId?: string;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}