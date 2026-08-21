import { IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString, IsArray, IsDateString } from 'class-validator';
import { Priority, Status } from '../../common/enums';

export class AddSubtaskDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  assignees?: string[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
