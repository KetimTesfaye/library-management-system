export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1,
): number {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    throw new Error('Invalid dueDate or returnDate');
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.floor((returned.getTime() - due.getTime()) / msPerDay);

  if (diffDays <= 0 || ratePerDay <= 0) {
    return 0;
  }

  return Number((diffDays * ratePerDay).toFixed(2));
}