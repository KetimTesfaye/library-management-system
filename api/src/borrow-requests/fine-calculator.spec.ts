import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 for an on-time return', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const returnDate = new Date('2026-12-10T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);
  });

  it('calculates fine amount for a late return', () => {
    const dueDate = new Date('2026-12-01T00:00:00.000Z');
    const returnDate = new Date('2026-12-04T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2.5)).toBe(7.5);
  });
});