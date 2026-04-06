"use client";

import React, { memo, useCallback, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2, GitBranch } from "lucide-react";
import type {
  ConditionalLogic,
  ConditionRule,
  ConditionOperator,
  ConditionActionType,
} from "@/types/form";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const OPERATORS: { value: ConditionOperator; label: string }[] = [
  { value: "equals", label: "equals" },
  { value: "notEquals", label: "not equals" },
  { value: "contains", label: "contains" },
  { value: "notContains", label: "not contains" },
  { value: "greaterThan", label: "greater than" },
  { value: "lessThan", label: "less than" },
  { value: "isEmpty", label: "is empty" },
  { value: "isNotEmpty", label: "is not empty" },
];

const ACTION_TYPES: { value: ConditionActionType; label: string }[] = [
  { value: "show", label: "Show field" },
  { value: "hide", label: "Hide field" },
  { value: "skipTo", label: "Skip to page" },
  { value: "redirectTo", label: "Redirect to URL" },
];

export const ConditionalLogicBuilder = memo(function ConditionalLogicBuilder() {
  const {
    form,
    addConditionalLogic,
    removeConditionalLogic,
    updateConditionalLogic,
  } = useFormBuilderStore();

  const allFields = useMemo(
    () =>
      form?.pages.flatMap((p) =>
        p.fields.map((f) => ({ id: f.id, label: f.label, pageId: p.id }))
      ) ?? [],
    [form?.pages]
  );

  const pages = form?.pages ?? [];
  const logicRules = useMemo(() => form?.conditionalLogic ?? [], [form?.conditionalLogic]);

  const handleAddLogic = useCallback(() => {
    const newLogic: ConditionalLogic = {
      id: uuidv4(),
      name: `Rule ${logicRules.length + 1}`,
      rules: [
        {
          id: uuidv4(),
          fieldId: allFields[0]?.id ?? "",
          operator: "equals",
          value: "",
        },
      ],
      operator: "and",
      action: { type: "show", targetFieldId: "" },
    };
    addConditionalLogic(newLogic);
  }, [logicRules.length, allFields, addConditionalLogic]);

  const handleAddRule = useCallback(
    (logicId: string) => {
      const logic = logicRules.find((l) => l.id === logicId);
      if (!logic) return;
      const newRule: ConditionRule = {
        id: uuidv4(),
        fieldId: allFields[0]?.id ?? "",
        operator: "equals",
        value: "",
      };
      updateConditionalLogic(logicId, {
        rules: [...logic.rules, newRule],
      });
    },
    [logicRules, allFields, updateConditionalLogic]
  );

  const handleRemoveRule = useCallback(
    (logicId: string, ruleId: string) => {
      const logic = logicRules.find((l) => l.id === logicId);
      if (!logic || logic.rules.length <= 1) return;
      updateConditionalLogic(logicId, {
        rules: logic.rules.filter((r) => r.id !== ruleId),
      });
    },
    [logicRules, updateConditionalLogic]
  );

  const handleUpdateRule = useCallback(
    (logicId: string, ruleId: string, data: Partial<ConditionRule>) => {
      const logic = logicRules.find((l) => l.id === logicId);
      if (!logic) return;
      updateConditionalLogic(logicId, {
        rules: logic.rules.map((r) =>
          r.id === ruleId ? { ...r, ...data } : r
        ),
      });
    },
    [logicRules, updateConditionalLogic]
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            <CardTitle>Conditional Logic</CardTitle>
          </div>
          <Button variant="outline" size="sm" onClick={handleAddLogic}>
            <Plus className="mr-1 h-3 w-3" />
            Add Rule
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {logicRules.map((logic) => (
          <div key={logic.id} className="rounded-lg border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Input
                value={logic.name ?? ""}
                onChange={(e) =>
                  updateConditionalLogic(logic.id, { name: e.target.value })
                }
                className="w-48 h-8"
                placeholder="Rule name"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeConditionalLogic(logic.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">If...</Label>
              {logic.rules.map((rule) => (
                <div key={rule.id} className="flex items-center gap-2">
                  <Select
                    value={rule.fieldId}
                    onValueChange={(val) =>
                      handleUpdateRule(logic.id, rule.id, { fieldId: val })
                    }
                  >
                    <SelectTrigger className="w-40 h-8">
                      <SelectValue placeholder="Select field" />
                    </SelectTrigger>
                    <SelectContent>
                      {allFields.map((field) => (
                        <SelectItem key={field.id} value={field.id}>
                          {field.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={rule.operator}
                    onValueChange={(val) =>
                      handleUpdateRule(logic.id, rule.id, {
                        operator: val as ConditionOperator,
                      })
                    }
                  >
                    <SelectTrigger className="w-32 h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OPERATORS.map((op) => (
                        <SelectItem key={op.value} value={op.value}>
                          {op.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {!["isEmpty", "isNotEmpty"].includes(rule.operator) && (
                    <Input
                      value={String(rule.value ?? "")}
                      onChange={(e) =>
                        handleUpdateRule(logic.id, rule.id, {
                          value: e.target.value,
                        })
                      }
                      className="flex-1 h-8"
                      placeholder="Value"
                    />
                  )}

                  {logic.rules.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveRule(logic.id, rule.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleAddRule(logic.id)}
              >
                <Plus className="mr-1 h-3 w-3" />
                Add condition
              </Button>
            </div>

            <div className="space-y-2 border-t pt-3">
              <Label className="text-xs text-muted-foreground">Then...</Label>
              <div className="flex items-center gap-2">
                <Select
                  value={logic.action.type}
                  onValueChange={(val) =>
                    updateConditionalLogic(logic.id, {
                      action: {
                        ...logic.action,
                        type: val as ConditionActionType,
                      },
                    })
                  }
                >
                  <SelectTrigger className="w-40 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTION_TYPES.map((action) => (
                      <SelectItem key={action.value} value={action.value}>
                        {action.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {(logic.action.type === "show" ||
                  logic.action.type === "hide") && (
                  <Select
                    value={logic.action.targetFieldId ?? ""}
                    onValueChange={(val) =>
                      updateConditionalLogic(logic.id, {
                        action: { ...logic.action, targetFieldId: val },
                      })
                    }
                  >
                    <SelectTrigger className="flex-1 h-8">
                      <SelectValue placeholder="Select target field" />
                    </SelectTrigger>
                    <SelectContent>
                      {allFields.map((field) => (
                        <SelectItem key={field.id} value={field.id}>
                          {field.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {logic.action.type === "skipTo" && (
                  <Select
                    value={logic.action.targetPageId ?? ""}
                    onValueChange={(val) =>
                      updateConditionalLogic(logic.id, {
                        action: { ...logic.action, targetPageId: val },
                      })
                    }
                  >
                    <SelectTrigger className="flex-1 h-8">
                      <SelectValue placeholder="Select target page" />
                    </SelectTrigger>
                    <SelectContent>
                      {pages.map((page) => (
                        <SelectItem key={page.id} value={page.id}>
                          {page.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {logic.action.type === "redirectTo" && (
                  <Input
                    value={logic.action.url ?? ""}
                    onChange={(e) =>
                      updateConditionalLogic(logic.id, {
                        action: { ...logic.action, url: e.target.value },
                      })
                    }
                    className="flex-1 h-8"
                    placeholder="https://example.com"
                  />
                )}
              </div>
            </div>
          </div>
        ))}

        {logicRules.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No conditional logic rules. Add rules to create dynamic form behavior.
          </p>
        )}
      </CardContent>
    </Card>
  );
});
