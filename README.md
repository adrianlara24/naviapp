# Navi - App de Retiro de Pedidos

Aplicación de pedidos para retirar en tienda. Los usuarios pueden ser vendedores y/o compradores.

## Requisitos

- **Node.js >= 22.12.0** (TanStack Start lo requiere)
- Cuenta en [Clerk](https://clerk.com) (autenticación)
- Cuenta en [Convex](https://convex.dev) (base de datos)

## Configuración

### 1. Variables de entorno

Crea un archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

Completa las variables:

```env
# Convex
VITE_CONVEX_URL=https://tu-proyecto.convex.cloud

# Clerk
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx

# Para Convex auth config
CLERK_JWT_ISSUER_DOMAIN=https://tu-clerk.clerk.accounts.dev
```

### 2. Configurar Convex

```bash
# Login en Convex
npx convex login

# Inicializar proyecto (si es nuevo)
npx convex init

# Desplegar el schema
npx convex deploy
```

### 3. Configurar Clerk

1. Crea una aplicación en [Clerk Dashboard](https://dashboard.clerk.com)
2. En **JWT Templates**, crea un template llamado `convex`:
   - Issuer: tu dominio de Clerk
   - Audience: `convex`
3. Copia las keys a tu `.env`

### 4. Instalar dependencias

```bash
npm install
```

### 5. Ejecutar en desarrollo

```bash
# En una terminal - servidor Convex
npx convex dev

# En otra terminal - app
npm run dev
```

La app estará en http://localhost:3000

## Estructura del Proyecto

```
├── convex/              # Backend (Convex)
│   ├── schema.ts        # Schema de la base de datos
│   ├── users.ts         # Queries/mutations de usuarios
│   ├── stores.ts        # Queries/mutations de tiendas
│   ├── products.ts      # Queries/mutations de productos
│   ├── orders.ts        # Queries/mutations de pedidos
│   ├── carts.ts         # Queries/mutations de carritos
│   └── messages.ts      # Queries/mutations de chat
│
├── src/
│   ├── routes/          # Páginas (TanStack Router)
│   │   ├── _authenticated/
│   │   │   ├── seller/  # Páginas del vendedor
│   │   │   └── buyer/   # Páginas del comprador
│   │   └── ...
│   │
│   ├── components/      # Componentes React
│   │   ├── ui/          # Componentes base (shadcn style)
│   │   ├── layout/      # Navbar, layouts
│   │   └── shared/      # Chat, mapa, etc.
│   │
│   ├── lib/             # Utilidades
│   └── styles/          # CSS global
│
└── public/              # Archivos estáticos
```

## Funcionalidades

### Como Vendedor
- Crear y configurar tienda (logo, dirección, horarios)
- CRUD de productos con imágenes
- Ver y gestionar pedidos (confirmar, marcar listo, completar)
- Chat con compradores

### Como Comprador
- Buscar productos y tiendas
- Ver página de tienda con productos
- Agregar al carrito (una tienda a la vez)
- Checkout y confirmar pedido
- Ver ubicación de retiro en mapa
- Chat con vendedor
- Historial de pedidos

## Stack Tecnológico

- **Frontend**: TanStack Start (React + Router SSR)
- **Backend**: Convex (base de datos en tiempo real)
- **Auth**: Clerk
- **UI**: Tailwind CSS + componentes shadcn-style
- **Mapas**: Leaflet

## Comandos

```bash
npm run dev      # Desarrollo
npm run build    # Build producción
npm run start    # Iniciar producción
```
