import RegistrationForm from "../../../components/RegistrationComponents/registrationForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export default function RegisterPage() {
  return (
    <main className="min-h-[100svh] bg-slate-50 flex items-center justify-center p-4">
      <section className="w-full max-w-xl rounded-2xl bg-white shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between text-sm text-slate-500">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back
          </Link>
          <p className="text-blue-600 hover:underline">Registration</p>
        </div>
        <h1 className="text-center text-2xl font-semibold">Create Account</h1>
        <div className="mt-6">
          <RegistrationForm />
        </div>
      </section>
    </main>
  );
}
