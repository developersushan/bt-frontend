import { redirect } from "next/navigation";
import AdminSidebar from "@/components/modules/admin/AdminSidebar";
import Header from "@/components/modules/admin/Header";
import { UserProvider } from "@/providers/UserProvider";
import { getAuthState } from "@/lib/auth-session";
import { UserRole } from "@/lib/enum";

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  // Second line of defence behind src/proxy.ts: never render admin UI for
  // a visitor the backend does not confirm as admin or super-admin.
  const { user, sessionEnded } = await getAuthState();

  if (!user) {
    redirect(
      sessionEnded ? `/?auth=login&session=${sessionEnded}` : "/?auth=login",
    );
  }

  const isAdmin =
    user.roles.includes(UserRole.ADMIN) ||
    user.roles.includes(UserRole.SUPER_ADMIN);
  if (!isAdmin) {
    redirect("/");
  }

  const userInfo = { user };
  return (
    <div className="h-screen bg-[#0B1120] text-gray-300 font-sans flex flex-col overflow-hidden">
      <UserProvider userInfo={userInfo}>
        <Header />
      </UserProvider>

      <div className="flex flex-1 overflow-hidden">
        <AdminSidebar />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 h-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
