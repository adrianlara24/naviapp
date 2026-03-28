import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const defaultSchedule = [
  { day: "lunes", isOpen: true, openTime: "09:00", closeTime: "18:00" },
  { day: "martes", isOpen: true, openTime: "09:00", closeTime: "18:00" },
  { day: "miercoles", isOpen: true, openTime: "09:00", closeTime: "18:00" },
  { day: "jueves", isOpen: true, openTime: "09:00", closeTime: "18:00" },
  { day: "viernes", isOpen: true, openTime: "09:00", closeTime: "18:00" },
  { day: "sabado", isOpen: false, openTime: undefined, closeTime: undefined },
  { day: "domingo", isOpen: false, openTime: undefined, closeTime: undefined },
];


export const getMyStore = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return null;

    const store = await ctx.db
      .query("stores")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .unique();

    if (!store) return null;

    const logoUrl = store.logoId
      ? await ctx.storage.getUrl(store.logoId)
      : null;

    return { ...store, logoUrl };
  },
});

export const getStoreById = query({
  args: { storeId: v.id("stores") },
  handler: async (ctx, args) => {
    const store = await ctx.db.get(args.storeId);
    if (!store) return null;

    const logoUrl = store.logoId
      ? await ctx.storage.getUrl(store.logoId)
      : null;

    const owner = await ctx.db.get(store.ownerId);

    return { ...store, logoUrl, ownerName: owner?.name };
  },
});

// Verificar si un nombre de tienda está disponible
export const checkStoreName = query({
  args: {
    name: v.string(),
    excludeStoreId: v.optional(v.id("stores")),
  },
  handler: async (ctx, args) => {
    const normalizedName = args.name.trim().toLowerCase();

    // Buscar tiendas con el mismo nombre (case insensitive)
    const stores = await ctx.db
      .query("stores")
      .collect();

    const existingStore = stores.find(
      (store) =>
        store.name.toLowerCase() === normalizedName &&
        store._id !== args.excludeStoreId
    );

    return {
      available: !existingStore,
      message: existingStore ? "Este nombre de tienda ya está en uso" : null,
    };
  },
});

export const createStore = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    address: v.string(),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const existingStore = await ctx.db
      .query("stores")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .unique();

    if (existingStore) throw new Error("Ya tienes una tienda");

    // Verificar nombre único (case insensitive)
    const normalizedName = args.name.trim().toLowerCase();
    const allStores = await ctx.db.query("stores").collect();
    const nameExists = allStores.some(
      (store) => store.name.toLowerCase() === normalizedName
    );

    if (nameExists) {
      throw new Error("Este nombre de tienda ya está en uso");
    }

    return await ctx.db.insert("stores", {
      ownerId: user._id,
      name: args.name.trim(),
      description: args.description,
      address: args.address,
      latitude: args.latitude,
      longitude: args.longitude,
      schedule: defaultSchedule,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

export const updateStore = mutation({
  args: {
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    address: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    logoId: v.optional(v.id("_storage")),
    isActive: v.optional(v.boolean()),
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

    // Verificar nombre único si se está actualizando
    if (args.name !== undefined) {
      const normalizedName = args.name.trim().toLowerCase();
      const allStores = await ctx.db.query("stores").collect();
      const nameExists = allStores.some(
        (s) => s.name.toLowerCase() === normalizedName && s._id !== store._id
      );

      if (nameExists) {
        throw new Error("Este nombre de tienda ya está en uso");
      }
    }

    const updates: Record<string, unknown> = {};
    if (args.name !== undefined) updates.name = args.name.trim();
    if (args.description !== undefined) updates.description = args.description;
    if (args.address !== undefined) updates.address = args.address;
    if (args.latitude !== undefined) updates.latitude = args.latitude;
    if (args.longitude !== undefined) updates.longitude = args.longitude;
    if (args.logoId !== undefined) updates.logoId = args.logoId;
    if (args.isActive !== undefined) updates.isActive = args.isActive;

    await ctx.db.patch(store._id, updates);
    return store._id;
  },
});

export const updateSchedule = mutation({
  args: {
    schedule: v.array(
      v.object({
        day: v.string(),
        isOpen: v.boolean(),
        openTime: v.optional(v.string()),
        closeTime: v.optional(v.string()),
      })
    ),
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

    await ctx.db.patch(store._id, { schedule: args.schedule });
    return store._id;
  },
});

// Helper para calcular rating de una tienda
async function getStoreRatingData(ctx: any, storeId: any) {
  const orders = await ctx.db
    .query("orders")
    .withIndex("by_store", (q: any) => q.eq("storeId", storeId))
    .collect();

  const ratedOrders = orders.filter((o: any) => o.rating !== undefined);

  if (ratedOrders.length === 0) {
    return { averageRating: null, ratingCount: 0 };
  }

  const sum = ratedOrders.reduce((acc: number, o: any) => acc + (o.rating ?? 0), 0);
  const average = sum / ratedOrders.length;

  return {
    averageRating: Math.round(average * 10) / 10,
    ratingCount: ratedOrders.length,
  };
}

export const getActiveStores = query({
  handler: async (ctx) => {
    const stores = await ctx.db
      .query("stores")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    return Promise.all(
      stores.map(async (store) => {
        const logoUrl = store.logoId
          ? await ctx.storage.getUrl(store.logoId)
          : null;
        const rating = await getStoreRatingData(ctx, store._id);
        return { ...store, logoUrl, ...rating };
      })
    );
  },
});

export const searchStores = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];

    const stores = await ctx.db
      .query("stores")
      .withSearchIndex("search_name", (q) => q.search("name", args.query))
      .filter((q) => q.eq(q.field("isActive"), true))
      .take(20);

    return Promise.all(
      stores.map(async (store) => {
        const logoUrl = store.logoId
          ? await ctx.storage.getUrl(store.logoId)
          : null;
        const rating = await getStoreRatingData(ctx, store._id);
        return { ...store, logoUrl, ...rating };
      })
    );
  },
});

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");
    return await ctx.storage.generateUploadUrl();
  },
});
