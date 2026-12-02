import crypto from "crypto";

function enc(v) {
  return encodeURIComponent(String(v).trim()).replace(/%20/g, "+");
}

// Exactly what checkout/route.ts builds
const data = {
  merchant_id: "10000100",
  merchant_key: "46f0cd694581a",
  return_url: "http://localhost:3000/?payment=success&orderId=test",
  cancel_url: "http://localhost:3000/?payment=cancelled&orderId=test",
  notify_url: "http://localhost:3000/api/payfast/notify",
  name_first: "Test",
  name_last: "User",
  email_address: "sbtu01@payfast.co.za",
  m_payment_id: "test-order-id",
  amount: "100.00",
  item_name: "Kebu Motor Spares Order test-ord",
  item_description: "1 item(s)",
  custom_str1: "test-order-id",
};

const pfOutput = Object.keys(data)
  .filter((k) => data[k] !== "")
  .map((k) => `${k}=${enc(data[k])}`)
  .join("&");

const sig = crypto.createHash("md5").update(pfOutput).digest("hex");

console.log("=== String signed ===");
console.log(pfOutput);
console.log("\n=== Signature ===", sig);

// Simulate what URLSearchParams does (used by the browser form)
const formBody = new URLSearchParams({ ...data, signature: sig });
console.log("\n=== Form body (URLSearchParams) ===");
console.log(formBody.toString());

// Now re-sign from the form body to see if they match
const parsed = Object.fromEntries(formBody.entries());
const reOutput = Object.keys(parsed)
  .filter((k) => k !== "signature" && parsed[k] !== "")
  .map((k) => `${k}=${enc(parsed[k])}`)
  .join("&");

const reSig = crypto.createHash("md5").update(reOutput).digest("hex");
console.log("\n=== Re-signed from form body ===");
console.log(reOutput);
console.log("Re-sig:", reSig);
console.log("Match:", sig === reSig);
