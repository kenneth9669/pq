import Link from "next/link";
import { HomeDraftActions } from "@/components/home/home-draft-actions";
import { QuickCreateLauncher } from "@/components/home/quick-create-launcher";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fff8f8] text-[#654c55]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#f9dce7] opacity-60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#f5dce8] opacity-60 blur-3xl" />

      <nav className="relative z-10 flex items-center justify-between px-8 py-6 md:px-16">
        <h2 className="font-serif text-2xl tracking-wide">
          PRETTY <span className="text-[#d98ba9]">♡</span>
        </h2>
        <span className="text-xs tracking-[0.25em] text-[#b58b9b]">
          YOUR LITTLE PHOTO BOOTH
        </span>
      </nav>

      <section className="relative z-10 mx-auto flex min-h-[80vh] max-w-6xl flex-col items-center justify-center gap-12 px-6 py-16 md:flex-row">
        <div className="flex-1 text-center md:text-left">
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.35em] text-[#c18b9f]">
            A little place for pretty memories
          </p>

          <h1 className="font-serif text-6xl leading-[1.1] tracking-tight md:text-8xl">
            Capture your
            <br />
            <span className="italic text-[#d58ba5]">pretty</span> moments.
          </h1>

          <p className="mx-auto mt-7 max-w-md text-sm leading-7 text-[#987b85] md:mx-0 md:text-base">
            Take cute pictures, create beautiful photo strips,
            decorate with lovely stickers, and keep your
            favorite memories forever.
          </p>

          <Link
            href="/camera"
            className="mt-9 inline-block rounded-full bg-[#d994ad] px-10 py-4 text-sm font-medium tracking-wide text-white shadow-lg shadow-[#e8c4d1]/50 transition-all duration-300 hover:-translate-y-1 hover:bg-[#c77d99] hover:shadow-xl"
          >
            Start photo booth  ♡
          </Link>

          <HomeDraftActions />

          <QuickCreateLauncher />

          <p className="mt-5 text-xs tracking-wide text-[#bd9da9]">
            no account needed · just you and your memories
          </p>
        </div>

        {/* Photo booth preview */}
        <div className="relative flex flex-1 items-center justify-center">
          <div className="absolute left-8 top-5 rotate-[-15deg] text-4xl text-[#d994ad]">
            ♡
          </div>
          <div className="absolute bottom-10 right-5 rotate-12 text-3xl">
            🎀
          </div>

          <div className="w-64 rotate-3 rounded-sm bg-white p-4 pb-8 shadow-2xl shadow-[#cdaab7]/30 transition-transform duration-500 hover:rotate-0 md:w-72">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex aspect-[4/5] items-center justify-center bg-[#f8dce6] text-4xl">
                🌷
              </div>
              <div className="flex aspect-[4/5] items-center justify-center bg-[#f5e5e8] text-4xl">
                🧸
              </div>
              <div className="flex aspect-[4/5] items-center justify-center bg-[#f5e5e8] text-4xl">
                🎀
              </div>
              <div className="flex aspect-[4/5] items-center justify-center bg-[#f8dce6] text-4xl">
                💗
              </div>
            </div>

            <p className="mt-5 text-center font-serif text-lg italic text-[#b77f94]">
              PRETTY ♡
            </p>
          </div>
        </div>
      </section>

      <footer className="relative z-10 pb-7 text-center text-xs tracking-widest text-[#c2a2ae]">
        MADE WITH LOVE ♡
      </footer>
    </main>
  );
}
