const express = require("express");
const nodemailer = require("nodemailer");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "xevenzo_test_secret";
const PRODUCT_DOWNLOAD_URL = process.env.PRODUCT_DOWNLOAD_URL || "https://example.com/your-private-kit-link";

const deliveredOrders = new Set();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASS,
  },
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "alive", service: "xevenzo-auto-delivery", time: new Date().toISOString() });
});

app.post("/webhook/payment", async (req, res) => {
  try {
    const secret = req.headers["x-webhook-secret"];
    if (secret !== WEBHOOK_SECRET) {
      return res.status(401).json({ error: "Unauthorized webhook" });
    }

    const { orderId, customerEmail, customerName, amount } = req.body;
    if (!orderId || !customerEmail) {
      return res.status(400).json({ error: "orderId and customerEmail required" });
    }

    if (deliveredOrders.has(orderId)) {
      return res.status(200).json({ status: "already_delivered", orderId });
    }

    await transporter.sendMail({
      from: `"Xevenzo Digital" <${process.env.GMAIL_USER}>`,
      to: customerEmail,
      subject: "നിങ്ങളുടെ Xevenzo AI Pro Kit റെഡിയാണ്! 🚀",
      html: `
        <div style="font-family:sans-serif;line-height:1.6;color:#111;">
          <h2>നമസ്കാരം ${customerName || "Friend"},</h2>
          <p>നിങ്ങളുടെ ഓർഡർ (ID: <b>${orderId}</b> | തുക: ₹${amount || 149}) വിജയകരമായി പൂർത്തിയായി.</p>
          <p>താഴെ കാണുന്ന ബട്ടണിൽ ക്ലിക്ക് ചെയ്ത് നിങ്ങളുടെ <b>Malayalam AI & Productivity Pro Kit</b> ഇപ്പോൾ തന്നെ ആക്സസ് ചെയ്യാം:</p>
          <p><a href="${PRODUCT_DOWNLOAD_URL}" style="background:#0284c7;color:#fff;padding:12px 20px;text-decoration:none;border-radius:8px;display:inline-block;">പ്രോഡക്റ്റ് തുറക്കൂ</a></p>
          <p style="font-size:12px;color:#555;">ഈ മെയിൽ ഓട്ടോമാറ്റിക്കായി അയച്ചതാണ്. സംശയങ്ങൾക്ക് ഈ മെയിലിലേക്ക് മറുപടി നൽകുക.</p>
        </div>
      `,
    });

    deliveredOrders.add(orderId);
    console.log(`Delivered order ${orderId} to ${customerEmail}`);
    return res.status(200).json({ status: "delivered", orderId });
  } catch (err) {
    console.error("Delivery Error:", err);
    return res.status(500).json({ error: "Delivery failed" });
  }
});

app.listen(PORT, () => console.log(`Xevenzo backend running on port ${PORT}`));