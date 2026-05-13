import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import MainPanel from "@/containers/editor/panels/MainPanel";
import SideNav from "@/containers/editor/sidenav";
import { PricingOverlay } from "@/containers/pricing";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Home" });
  return { title: t("Editor") };
}

export default async function Page() {
  return (
    <main className="h-screen w-screen">
      <TooltipProvider delayDuration={0}>
        <div className="flex h-full w-full">
          <SideNav />
          <Separator orientation="vertical" />
          <MainPanel />
          <PricingOverlay />
        </div>
      </TooltipProvider>
    </main>
  );
}
