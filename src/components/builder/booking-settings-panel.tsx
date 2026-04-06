"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface Credential {
  id: string;
  name: string;
  type: string;
}

export function BookingSettingsPanel() {
  const { form, updateFormMeta, setDirty } = useFormBuilderStore();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loadingCredentials, setLoadingCredentials] = useState(false);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(null);

  const bookingEnabled = form?.bookingEnabled ?? false;
  const bookingMode = form?.bookingMode ?? "separated";
  const dateFieldId = form?.dateFieldId ?? "";
  const timeFieldId = form?.timeFieldId ?? "";
  const datetimeFieldId = form?.datetimeFieldId ?? "";
  const capacityPerSlot = form?.capacityPerSlot ?? 0;
  const availabilityCredentialId = form?.availabilityCredentialId ?? "";
  const availabilityTableName = form?.availabilityTableName ?? "";
  const availabilityDatetimeColumn = form?.availabilityDatetimeColumn ?? "";

  const allFields = useMemo(() => {
    if (!form?.pages) return [];
    return form.pages.flatMap((page) =>
      page.fields.map((field) => ({
        id: field.id,
        label: field.label,
        pageTitle: page.title,
      }))
    );
  }, [form?.pages]);

  useEffect(() => {
    async function fetchCredentials() {
      setLoadingCredentials(true);
      try {
        const res = await fetch("/api/credentials");
        if (res.ok) {
          const data = await res.json();
          setCredentials(data.filter((c: Credential) => c.type === "postgres"));
        }
      } catch (error) {
        console.error("Failed to fetch credentials:", error);
      } finally {
        setLoadingCredentials(false);
      }
    }
    fetchCredentials();
  }, []);

  const saveBookingSettings = useCallback(
    async (data: Partial<typeof form>) => {
      if (!form) return;
      try {
        const res = await fetch(`/api/forms/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          setDirty(false);
        }
      } catch (error) {
        console.error("Failed to save booking settings:", error);
      }
    },
    [form, setDirty]
  );

  const handleChange = useCallback(
    (field: string, value: unknown) => {
      updateFormMeta({ [field]: value });
      setDirty(true);

      if (debounceTimeout) {
        clearTimeout(debounceTimeout);
      }

      const timeout = setTimeout(() => {
        saveBookingSettings({ [field]: value });
      }, 800);

      setDebounceTimeout(timeout);
    },
    [updateFormMeta, setDirty, debounceTimeout, saveBookingSettings]
  );

  const isIncomplete =
    bookingEnabled &&
    (!availabilityCredentialId ||
      !availabilityTableName ||
      !availabilityDatetimeColumn ||
      !bookingMode ||
      (bookingMode === "separated" && (!dateFieldId || !timeFieldId)) ||
      (bookingMode === "unified" && !datetimeFieldId) ||
      (bookingMode === "date_only" && !dateFieldId) ||
      !capacityPerSlot);

  return (
    <Card className="mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Agendamento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="booking-enabled">Agendamento habilitado</Label>
          <Switch
            id="booking-enabled"
            checked={bookingEnabled}
            onCheckedChange={(checked) => handleChange("bookingEnabled", checked)}
          />
        </div>

        {bookingEnabled && (
          <>
            <div className="space-y-2">
              <Label htmlFor="availability-credential">Banco de disponibilidade</Label>
              <Select
                value={availabilityCredentialId}
                onValueChange={(val) => handleChange("availabilityCredentialId", val)}
              >
                <SelectTrigger id="availability-credential">
                  <SelectValue placeholder="Selecione uma credencial" />
                </SelectTrigger>
                <SelectContent>
                  {loadingCredentials ? (
                    <SelectItem value="loading" disabled>
                      Carregando...
                    </SelectItem>
                  ) : credentials.length === 0 ? (
                    <SelectItem value="none" disabled>
                      Nenhuma credencial postgres
                    </SelectItem>
                  ) : (
                    credentials.map((cred) => (
                      <SelectItem key={cred.id} value={cred.id}>
                        {cred.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="availability-table">Tabela de disponibilidade</Label>
              <Input
                id="availability-table"
                placeholder="ex: agendamentos"
                value={availabilityTableName}
                onChange={(e) => handleChange("availabilityTableName", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="availability-datetime-column">Coluna de data e hora</Label>
              <Input
                id="availability-datetime-column"
                placeholder="ex: scheduled_at"
                value={availabilityDatetimeColumn}
                onChange={(e) =>
                  handleChange("availabilityDatetimeColumn", e.target.value)
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Modo de agendamento</Label>
              <RadioGroup
                value={bookingMode}
                onValueChange={(val) => handleChange("bookingMode", val)}
                className="flex flex-col space-y-1"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="separated" id="mode-separated" />
                  <Label htmlFor="mode-separated" className="font-normal">
                    Separado (data + hora)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="unified" id="mode-unified" />
                  <Label htmlFor="mode-unified" className="font-normal">
                    Unificado (data e hora)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="date_only" id="mode-date-only" />
                  <Label htmlFor="mode-date-only" className="font-normal">
                    Somente data
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {bookingMode === "separated" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="date-field">Campo de data</Label>
                  <Select
                    value={dateFieldId}
                    onValueChange={(val) => handleChange("dateFieldId", val)}
                  >
                    <SelectTrigger id="date-field">
                      <SelectValue placeholder="Selecione o campo de data" />
                    </SelectTrigger>
                    <SelectContent>
                      {allFields.length === 0 ? (
                        <SelectItem value="none" disabled>
                          Nenhum campo disponível
                        </SelectItem>
                      ) : (
                        allFields.map((field) => (
                          <SelectItem key={field.id} value={field.id}>
                            {field.label} ({field.pageTitle})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time-field">Campo de hora</Label>
                  <Select
                    value={timeFieldId}
                    onValueChange={(val) => handleChange("timeFieldId", val)}
                  >
                    <SelectTrigger id="time-field">
                      <SelectValue placeholder="Selecione o campo de hora" />
                    </SelectTrigger>
                    <SelectContent>
                      {allFields.length === 0 ? (
                        <SelectItem value="none" disabled>
                          Nenhum campo disponível
                        </SelectItem>
                      ) : (
                        allFields.map((field) => (
                          <SelectItem key={field.id} value={field.id}>
                            {field.label} ({field.pageTitle})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {bookingMode === "unified" && (
              <div className="space-y-2">
                <Label htmlFor="datetime-field">Campo de data e hora</Label>
                <Select
                  value={datetimeFieldId}
                  onValueChange={(val) => handleChange("datetimeFieldId", val)}
                >
                  <SelectTrigger id="datetime-field">
                    <SelectValue placeholder="Selecione o campo de data/hora" />
                  </SelectTrigger>
                  <SelectContent>
                    {allFields.length === 0 ? (
                      <SelectItem value="none" disabled>
                        Nenhum campo disponível
                      </SelectItem>
                    ) : (
                      allFields.map((field) => (
                        <SelectItem key={field.id} value={field.id}>
                          {field.label} ({field.pageTitle})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            {bookingMode === "date_only" && (
              <div className="space-y-2">
                <Label htmlFor="date-field-only">Campo de data</Label>
                <Select
                  value={dateFieldId}
                  onValueChange={(val) => handleChange("dateFieldId", val)}
                >
                  <SelectTrigger id="date-field-only">
                    <SelectValue placeholder="Selecione o campo de data" />
                  </SelectTrigger>
                  <SelectContent>
                    {allFields.length === 0 ? (
                      <SelectItem value="none" disabled>
                        Nenhum campo disponível
                      </SelectItem>
                    ) : (
                      allFields.map((field) => (
                        <SelectItem key={field.id} value={field.id}>
                          {field.label} ({field.pageTitle})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="capacity-per-slot">Vagas por horário</Label>
              <Input
                id="capacity-per-slot"
                type="number"
                placeholder="ex: 10"
                value={capacityPerSlot ?? ""}
                onChange={(e) =>
                  handleChange(
                    "capacityPerSlot",
                    e.target.value ? parseInt(e.target.value, 10) : undefined
                  )
                }
              />
            </div>

            {isIncomplete && (
              <div className="rounded-lg bg-amber-50 p-3 border border-amber-200">
                <p className="text-sm text-amber-800">
                  Configuração de agendamento incompleta
                </p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}