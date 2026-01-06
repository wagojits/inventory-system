import { CustomerLocation } from '../models/customer.model';
import {
  CartItem,
  PricingContext,
  DiscountStrategy,
} from './strategies/discount.strategy';
import { VolumeDiscountStrategy } from './strategies/volume.strategy';
import { BlackFridayStrategy } from './strategies/black-friday.strategy';
import { HolidaySaleStrategy } from './strategies/holiday-sale.strategy';

export class PricingService {
  private strategies: DiscountStrategy[];

  constructor() {
    this.strategies = [
      new VolumeDiscountStrategy(),
      new BlackFridayStrategy(),
      new HolidaySaleStrategy(),
    ];
  }

  private static LOCATION_MULTIPLIERS = {
    [CustomerLocation.US]: 1.0,
    [CustomerLocation.EU]: 1.15,
    [CustomerLocation.ASIA]: 0.95,
  };

  public calculateFinalPrice(
    items: CartItem[],
    location: CustomerLocation,
    date: Date = new Date()
  ): { total: number; discountName: string; discountAmount: number } {
    const multiplier = PricingService.LOCATION_MULTIPLIERS[location];

    let baseTotal = 0;
    let totalQuantity = 0;

    items.forEach((item) => {
      baseTotal += item.product.price * multiplier * item.quantity;
      totalQuantity += item.quantity;
    });

    const context: PricingContext = {
      items,
      baseTotal,
      totalQuantity,
      date,
    };

    let maxDiscount = 0;
    let winningStrategy = 'None';

    for (const strategy of this.strategies) {
      const discount = strategy.calculateDiscount(context);
      if (discount > maxDiscount) {
        maxDiscount = discount;
        winningStrategy = strategy.name;
      }
    }

    const finalPrice = Math.max(0, baseTotal - maxDiscount);

    return {
      total: Number(finalPrice.toFixed(2)),
      discountName: winningStrategy,
      discountAmount: Number(maxDiscount.toFixed(2)),
    };
  }
}
