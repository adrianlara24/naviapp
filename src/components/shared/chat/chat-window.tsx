import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useState, useRef, useEffect } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Spinner } from "~/components/ui/spinner";
import { Send, MessageCircle } from "lucide-react";
import { cn } from "~/lib/utils";
import type { Id } from "../../../../convex/_generated/dataModel";

interface ChatWindowProps {
  orderId: Id<"orders">;
  disabled?: boolean;
  disabledReason?: string;
}

export function ChatWindow({ orderId, disabled = false, disabledReason }: ChatWindowProps) {
  const messages = useQuery(api.messages.getMessages, { orderId });
  const sendMessage = useMutation(api.messages.sendMessage);
  const markAsRead = useMutation(api.messages.markMessagesAsRead);

  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Marcar mensajes como leídos
  useEffect(() => {
    if (messages && messages.length > 0) {
      markAsRead({ orderId });
    }
  }, [messages, orderId, markAsRead]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      await sendMessage({
        orderId,
        content: newMessage.trim(),
      });
      setNewMessage("");
      inputRef.current?.focus();
    } catch (error) {
      console.error("Error al enviar mensaje:", error);
    } finally {
      setIsSending(false);
    }
  };

  if (messages === undefined) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface">
      {/* Lista de mensajes */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-16 w-16 mx-auto rounded-full bg-surface-container-low flex items-center justify-center mb-4">
              <MessageCircle className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">No hay mensajes aún</p>
            <p className="text-sm text-muted-foreground mt-1">
              Enviá un mensaje para iniciar la conversación
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message._id}
              className={cn(
                "flex",
                message.isOwn ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-[1.25rem] px-4 py-3",
                  message.isOwn
                    ? "gradient-primary text-primary-foreground rounded-br-sm"
                    : "bg-surface-container-lowest text-foreground rounded-bl-sm shadow-ambient-sm"
                )}
              >
                {!message.isOwn && (
                  <p className="text-xs font-semibold mb-1 text-primary">
                    {message.senderName}
                  </p>
                )}
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                <p
                  className={cn(
                    "text-xs mt-2",
                    message.isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
                  )}
                >
                  {new Date(message.createdAt).toLocaleTimeString("es-AR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input de mensaje */}
      {disabled ? (
        <div className="p-4 text-center bg-surface-container-low rounded-t-[1.5rem]">
          <p className="text-muted-foreground text-sm">
            {disabledReason ?? "El chat está cerrado."}
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSend}
          className="p-4 flex gap-3 bg-surface-container-low"
        >
          <Input
            ref={inputRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Message Clara..."
            disabled={isSending}
            className="flex-1 rounded-full bg-surface-container-lowest"
          />
          <Button
            type="submit"
            disabled={isSending || !newMessage.trim()}
            size="icon"
            className="rounded-full h-11 w-11"
          >
            {isSending ? <Spinner size="sm" /> : <Send className="h-5 w-5" />}
          </Button>
        </form>
      )}
    </div>
  );
}
