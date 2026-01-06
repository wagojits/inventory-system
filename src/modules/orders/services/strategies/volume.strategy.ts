import { DiscountStrategy, PricingContext } from './discount.strategy';
import {
  VOLUME_DISCOUNT_RATES,
  VOLUME_DISCOUNT_THRESHOLDS,
} from '../../../../shared/constants/discounts';

export class VolumeDiscountStrategy implements DiscountStrategy {
  public readonly name = 'Volume Discount';

  calculateDiscount(ctx: PricingContext): number {
    let rate = 0;

    if (ctx.totalQuantity >= VOLUME_DISCOUNT_THRESHOLDS.high) {
      rate = VOLUME_DISCOUNT_RATES.high;
    } else if (ctx.totalQuantity >= VOLUME_DISCOUNT_THRESHOLDS.medium) {
      rate = VOLUME_DISCOUNT_RATES.medium;
    } else if (ctx.totalQuantity >= VOLUME_DISCOUNT_THRESHOLDS.low) {
      rate = VOLUME_DISCOUNT_RATES.low;
    }

    return ctx.baseTotal * rate;
  }
}
