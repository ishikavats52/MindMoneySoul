import "server-only";

export interface TwilioVerifyConfig {
  accountSid: string;
  authToken: string;
  serviceSid: string;
}

export function getTwilioVerifyConfig(): TwilioVerifyConfig | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID?.trim();

  if (!accountSid || !authToken || !serviceSid) {
    return null;
  }
  return { accountSid, authToken, serviceSid };
}

export function shouldUseTwilioVerify(): boolean {
  if (process.env.OTP_DELIVERY_MODE === "dev-preview") {
    return false;
  }
  return getTwilioVerifyConfig() !== null;
}

function buildAuthHeader(cfg: TwilioVerifyConfig): string {
  return `Basic ${Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString("base64")}`;
}

export async function sendTwilioVerifyOtp(params: {
  to: string;
  channel: "EMAIL" | "PHONE";
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const cfg = getTwilioVerifyConfig();
  if (!cfg) {
    return {
      ok: false,
      status: 503,
      error: "Twilio Verify credentials are not configured.",
    };
  }

  const body = new URLSearchParams({
    To: params.to,
    Channel: params.channel === "PHONE" ? "sms" : "email",
  });

  const res = await fetch(
    `https://verify.twilio.com/v2/Services/${encodeURIComponent(cfg.serviceSid)}/Verifications`,
    {
      method: "POST",
      headers: {
        Authorization: buildAuthHeader(cfg),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    }
  );

  const data = (await res.json().catch(() => ({}))) as {
    status?: string;
    message?: string;
    code?: number;
  };

  if (!res.ok) {
    return {
      ok: false,
      status: res.status >= 400 && res.status < 500 ? 400 : 502,
      error:
        data.message ||
        "Unable to send OTP via Twilio Verify right now. Please check your Twilio account status.",
    };
  }

  return { ok: true };
}

export async function checkTwilioVerifyOtp(params: {
  to: string;
  code: string;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const cfg = getTwilioVerifyConfig();
  if (!cfg) {
    return {
      ok: false,
      status: 503,
      error: "Twilio Verify credentials are not configured.",
    };
  }

  const body = new URLSearchParams({
    To: params.to,
    Code: params.code,
  });

  const res = await fetch(
    `https://verify.twilio.com/v2/Services/${encodeURIComponent(cfg.serviceSid)}/VerificationCheck`,
    {
      method: "POST",
      headers: {
        Authorization: buildAuthHeader(cfg),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    }
  );

  const data = (await res.json().catch(() => ({}))) as {
    status?: string;
    valid?: boolean;
    message?: string;
  };

  if (!res.ok) {
    return {
      ok: false,
      status: 400,
      error:
        data.message ||
        "Verification code expired or invalid. Please request a fresh OTP.",
    };
  }

  if (!data.valid || data.status !== "approved") {
    return {
      ok: false,
      status: 400,
      error: "Incorrect verification code. Please check and try again.",
    };
  }

  return { ok: true };
}
