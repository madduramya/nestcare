import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}



// export class JwtAuthGuard implements CanActivate{
// constructor (
//    private readonly jwtService: JwtService,
//     @Injectable(authCongif.KEY)
//    private readonly authConfiguration: ConfigType<typeof authconfig>
//  ){}
//     canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
//    1. Extract Request from execution context
//    const request : Request = context.switchToHttp().getRequest();

//     2.Extract token from request header
//       Bearer actual JSON-web-token
//      const token = request.headers.authorization?.split(' ')[1];
//      console.log(token);

//     3. VALIDATE TOKEN AND PROVIDE / DENY ACCESS
//      if(!token) {
//          throw new UnauthorizedException();
//        }
//         return false;
//     }
// }