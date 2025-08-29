import ProgressBar from "../../../components/AccessibleComponents/ProgressBar";
import StepHeader from "../../../components/AccessibleComponents/StepHeader";
import { StepNav } from "../../../components/AccessibleComponents/StepNav";
import SpeechControls from "../../../components/AccessibleComponents/speechControls";

export default function Welcome() {
  return (
    <>
      <StepHeader title="Accessible Sign-In" />
      <ProgressBar />
      <div className="p-6">
        <div className="text-center space-y-3">
          <h2 className="text-2xl font-semibold">Welcome!</h2>
          <p className="mx-auto max-w-xl text-sm text-slate-600">
            I will help you sign in step by step. This is easy and safe. I will
            speak every instruction clearly.
          </p>
          <div className="mt-6 flex justify-center">
            <StepNav nextHref="/accessible/email" nextLabel="Start Sign In" />
          </div>
        </div>
        <hr className="my-6" />
        <SpeechControls />
        <hr className="my-6" />
        <div className="text-center">
          <button className="rounded-lg border px-4 py-2 text-sm">
            Get Support
          </button>
        </div>
      </div>
    </>
  );
}
