import FloatingSupport from "@/components/shared/FloatingSupport";
import { Footer } from "@/components/shared/footer/Footer";
import BottomNavbar from "@/components/shared/navbar/MobileBottomNavbar";
import Navbar from "@/components/shared/navbar/Navbar";
import { SessionEndedNotice } from "@/components/shared/SessionWatcher";
import { getAuthState } from "@/lib/auth-session";
import { UserProvider } from "@/providers/UserProvider";
import { FeaturedGamesModalTrigger } from "./_home/FeaturedGamesModalTrigger";
import TopBannerHeader from "./_home/TopBannerHeader";

const CommonLayout = async ({ children }: { children: React.ReactNode }) => {
  const { user, sessionEnded } = await getAuthState();
  const userData = user ? { user } : null;
  return (
    <div>
      {sessionEnded && <SessionEndedNotice reason={sessionEnded} />}
      <div className="sticky top-0 z-50">
        <Navbar userData={userData} />
      </div>
      <div className="xl:hidden container">
        <TopBannerHeader />
      </div>
      <UserProvider userInfo={userData?.user}>{children}</UserProvider>
      <FloatingSupport />
      <Footer />
      <FeaturedGamesModalTrigger isLoggedIn={Boolean(userData?.user)} />
      <BottomNavbar />
    </div>
  );
};

export default CommonLayout;
