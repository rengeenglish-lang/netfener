import { permanentRedirect } from "next/navigation";

/** The old "Tüm kaynaklar" overview was removed; old links land on the e-books shelf. */
export default function KaynaklarPage() {
  permanentRedirect("/kaynaklar/e-kitaplar");
}
