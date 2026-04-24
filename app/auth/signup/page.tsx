"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Mail, Loader2, User, Lock, CheckCircle2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
const signupSchema = z
  .object({
    name: z.string().min(2, "Name is too short"),
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type SignupValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
  });
  const router = useRouter();
  const onSubmit = async (user: SignupValues) => {
    console.log("Creating account...", user);

    try {
      const { data, error } = await authClient.signUp.email({
        email: user.email,
        password: user.password,
        name: user.name,
      });
      if (error) {
        console.log("Error occurred during signUp : ", error);
        toast.error(error.message, {
          position: "top-center",
          style: {
            color: "red",
          },
        });
        return;
      }
      console.log("---SignUp result : ", data);
      router.push(`/auth/verify-otp?email=${encodeURIComponent(user.email)}&type=email-verification`);
    } catch (error) {
      console.log("Server Error occurred during sign up : ", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Header Section */}
        <div className="px-8 pt-8 pb-6 text-center">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Get Started
          </h1>
          <p className="text-slate-500 mt-2">
            Create your account to start managing your data
          </p>
        </div>

        <div className="px-8 pb-8">
          {/* Social Logins */}
          <div className="grid  gap-4 mb-6">
            <button className="flex items-center justify-center gap-2 border border-slate-200 py-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 font-medium text-slate-700">
              <Mail className="text-red-500" size={18} /> Google
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 text-slate-400 font-medium">
                Or email signup
              </span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Name Field */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700 ml-1">
                Full Name
              </label>
              <div className="relative">
                <User
                  className="absolute left-3 top-3 text-slate-400"
                  size={18}
                />
                <input
                  {...register("name")}
                  placeholder="Dhanush"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl outline-none transition-all ${
                    errors.name
                      ? "border-red-400 ring-2 ring-red-50"
                      : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  }`}
                />
              </div>
              {errors.name && (
                <p className="text-red-500 text-xs mt-1 ml-1 font-medium">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700 ml-1">
                Email Address
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="example@gmail.com"
                className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl outline-none transition-all ${
                  errors.email
                    ? "border-red-400 ring-2 ring-red-50"
                    : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                }`}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1 ml-1 font-medium">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Passwords Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  Password
                </label>
                <input
                  {...register("password")}
                  type="password"
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl outline-none transition-all ${
                    errors.password
                      ? "border-red-400 ring-2 ring-red-50"
                      : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  }`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  Confirm
                </label>
                <input
                  {...register("confirmPassword")}
                  type="password"
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl outline-none transition-all ${
                    errors.confirmPassword
                      ? "border-red-400 ring-2 ring-red-50"
                      : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  }`}
                />
              </div>
            </div>
            {(errors.password || errors.confirmPassword) && (
              <p className="text-red-500 text-xs font-medium ml-1">
                {errors.password?.message || errors.confirmPassword?.message}
              </p>
            )}

            {/* Submit Button */}
            <button
              disabled={isSubmitting}
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <CheckCircle2 size={20} />
              )}
              {isSubmitting ? "Processing..." : "Create Account"}
            </button>
          </form>
        </div>

        <div className="bg-slate-50 px-8 py-4 text-center border-t border-slate-100">
          <p className="text-sm text-slate-600">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-blue-600 font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
