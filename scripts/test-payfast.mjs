import crypto from "crypto";

let merchantId = "37969587";
let merchantKey = "3jbzp7hhh8gvp";
const passphrase = "";
const useSandboxCreds = process.argv.includes("--sandbox");
if (useSandboxCreds) {
  merchantId = "10000100";
  merchantKey = "46f0cd694581a";
}

function enc(v) {
  return encodeURIComponent(String(v).trim()).replace(/%20/g, "+");
}
function sign(data, pass) {
  const str = Object.keys(data)
    .sort()
    .map((k) => `${k}=${enc(data[k])}`)
    .join("&");
  const s = pass ? `${str}&passphrase=${enc(pass)}` : str;
  return crypto.createHash("md5").update(s).digest("hex");
}

async function test(url) {
  const data = {
    merchant_id: merchantId,
    merchant_key: merchantKey,
    return_url: "http://localhost:3000/",
    cancel_url: "http://localhost:3000/",
    notify_url: "http://localhost:3000/api/payfast/notify",
    name_first: "Test",
    name_last: "User",
    email_address: "test@example.com",
    m_payment_id: "test123",
    amount: "100.00",
    item_name: "Test Item",
  };
  const signature = sign(data, passphrase);
  const formBody = new URLSearchParams({ ...data, signature });
  const res = await fetch(url, {
    method: "POST",
    body: formBody,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
      Origin: "http://localhost:3000",
      Referer: "http://localhost:3000/checkout",
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
  console.log(url, "=>", res.status);
  const text = await res.text();
  const pageBody = text
    .replace(/<head[\s\S]*<\/head>/i, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "");
  const m = pageBody.match(/<title>[^<]*/i);
  console.log(
    pageBody
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, 800),
  );
  console.log(
    m
      ? m[0]
      : text
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .slice(0, 1200),
  );
}

await test("https://sandbox.payfast.co.za/eng/process");
await test("https://www.payfast.co.za/eng/process");

