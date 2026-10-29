import { BadRequestException, PipeTransform } from '@nestjs/common';
import { ZodType, z } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodType<any>) {}

  transform(value: any) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: z.flattenError(result.error).fieldErrors,
      });
    }
    // If validation passes, return the parsed data cleanly
    return result.data;
  }
}