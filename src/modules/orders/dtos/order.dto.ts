import { z } from 'zod';

export const CreateOrderSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  items: z
    .array(
      z.object({
        productId: z.string().length(24, 'Invalid Product ID format'),
        quantity: z.number().int().positive('Quantity must be positive'),
      })
    )
    .min(1, 'Order must contain at least one item'),
});

export type CreateOrderDto = z.infer<typeof CreateOrderSchema>;
