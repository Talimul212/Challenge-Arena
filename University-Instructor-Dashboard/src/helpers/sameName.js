// "Batch-1 (Spring-2022)" and "Batch-1(spring-2022)" are the same batch.
export const sameName = (a, b) => {
  const clean = (value) => String(value ?? "").toLowerCase().replace(/\s+/g, "");
  return clean(a) === clean(b);
};
