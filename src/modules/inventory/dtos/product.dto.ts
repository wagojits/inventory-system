import { z } from 'zod';

export const CreateProductSchema = z
  .object({
    name: z.string().min(1).max(50),
    description: z.string().min(1).max(50),
    price: z.number().positive('Price must be positive'),
    stock: z.number().int().nonnegative('Stock cannot be negative'),
    category: z.string().min(1).max(50).optional(),
  })
  .strict();

export type CreateProductDto = z.infer<typeof CreateProductSchema>;
