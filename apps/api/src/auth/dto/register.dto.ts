import * as z from 'zod';
import { emailSchema } from './email.schema.js';

const registerSchema = z.object({
  email: emailSchema,
  name: z.string().trim().min(2).max(100),
  password: z.string().min(15).max(128),
  organizationName: z.string().trim().min(2).max(100),
});

// Link the Zod schema to a TypeScript type for type safety
type RegisterDto = z.infer<typeof registerSchema>;

export { registerSchema, type RegisterDto };
