import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getMessages = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const order = await ctx.db.get(args.orderId);
    if (!order) return [];

    // Verificar acceso
    const store = await ctx.db.get(order.storeId);
    const isBuyer = order.buyerId === user._id;
    const isSeller = store?.ownerId === user._id;

    if (!isBuyer && !isSeller) return [];

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_order_created", (q) => q.eq("orderId", args.orderId))
      .collect();

    return Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);
        return {
          ...message,
          senderName: sender?.name ?? "Usuario",
          senderImage: sender?.imageUrl,
          isOwn: message.senderId === user._id,
        };
      })
    );
  },
});

export const sendMessage = mutation({
  args: {
    orderId: v.id("orders"),
    content: v.string(),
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

    // Verificar acceso
    const store = await ctx.db.get(order.storeId);
    const isBuyer = order.buyerId === user._id;
    const isSeller = store?.ownerId === user._id;

    if (!isBuyer && !isSeller) {
      throw new Error("No tienes acceso a este chat");
    }

    return await ctx.db.insert("messages", {
      orderId: args.orderId,
      senderId: user._id,
      content: args.content.trim(),
      isRead: false,
      createdAt: Date.now(),
    });
  },
});

export const markMessagesAsRead = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("No autenticado");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("Usuario no encontrado");

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .filter((q) =>
        q.and(
          q.eq(q.field("isRead"), false),
          q.neq(q.field("senderId"), user._id)
        )
      )
      .collect();

    for (const message of messages) {
      await ctx.db.patch(message._id, { isRead: true });
    }
  },
});

export const getUnreadCount = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return 0;

    const unreadMessages = await ctx.db
      .query("messages")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .filter((q) =>
        q.and(
          q.eq(q.field("isRead"), false),
          q.neq(q.field("senderId"), user._id)
        )
      )
      .collect();

    return unreadMessages.length;
  },
});
