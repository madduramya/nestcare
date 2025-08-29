"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
  //   const { status } = useSession();
  //   if (status !== "authenticated") return null;

  return (
    <button
      onClick={() => signOut({ callbackUrl: "/family-signin" })}
      className="rounded-xl bg-neutral-900 px-4 py-2.5 text-white hover:bg-black"
    >
      Sign out
    </button>
  );
}
