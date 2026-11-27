// FLAW 1 (secrets): a hard-coded API key. This one is fake, but the
// pattern is exactly what leaks real keys to GitHub every day.
const paymentsApiKey = "hh_live_9f3Kq2LmX8vR4tZ7wB1nC6yD0sE5uA";

export const config = {
  serviceName: 'hh-notes',
  paymentsApiKey,
};
