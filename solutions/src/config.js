// FIX 1 (secrets): the key comes from the environment (a GitHub secret in
// Actions, a secrets manager in production). The old key is in Git history,
// so in real life you also rotate it.
const paymentsApiKey = process.env.PAYMENTS_API_KEY;

export const config = {
  serviceName: 'hh-notes',
  paymentsApiKey,
};
