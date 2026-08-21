import {
  IsArray, IsDateString, IsEnum, IsMongoId,
  IsNotEmpty, IsOptional, IsString,
} from 'class-validator';
import { Priority, Status } from '../../common/enums';

export class CreateProjectDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsMongoId()
  lead?: string;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  members?: string[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
