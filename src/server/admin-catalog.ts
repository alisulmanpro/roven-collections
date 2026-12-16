import "server-only";
import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { audit } from "./audit";
import { ApiError, err } from "./api/errors";
import { refresh } from "./catalog";
import { createUploadUrl, IMAGE_TYPES, objectExists, publicUrl, removeObjects } from "./storage";
import type { SessionUser } from "./auth";

const MAX_IMAGES = 8;

/** A unique-constraint error from the database, as a friendly 409. */
export async function orConflict<T>(run: () => Promise<T>, message: string, code = "already_exists"): Promise<T> {
  try {
    return await run();
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw err.conflict(message, code);
    throw e;
  }
}

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

// ---- Products -----------------------------------------------------------------------

const include = {
  images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
  colours: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
} satisfies Prisma.ProductInclude;

type Row = Prisma.ProductGetPayload<{ include: typeof include }>;

/** Cost price is business data: the seo role never sees it. */
function view(r: Row, user: SessionUser) {
  const { costPrice, images, colours, ...rest } = r;
  return {
    ...rest,
    ...(user.role === "admin" && { costPrice }),
    images: images.map((i) => ({ id: i.id, url: i.url, alt: i.alt, sortOrder: i.sortOrder })),
    colours: colours.map((c) => ({ id: c.id, name: c.name, hex: c.hex, stock: c.stock, sortOrder: c.sortOrder })),
  };
}

export async function listProducts(
  f: { q?: string; active: "true" | "false" | "all"; gender?: string; limit: number; afterId?: number },
  user: SessionUser,
) {
  const and: Prisma.ProductWhereInput[] = [];
  if (f.active !== "all") and.push({ active: f.active === "true" });
  if (f.gender) and.push({ gender: f.gender });
  const q = f.q?.trim();
  if (q) and.push({ OR: [{ name: { contains: q, mode: "insensitive" } }, { slug: { contains: q.toLowerCase() } }, { no: { contains: q } }] });
  if (f.afterId) and.push({ id: { gt: f.afterId } });
  const rows = await db().product.findMany({ where: { AND: and }, include, orderBy: { id: "asc" }, take: f.limit + 1 });
  const page = rows.slice(0, f.limit);
  return { items: page.map((r) => view(r, user)), nextId: rows.length > f.limit ? page[page.length - 1].id : null };
}

export async function getProduct(id: number, user: SessionUser) {
  const r = await db().product.findUnique({ where: { id }, include });
  if (!r) throw err.notFound("Product not found.");
  return view(r, user);
}

export type NewProduct = {
  name: string; kind: string; gender: string; slug?: string; no?: string;
  price?: number | null; oldPrice?: number | null; costPrice?: number | null;
  description?: string | null; tag?: string | null; active?: boolean;
  look?: { accent: string; dial: string; ink: string }; categoryId?: number | null;
  seoTitle?: string | null; seoDescription?: string | null;
};

export async function createProduct(input: NewProduct, user: SessionUser) {
  const slug = input.slug ?? slugify(input.name);
  if (!slug) throw err.badRequest("The name needs letters or numbers to make a web address.");
  let no = input.no;
  if (!no) {
    const all = await db().product.findMany({ select: { no: true } });
    const top = Math.max(0, ...all.map((p) => parseInt(p.no, 10) || 0));
    no = String(top + 1).padStart(2, "0");
  }
  if (input.categoryId) {
    if (!(await db().category.findUnique({ where: { id: input.categoryId } }))) throw err.badRequest("That category does not exist.");
  }
  const { slug: _s, no: _n, look, ...rest } = input;
  void _s; void _n;
  const created = await orConflict(
    () =>
      db().product.create({
        data: { ...rest, slug, no, look: look ?? { accent: "#d9b36c", dial: "#141414", ink: "#f4f1ea" } },
        include,
      }),
    "A product with this web address already exists.",
    "slug_taken",
  );
  await audit({ userId: user.id, action: "product.create", tableName: "products", rowId: created.id, after: { slug: created.slug } });
  refresh("products");
  return view(created, user);
}

export type ProductPatch = Partial<Omit<NewProduct, "slug">>;
export const SEO_FIELDS = ["seoTitle", "seoDescription"] as const;

