import crypto from 'crypto';

export interface CheckoutInput {
  txRef: string;
  amountMinor: number;
  currency: 'GBP' | 'CAD';
  customerEmail: string;
  customerName: string;
  redirectUrl: string;
  meta: Record<string, string>;
}

export interface PaymentProvider {
  createCheckout(input: CheckoutInput): Promise<{ checkoutUrl: string; providerRef: string }>;
  verifyWebhookSignature(rawHashHeader: string | undefined): boolean;
}

export class FlutterwaveProvider implements PaymentProvider {
  private secretKey = process.env.FLW_SECRET_KEY || '';
  private webhookHash = process.env.FLW_WEBHOOK_HASH || '';

  async createCheckout(input: CheckoutInput) {
    if (!this.secretKey) {
      // Dev/test mode fallback when FLW_SECRET_KEY is not configured
      return {
        checkoutUrl: `${input.redirectUrl}?status=successful&tx_ref=${input.txRef}`,
        providerRef: input.txRef,
      };
    }

    const res = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: input.txRef,
        amount: (input.amountMinor / 100).toFixed(2),
        currency: input.currency,
        redirect_url: input.redirectUrl,
        customer: {
          email: input.customerEmail,
          name: input.customerName,
        },
        meta: input.meta,
        customizations: {
          title: 'Sauce Acad Maths Tutoring',
          description: 'Monthly Tutoring Package',
        },
      }),
    });

    const data = await res.json();
    if (!res.ok || data.status !== 'success') {
      throw new Error(data.message || 'Flutterwave checkout failed');
    }

    return {
      checkoutUrl: data.data.link as string,
      providerRef: input.txRef,
    };
  }

  verifyWebhookSignature(rawHashHeader: string | undefined): boolean {
    if (!this.webhookHash) return true; // Dev fallback
    if (!rawHashHeader) return false;
    return crypto.timingSafeEqual(
      Buffer.from(rawHashHeader),
      Buffer.from(this.webhookHash)
    );
  }
}

export const paymentProvider: PaymentProvider = new FlutterwaveProvider();
