import { z } from "zod";

export const FieldTypeEnum = z.enum([
  "header",
  "shortText",
  "longText",
  "multipleChoice",
  "checkbox",
  "dropdown",
  "date",
  "time",
  "file",
  "rating",
  "signature",
  "availability",
]);

export type FieldType = z.infer<typeof FieldTypeEnum>;

export interface FieldOption {
  id: string;
  label: string;
  value: string;
}

export interface FormFieldValidation {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  customMessage?: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  description?: string;
  options?: FieldOption[];
  validation: FormFieldValidation;
  order: number;
  settings: Record<string, unknown>;
}

export type ConditionOperator = "equals" | "notEquals" | "contains" | "notContains" | "greaterThan" | "lessThan" | "isEmpty" | "isNotEmpty";

export interface ConditionRule {
  id: string;
  fieldId: string;
  operator: ConditionOperator;
  value: string | number | boolean;
}

export type ConditionActionType = "show" | "hide" | "skipTo" | "redirectTo";

export interface ConditionAction {
  type: ConditionActionType;
  targetFieldId?: string;
  targetPageId?: string;
  url?: string;
}

export interface ConditionalLogic {
  id: string;
  name?: string;
  rules: ConditionRule[];
  operator: "and" | "or";
  action: ConditionAction;
}

export interface FormPage {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  order: number;
}

export interface AvailabilitySlot {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  duration: number;
}

export interface FormSettings {
  theme: "light" | "dark" | "system";
  primaryColor: string;
  showProgressBar: boolean;
  allowBackNavigation: boolean;
  submitButtonText: string;
  successMessage: string;
  redirectUrl?: string;
  notificationEmail?: string;
}

export interface Form {
  id: string;
  title: string;
  description?: string;
  slug?: string;
  pages: FormPage[];
  conditionalLogic: ConditionalLogic[];
  settings: FormSettings;
  availabilitySlots?: AvailabilitySlot[];
  integrations: FormIntegration[];
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  bookingEnabled?: boolean;
  bookingMode?: "separated" | "unified" | "date_only";
  dateFieldId?: string;
  timeFieldId?: string;
  datetimeFieldId?: string;
  capacityPerSlot?: number;
  availabilityCredentialId?: string;
  availabilityTableName?: string;
  availabilityDatetimeColumn?: string;
}

export interface FormResponse {
  id: string;
  formId: string;
  data: Record<string, unknown>;
  submittedAt: Date;
  metadata: {
    userAgent?: string;
    ipAddress?: string;
    duration?: number;
  };
}

export type IntegrationType = "googleSheets" | "webhook" | "email";

export interface FormIntegration {
  id: string;
  type: IntegrationType;
  enabled: boolean;
  config: Record<string, unknown>;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  sheetName: string;
  syncEnabled: boolean;
}

export interface WebhookConfig {
  url: string;
  method: "POST" | "PUT";
  headers: Record<string, string>;
}

export interface EmailConfig {
  to: string[];
  subject: string;
  template?: string;
}
