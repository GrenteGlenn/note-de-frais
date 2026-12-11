import * as z from 'zod';

// Single source of truth for email validation and normalization
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export { emailSchema };