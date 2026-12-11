
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  mapper: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError(
      "Eşzamanlı işlem sayısı pozitif bir tam sayı olmalıdır.",
    );
  }

  const results = new Array<R>(items.length);

  let nextIndex = 0;
  let failed = false;

  const workerCount = Math.min(concurrency, items.length);

  async function worker(): Promise<void> {
    while (!failed && nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;

      try {
        results[index] = await mapper(items[index], index);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  }

  await Promise.all(
    Array.from({ length: workerCount }, () => worker()),
  );

  return results;
}
