import { permanentRedirect } from "next/navigation";

/** The Cambridge library moved to /esol (level cards) and /esol/<level> (that level's tests). */
export default function CambridgeLibraryPage() {
  permanentRedirect("/esol");
}
