export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skel h-[190px] rounded-[22px] sm:h-[280px]" />
      <div className="space-y-2.5 pt-3.5">
        <div className="skel h-6 w-2/3" />
        <div className="skel h-4 w-1/3" />
        <div className="skel mt-3 h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading watches" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

export function ProductPageSkeleton() {
  return (
    <div role="status" aria-label="Loading product" className="mx-auto flex max-w-[1280px] flex-wrap gap-14 px-6 pt-10 sm:px-10">
      <div className="min-w-0 flex-[1_1_520px]">
        <div className="skel h-[620px] rounded-2xl" />
        <div className="mt-3 grid grid-cols-4 gap-3">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skel h-[110px] rounded-lg" />)}</div>
      </div>
      <div className="min-w-0 flex-[1_1_440px] space-y-5">
        <div className="skel h-4 w-40" />
        <div className="skel h-16 w-3/4" />
        <div className="skel h-10 w-48" />
        <div className="skel h-12 w-full" />
        <div className="skel h-64 w-full" />
      </div>
    </div>
  );
}