export async function updateProduct(id: number, patch: ProductPatch, user: SessionUser) {
  const cur = await db().product.findUnique({ where: { id }, select: { id: true } });
  if (!cur) throw err.notFound("Product not found.");
  if (patch.categoryId) {
    if (!(await db().category.findUnique({ where: { id: patch.categoryId } }))) throw err.badRequest("That category does not exist.");
  }
  const updated = await db().product.update({ where: { id }, data: patch, include });
  await audit({ userId: user.id, action: "product.update", tableName: "products", rowId: id, after: { fields: Object.keys(patch) } });
  refresh("products");
  return view(updated, user);
}

/** Never-ordered products are removed for good. Ordered ones are only hidden, so old orders keep their link. */
export async function deleteProduct(id: number, user: SessionUser): Promise<{ deleted: boolean; hidden: boolean }> {
  const p = await db().product.findUnique({ where: { id }, include: { images: true, _count: { select: { orderItems: true } } } });
  if (!p) throw err.notFound("Product not found.");
  if (p._count.orderItems > 0) {
    await db().product.update({ where: { id }, data: { active: false } });
    await audit({ userId: user.id, action: "product.hide", tableName: "products", rowId: id });
    refresh("products");
    return { deleted: false, hidden: true };
  }
  await db().product.delete({ where: { id } });
  await removeObjects(p.images.flatMap((i) => (i.storagePath ? [i.storagePath] : [])));
  await audit({ userId: user.id, action: "product.delete", tableName: "products", rowId: id, before: { slug: p.slug } });
  refresh("products");
  return { deleted: true, hidden: false };
}

// ---- Photos -------------------------------------------------------------------------

async function ownProduct(id: number) {
  const p = await db().product.findUnique({ where: { id }, select: { id: true, _count: { select: { images: true } } } });
  if (!p) throw err.notFound("Product not found.");
  return p;
}

export async function startImageUpload(productId: number, input: { contentType: keyof typeof IMAGE_TYPES; size: number }) {
  const p = await ownProduct(productId);
  if (p._count.images >= MAX_IMAGES) throw err.conflict(`A product can have up to ${MAX_IMAGES} photos.`, "too_many_images");
  const path = `p${productId}/${randomUUID()}.${IMAGE_TYPES[input.contentType]}`;
  const { uploadUrl, token } = await createUploadUrl(path);
  return { path, uploadUrl, token, method: "PUT", headers: { "Content-Type": input.contentType }, maxBytes: 2 * 1024 * 1024 };
}

