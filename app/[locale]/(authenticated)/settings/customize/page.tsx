import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { getMyMascotSettings, getMyJarShape } from "@/lib/actions/account";
import { MascotCustomizer } from "@/components/MascotCustomizer";
import { JarShapePicker } from "@/components/JarShapePicker";

export default async function CustomizePage() {
  const [settings, jarShape, tCommon, tCustomize] = await Promise.all([
    getMyMascotSettings(),
    getMyJarShape(),
    getTranslations("common"),
    getTranslations("customize"),
  ]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8 space-y-10">
      <div>
        <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
          <ArrowLeft size={16} /> {tCommon("backToSettings")}
        </Link>
        <h1 className="text-2xl font-extrabold text-foreground mb-6">{tCustomize("title")}</h1>
        <MascotCustomizer initialColor={settings.mascotColor} initialExpression={settings.mascotExpression} />
      </div>

      <JarShapePicker initialShape={jarShape} />
    </main>
  );
}
