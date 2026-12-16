import "server-only";
import { db } from "@/lib/db";
import { getProduct } from "./admin-catalog";
import type { SessionUser } from "./auth";

export type ProductListRow = {
  id: number;
  name: string;
  gender: string;
  category: string | null;
  price: number | null;
  oldPrice: number | null;
  stock: number;
  active: boolean;
  image: string | null;
};

/** Every product, hidden ones too. The catalogue is small, so the screen searches and sorts in the browser. */
export async function getProductList(): Promise<ProductListRow[]> {
  const rows = await db().product.findMany({
    orderBy: { id: "asc" },
    take: 500,
    include: {
      category: { select: { name: true } },
      colours: { select: { stock: true } },
      images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }], take: 1, select: { url: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    gender: r.gender,
    category: r.category?.name ?? null,
    price: r.price,
    oldPrice: r.oldPrice,
    stock: r.colours.reduce((a, c) => a + c.stock, 0),
    active: r.active,
    image: r.images[0]?.url ?? null,
  }));
}

export const getCategoryOptions = () =>
  db().category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } });

export type ProductEditData = Awaited<ReturnType<typeof getProduct>>;
export { getProduct };

export type { SessionUser };
