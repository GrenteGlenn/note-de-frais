import * as z from 'zod';

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  name: z.string().min(2).max(100),
  password: z.string().min(15).max(128),
});

// Link the Zod schema to a TypeScript type for type safety
type RegisterDto = z.infer<typeof registerSchema>;

export { registerSchema, type RegisterDto };