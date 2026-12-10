import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[900px] px-6 py-32 text-center sm:px-10">
      <div className="font-serif text-[110px] leading-none text-goldd">404</div>
      <h1 className="mt-4 font-serif text-4xl">Page not found</h1>
      <p className="mt-4 text-mute">The page you are looking for does not exist or has moved.</p>
      <Link href="/products" className="mt-8 inline-block rounded-lg bg-ink px-7 py-3.5 text-sm font-semibold text-paper transition hover:bg-gold hover:text-ink">Shop all watches</Link>
    </div>
  );
}
