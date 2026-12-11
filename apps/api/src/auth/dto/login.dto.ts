import * as z from 'zod';
import { emailSchema } from './email.schema.js';

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

// Link the Zod schema to a TypeScript type for type safety
type LoginDto = z.infer<typeof loginSchema>;

export { loginSchema, type LoginDto };
