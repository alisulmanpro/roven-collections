import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[900px] px-6 py-32 text-center sm:px-10">
      <div className="font-display text-[120px] leading-none font-extrabold text-goldd">404</div>
      <h1 className="mt-4 font-display text-5xl font-bold uppercase">Page not found</h1>
      <p className="mt-4 text-mute">The page you are looking for does not exist or has moved.</p>
      <Link href="/products" className="mt-8 inline-block bg-gold px-7 py-4 text-[13px] font-bold tracking-[.22em] text-ink transition hover:bg-ink hover:text-gold">SHOP ALL WATCHES</Link>
    </div>
  );
}
