import type { PaymentProvider } from "./types";

/**
 * QPay placeholder. Disabled until merchant credentials (client id / secret / invoice code)
 * are stored as secrets and the integration is implemented server-side.
 */
export const qpayProvider: PaymentProvider = {
  id: "qpay",
  enabled: false,
  async createInvoice() {
    throw new Error("QPay is not configured yet");
  },
  async checkPayment() {
    throw new Error("QPay is not configured yet");
  },
};
