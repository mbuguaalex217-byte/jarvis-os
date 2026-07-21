import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Sidebar } from "@/components/modules/Sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard?denied=1");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar role={session.user.role} />
      <main className="flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}
