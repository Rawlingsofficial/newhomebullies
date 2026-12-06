import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSiteData } from "@/lib/data";
import { phoneHref } from "@/lib/format";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getSiteData();
  return (
    <>
      <SiteHeader phone={settings.phone} phoneHref={phoneHref(settings.phone)} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </>
  );
}
