import { ProductGridSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-16 sm:px-10">
      <div className="skel h-[440px] w-full" />
      <div className="mt-14"><ProductGridSkeleton count={4} /></div>
    </div>
  );
}
