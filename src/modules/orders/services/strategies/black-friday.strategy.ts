import { DiscountStrategy, PricingContext } from './discount.strategy';
import { BLACK_FRIDAY_DATE } from '../../../../shared/constants/holidays';
import { BLACK_FRIDAY_DISCOUNT } from '../../../../shared/constants/discounts';

export class BlackFridayStrategy implements DiscountStrategy {
  public readonly name = 'Black Friday Sale';

  calculateDiscount(ctx: PricingContext): number {
    const transactionDate = ctx.date.toISOString().split('T')[0];
    const blackFridayDate = BLACK_FRIDAY_DATE.toISOString().split('T')[0];

    if (transactionDate !== blackFridayDate) {
      return 0;
    }

    return ctx.baseTotal * BLACK_FRIDAY_DISCOUNT;
  }
}
