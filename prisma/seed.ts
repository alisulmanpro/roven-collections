/**
 * Puts the starter catalogue in the database, only when it is empty.
 * Safe to run on every build.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { appUrl, pgConnectionString, pgSsl } from "../src/lib/db-url";
import { categories, colourways, staticProducts } from "../src/lib/products";

async function main() {
  const url = appUrl();
  if (!url) {
    console.log("[seed] no database URL, skipping");
    return;
  }
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: pgConnectionString(url), ssl: pgSsl(url) }),
  });
  try {
    if ((await prisma.category.count()) === 0) {
      await prisma.category.createMany({
        data: categories.map((c, i) => ({ slug: c.id, name: c.name, sortOrder: i })),
      });
      console.log("[seed] categories added");
    }
    await prisma.setting.upsert({
      where: { key: "announcement" },
      update: {},
      create: { key: "announcement", value: "Cash on delivery all across Pakistan" },
    });
    await prisma.setting.upsert({
      where: { key: "delivery_note" },
      update: {},
      create: {
        key: "delivery_note",
        value: "Delivery charge depends on your location. It is refundable before shipping.",
      },
    });
    // Starter products are added once. After that the admin owns the catalogue,
    // so deleting every product in the admin panel must not bring them back.
    const done = await prisma.setting.findUnique({ where: { key: "starter_products_added" } });
    if (done || (await prisma.product.count()) > 0) {
      await prisma.setting.upsert({ where: { key: "starter_products_added" }, update: {}, create: { key: "starter_products_added", value: "yes" } });
      console.log("[seed] starter products already handled, skipping");
      return;
    }
    await prisma.setting.create({ data: { key: "starter_products_added", value: "yes" } });
    const products = staticProducts;
    for (const [i, p] of products.entries()) {
      await prisma.product.create({
        data: {
          slug: p.id,
          no: p.no,
          name: p.name,
          kind: p.kind,
          gender: p.gender,
          price: p.price,
          tag: p.tag ?? null,
          look: p.look,
          colours: {
            create: colourways.map((c, n) => ({ name: c.name, hex: c.dot, sortOrder: n, stock: 10 })),
          },
        },
      });
      console.log(`[seed] ${i + 1}/${products.length} ${p.name}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("[seed] failed", e);
  process.exit(1);
});
