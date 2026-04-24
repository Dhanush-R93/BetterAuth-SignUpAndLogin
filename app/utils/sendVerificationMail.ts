"use server";

import nodemailer from "nodemailer";

// Create transporter
function createTransporter() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // TLS
    auth: {
      user: process.env.MAIL!,
      pass: process.env.MAIL_PASSWORD!,
    },
  });
}

// Send OTP mail
export async function sendVerificationMail(otp: string, to: string,type:"sign-in" | "email-verification") {
  let purposeOfMail="";
  if(type==="sign-in")
        purposeOfMail="sign-in"
  else
       purposeOfMail="sign-Up"
  try {
    console.log("📧 Sending mail to:", to);

    const transporter = createTransporter();

    const info = await transporter.sendMail({
      from: `"Techno Soft" <${process.env.MAIL}>`,
      to: to,
      subject: `Verify Email for ${purposeOfMail}- OTP`,
      html: sendVerificationMailHTML(otp),
    });

    console.log("✅ Mail sent:", info.messageId);

    return {
      success: true,
      message: "Email sent successfully",
    };
  } catch (error) {
    console.log("❌ Mailer error:", error);

    return {
      success: false,
      message: "Failed to send email",
    };
  }
}

// HTML Template
function sendVerificationMailHTML(otp: string) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>OTP Verification</title>
</head>
<body style="font-family: Arial; background:#f5f5f5; padding:20px;">
  <div style="max-width:500px;margin:auto;background:white;padding:20px;border-radius:10px;text-align:center;">
    <h2>Email Verification</h2>
    <p>Your OTP code is:</p>

    <div style="font-size:32px;font-weight:bold;letter-spacing:6px;margin:20px 0;">
      ${otp}
    </div>

    <p>This code expires in 10 minutes.</p>
  </div>
</body>
</html>
  `;
}