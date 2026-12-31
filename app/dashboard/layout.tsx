import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Link href="/study" className="fixed bottom-20 right-4 z-50 rounded-full bg-[#138e83] px-4 py-3 text-sm font-bold text-white shadow-lg">Study hub</Link>
    </>
  );
}
