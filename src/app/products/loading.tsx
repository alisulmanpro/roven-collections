import { ProductGridSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10">
      <div className="skel h-4 w-40" />
      <div className="skel mt-6 h-16 w-2/3" />
      <div className="mt-10"><ProductGridSkeleton /></div>
    </div>
  );
}
