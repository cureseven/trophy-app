import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getMyMascotSettings, getMyJarShape } from "@/lib/actions/account";
import { MascotCustomizer } from "@/components/MascotCustomizer";
import { JarShapePicker } from "@/components/JarShapePicker";

export default async function CustomizePage() {
  const [settings, jarShape] = await Promise.all([getMyMascotSettings(), getMyJarShape()]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8 space-y-10">
      <div>
        <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
          <ArrowLeft size={16} /> 設定に戻る
        </Link>
        <h1 className="text-2xl font-extrabold text-foreground mb-6">トロフィーをカスタマイズ</h1>
        <MascotCustomizer initialColor={settings.mascotColor} initialExpression={settings.mascotExpression} />
      </div>

      <JarShapePicker initialShape={jarShape} />
    </main>
  );
}
