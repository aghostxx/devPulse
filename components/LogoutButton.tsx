"use client";

export default function LogoutButton() {
  return (
    <a
      href="/auth/logout"
      className="w-full text-center inline-block px-4 py-1.5 text-[10px] md:px-5 md:py-2.5 bg-[#f0f0f0] hover:bg-gray-200 text-gray-600 font-medium rounded-full md:text-[14px] transition-colors"
    >
      Logout
    </a>
  );
}