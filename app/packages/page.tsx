import { permanentRedirect } from "next/navigation";

/** The package listing (/packages, /packages?exam=…) was removed; old links land on the membership plans. */
export default function PackagesPage() {
  permanentRedirect("/planlar");
}
