import type {
  ConditionalLogic,
  ConditionRule,
  FormField,
  FormPage,
} from "@/types/form";

/**
 * Evaluates a single condition rule against a field value.
 * @param rule - The condition rule to evaluate
 * @param fieldValue - The current value of the field
 * @returns Whether the condition is satisfied
 */
export function evaluateConditionRule(
  rule: ConditionRule,
  fieldValue: unknown
): boolean {
  const { operator, value } = rule;

  switch (operator) {
    case "equals":
      return fieldValue === value;
    case "notEquals":
      return fieldValue !== value;
    case "contains":
      if (typeof fieldValue === "string") {
        return fieldValue.includes(String(value));
      }
      if (Array.isArray(fieldValue)) {
        return fieldValue.includes(value);
      }
      return false;
    case "notContains":
      if (typeof fieldValue === "string") {
        return !fieldValue.includes(String(value));
      }
      if (Array.isArray(fieldValue)) {
        return !fieldValue.includes(value);
      }
      return true;
    case "greaterThan":
      return Number(fieldValue) > Number(value);
    case "lessThan":
      return Number(fieldValue) < Number(value);
    case "isEmpty":
      return (
        fieldValue === undefined ||
        fieldValue === null ||
        fieldValue === "" ||
        (Array.isArray(fieldValue) && fieldValue.length === 0)
      );
    case "isNotEmpty":
      return (
        fieldValue !== undefined &&
        fieldValue !== null &&
        fieldValue !== "" &&
        !(Array.isArray(fieldValue) && fieldValue.length === 0)
      );
    default:
      return false;
  }
}

/**
 * Evaluates all rules in a conditional logic with AND/OR operator.
 * @param logic - The conditional logic configuration
 * @param formValues - Current form values keyed by field ID
 * @returns Whether the logic condition is satisfied
 */
export function evaluateConditionalLogic(
  logic: ConditionalLogic,
  formValues: Record<string, unknown>
): boolean {
  if (logic.rules.length === 0) return false;

  const results = logic.rules.map((rule) => {
    const fieldValue = formValues[rule.fieldId];
    return evaluateConditionRule(rule, fieldValue);
  });

  if (logic.operator === "and") {
    return results.every(Boolean);
  }
  return results.some(Boolean);
}

/**
 * Determines which fields should be visible based on conditional logic.
 * @param pages - Form pages with fields
 * @param conditionalLogic - Array of conditional logic rules
 * @param formValues - Current form values
 * @returns Set of field IDs that should be hidden
 */
export function getHiddenFields(
  pages: FormPage[],
  conditionalLogic: ConditionalLogic[],
  formValues: Record<string, unknown>
): Set<string> {
  const hiddenFields = new Set<string>();

  for (const logic of conditionalLogic) {
    const isConditionMet = evaluateConditionalLogic(logic, formValues);

    if (logic.action.type === "show" && !isConditionMet) {
      if (logic.action.targetFieldId) {
        hiddenFields.add(logic.action.targetFieldId);
      }
    }

    if (logic.action.type === "hide" && isConditionMet) {
      if (logic.action.targetFieldId) {
        hiddenFields.add(logic.action.targetFieldId);
      }
    }
  }

  return hiddenFields;
}

/**
 * Gets the next page to show based on conditional logic (skip/redirect).
 * @param currentPageId - Current page ID
 * @param pages - All form pages
 * @param conditionalLogic - Conditional logic rules
 * @param formValues - Current form values
 * @returns Next page ID or null if no skip/redirect
 */
export function getNextPage(
  currentPageId: string,
  pages: FormPage[],
  conditionalLogic: ConditionalLogic[],
  formValues: Record<string, unknown>
): string | null {
  const currentPageIndex = pages.findIndex((p) => p.id === currentPageId);
  if (currentPageIndex === -1) return null;

  for (const logic of conditionalLogic) {
    const isConditionMet = evaluateConditionalLogic(logic, formValues);

    if (logic.action.type === "skipTo" && isConditionMet) {
      if (logic.action.targetPageId) {
        const targetIndex = pages.findIndex(
          (p) => p.id === logic.action.targetPageId
        );
        if (targetIndex > currentPageIndex) {
          return logic.action.targetPageId;
        }
      }
    }

    if (logic.action.type === "redirectTo" && isConditionMet) {
      if (logic.action.url) {
        return `redirect:${logic.action.url}`;
      }
    }
  }

  return null;
}

/**
 * Validates that conditional logic references valid fields.
 * @param logic - Conditional logic to validate
 * @param fields - All form fields
 * @returns Validation result with errors
 */
export function validateConditionalLogic(
  logic: ConditionalLogic,
  fields: FormField[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const fieldIds = new Set(fields.map((f) => f.id));

  for (const rule of logic.rules) {
    if (!fieldIds.has(rule.fieldId)) {
      errors.push(`Rule references non-existent field: ${rule.fieldId}`);
    }
  }

  if (
    logic.action.targetFieldId &&
    !fieldIds.has(logic.action.targetFieldId)
  ) {
    errors.push(
      `Action targets non-existent field: ${logic.action.targetFieldId}`
    );
  }

  return { valid: errors.length === 0, errors };
}
