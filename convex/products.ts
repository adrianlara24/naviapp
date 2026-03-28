import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getProductsByStore = query({
  args: { storeId: v.id("stores") },
  handler: async (ctx, args) => {
    const products = await ctx.db
      .query("products")
      .withIndex("by_store", (q) => q.eq("storeId", args.storeId))
      .collect();

    return Promise.all(
      products.map(async (product) => {
        const imageUrl = product.imageId
          ? await ctx.storage.getUrl(product.imageId)
          : null;
        return { ...product, imageUrl };
      })
    );
  },
});

export const getAvailableProductsByStore = query({
  args: { storeId: v.id("stores") },
  handler: async (ctx, args) => {
    const products = await ctx.db
      .query("products")
      .withIndex("by_store_available", (q) =>
        q.eq("storeId", args.storeId).eq("isAvailable", true)
      )
      .collect();

    return Promise.all(
      products.map(async (product) => {
        const imageUrl = product.imageId
          ? await ctx.storage.getUrl(product.imageId)
          : null;
        return { ...product, imageUrl };
      })
    );
  },
});

export const getProductById = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) return null;

    const imageUrl = product.imageId
      ? await ctx.storage.getUrl(product.imageId)
      : null;

    return { ...product, imageUrl };
  },
});

export const createProduct = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(),
    imageId: v.optional(v.id("_storage")),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const store = await ctx.db
      .query("stores")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .unique();

    if (!store) throw new Error("No tienes una tienda");

    // Verificar límite de 6 productos
    const existingProducts = await ctx.db
      .query("products")
      .withIndex("by_store", (q) => q.eq("storeId", store._id))
      .collect();

    if (existingProducts.length >= 6) {
      throw new Error("Has alcanzado el límite de 6 productos. Mejora tu plan para agregar más.");
    }

    return await ctx.db.insert("products", {
      storeId: store._id,
      name: args.name,
      description: args.description,
      price: args.price,
      imageId: args.imageId,
      category: args.category,
      isAvailable: true,
      createdAt: Date.now(),
    });
  },
});

export const updateProduct = mutation({
  args: {
    productId: v.id("products"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    imageId: v.optional(v.id("_storage")),
    category: v.optional(v.string()),
    isAvailable: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Producto no encontrado");

    const store = await ctx.db.get(product.storeId);
    if (!store || store.ownerId !== user._id) {
      throw new Error("No tienes permiso para editar este producto");
    }

    const updates: Record<string, unknown> = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.description !== undefined) updates.description = args.description;
    if (args.price !== undefined) updates.price = args.price;
    if (args.imageId !== undefined) updates.imageId = args.imageId;
    if (args.category !== undefined) updates.category = args.category;
    if (args.isAvailable !== undefined) updates.isAvailable = args.isAvailable;

    await ctx.db.patch(args.productId, updates);
    return args.productId;
  },
});

export const deleteProduct = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Producto no encontrado");

    const store = await ctx.db.get(product.storeId);
    if (!store || store.ownerId !== user._id) {
      throw new Error("No tienes permiso para eliminar este producto");
    }

    await ctx.db.delete(args.productId);
  },
});

export const searchProducts = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];

    const products = await ctx.db
      .query("products")
      .withSearchIndex("search_name", (q) =>
        q.search("name", args.query).eq("isAvailable", true)
      )
      .take(20);

    return Promise.all(
      products.map(async (product) => {
        const imageUrl = product.imageId
          ? await ctx.storage.getUrl(product.imageId)
          : null;
        const store = await ctx.db.get(product.storeId);
        return { ...product, imageUrl, storeName: store?.name };
      })
    );
  },
});
