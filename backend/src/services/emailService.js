
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmail({ to, subject, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("Email skipped: SMTP credentials are not configured.");
    return;
  }

  try {
    const result = await transporter.sendMail({
      from: `"ShopGenius AI" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log("Email sent:", result.messageId);
  } catch (error) {
    // Email failure must not cancel an order or payment.
    console.error("Email sending failed:", error.message);
  }
}

export async function sendOrderConfirmationEmail(order) {
  const address = order.shippingAddress;

  const itemsHtml = order.items
    .map(
      (item) => `
        <tr>
          <td>${item.name}</td>
          <td>${item.quantity}</td>
          <td>₹${item.price * item.quantity}</td>
        </tr>
      `
    )
    .join("");

  await sendEmail({
    to: order.userEmail,
    subject: `Order Confirmation - ${order._id}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:650px;margin:auto">
        <h2 style="color:#2563eb">ShopGenius AI</h2>
        <h3>Thank you for your order!</h3>

        <p>Hello ${address.fullName},</p>
        <p>Your order has been successfully placed.</p>

        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Payment method:</strong> ${order.paymentMethod}</p>
        <p><strong>Payment status:</strong> ${order.paymentStatus}</p>

        <table border="1" cellpadding="10" cellspacing="0"
          style="border-collapse:collapse;width:100%">
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <h3>Total: ₹${order.totalAmount}</h3>

        <p><strong>Delivery address:</strong><br/>
          ${address.addressLine}, ${address.city},
          ${address.state} - ${address.postalCode},
          ${address.country}
        </p>

        <p>Thank you for shopping with us!</p>
        <p>ShopGenius AI Team</p>
      </div>
    `,
  });
}

export async function sendPaymentSuccessEmail(order) {
  await sendEmail({
    to: order.userEmail,
    subject: `Payment Successful - ${order._id}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:650px;margin:auto">
        <h2 style="color:#2563eb">ShopGenius AI</h2>
        <h3>Payment Successful!</h3>
        <p>Hello ${order.shippingAddress.fullName},</p>
        <p>Your payment has been verified successfully.</p>
        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Payment ID:</strong> ${order.razorpayPaymentId}</p>
        <h3>Amount Paid: ₹${order.totalAmount}</h3>
        <p>Thank you for shopping with ShopGenius AI!</p>
      </div>
    `,
  });
}
