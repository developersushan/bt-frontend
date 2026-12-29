import { BannerCarousel } from "./_home/BannerCarousel";
import { BottomBannerHeader } from "./_home/BottomBannerHeader";
import TopBannerHeader from "./_home/TopBannerHeader";
import AllCategory from "./_home/AllCategory";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { getAllGames } from "@/services/games.service";
import AnnouncementModal from "./_home/AnnouncementModal";
import { NavbarActionButtons } from "@/components/shared/navbar/NavbarActionButtons";
import { getUserInfo } from "@/services/auth.service";
import { getUserBanners } from "@/services/banner.service";
import { unwrapActionResult } from "@/lib/action-result";

const CommonHomePage = async () => {
  const userInfo = await getUserInfo();
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["games"],
    queryFn: async () => unwrapActionResult(await getAllGames()),
  });
  await queryClient.prefetchQuery({
    queryKey: ["banners"],
    queryFn: async () => unwrapActionResult(await getUserBanners()),
    staleTime: 60 * 1000,
  });

  return (
    <div className="container xl:mt-28 mt-8">
      <AnnouncementModal />
      {/* <TopBannerHeader /> */}
      <HydrationBoundary state={dehydrate(queryClient)}>
        <div className="rounded-xl ">
          <BannerCarousel />
        </div>
      </HydrationBoundary>
      {userInfo?.user?.id && (
        <div className="md:hidden block mt-4">
          <NavbarActionButtons className="md:block hidden" />
        </div>
      )}

      <BottomBannerHeader />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <AllCategory />
      </HydrationBoundary>
    </div>
  );
};

export default CommonHomePage;
