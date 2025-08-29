"use client";

import { FcGoogle } from "react-icons/fc";
import { Apple } from "lucide-react";
//import { signIn } from "next-auth/react";

export default function OAuthButtons() {
  // const handleGoogle = () => {
  //   window.location.href = "/api/auth/signin/google";
  //   //window.location.href (browser‑only API)
  // };

  const handleApple = () => {
    // window.location.href = "/api/auth/signin/apple";
    //Setting it to a new string navigates the browser to that URL
    //It navigates to /api/auth/signin/apple.
    // This path is where your backend (or Next.js API route) will start the Apple OAuth flow.
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: "/onboard" })}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm shadow-sm hover:bg-gray-50"
      >
        <span className="[&>svg]:-ml-1 [&>svg]:size-5">
          <FcGoogle />
        </span>
        Continue with Google
      </button>

      <button
        type="button"
        onClick={handleApple}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm shadow-sm hover:bg-gray-50"
      >
        <Apple className="size-5" />
        Continue with Apple
      </button>
    </div>
  );
}

// Flow after clicking the button
// Button click → handleApple runs.
// window.location.href changes → browser loads /api/auth/signin/apple.
// Your API route at /api/auth/signin/apple:
// Builds an Apple OAuth URL.
// Sends an HTTP redirect to Apple’s login page.
// User signs in with Apple.
// Apple redirects back to your site with a token/code.
// Your backend exchanges that for a user session.
