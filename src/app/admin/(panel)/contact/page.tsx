import { SettingsForm } from "@/components/admin/forms";
import { Card } from "@/components/admin/fields";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getSiteDataFresh } from "@/lib/data";

export default async function AdminContact() {
  await requireAdmin();
  const { settings } = await getSiteDataFresh();
  return (
    <div>
      <PageHead title="Contact info" subtitle="The phone number and location shown across the website." />
      <Card>
        <SettingsForm settings={settings} />
      </Card>
    </div>
  );
}
