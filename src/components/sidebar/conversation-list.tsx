"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { MessageSquare, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn, truncate, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import type { ConversationItem } from "./sidebar";

export function ConversationList({
  items,
  onChange,
}: {
  items: ConversationItem[];
  onChange: () => Promise<void> | void;
}) {
  const params = useParams<{ id?: string }>();
  const router = useRouter();
  const [renaming, setRenaming] = useState<ConversationItem | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [deleting, setDeleting] = useState<ConversationItem | null>(null);

  if (items.length === 0) {
    return (
      <p className="px-2 py-6 text-center text-xs text-muted-foreground">
        還沒有對話。點擊「新對話」開始。
      </p>
    );
  }

  async function doRename() {
    if (!renaming || !renameTitle.trim()) return;
    const res = await fetch(`/api/conversations/${renaming.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: renameTitle.trim() }),
    });
    if (res.ok) {
      toast.success("已重新命名");
      await onChange();
    } else {
      toast.error("重新命名失敗");
    }
    setRenaming(null);
  }

  async function doDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/conversations/${deleting.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("已刪除對話");
      await onChange();
      if (params?.id === deleting.id) router.push("/chat");
    } else {
      toast.error("刪除失敗");
    }
    setDeleting(null);
  }

  return (
    <>
      <ul className="space-y-1 py-2">
        {items.map((item) => {
          const active = params?.id === item.id;
          return (
            <li key={item.id}>
              <div
                className={cn(
                  "group flex items-center gap-1 rounded-md hover:bg-accent",
                  active && "bg-accent"
                )}
              >
                <Link
                  href={`/chat/${item.id}`}
                  className="flex flex-1 items-center gap-2 px-2 py-1.5 text-sm"
                  title={item.title}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{truncate(item.title, 24)}</span>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        setRenameTitle(item.title);
                        setRenaming(item);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                      重新命名
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setDeleting(item)}
                    >
                      <Trash2 className="h-4 w-4" />
                      刪除
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="ml-7 text-xs text-muted-foreground">
                {formatDate(item.updatedAt)}
              </p>
            </li>
          );
        })}
      </ul>

      {/* Rename dialog */}
      <Dialog open={!!renaming} onOpenChange={(o) => !o && setRenaming(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>重新命名對話</DialogTitle>
            <DialogDescription>輸入新的對話名稱</DialogDescription>
          </DialogHeader>
          <Input
            value={renameTitle}
            onChange={(e) => setRenameTitle(e.target.value)}
            maxLength={100}
            onKeyDown={(e) => {
              if (e.key === "Enter") doRename();
            }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenaming(null)}>
              取消
            </Button>
            <Button onClick={doRename}>儲存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete alert */}
      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除這個對話？</AlertDialogTitle>
            <AlertDialogDescription>
              「{deleting?.title}」將永久刪除，此動作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={doDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
