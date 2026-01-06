import { describe, expect, it } from 'vitest';
import { VolumeDiscountStrategy } from '../services/strategies/volume.strategy';

describe('Volume Strategy Unit', () => {
  const strategy = new VolumeDiscountStrategy();

  it('should apply 10% for exactly 5 items', () => {
    const ctx: any = { baseTotal: 100, totalQuantity: 5 };
    expect(strategy.calculateDiscount(ctx)).toBe(10);
  });

  it('should apply 0% for 4 items', () => {
    const ctx: any = { baseTotal: 100, totalQuantity: 4 };
    expect(strategy.calculateDiscount(ctx)).toBe(0);
  });
});
