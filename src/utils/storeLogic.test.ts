import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartTotals, calculateCostPerWear, calculateDiscount, formatMoney } from './pricing';
import { canMeetDeadline, daysUntilDate, getDeadlineBufferDays } from './deadline';
import { colorDistance, detectDuplicateInWardrobe, findWardrobeMatches } from './wardrobe';
import { isValidEmail, isValidIndianPhone, isValidPincode, isValidUpiId } from './validation';
import type { Coupon, WardrobeItem } from '../types';

test('pricing converts currency and applies percent/flat coupons accurately', () => {
  const percentCoupon: Coupon = {
    code: 'VASTRA10',
    description: '10% off',
    discountType: 'percent',
    value: 10,
    minOrderInr: 2000,
    maxDiscountInr: 1500,
  };
  assert.equal(calculateDiscount(1000, percentCoupon), 0);
  assert.equal(calculateDiscount(5000, percentCoupon), 500);
  assert.equal(calculateDiscount(25000, percentCoupon), 1500);

  const totals = calculateCartTotals(3500, percentCoupon);
  assert.equal(totals.discountInr, 350);
  assert.equal(totals.shippingInr, 0);
  assert.equal(totals.totalInr, 3150);

  const smallTotals = calculateCartTotals(2000, null);
  assert.equal(smallTotals.shippingInr, 149);
  assert.equal(smallTotals.totalInr, 2149);

  assert.match(formatMoney(1000, 'USD'), /\$/);
  assert.match(formatMoney(1000, 'INR'), /₹/);
});

test('cost-per-wear divides safely and handles zero wears', () => {
  assert.equal(calculateCostPerWear(6000, 20), 300);
  assert.equal(calculateCostPerWear(6000, 0), 6000);
});

test('deadline mode guarantees delivery plus one size exchange buffer', () => {
  const ref = new Date(2026, 11, 1); // Dec 1, 2026
  assert.equal(daysUntilDate('2026-12-06', ref), 5);

  const fastItem = { deliveryDays: 2, exchangeDays: 2 };
  const slowItem = { deliveryDays: 4, exchangeDays: 2 };

  assert.equal(canMeetDeadline(fastItem, '2026-12-06', ref), true);
  assert.equal(getDeadlineBufferDays(fastItem, '2026-12-06', ref), 1);
  assert.equal(canMeetDeadline(slowItem, '2026-12-06', ref), false);
});

test('wardrobe matching and duplicate detection work via type and color distance', () => {
  const wardrobe: WardrobeItem[] = [
    {
      id: 'w-1',
      name: 'Ivory Handloom Trousers',
      type: 'trousers',
      colorName: 'Ivory',
      colorHex: '#EDE8DC',
      addedAt: '2026-11-01',
    },
    {
      id: 'w-2',
      name: 'Crimson Festive Kurta',
      type: 'kurta',
      colorName: 'Crimson',
      colorHex: '#A22436',
      addedAt: '2026-11-02',
    },
  ];

  const dup = detectDuplicateInWardrobe(
    { garmentType: 'kurta', colorHex: '#A62639' },
    wardrobe
  );
  assert.equal(dup.isDuplicate, true);
  assert.equal(dup.matchedItem?.id, 'w-2');

  const notDup = detectDuplicateInWardrobe(
    { garmentType: 'kurta', colorHex: '#283D5B' },
    wardrobe
  );
  assert.equal(notDup.isDuplicate, false);

  const matches = findWardrobeMatches(
    { garmentType: 'kurta', colorHex: '#A62639', colorName: 'Sindoor Crimson' },
    wardrobe
  );
  assert.ok(matches.length >= 1);
  assert.equal(matches[0].item.id, 'w-1');
  assert.ok(colorDistance('#FFFFFF', '#000000') > 400);
});

test('validation helpers verify Indian formats properly', () => {
  assert.equal(isValidEmail('ananya@vastra.in'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidIndianPhone('9876543210'), true);
  assert.equal(isValidIndianPhone('12345'), false);
  assert.equal(isValidPincode('560001'), true);
  assert.equal(isValidPincode('060001'), false);
  assert.equal(isValidUpiId('ananya@okhdfcbank'), true);
  assert.equal(isValidUpiId('badupi'), false);
});
