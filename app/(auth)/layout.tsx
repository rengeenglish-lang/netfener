import Image from 'next/image';
import { Logo } from '@/components/brand/Logo';
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return <main className="auth-frame">
    <aside className="auth-story auth-photo-story">
      <Image src="/images/auth/auth-welcome.webp" alt={L("Yeşil tonlarında giyinmiş, gülümseyerek karşılayan bir kadın ve bir erkek", "A smiling woman and man dressed in shades of green, welcoming you")} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[center_34%]"/>
      <div className="absolute inset-0 bg-gradient-to-t from-[#083c31]/95 via-transparent to-[#083c31]/15"/>
      <div className="relative z-10"><Logo size={40} tone="dark"/></div>
      <div className="relative z-10 mt-auto"><h2>{L("Hedefin belli.", "Your goal is set.")}<br/>{L("Sıradaki adımın burada.", "Your next step is here.")}</h2><p className="mt-4 hidden text-sm leading-6 text-emerald-50 md:block">{L("Kaynaklarını, derslerini ve ilerlemeni tek bir yerde takip et.", "Follow your resources, lessons and progress in one place.")}</p></div>
    </aside>
    <div className="auth-form-panel flex flex-col justify-center">{children}</div>
  </main>;
}
