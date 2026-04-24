"use client"
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
export default function Home() {
  const router=useRouter();
  useEffect(() => {
    // This runs after the render is complete
    router.push("/auth/login");
  }, [router]);

  // Return a fragment or a loading spinner while redirecting
  return null;
  
}
