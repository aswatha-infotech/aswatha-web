import { readdirSync } from "node:fs";
import path from "node:path";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import GalleryGrid from "./GalleryGrid";

const galleryDirectory = path.join(process.cwd(), "public", "img", "SUNGAM");
const galleryImages = readdirSync(galleryDirectory)
  .filter((fileName) => /\.(jpe?g|png|webp)$/i.test(fileName))
  .sort();

export default function GalleryPage() {
  return (
    <>
      <Navigation />
      <main className="bg-slate-50 pt-[88px]">
        <section className="bg-[#10264d] px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-20 mt-[-12px]">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#ff795f]">
              Aswatha TVS · Sungam, Coimbatore
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Sungam showroom opening
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              A look back at the people and moments that made our showroom opening special.
            </p>
            <p className="mt-6 text-sm font-semibold text-white/80">
              {galleryImages.length} photos
            </p>
          </div>
        </section>

        <section
          aria-label="Sungam showroom opening photos"
          className="px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
        >
          <GalleryGrid images={galleryImages} />
        </section>
      </main>
      <Footer />
    </>
  );
}
