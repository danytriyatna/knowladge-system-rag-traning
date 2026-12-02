"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { withInsightBasePath } from "@/lib/base-path";
import { usePublicPortalUrls } from "@/lib/public-config";

export default function LoginPage() {
  const router = useRouter();
  const { ojsPublicUrl, mqcPublicUrl } = usePublicPortalUrls();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formEvent: React.FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setLoading(true);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      toast.error("Email dan kata sandi wajib diisi");
      setLoading(false);
      return;
    }

    try {
      const result = await signIn("credentials", {
        email: trimmedEmail,
        password,
        redirect: false,
      });
      if (!result || result.error || !result.ok) {
        toast.error("Email atau kata sandi salah");
        return;
      }
      toast.success("Berhasil masuk. Mengalihkan ke beranda JP-Insight...");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal masuk");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col puskim-canvas text-foreground">
      <div className="h-1.5 w-full border-b border-[#EAB308]/75 bg-gradient-to-r from-[#0B2347] via-[#123B72] to-[#081A36]" />

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="fresh-card grid w-full max-w-4xl overflow-hidden rounded-3xl md:grid-cols-12">
          {/* Kolom Kiri: Branding & Profil JP-Insight */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#0E3161] via-[#123B72] to-[#081A36] p-8 text-white md:col-span-5 sm:p-10">
            <div>
              <div className="flex items-center gap-3">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-md">
                  <Image
                    src={withInsightBasePath("/logo-pu.png")}
                    alt="Logo PU"
                    width={44}
                    height={44}
                    className="object-contain"
                    priority
                  />
                </div>
                <Badge variant="gold" className="text-[10px] uppercase tracking-wider">
                  Knowledge &amp; Riset
                </Badge>
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-widest text-blue-200/80">
                Ekosistem Jurnal Permukiman
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white">
                JP-Insight
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blue-100/90">
                Sistem referensi ilmiah, analisis peraturan dirujuk, celah riset, dan asistensi
                kajian berbasis arsip terbit Jurnal Permukiman.
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-blue-100/90">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" aria-hidden="true" />
                  <span>Referensi artikel terbit OJS</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" aria-hidden="true" />
                  <span>Penelusuran regulasi &amp; SNI PU</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" aria-hidden="true" />
                  <span>Analisis celah riset ilmiah</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-white/20 pt-4 text-xs text-white/80">
              <p className="font-semibold text-white">
                Direktorat Bina Teknik Bangunan Gedung dan Penyehatan Lingkungan
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <a
                  href={ojsPublicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                >
                  Portal OJS ↗
                </a>
                <a
                  href={mqcPublicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                >
                  MQC Assistant ↗
                </a>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Form Masuk dengan Komponen Shadcn UI */}
          <div className="flex flex-col justify-center bg-white p-8 md:col-span-7 sm:p-10">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-1.5 rounded-full bg-gradient-to-b from-[#123B72] to-[#EAB308]" aria-hidden="true" />
                  <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                    Masuk ke JP-Insight
                  </h1>
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  Gunakan akun redaksi atau peneliti unit terdaftar.
                </p>
              </div>
              <Image
                src={withInsightBasePath("/kemenpu_pill_clean.png")}
                alt="Kementerian PU"
                width={116}
                height={28}
                className="hidden h-7 w-auto object-contain sm:block"
              />
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-stone-600">Email</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@pu.go.id"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-stone-600">Kata Sandi</label>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 rounded-xl"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="mt-2 h-11 w-full rounded-xl text-sm font-bold shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  "Masuk"
                )}
              </Button>
            </form>
            <p className="mt-4 text-center text-xs text-stone-400">
              Belum punya akun? Hubungi admin sekretariat jurnal untuk dibuatkan akses.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
