import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Usuarios sincronizados desde Clerk
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"]),

  // Tiendas - un usuario puede tener una tienda
  stores: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    logoId: v.optional(v.id("_storage")),
    address: v.string(),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    schedule: v.array(
      v.object({
        day: v.string(),
        isOpen: v.boolean(),
        openTime: v.optional(v.string()),
        closeTime: v.optional(v.string()),
      })
    ),
    isActive: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_active", ["isActive"])
    .index("by_name", ["name"])
    .searchIndex("search_name", {
      searchField: "name",
    }),

  // Productos de una tienda
  products: defineTable({
    storeId: v.id("stores"),
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(),
    imageId: v.optional(v.id("_storage")),
    category: v.optional(v.string()),
    isAvailable: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_store", ["storeId"])
    .index("by_store_available", ["storeId", "isAvailable"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["storeId", "isAvailable"],
    }),

  // Pedidos
  orders: defineTable({
    buyerId: v.id("users"),
    storeId: v.id("stores"),
    status: v.string(),
    totalAmount: v.number(),
    note: v.optional(v.string()),
    rating: v.optional(v.number()), // 1-5 estrellas
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_buyer", ["buyerId"])
    .index("by_store", ["storeId"])
    .index("by_store_status", ["storeId", "status"])
    .index("by_buyer_status", ["buyerId", "status"]),

  // Items de un pedido
  orderItems: defineTable({
    orderId: v.id("orders"),
    productId: v.id("products"),
    productName: v.string(),
    productPrice: v.number(),
    quantity: v.number(),
  }).index("by_order", ["orderId"]),

  // Mensajes del chat
  messages: defineTable({
    orderId: v.id("orders"),
    senderId: v.id("users"),
    content: v.string(),
    isRead: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_order", ["orderId"])
    .index("by_order_created", ["orderId", "createdAt"]),

  // Carrito de compras
  carts: defineTable({
    userId: v.id("users"),
    storeId: v.id("stores"),
    items: v.array(
      v.object({
        productId: v.id("products"),
        quantity: v.number(),
      })
    ),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),
});
