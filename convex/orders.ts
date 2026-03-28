import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createOrder = mutation({
  args: {
    note: v.optional(v.string()),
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

    if (!cart || cart.items.length === 0) {
      throw new Error("El carrito está vacío");
    }

    // Calcular total y obtener detalles de productos
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of cart.items) {
      const product = await ctx.db.get(item.productId);
      if (!product) continue;

      totalAmount += product.price * item.quantity;
      orderItemsData.push({
        productId: item.productId,
        productName: product.name,
        productPrice: product.price,
        quantity: item.quantity,
      });
    }

    const now = Date.now();

    // Crear pedido
    const orderId = await ctx.db.insert("orders", {
      buyerId: user._id,
      storeId: cart.storeId,
      status: "pending",
      totalAmount,
      note: args.note,
      createdAt: now,
      updatedAt: now,
    });

    // Crear items del pedido
    for (const itemData of orderItemsData) {
      await ctx.db.insert("orderItems", {
        orderId,
        ...itemData,
      });
    }

    // Limpiar carrito
    await ctx.db.delete(cart._id);

    return orderId;
  },
});

export const getOrderById = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return null;

    const order = await ctx.db.get(args.orderId);
    if (!order) return null;

    // Verificar acceso
    const store = await ctx.db.get(order.storeId);
    const isBuyer = order.buyerId === user._id;
    const isSeller = store?.ownerId === user._id;

    if (!isBuyer && !isSeller) return null;

    const items = await ctx.db
      .query("orderItems")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .collect();

    const buyer = await ctx.db.get(order.buyerId);
    const storeLogoUrl = store?.logoId
      ? await ctx.storage.getUrl(store.logoId)
      : null;

    return {
      ...order,
      items,
      store: store ? { ...store, logoUrl: storeLogoUrl } : null,
      buyer: buyer ? { name: buyer.name, email: buyer.email } : null,
      isBuyer,
      isSeller,
    };
  },
});

export const getBuyerOrders = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_buyer", (q) => q.eq("buyerId", user._id))
      .order("desc")
      .collect();

    return Promise.all(
      orders.map(async (order) => {
        const store = await ctx.db.get(order.storeId);
        const storeLogoUrl = store?.logoId
          ? await ctx.storage.getUrl(store.logoId)
          : null;

        const itemCount = await ctx.db
          .query("orderItems")
          .withIndex("by_order", (q) => q.eq("orderId", order._id))
          .collect();

        return {
          ...order,
          store: store ? { name: store.name, logoUrl: storeLogoUrl } : null,
          itemCount: itemCount.reduce((sum, item) => sum + item.quantity, 0),
        };
      })
    );
  },
});

export const getSellerOrders = query({
  args: {
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const store = await ctx.db
      .query("stores")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .unique();

    if (!store) return [];

    let orders;
    if (args.status) {
      const status = args.status;
      orders = await ctx.db
        .query("orders")
        .withIndex("by_store_status", (q) =>
          q.eq("storeId", store._id).eq("status", status)
        )
        .order("desc")
        .collect();
    } else {
      orders = await ctx.db
        .query("orders")
        .withIndex("by_store", (q) => q.eq("storeId", store._id))
        .order("desc")
        .collect();
    }

    return Promise.all(
      orders.map(async (order) => {
        const buyer = await ctx.db.get(order.buyerId);
        const itemCount = await ctx.db
          .query("orderItems")
          .withIndex("by_order", (q) => q.eq("orderId", order._id))
          .collect();

        return {
          ...order,
          buyer: buyer ? { name: buyer.name } : null,
          itemCount: itemCount.reduce((sum, item) => sum + item.quantity, 0),
        };
      })
    );
  },
});

export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Pedido no encontrado");

    const store = await ctx.db.get(order.storeId);
    if (!store || store.ownerId !== user._id) {
      throw new Error("No tienes permiso para modificar este pedido");
    }

    const validStatuses = ["pending", "confirmed", "ready", "completed", "cancelled"];
    if (!validStatuses.includes(args.status)) {
      throw new Error("Estado no válido");
    }

    await ctx.db.patch(args.orderId, {
      status: args.status,
      updatedAt: Date.now(),
    });

    return args.orderId;
  },
});

export const cancelOrder = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Pedido no encontrado");

    // Solo el comprador puede cancelar y solo si está pendiente
    if (order.buyerId !== user._id) {
      throw new Error("No tienes permiso para cancelar este pedido");
    }

    if (order.status !== "pending") {
      throw new Error("Solo se pueden cancelar pedidos pendientes");
    }

    await ctx.db.patch(args.orderId, {
      status: "cancelled",
      updatedAt: Date.now(),
    });

    return args.orderId;
  },
});

export const rateOrder = mutation({
  args: {
    orderId: v.id("orders"),
    rating: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    // Validar rating entre 1 y 5
    if (args.rating < 1 || args.rating > 5) {
      throw new Error("La puntuación debe ser entre 1 y 5");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Pedido no encontrado");

    // Solo el comprador puede calificar
    if (order.buyerId !== user._id) {
      throw new Error("No tienes permiso para calificar este pedido");
    }

    // Solo se puede calificar pedidos completados
    if (order.status !== "completed") {
      throw new Error("Solo se pueden calificar pedidos completados");
    }

    await ctx.db.patch(args.orderId, {
      rating: args.rating,
      updatedAt: Date.now(),
    });

    return args.orderId;
  },
});

// Obtener rating promedio de una tienda
export const getStoreRating = query({
  args: { storeId: v.id("stores") },
  handler: async (ctx, args) => {
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_store", (q) => q.eq("storeId", args.storeId))
      .collect();

    const ratedOrders = orders.filter((o) => o.rating !== undefined);

    if (ratedOrders.length === 0) {
      return { average: null, count: 0 };
    }

    const sum = ratedOrders.reduce((acc, o) => acc + (o.rating ?? 0), 0);
    const average = sum / ratedOrders.length;

    return {
      average: Math.round(average * 10) / 10, // Redondear a 1 decimal
      count: ratedOrders.length,
    };
  },
});