export async function addImage(productId: number, input: { path: string; alt?: string | null }, user: SessionUser) {
  const p = await ownProduct(productId);
  if (!new RegExp(`^p${productId}/[0-9a-f-]{36}\\.(jpg|png|webp)$`).test(input.path)) throw err.badRequest("That photo path is not valid.");
  if (p._count.images >= MAX_IMAGES) throw err.conflict(`A product can have up to ${MAX_IMAGES} photos.`, "too_many_images");
  if (!(await objectExists(input.path))) throw new ApiError(400, "upload_missing", "The photo was not uploaded yet.");
  const last = await db().productImage.findFirst({ where: { productId }, orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  const image = await orConflict(
    () =>
      db().productImage.create({
        data: { productId, url: publicUrl(input.path), storagePath: input.path, alt: input.alt ?? null, sortOrder: (last?.sortOrder ?? -1) + 1 },
      }),
    "This photo is already added.",
  );
  await audit({ userId: user.id, action: "product.image_add", tableName: "product_images", rowId: image.id });
  refresh("products");
  return { id: image.id, url: image.url, alt: image.alt, sortOrder: image.sortOrder };
}

export async function updateImages(productId: number, items: { id: number; sortOrder?: number; alt?: string | null }[], user: SessionUser) {
  await ownProduct(productId);
  const own = await db().productImage.findMany({ where: { productId }, select: { id: true } });
  const ids = new Set(own.map((i) => i.id));
  if (items.some((i) => !ids.has(i.id))) throw err.badRequest("A photo does not belong to this product.");
  await db().$transaction(
    items.map((i) => db().productImage.update({ where: { id: i.id }, data: { sortOrder: i.sortOrder, alt: i.alt } })),
  );
  await audit({ userId: user.id, action: "product.image_update", tableName: "product_images", rowId: productId });
  refresh("products");
  const rows = await db().productImage.findMany({ where: { productId }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return rows.map((i) => ({ id: i.id, url: i.url, alt: i.alt, sortOrder: i.sortOrder }));
}

export async function deleteImage(productId: number, imageId: number, user: SessionUser) {
  const img = await db().productImage.findFirst({ where: { id: imageId, productId } });
  if (!img) throw err.notFound("Photo not found.");
  await db().productImage.delete({ where: { id: imageId } });
  if (img.storagePath) await removeObjects([img.storagePath]);
  await audit({ userId: user.id, action: "product.image_delete", tableName: "product_images", rowId: imageId });
  refresh("products");
}

// ---- Colours ------------------------------------------------------------------------

export type ColourInput = { name: string; hex?: string | null; stock?: number; sortOrder?: number };

export async function addColour(productId: number, input: ColourInput, user: SessionUser) {
  await ownProduct(productId);
  const c = await orConflict(() => db().productColour.create({ data: { productId, ...input } }), "This product already has a colour with that name.");
  await audit({ userId: user.id, action: "product.colour_add", tableName: "product_colours", rowId: c.id });
  refresh("products");
  return c;
}

export async function updateColour(productId: number, colourId: number, patch: Partial<ColourInput>, user: SessionUser) {
  const cur = await db().productColour.findFirst({ where: { id: colourId, productId } });
  if (!cur) throw err.notFound("Colour not found.");
  const c = await orConflict(() => db().productColour.update({ where: { id: colourId }, data: patch }), "This product already has a colour with that name.");
  await audit({ userId: user.id, action: "product.colour_update", tableName: "product_colours", rowId: colourId, before: { stock: cur.stock }, after: { fields: Object.keys(patch), stock: c.stock } });
  refresh("products");
  return c;
}

export async function deleteColour(productId: number, colourId: number, user: SessionUser) {
  const cur = await db().productColour.findFirst({ where: { id: colourId, productId } });
  if (!cur) throw err.notFound("Colour not found.");
  await db().productColour.delete({ where: { id: colourId } });
  await audit({ userId: user.id, action: "product.colour_delete", tableName: "product_colours", rowId: colourId });
  refresh("products");
}

// ---- Categories ---------------------------------------------------------------------

export type CategoryInput = { slug: string; name: string; sortOrder?: number; active?: boolean };

export async function addCategory(input: CategoryInput, user: SessionUser) {
  const c = await orConflict(() => db().category.create({ data: input }), "A category with this web name already exists.", "slug_taken");
  await audit({ userId: user.id, action: "category.create", tableName: "categories", rowId: c.id });
  refresh("categories");
  return c;
}

export async function updateCategory(id: number, patch: Partial<Omit<CategoryInput, "slug">>, user: SessionUser) {
  if (!(await db().category.findUnique({ where: { id }, select: { id: true } }))) throw err.notFound("Category not found.");
  const c = await db().category.update({ where: { id }, data: patch });
  await audit({ userId: user.id, action: "category.update", tableName: "categories", rowId: id, after: { fields: Object.keys(patch) } });
  refresh("categories");
  return c;
}

export async function deleteCategory(id: number, user: SessionUser) {
  const c = await db().category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
  if (!c) throw err.notFound("Category not found.");
  if (c._count.products > 0) throw err.conflict("Move or remove the products in this category first.", "category_in_use");
  await db().category.delete({ where: { id } });
  await audit({ userId: user.id, action: "category.delete", tableName: "categories", rowId: id });
  refresh("categories");
}

// ---- Settings -----------------------------------------------------------------------

export async function listSettings() {
  const rows = await db().setting.findMany({ orderBy: { key: "asc" } });
  return rows.map((r) => ({ key: r.key, value: r.value, updatedAt: r.updatedAt }));
}

export async function saveSetting(key: string, value: string, user: SessionUser) {
  const row = await db().setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  // Values can hold private numbers, so the audit trail keeps only the key.
  await audit({ userId: user.id, action: "setting.save", tableName: "settings", rowId: key });
  refresh("settings");
  return { key: row.key, value: row.value, updatedAt: row.updatedAt };
}
