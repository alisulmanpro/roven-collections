import Image from "next/image";
import type { Product } from "@/lib/schemas";
import { Watch } from "./watch";

type Props = {
  product: Product;
  /** Width of the drawing in px when no photo exists. */
  drawingWidth?: number;
  priority?: boolean;
  sizes?: string;
};

/**
 * Shows the real photo (next/image: resized, AVIF/WebP, lazy, with a shimmer
 * placeholder) when `product.image` is set, otherwise the watch drawing.
 */
export function ProductImage({ product, drawingWidth = 180, priority = false, sizes = "(min-width: 1024px) 25vw, 50vw" }: Props) {
  if (product.image) {
    return (
      <div className="skel relative h-full w-full">
        <Image src={product.image} alt={`${product.name} watch`} fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
      </div>
    );
  }
  return (
    <div className="flex h-full w-full -rotate-[8deg] items-center justify-center transition-transform duration-700 ease-out group-hover:-rotate-2 group-hover:scale-110">
      <Watch look={product.look} label={`${product.name} watch`} className="block h-auto" style={{ width: drawingWidth }} />
    </div>
  );
}
