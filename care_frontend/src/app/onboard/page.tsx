// import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/continueWithGoogle/auth";
import { redirect } from "next/navigation";
import SignOutButton from "../../components/familySignInComponents/signOutButton";
import OnboardingForm from "@/components/OnBoardingForm/OnBoardingForm";
export default async function OnBoardPage() {
  // const session = await getServerSession(authOptions);
  // if (!session?.user) redirect("/family-signin");
  return (
    <div>
      <div style={{ marginLeft: "72rem" }}>
        <SignOutButton />
      </div>
      {/* <p>Hi, {session.user.name}</p>
      <img
        src={session.user.image ?? ""}
        alt=""
        className="size-16 rounded-full"
      />
      <br />
      <p className="text-center">ONBOARD</p> */}
      <div className="flex flex-col items-center justify-center min-h-screen bg-blue-50">
        <OnboardingForm />
      </div>
    </div>
  );
}