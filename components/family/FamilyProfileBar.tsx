import Link from "next/link";
import { switchProfileAction } from "@/app/actions/family";
import { FAMILY_HOME } from "@/lib/family";

/** Shown on every page while the owner is inside a family member's profile. */
export function FamilyProfileBar({ memberName, ownerId, ownerName }: { memberName: string; ownerId: string; ownerName: string }) {
  return (
    <div className="border-t border-amber-200 bg-amber-50 text-amber-900">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-sm sm:px-6 lg:px-8">
        <p><b>{memberName}</b> profilindesin · <Link href={FAMILY_HOME} className="underline">Aile üyeleri</Link></p>
        <form action={switchProfileAction.bind(null, ownerId)}>
          <button type="submit" className="font-bold underline">Ana hesaba dön ({ownerName})</button>
        </form>
      </div>
    </div>
  );
}
