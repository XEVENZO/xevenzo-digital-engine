const express = require("express");
try { require("dotenv").config(); } catch (e) {}

const app = express();
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, x-webhook-secret");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});
app.use(express.json());

const PORT = process.env.PORT || 10000;

app.get("/health", (req, res) => {
  res.status(200).json({ status: "alive", service: "xevenzo-auto-delivery", time: new Date().toISOString() });
});

app.post("/webhook/payment", async (req, res) => {
  try {
    const secret = req.headers["x-webhook-secret"];
    if (process.env.WEBHOOK_SECRET && secret !== process.env.WEBHOOK_SECRET) {
      return res.status(401).json({ error: "Unauthorized webhook" });
    }

    const { orderId = "ORD-" + Date.now(), customerName = "Friend", customerEmail, amount = 149 } = req.body;
    if (!customerEmail) {
      return res.status(400).json({ error: "customerEmail is required" });
    }

    const downloadUrl = process.env.PRODUCT_DOWNLOAD_URL || "https://google.com";
    const gasUrl = process.env.GAS_MAIL_URL;
    if (!gasUrl) {
      throw new Error("GAS_MAIL_URL environment variable is not set");
    }

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #111827;">നന്ദി ${customerName}! 🎉</h2>
        <p style="color: #374151; font-size: 15px; line-height: 1.6;">
          നിങ്ങളുടെ <strong>Xevenzo AI Pro Kit (₹${amount})</strong> ഓർഡർ (<code>${orderId}</code>) വിജയകരമായി പൂർത്തിയായിരിക്കുന്നു.
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${downloadUrl}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            ഇപ്പോൾ ഡൗൺലോഡ് ചെയ്യുക ➔
          </a>
        </div>
        <p style="color: #6b7280; font-size: 13px;">
          ലിങ്ക് തുറക്കാൻ ബുദ്ധിമുട്ടുണ്ടെങ്കിൽ ഈ URL കോപ്പി ചെയ്ത് ബ്രൗസറിൽ തുറക്കുക:<br/>
          <a href="${downloadUrl}">${downloadUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #9ca3af; font-size: 12px;">Xevenzo Digital • Automated Delivery System</p>
      </div>
    `;

    const response = await fetch(gasUrl, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: process.env.WEBHOOK_SECRET || "xevenzo_test_secret",
        to: customerEmail,
        subject: `നിങ്ങളുടെ Xevenzo AI Pro Kit റെഡിയാണ്! (Order #${orderId})`,
        htmlBody,
      }),
    });

    const result = await response.json();
    if (!response.ok || result.error) {
      throw new Error(result.error || `Mailer HTTP ${response.status}`);
    }

    console.log(`Delivered order ${orderId} to ${customerEmail}`);
    res.status(200).json({ status: "delivered", orderId, email: customerEmail });
  } catch (err) {
    console.error("Delivery Error:", err);
    res.status(500).json({ error: "Delivery failed", details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Xevenzo backend running on port ${PORT}`);
});