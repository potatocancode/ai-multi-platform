"use client";

import { useEffect, useState } from "react";
import { Lock, Sparkles } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MODELS, type ModelTier } from "@/lib/ai/models";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (id: string) => void;
  userPlan: "free" | "pro" | "enterprise";
  disabled?: boolean;
}

export function ModelSelector({ value, onChange, userPlan, disabled }: Props) {
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(
    null
  );

  useEffect(() => {
    fetch("/api/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setUsage({ used: d.used, limit: d.limit }))
      .catch(() => {});
  }, [value]);

  const allModels = Object.values(MODELS);
  const free = allModels.filter((m) => m.tier === "free");
  const pro = allModels.filter((m) => m.tier === "pro");

  function isLocked(tier: ModelTier) {
    return tier === "pro" && userPlan === "free";
  }

  return (
    <div className="flex items-center gap-3">
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className="w-[220px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel className="flex items-center gap-1 text-xs">
              <Sparkles className="h-3 w-3" /> 免費可用
            </SelectLabel>
            {free.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel className="flex items-center gap-1 text-xs">
              <Lock className="h-3 w-3" /> 付費方案
            </SelectLabel>
            {pro.map((m) => (
              <SelectItem
                key={m.id}
                value={m.id}
                disabled={isLocked(m.tier)}
                className={cn(isLocked(m.tier) && "opacity-50")}
              >
                {m.label}
                {isLocked(m.tier) && " 🔒"}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {usage && (
        <span className="hidden text-xs text-muted-foreground sm:inline">
          今日 {usage.used}/{usage.limit}
        </span>
      )}
    </div>
  );
}
