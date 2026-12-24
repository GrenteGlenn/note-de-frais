import { LOGIN_THROTTLE, REGISTER_THROTTLE } from './auth.constants.js';
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';
import { loginSchema, type LoginDto } from './dto/login.dto.js';
import { Throttle } from '@nestjs/throttler/dist/throttler.decorator.js';

@Controller('auth')
export class AuthController {
constructor(private authService: AuthService) {}
  // Don't Set HTTP status code for registration, default is 201 Created
  @Post('register')
  @Throttle({default: REGISTER_THROTTLE})
  register(@Body(new ZodValidationPipe(registerSchema)) body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('login')
  @Throttle({default: LOGIN_THROTTLE})
  // Set HTTP status code to 200 OK for successful login
  @HttpCode(HttpStatus.OK)
  login(@Body(new ZodValidationPipe(loginSchema)) body: LoginDto) {
    return this.authService.login(body);
  }


}
