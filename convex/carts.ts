import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";

const dayNames = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

function isStoreOpenAt(
  schedule: Doc<"stores">["schedule"],
  dayIndex: number,
  currentMinutes: number
): boolean {
  if (!schedule) return true;

  const dayName = dayNames[dayIndex];
  const todaySchedule = schedule.find((s) => s.day === dayName);

  if (!todaySchedule?.isOpen) return false;

  const openTime = todaySchedule.openTime;
  const closeTime = todaySchedule.closeTime;

  if (!openTime || !closeTime) return true;

  const [openHour, openMin] = openTime.split(":").map(Number);
  const [closeHour, closeMin] = closeTime.split(":").map(Number);

  const openMinutes = openHour * 60 + openMin;
  const closeMinutes = closeHour * 60 + closeMin;

  return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
}

export const getCart = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return null;

    const cart = await ctx.db
      .query("carts")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (!cart) return null;

    const store = await ctx.db.get(cart.storeId);
    const storeLogoUrl = store?.logoId
      ? await ctx.storage.getUrl(store.logoId)
      : null;

    const itemsWithDetails = await Promise.all(
      cart.items.map(async (item) => {
        const product = await ctx.db.get(item.productId);
        if (!product) return null;

        const imageUrl = product.imageId
          ? await ctx.storage.getUrl(product.imageId)
          : null;

        return {
          ...item,
          product: { ...product, imageUrl },
        };
      })
    );

    const validItems = itemsWithDetails.filter((item) => item !== null);
    const totalAmount = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    return {
      ...cart,
      items: validItems,
      store: store ? { ...store, logoUrl: storeLogoUrl } : null,
      totalAmount,
      itemCount: validItems.reduce((sum, item) => sum + item.quantity, 0),
    };
  },
});

export const addToCart = mutation({
  args: {
    productId: v.id("products"),
    quantity: v.number(),
    localTime: v.object({
      dayIndex: v.number(),
      currentMinutes: v.number(),
    }),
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
    if (!product.isAvailable) throw new Error("Producto no disponible");

    // Verificar si la tienda está abierta
    const store = await ctx.db.get(product.storeId);
    if (!store) throw new Error("Tienda no encontrada");
    if (!isStoreOpenAt(store.schedule, args.localTime.dayIndex, args.localTime.currentMinutes)) {
      throw new Error("La tienda está cerrada. No se pueden agregar productos.");
    }

    const existingCart = await ctx.db
      .query("carts")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    // Si hay carrito de otra tienda, eliminarlo
    if (existingCart && existingCart.storeId !== product.storeId) {
      await ctx.db.delete(existingCart._id);
    }

    const cart = existingCart?.storeId === product.storeId ? existingCart : null;

    if (cart) {
      const existingItemIndex = cart.items.findIndex(
        (item) => item.productId === args.productId
      );

      let newItems;
      if (existingItemIndex >= 0) {
        newItems = cart.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + args.quantity }
            : item
        );
      } else {
        newItems = [
          ...cart.items,
          { productId: args.productId, quantity: args.quantity },
        ];
      }

      await ctx.db.patch(cart._id, {
        items: newItems,
        updatedAt: Date.now(),
      });

      return cart._id;
    }

    return await ctx.db.insert("carts", {
      userId: user._id,
      storeId: product.storeId,
      items: [{ productId: args.productId, quantity: args.quantity }],
      updatedAt: Date.now(),
    });
  },
});

export const updateCartItemQuantity = mutation({
  args: {
    productId: v.id("products"),
    quantity: v.number(),
    localTime: v.object({
      dayIndex: v.number(),
      currentMinutes: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const cart = await ctx.db
      .query("carts")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (!cart) throw new Error("Carrito no encontrado");

    // Verificar si la tienda está abierta
    const store = await ctx.db.get(cart.storeId);
    if (!store) throw new Error("Tienda no encontrada");
    if (!isStoreOpenAt(store.schedule, args.localTime.dayIndex, args.localTime.currentMinutes)) {
      throw new Error("La tienda está cerrada. No se puede modificar el carrito.");
    }

    if (args.quantity <= 0) {
      const newItems = cart.items.filter(
        (item) => item.productId !== args.productId
      );

      if (newItems.length === 0) {
        await ctx.db.delete(cart._id);
        return null;
      }

      await ctx.db.patch(cart._id, {
        items: newItems,
        updatedAt: Date.now(),
      });
    } else {
      const newItems = cart.items.map((item) =>
        item.productId === args.productId
          ? { ...item, quantity: args.quantity }
          : item
      );

      await ctx.db.patch(cart._id, {
        items: newItems,
        updatedAt: Date.now(),
      });
    }

    return cart._id;
  },
});

export const removeFromCart = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const cart = await ctx.db
      .query("carts")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (!cart) return;

    const newItems = cart.items.filter(
      (item) => item.productId !== args.productId
    );

    if (newItems.length === 0) {
      await ctx.db.delete(cart._id);
      return;
    }

    await ctx.db.patch(cart._id, {
      items: newItems,
      updatedAt: Date.now(),
    });
  },
});

export const clearCart = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const cart = await ctx.db
      .query("carts")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (cart) {
      await ctx.db.delete(cart._id);
    }
  },
});
