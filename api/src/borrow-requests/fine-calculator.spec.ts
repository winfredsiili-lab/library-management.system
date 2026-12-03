import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-01T10:00:00.000Z');

  it('returns zero for an on-time return', () => {
    const returnDate = new Date('2026-12-01T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 50)).toBe(0);
  });

  it('calculates a fine for a late return', () => {
    const returnDate = new Date('2026-12-03T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 50)).toBe(100);
  });
});
