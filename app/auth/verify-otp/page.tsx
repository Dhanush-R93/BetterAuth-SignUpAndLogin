"use client";

import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2, ArrowLeft, ShieldCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import z from "zod";

export default function VerifyOTP() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const typeSchema = z.enum(["sign-in", "email-verification"]);
  const type = typeSchema.parse(searchParams.get("type"));
  const { handleSubmit, setValue, watch } = useForm({
    defaultValues: { otp: ["", "", "", "", "", ""] },
  });
  useEffect(() => {
    sendVerificationOTP(email, type);
  }, []);
  const otpValues = watch("otp");

  const handleChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return; // Only allow numbers

    const newOtp = [...otpValues];
    newOtp[index] = value.substring(value.length - 1);
    setValue("otp", newOtp);

    // Move to next input if value is entered
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const pasteData = e.clipboardData.getData("text").slice(0, 6).split("");
    if (pasteData.length === 6) {
      setValue("otp", pasteData);
      inputRefs.current[5]?.focus();
    }
  };

  const onSubmit = async () => {
    const fullOtp = otpValues.join("");
    if (fullOtp.length < 6) return;

    setIsSubmitting(true);
    console.log("Verifying OTP:", fullOtp);

    try {
      const { data, error } = await authClient.emailOtp.verifyEmail({
        email: email,
        otp: fullOtp,
      });
      if (error) {
        console.log("Error : ", error);
        toast.error(error.message, {
          position: "top-center",
          style: { color: "red" },
        });
        setIsSubmitting(false);
        return;
      }
      toast.success("Successfully email verified", { position: "top-center" });
      router.push("/auth/login");
      console.log("After verification OTP : ", data);
    } catch (error) {
      console.log("Error from verify - otp page");
    }

    setIsSubmitting(false);
  };
  const resendOTP = async () => {
    setValue("otp", ["", "", "", "", "", ""]);
    toast("OTP Resended to registered mailID", { position: "top-center" });
    await sendVerificationOTP(email, type);
  };
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        {/* Icon & Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="text-blue-600" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Verify your email
          </h1>
          <p className="text-slate-500 mt-2">
            We have sent a 6-digit code to <br />
            <span className="font-semibold text-slate-700">{email}</span>
          </p>
        </div>

        {/* OTP Inputs */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="flex justify-between gap-2" onPaste={onPaste}>
            {otpValues.map((_, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={otpValues[index]}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
              />
            ))}
          </div>

          <button
            disabled={isSubmitting || otpValues.join("").length < 6}
            className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              "Verify Account"
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center space-y-4">
          <p className="text-sm text-slate-600">
            Didnot receive the code?{" "}
            <button
              className="text-blue-600 font-bold hover:underline"
              onClick={resendOTP}
            >
              Resend OTP
            </button>
          </p>
          <button
            onClick={() => router.push("/auth/signup")}
            className="flex items-center justify-center gap-2 text-slate-500 text-sm font-medium hover:text-slate-800 transition-colors mx-auto"
          >
            <ArrowLeft size={16} /> Back to signup
          </button>
        </div>
      </div>
    </div>
  );
}
async function sendVerificationOTP(
  email: string,
  type: "sign-in" | "email-verification",
) {
  try {
    const { data, error } = await authClient.emailOtp.sendVerificationOtp({
      email: email, // required
      type: type, // required
    });
    if (error) {
      console.log("Error from server : ", error);
      toast.error(error.message, {
        position: "top-center",
        style: {
          color: "red",
        },
      });
      return;
    }
    console.log("Data : ", data);
  } catch (error) {
    console.log("Error : ", error);
  }
}
