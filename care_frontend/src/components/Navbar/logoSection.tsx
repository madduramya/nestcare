export default function LogoSection() {
  return (
    <div className="flex items-center gap-2">
      <img
        src="favicon.ico"
        alt="CareConnect Logo"
        className="w-10 h-10 sm:w-12 sm:h-12"
      />
      <div className="hidden sm:block">
        {/* Tailwind CSS doesn’t have an xs: breakpoint by default.*/}
        <h1 className="text-lg sm:text-xl font-semibold">CareConnect</h1>
        <p className="text-sm sm:text-md text-gray-500">Accessible & Secure</p>
      </div>
    </div>
  );
}
