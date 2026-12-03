const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (
    Number.isNaN(dueDate.getTime()) ||
    Number.isNaN(returnDate.getTime()) ||
    !Number.isFinite(ratePerDay) ||
    ratePerDay < 0
  ) {
    throw new Error('Invalid fine calculation input');
  }

  const lateMilliseconds = returnDate.getTime() - dueDate.getTime();

  if (lateMilliseconds <= 0) return 0;

  const lateDays = Math.ceil(lateMilliseconds / MILLISECONDS_PER_DAY);
  return lateDays * ratePerDay;
}
