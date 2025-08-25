import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'jwt_secret', // keep in env in real apps
    });
  }

  // jwt.strategy.ts
async validate(payload: any) {
  const user = await this.usersService.findByEmail(payload.email);
  if (!user) throw new UnauthorizedException();
  return { sub: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName };
}

}
