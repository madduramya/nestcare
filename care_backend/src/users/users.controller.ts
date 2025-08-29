import { Controller, Get, Param, ParseIntPipe, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  
  @UseGuards(AuthGuard('jwt')) // Protect this route with JWT
  @Get('profile')
  getProfile(@Request() req) {
    console.log('User from req.user:', req.user); // Should be visible after successful token auth
    return req.user;
  }

  @Get()
  async getAllUsers(): Promise<User[]> {
    return this.usersService.getAllUsers(); // this must exist in your service
  }

  // @Get(":id")
  // getUserbyId(@Param('id', ParseIntPipe)id: number) {
  //   return this.usersService.findUserById();
  // }
}