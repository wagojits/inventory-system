import { DiscountStrategy, PricingContext } from './discount.strategy';
import { POLISH_HOLIDAYS_2026 } from '../../../../shared/constants/holidays';
import { HOLIDAY_SALE_DISCOUNT } from '../../../../shared/constants/discounts';

export class HolidaySaleStrategy implements DiscountStrategy {
  public readonly name = 'Holiday Sale';
  private readonly TARGET_CATEGORIES = ['electronics', 'fashion'];

  calculateDiscount(ctx: PricingContext): number {
    const dateString = ctx.date.toISOString().split('T')[0];

    const isHoliday = POLISH_HOLIDAYS_2026.includes(dateString);

    if (!isHoliday) return 0;

    const discountableAmount = ctx.items.reduce((sum, item) => {
      const category = item.product.category?.toLowerCase() || '';

      if (this.TARGET_CATEGORIES.includes(category)) {
        return sum + item.product.price * item.quantity;
      }
      return sum;
    }, 0);

    return discountableAmount * HOLIDAY_SALE_DISCOUNT;
  }
}
