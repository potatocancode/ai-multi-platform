"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Settings, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConversationList } from "./conversation-list";
import { UserMenu } from "./user-menu";
import { DEFAULT_MODEL_ID } from "@/lib/ai/models";

export interface SidebarUser {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  plan: "free" | "pro" | "enterprise";
}

export interface ConversationItem {
  id: string;
  title: string;
  model: string;
  updatedAt: string | Date;
}

export function Sidebar({ user }: { user: SidebarUser }) {
  const router = useRouter();
  const [items, setItems] = useState<ConversationItem[]>([]);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  async function refresh() {
    const res = await fetch("/api/conversations");
    if (res.ok) {
      const data = await res.json();
      setItems(data.conversations);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function newChat() {
    setCreating(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: DEFAULT_MODEL_ID }),
      });
      const data = await res.json();
      if (data.conversation?.id) {
        await refresh();
        router.push(`/chat/${data.conversation.id}`);
      }
    } finally {
      setCreating(false);
    }
  }

  const filtered = search
    ? items.filter((i) =>
        i.title.toLowerCase().includes(search.toLowerCase())
      )
    : items;

  return (
    <aside className="hidden w-72 flex-col border-r bg-muted/30 md:flex">
      <div className="flex h-16 items-center justify-between border-b px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-5 w-5" />
          <span>AI 平台</span>
        </Link>
      </div>

      <div className="space-y-2 p-3">
        <Button
          className="w-full justify-start gap-2"
          onClick={newChat}
          disabled={creating}
        >
          <Plus className="h-4 w-4" />
          新對話
        </Button>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="搜尋對話"
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-3">
        <ConversationList items={filtered} onChange={refresh} />
      </ScrollArea>

      <div className="border-t p-3">
        <Link href="/settings">
          <Button variant="ghost" className="w-full justify-start gap-2">
            <Settings className="h-4 w-4" />
            設定
          </Button>
        </Link>
        <div className="mt-2">
          <UserMenu user={user} />
        </div>
      </div>
    </aside>
  );
}
