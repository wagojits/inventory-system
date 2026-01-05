import { z } from 'zod';

export const ChangeStockSchema = z.object({
  amount: z
    .number()
    .int()
    .positive({ message: 'Amount must be a positive integer' }),
});

export type ChangeStockDto = z.infer<typeof ChangeStockSchema>;
