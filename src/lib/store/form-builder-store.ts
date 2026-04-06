import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import type {
  Form,
  FormField,
  FormPage,
  FieldType,
  ConditionalLogic,
  FormSettings,
  FieldOption,
  AvailabilitySlot,
  FormIntegration,
} from "@/types/form";

interface FormBuilderState {
  form: Form | null;
  selectedFieldId: string | null;
  selectedPageId: string | null;
  isDirty: boolean;
  isSaving: boolean;
  isPreviewMode: boolean;
  lastSavedAt: Date | null;
  lastPublishedAt: Date | null;

  // Form CRUD
  initForm: (form?: Partial<Form>) => void;
  updateFormMeta: (data: Partial<Form>) => void;
  updateSettings: (settings: Partial<FormSettings>) => void;
  markAsSaved: () => void;
  markAsPublished: () => void;
  canPublish: () => boolean;

  // Page management
  addPage: () => void;
  removePage: (pageId: string) => void;
  updatePage: (pageId: string, data: Partial<FormPage>) => void;
  reorderPages: (pages: FormPage[]) => void;
  selectPage: (pageId: string) => void;

  // Field management
  addField: (type: FieldType) => void;
  removeField: (fieldId: string) => void;
  updateField: (fieldId: string, data: Partial<FormField>) => void;
  reorderFields: (pageId: string, fields: FormField[]) => void;
  duplicateField: (fieldId: string) => void;
  selectField: (fieldId: string | null) => void;

  // Field options
  addFieldOption: (fieldId: string) => void;
  removeFieldOption: (fieldId: string, optionId: string) => void;
  updateFieldOption: (fieldId: string, optionId: string, data: Partial<FieldOption>) => void;

  // Conditional logic
  addConditionalLogic: (logic: ConditionalLogic) => void;
  removeConditionalLogic: (logicId: string) => void;
  updateConditionalLogic: (logicId: string, data: Partial<ConditionalLogic>) => void;

  // Availability
  addAvailabilitySlot: (slot: Omit<AvailabilitySlot, "id">) => void;
  removeAvailabilitySlot: (slotId: string) => void;
  updateAvailabilitySlot: (slotId: string, data: Partial<AvailabilitySlot>) => void;

  // Integrations
  addIntegration: (integration: Omit<FormIntegration, "id">) => void;
  removeIntegration: (integrationId: string) => void;
  updateIntegration: (integrationId: string, data: Partial<FormIntegration>) => void;

  // UI State
  setPreviewMode: (enabled: boolean) => void;
  setDirty: (dirty: boolean) => void;
  setSaving: (saving: boolean) => void;
  reset: () => void;
}

const defaultSettings: FormSettings = {
  theme: "light",
  primaryColor: "#6366f1",
  showProgressBar: true,
  allowBackNavigation: true,
  submitButtonText: "Submit",
  successMessage: "Thank you for your submission!",
};

function createDefaultField(type: FieldType): FormField {
  const baseField: FormField = {
    id: uuidv4(),
    type,
    label: getDefaultLabel(type),
    placeholder: getDefaultPlaceholder(type),
    validation: { required: false },
    order: 0,
    settings: {},
  };

  if (type === "multipleChoice" || type === "dropdown" || type === "checkbox") {
    baseField.options = [
      { id: uuidv4(), label: "Option 1", value: "option_1" },
      { id: uuidv4(), label: "Option 2", value: "option_2" },
    ];
  }

  if (type === "rating") {
    baseField.settings = { maxRating: 5 };
  }

  return baseField;
}

function getDefaultLabel(type: FieldType): string {
  const labels: Record<FieldType, string> = {
    header: "Header",
    shortText: "Short Text",
    longText: "Long Text",
    multipleChoice: "Multiple Choice",
    checkbox: "Checkboxes",
    dropdown: "Dropdown",
    date: "Date",
    time: "Time",
    file: "File Upload",
    rating: "Rating",
    signature: "Signature",
    availability: "Availability",
  };
  return labels[type];
}

function getDefaultPlaceholder(type: FieldType): string {
  const placeholders: Record<FieldType, string> = {
    header: "# Your Header Here\n\nWrite your description using **markdown**.",
    shortText: "Enter your answer...",
    longText: "Type your response here...",
    multipleChoice: "",
    checkbox: "",
    dropdown: "Select an option",
    date: "",
    time: "",
    file: "Upload a file",
    rating: "",
    signature: "",
    availability: "",
  };
  return placeholders[type];
}

const initialState = {
  form: null as Form | null,
  selectedFieldId: null as string | null,
  selectedPageId: null as string | null,
  isDirty: false,
  isSaving: false,
  isPreviewMode: false,
  lastSavedAt: null as Date | null,
  lastPublishedAt: null as Date | null,
};

