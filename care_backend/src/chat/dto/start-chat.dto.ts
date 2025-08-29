import { IsOptional, IsUUID } from 'class-validator';

export class StartChatDto {
  @IsOptional()
  @IsUUID()
  customerId?: string;
}
