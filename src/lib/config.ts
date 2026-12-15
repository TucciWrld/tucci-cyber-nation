/** Central place for launch-time switches and editable copy. */
export const config = {
  brand: 'Tucci Cyber Nation',
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'hello@tuccicybernation.example',

  /**
   * Checkout stays disabled until a payment provider account, keys and a
   * verified webhook exist. See README > Payments. Flip to true only then.
   */
  paymentsEnabled: false,

  /** Shown wherever prices appear, so nothing looks like a live charge. */
  pricingDisclaimer:
    'Checkout is not live, so no payment can be taken yet.',

  /** Update after choosing the launch currency set. */
  acceptedCurrencies: ['UGX'] as const,
};
