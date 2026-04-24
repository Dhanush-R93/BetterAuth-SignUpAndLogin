import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db/index";
import { twoFactor } from "better-auth/plugins";
import * as schema from "@/db/schema";
import { emailOTP } from "better-auth/plugins";
import { sendVerificationMail } from "@/app/utils/sendVerificationMail";
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  appName: "My App",
  plugins: [
    twoFactor({
      otpOptions: {
        async sendOTP({ user, otp }, ctx) {
          // send otp to user
        },
      },
    }),
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        console.log("from sendverification otp called ..........");

        if (type === "sign-in") {
          const res = await sendVerificationMail(otp, email, type);
          console.log("Result from mail : ", res);
        } else if (type === "email-verification") {
          const res = await sendVerificationMail(otp, email, type);
          console.log("Result from mail : ", res);
        } else {
          // Send the OTP for password reset
        }
      },
    }),
  ],
});
