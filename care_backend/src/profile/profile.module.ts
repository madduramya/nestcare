import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [UsersModule],
  controllers: [ProfileController],
  providers: [JwtAuthGuard, JwtStrategy]
})
export class ProfileModule {}
