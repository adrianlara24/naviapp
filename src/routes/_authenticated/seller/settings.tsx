import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Spinner } from "~/components/ui/spinner";
import { SellerLayout } from "~/components/layout/seller-layout";
import { Upload, MapPin, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/seller/settings")({
  component: SellerSettingsPage,
});

function SellerSettingsPage() {
  const myStore = useQuery(api.stores.getMyStore);
  const updateStore = useMutation(api.stores.updateStore);
  const updateSchedule = useMutation(api.stores.updateSchedule);
  const generateUploadUrl = useMutation(api.stores.generateUploadUrl);

  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Verificar disponibilidad del nombre (excluyendo la tienda actual)
  const nameCheck = useQuery(
    api.stores.checkStoreName,
    myStore && name.trim().length >= 3 && name.trim().toLowerCase() !== myStore.name.toLowerCase()
      ? { name: name.trim(), excludeStoreId: myStore._id }
      : "skip"
  );

  type ScheduleDay = {
    day: string;
    isOpen: boolean;
    openTime?: string;
    closeTime?: string;
  };

  const defaultSchedule: ScheduleDay[] = [
    { day: "lunes", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "martes", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "miercoles", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "jueves", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "viernes", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "sabado", isOpen: false, openTime: "09:00", closeTime: "14:00" },
    { day: "domingo", isOpen: false },
  ];

  const [schedule, setSchedule] = useState<ScheduleDay[]>(defaultSchedule);

  // Cargar datos existentes
  useEffect(() => {
    if (myStore) {
      setName(myStore.name);
      setDescription(myStore.description ?? "");
      setAddress(myStore.address);
      if (myStore.schedule) {
        setSchedule(myStore.schedule);
      }
    }
  }, [myStore]);

  const handleSaveAll = async () => {
    if (!name.trim() || !address.trim()) return;
    if (nameCheck && !nameCheck.available) {
      setError("Este nombre de tienda ya está en uso");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      await Promise.all([
        updateStore({
          name: name.trim(),
          description: description.trim() || undefined,
          address: address.trim(),
        }),
        updateSchedule({ schedule }),
      ]);
    } catch (error: any) {
      console.error("Error al guardar:", error);
      setError(error.message || "Error al guardar los cambios");
    } finally {
      setIsLoading(false);
    }
  };

  const isNameChanged = myStore && name.trim().toLowerCase() !== myStore.name.toLowerCase();

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await response.json();
      await updateStore({ logoId: storageId });
    } catch (error) {
      console.error("Error al subir logo:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScheduleChange = (
    index: number,
    field: keyof ScheduleDay,
    value: string | boolean
  ) => {
    const newSchedule = [...schedule];
    const currentDay = newSchedule[index];
    if (currentDay) {
      newSchedule[index] = { ...currentDay, [field]: value };
      setSchedule(newSchedule);
    }
  };

  const toggleStoreActive = async () => {
    if (!myStore) return;
    setIsLoading(true);
    try {
      await updateStore({ isActive: !myStore.isActive });
    } catch (error) {
      console.error("Error al cambiar estado:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // El SellerLayout maneja loading y redirección si no hay tienda
  if (!myStore) {
    return null;
  }

  return (
    <SellerLayout>
      <div className="max-w-4xl">
        <div className="grid gap-6 md:grid-cols-2">
        {/* Información básica */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Información</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Logo */}
              <div className="flex items-center gap-4">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="h-20 w-20 rounded-full bg-muted flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors overflow-hidden"
                >
                  {myStore.logoUrl ? (
                    <img
                      src={myStore.logoUrl}
                      alt="Logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Cambiar logo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG hasta 2MB
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Nombre *</label>
                <Input
                  value={name || myStore.name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError("");
                  }}
                  className={isNameChanged && nameCheck && !nameCheck.available ? "border-red-500" : ""}
                />
                {isNameChanged && nameCheck && !nameCheck.available && (
                  <p className="text-sm text-red-500 mt-1">
                    Este nombre de tienda ya está en uso
                  </p>
                )}
                {isNameChanged && nameCheck && nameCheck.available && (
                  <p className="text-sm text-green-600 mt-1">
                    Nombre disponible
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium">Descripción</label>
                <Textarea
                  value={description || myStore.description || ""}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div>
                <label className="text-sm font-medium flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  Dirección *
                </label>
                <Input
                  value={address || myStore.address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Horarios */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Horarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {schedule.map((day, index) => (
                <div
                  key={day.day}
                  className="flex items-center gap-2 text-sm"
                >
                  <label className="flex items-center gap-2 w-24">
                    <input
                      type="checkbox"
                      checked={day.isOpen}
                      onChange={(e) =>
                        handleScheduleChange(index, "isOpen", e.target.checked)
                      }
                      className="rounded"
                    />
                    <span className="capitalize">{day.day}</span>
                  </label>

                  {day.isOpen && (
                    <>
                      <Input
                        type="time"
                        value={day.openTime || "09:00"}
                        onChange={(e) =>
                          handleScheduleChange(index, "openTime", e.target.value)
                        }
                        className="w-28"
                      />
                      <span>-</span>
                      <Input
                        type="time"
                        value={day.closeTime || "18:00"}
                        onChange={(e) =>
                          handleScheduleChange(index, "closeTime", e.target.value)
                        }
                        className="w-28"
                      />
                    </>
                  )}

                  {!day.isOpen && (
                    <span className="text-muted-foreground">Cerrado</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-red-500 text-center mt-4">{error}</p>
        )}

        {/* Botones de acción */}
        <div className="flex gap-2 mt-6">
          <Button
            onClick={handleSaveAll}
            disabled={isLoading || (isNameChanged && nameCheck && !nameCheck.available)}
            className="flex-1"
          >
            {isLoading ? <Spinner size="sm" /> : "Guardar Cambios"}
          </Button>
          <Button
            variant={myStore.isActive ? "destructive" : "default"}
            onClick={toggleStoreActive}
            disabled={isLoading}
          >
            {myStore.isActive ? "Desactivar" : "Activar"}
          </Button>
        </div>
      </div>
    </SellerLayout>
  );
}
