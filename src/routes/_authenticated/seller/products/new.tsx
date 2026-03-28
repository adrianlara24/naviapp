import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Spinner } from "~/components/ui/spinner";
import { ArrowLeft, Upload, Package, Lock } from "lucide-react";
import type { Id } from "../../../../../convex/_generated/dataModel";

export const Route = createFileRoute("/_authenticated/seller/products/new")({
  component: NewProductPage,
});

const MAX_PRODUCTS = 6;

function NewProductPage() {
  const navigate = useNavigate();
  const createProduct = useMutation(api.products.createProduct);
  const generateUploadUrl = useMutation(api.stores.generateUploadUrl);

  const myStore = useQuery(api.stores.getMyStore);
  const products = useQuery(
    api.products.getProductsByStore,
    myStore ? { storeId: myStore._id } : "skip"
  );

  const productCount = products?.length ?? 0;
  const hasReachedLimit = productCount >= MAX_PRODUCTS;

  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [imageId, setImageId] = useState<Id<"_storage"> | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);

    // Upload
    try {
      const uploadUrl = await generateUploadUrl();
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await response.json();
      setImageId(storageId);
    } catch (error) {
      console.error("Error al subir imagen:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;

    const priceInCents = Math.round(parseFloat(price) * 100);
    if (isNaN(priceInCents) || priceInCents <= 0) {
      alert("El precio debe ser un número válido mayor a 0");
      return;
    }

    setIsLoading(true);
    try {
      await createProduct({
        name: name.trim(),
        description: description.trim() || undefined,
        price: priceInCents,
        category: category.trim() || undefined,
        imageId: imageId || undefined,
      });
      navigate({ to: "/seller/products" });
    } catch (error) {
      console.error("Error al crear producto:", error);
      alert("Error al crear el producto");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Button
        variant="ghost"
        className="mb-4 gap-2"
        onClick={() => navigate({ to: "/seller/products" })}
      >
        <ArrowLeft className="h-4 w-4" />
        Volver
      </Button>

      {hasReachedLimit ? (
        <Card className="relative border-2 border-primary/30 bg-primary/5 overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <CardContent className="py-12 text-center relative">
            <div className="h-20 w-20 rounded-full bg-primary mx-auto mb-6 flex items-center justify-center shadow-lg shadow-primary/30">
              <Lock className="h-10 w-10 text-white" />
            </div>
            <h3 className="font-bold text-2xl mb-3">
              Límite de productos alcanzado
            </h3>
            <p className="text-muted-foreground mb-2 text-lg">
              Has alcanzado el límite de {MAX_PRODUCTS} productos.
            </p>
            <p className="text-muted-foreground mb-6">
              Mejora tu plan para agregar más productos.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Próximamente
            </div>
            <div>
              <Button
                variant="outline"
                onClick={() => navigate({ to: "/seller/products" })}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver a productos
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
      <Card>
        <CardHeader>
          <CardTitle>Nuevo Producto</CardTitle>
          <p className="text-sm text-muted-foreground">{productCount}/{MAX_PRODUCTS} productos</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Imagen */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Imagen del producto
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-muted/50 transition-colors"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded"
                  />
                ) : (
                  <div className="text-muted-foreground">
                    <Upload className="h-8 w-8 mx-auto mb-2" />
                    <p>Hacé clic para subir una imagen</p>
                    <p className="text-xs">PNG, JPG hasta 2MB</p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {/* Nombre */}
            <div>
              <label className="text-sm font-medium">Nombre *</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Medialunas de manteca"
                required
              />
            </div>

            {/* Descripción */}
            <div>
              <label className="text-sm font-medium">Descripción</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describí tu producto..."
                rows={3}
              />
            </div>

            {/* Precio */}
            <div>
              <label className="text-sm font-medium">Precio (ARS) *</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>

            {/* Categoría */}
            <div>
              <label className="text-sm font-medium">Categoría</label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ej: Panadería, Bebidas, etc."
              />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <Package className="h-4 w-4 mr-2" />
                  Crear Producto
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
      )}
    </div>
  );
}
