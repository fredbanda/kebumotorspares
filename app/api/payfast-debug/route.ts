import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { encodePayFastValue, getPayFastConfig } from "@/lib/payfast";

export async function GET(req: NextRequest) {
  const { merchantId, merchantKey, passphrase, baseUrl, mode } = getPayFastConfig();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "NOT_SET";

  const data: Record<string, string> = {
    merchant_id: merchantId,
    merchant_key: merchantKey,
    return_url: `${appUrl}/?payment=success&orderId=debug`,
    cancel_url: `${appUrl}/?payment=cancelled&orderId=debug`,
    notify_url: `${appUrl}/api/payfast/notify`,
    name_first: "Test",
    name_last: "User",
    email_address: "sbtu01@payfast.co.za",
    m_payment_id: "debug-001",
    amount: "10.00",
    item_name: "Debug Item",
    custom_str1: "debug-001",
  };

  const pfOutput = Object.keys(data)
    .filter((k) => data[k] !== "")
    .map((k) => `${k}=${encodePayFastValue(data[k])}`)
    .join("&");

  const stringToSign = passphrase
    ? `${pfOutput}&passphrase=${encodePayFastValue(passphrase)}`
    : pfOutput;

  const signature = crypto.createHash("md5").update(stringToSign).digest("hex");

  return NextResponse.json({
    mode,
    baseUrl,
    appUrl,
    passphrase: passphrase ? `"${passphrase}"` : "(empty)",
    stringToSign,
    signature,
  });
}
