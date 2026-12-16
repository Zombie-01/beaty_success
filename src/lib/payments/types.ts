/**
 * Payment provider contract. QPay (or another Mongolian provider) plugs in here once
 * merchant credentials and API documentation are available. Provider calls must run
 * server-side (createServerFn / server routes) so credentials never reach the browser.
 */
export type PaymentMethodId = "pending" | "qpay" | "store";

export type CreateInvoiceInput = {
  orderRequestId: string;
  amountMnt: number;
  description: string;
};

export type CreateInvoiceResult = {
  invoiceId: string;
  qrImage?: string; // base64 QR returned by the provider
  deeplinks?: { name: string; link: string }[];
};

export interface PaymentProvider {
  id: PaymentMethodId;
  enabled: boolean;
  createInvoice(input: CreateInvoiceInput): Promise<CreateInvoiceResult>;
  checkPayment(invoiceId: string): Promise<"pending" | "paid" | "failed">;
}