export const useFormBuilderStore = create<FormBuilderState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        initForm: (formData) => {
          const defaultPage: FormPage = {
            id: uuidv4(),
            title: "Page 1",
            fields: [],
            order: 0,
          };

          const form: Form = {
            id: formData?.id ?? uuidv4(),
            title: formData?.title ?? "Untitled Form",
            description: formData?.description ?? "",
            slug: formData?.slug,
            pages: formData?.pages ?? [defaultPage],
            conditionalLogic: formData?.conditionalLogic ?? [],
            settings: { ...defaultSettings, ...formData?.settings },
            availabilitySlots: formData?.availabilitySlots ?? [],
            integrations: formData?.integrations ?? [],
            status: formData?.status ?? "draft",
            createdAt: formData?.createdAt ?? new Date(),
            updatedAt: new Date(),
            publishedAt: formData?.publishedAt,
          };

          set({
            form,
            selectedPageId: form.pages[0]?.id ?? null,
            selectedFieldId: null,
            isDirty: false,
            lastSavedAt: formData?.updatedAt ? new Date(formData.updatedAt) : null,
            lastPublishedAt: formData?.publishedAt ? new Date(formData.publishedAt) : null,
          });
        },

        updateFormMeta: (data) => {
          const { form } = get();
          if (!form) return;
          set({
            form: { ...form, ...data, updatedAt: new Date() },
            isDirty: true,
          });
        },

        updateSettings: (settings) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              settings: { ...form.settings, ...settings },
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        addPage: () => {
          const { form } = get();
          if (!form) return;
          const newPage: FormPage = {
            id: uuidv4(),
            title: `Page ${form.pages.length + 1}`,
            fields: [],
            order: form.pages.length,
          };
          set({
            form: {
              ...form,
              pages: [...form.pages, newPage],
              updatedAt: new Date(),
            },
            selectedPageId: newPage.id,
            isDirty: true,
          });
        },

        removePage: (pageId) => {
          const { form } = get();
          if (!form || form.pages.length <= 1) return;
          const pages = form.pages.filter((p) => p.id !== pageId);
          set({
            form: {
              ...form,
              pages: pages.map((p, i) => ({ ...p, order: i })),
              updatedAt: new Date(),
            },
            selectedPageId: pages[0]?.id ?? null,
            isDirty: true,
          });
        },

        updatePage: (pageId, data) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              pages: form.pages.map((p) =>
                p.id === pageId ? { ...p, ...data } : p
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        reorderPages: (pages) => {
          const { form } = get();
          if (!form) return;
          set({
            form: { ...form, pages, updatedAt: new Date() },
            isDirty: true,
          });
        },

        selectPage: (pageId) => {
          set({ selectedPageId: pageId, selectedFieldId: null });
        },

        addField: (type) => {
          const { form, selectedPageId } = get();
          if (!form || !selectedPageId) return;
          const newField = createDefaultField(type);
          set({
            form: {
              ...form,
              pages: form.pages.map((p) => {
                if (p.id !== selectedPageId) return p;
                const fields = [...p.fields, { ...newField, order: p.fields.length }];
                return { ...p, fields };
              }),
              updatedAt: new Date(),
            },
            selectedFieldId: newField.id,
            isDirty: true,
          });
        },

        removeField: (fieldId) => {
          const { form, selectedPageId } = get();
          if (!form || !selectedPageId) return;
          set({
            form: {
              ...form,
              pages: form.pages.map((p) => {
                if (p.id !== selectedPageId) return p;
                return {
                  ...p,
                  fields: p.fields
                    .filter((f) => f.id !== fieldId)
                    .map((f, i) => ({ ...f, order: i })),
                };
              }),
              updatedAt: new Date(),
            },
            selectedFieldId: null,
            isDirty: true,
          });
        },

        updateField: (fieldId, data) => {
          const { form, selectedPageId } = get();
          if (!form || !selectedPageId) return;
          set({
            form: {
              ...form,
              pages: form.pages.map((p) => {
                if (p.id !== selectedPageId) return p;
                return {
                  ...p,
                  fields: p.fields.map((f) =>
                    f.id === fieldId ? { ...f, ...data } : f
                  ),
                };
              }),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        reorderFields: (pageId, fields) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              pages: form.pages.map((p) =>
                p.id === pageId ? { ...p, fields } : p
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        duplicateField: (fieldId) => {
          const { form, selectedPageId } = get();
          if (!form || !selectedPageId) return;
          const page = form.pages.find((p) => p.id === selectedPageId);
          if (!page) return;
          const field = page.fields.find((f) => f.id === fieldId);
          if (!field) return;
          const newField: FormField = {
            ...field,
            id: uuidv4(),
            label: `${field.label} (copy)`,
            order: page.fields.length,
          };
          set({
            form: {
              ...form,
              pages: form.pages.map((p) => {
                if (p.id !== selectedPageId) return p;
                return { ...p, fields: [...p.fields, newField] };
              }),
              updatedAt: new Date(),
            },
            selectedFieldId: newField.id,
            isDirty: true,
          });
        },

        selectField: (fieldId) => {
          set({ selectedFieldId: fieldId });
        },

        addFieldOption: (fieldId) => {
          const { form, selectedPageId } = get();
          if (!form || !selectedPageId) return;
          const page = form.pages.find((p) => p.id === selectedPageId);
          if (!page) return;
          const field = page.fields.find((f) => f.id === fieldId);
          if (!field) return;
          const optionCount = (field.options?.length ?? 0) + 1;
          const newOption: FieldOption = {
            id: uuidv4(),
            label: `Option ${optionCount}`,
            value: `option_${optionCount}`,
          };
          set({
            form: {
              ...form,
              pages: form.pages.map((p) => {
                if (p.id !== selectedPageId) return p;
                return {
                  ...p,
                  fields: p.fields.map((f) => {
                    if (f.id !== fieldId) return f;
                    return { ...f, options: [...(f.options ?? []), newOption] };
                  }),
                };
              }),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        removeFieldOption: (fieldId, optionId) => {
          const { form, selectedPageId } = get();
          if (!form || !selectedPageId) return;
          set({
            form: {
              ...form,
              pages: form.pages.map((p) => {
                if (p.id !== selectedPageId) return p;
                return {
                  ...p,
                  fields: p.fields.map((f) => {
                    if (f.id !== fieldId) return f;
                    return {
                      ...f,
                      options: f.options?.filter((o) => o.id !== optionId),
                    };
                  }),
                };
              }),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        updateFieldOption: (fieldId, optionId, data) => {
          const { form, selectedPageId } = get();
          if (!form || !selectedPageId) return;
          set({
            form: {
              ...form,
              pages: form.pages.map((p) => {
                if (p.id !== selectedPageId) return p;
                return {
                  ...p,
                  fields: p.fields.map((f) => {
                    if (f.id !== fieldId) return f;
                    return {
                      ...f,
                      options: f.options?.map((o) =>
                        o.id === optionId ? { ...o, ...data } : o
                      ),
                    };
                  }),
                };
              }),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        addConditionalLogic: (logic) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              conditionalLogic: [...form.conditionalLogic, logic],
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        removeConditionalLogic: (logicId) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              conditionalLogic: form.conditionalLogic.filter(
                (l) => l.id !== logicId
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        updateConditionalLogic: (logicId, data) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              conditionalLogic: form.conditionalLogic.map((l) =>
                l.id === logicId ? { ...l, ...data } : l
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        addAvailabilitySlot: (slot) => {
          const { form } = get();
          if (!form) return;
          const newSlot: AvailabilitySlot = { ...slot, id: uuidv4() };
          set({
            form: {
              ...form,
              availabilitySlots: [...(form.availabilitySlots ?? []), newSlot],
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        removeAvailabilitySlot: (slotId) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              availabilitySlots: form.availabilitySlots?.filter(
                (s) => s.id !== slotId
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        updateAvailabilitySlot: (slotId, data) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              availabilitySlots: form.availabilitySlots?.map((s) =>
                s.id === slotId ? { ...s, ...data } : s
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        addIntegration: (integration) => {
          const { form } = get();
          if (!form) return;
          const newIntegration: FormIntegration = {
            ...integration,
            id: uuidv4(),
          };
          set({
            form: {
              ...form,
              integrations: [...form.integrations, newIntegration],
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        removeIntegration: (integrationId) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              integrations: form.integrations.filter(
                (i) => i.id !== integrationId
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        updateIntegration: (integrationId, data) => {
          const { form } = get();
          if (!form) return;
          set({
            form: {
              ...form,
              integrations: form.integrations.map((i) =>
                i.id === integrationId ? { ...i, ...data } : i
              ),
              updatedAt: new Date(),
            },
            isDirty: true,
          });
        },

        setPreviewMode: (enabled) => {
          set({ isPreviewMode: enabled });
        },

        setDirty: (dirty) => {
          set({ isDirty: dirty });
        },

        setSaving: (saving) => {
          set({ isSaving: saving });
        },

        markAsSaved: () => {
          set({ lastSavedAt: new Date() });
        },

        markAsPublished: () => {
          const { form } = get();
          set({
            lastPublishedAt: new Date(),
            isDirty: false,
            form: form ? { ...form, status: "published" as const } : null,
          });
        },

        canPublish: () => {
          const { form, isDirty, lastSavedAt, lastPublishedAt } = get();
          if (!form) return false;
          if (form.status === "archived") return false;
          if (isDirty) return false;
          if (!lastSavedAt) return true;
          if (form.status !== "published") return true;
          if (!lastPublishedAt) return true;
          return lastSavedAt > lastPublishedAt;
        },

        reset: () => {
          set(initialState);
        },
      }),
      {
        name: "formcraft-builder",
        partialize: (state) => ({ form: state.form }),
      }
    )
  )
);

