import { Controller, Post, Body } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { registerSchema, type RegisterDto } from '../zod/schema/zodSchema.js';

@Controller('auth')
export class AuthController {
  @Post('register')
  register(@Body(new ZodValidationPipe(registerSchema)) body: RegisterDto) {
    return body;
  }
}
