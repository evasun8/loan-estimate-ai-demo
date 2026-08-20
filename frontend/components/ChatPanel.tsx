"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { RotateCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { useLanguage } from "@/contexts/LanguageContext";
import { strings } from "@/lib/strings";
import { postChat } from "@/lib/api-client";
import type { ChatResponseType, EstimateRequest } from "@/lib/types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  responseType?: ChatResponseType;
  formUpdated?: boolean;
  isContactCta?: boolean;
}

interface ChatPanelProps {
  currentFormState: EstimateRequest;
  mergeDelta: (delta: Partial<EstimateRequest>) => void;
  onScrollToContact: () => void;
}

export interface ChatPanelHandle {
  // Sends a fixed question as if the user had typed and submitted it —
  // used by contextual "?" hints elsewhere (e.g. next to the PMI field)
  // to jump straight to an answer via the existing RAG/guardrail path.
  askQuestion: (question: string) => void;
}

// V1 decision (Open Question #4): session/chat history is in-memory only and
// resets on page reload — no localStorage persistence, per no-lead-capture posture.
function makeSessionId(): string {
  return `session_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export const ChatPanel = forwardRef<ChatPanelHandle, ChatPanelProps>(
  function ChatPanel(
    { currentFormState, mergeDelta, onScrollToContact },
    ref
  ) {
  const { language } = useLanguage();
  const t = strings[language];
  const inputId = useId();

  const sessionIdRef = useRef<string>(makeSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(
    null
  );
  const [showMisconceptions, setShowMisconceptions] = useState(false);

  const send = useCallback(async (overrideMessage?: string) => {
    const message = (overrideMessage ?? input).trim();
    if (!message || isSending) return;

    const userMessage: ChatMessage = {
      id: `${Date.now()}_u`,
      role: "user",
      text: message,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);
    setError(false);
    setLastFailedMessage(null);

    try {
      const res = await postChat({
        session_id: sessionIdRef.current,
        message,
        language,
        current_form_state: currentFormState,
      });

      if (res.form_delta) {
        mergeDelta(res.form_delta);
      }

      const assistantMessage: ChatMessage = {
        id: `${Date.now()}_a`,
        role: "assistant",
        text: res.reply_text,
        responseType: res.response_type,
        formUpdated: Boolean(res.form_delta),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // FE proactive contact CTA: once chat produces a complete estimate,
      // suggest contacting the loan officer (PRD Core Feature 7).
      if (res.response_type === "form_fill" && res.estimate) {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}_cta`,
            role: "assistant",
            text: t.chatContactCtaAfterEstimate,
            responseType: "form_fill",
            isContactCta: true,
          },
        ]);
      }
    } catch {
      setError(true);
      setLastFailedMessage(message);
    } finally {
      setIsSending(false);
    }
  }, [input, isSending, language, currentFormState, mergeDelta, t]);

  useImperativeHandle(ref, () => ({
    askQuestion: (question: string) => {
      void send(question);
    },
  }), [send]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <h2 className="text-lg font-semibold">💬 {t.chatHeading}</h2>

      {/* FE-7b: persistent, non-dismissible disclaimer */}
      <div className="rounded-md border border-accent bg-accent/30 px-3 py-2 text-xs text-accent-foreground">
        {t.disclaimerText}
      </div>

      <div className="flex min-h-40 flex-1 flex-col gap-2 overflow-y-auto rounded-md border border-border bg-muted/20 p-3">
        {messages.length === 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">{t.chatEmptyState}</p>
            {showMisconceptions ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowMisconceptions(false)}
                  className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground hover:border-primary hover:text-primary"
                >
                  {t.chatBackLabel}
                </button>
                {t.chatMisconceptions.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => void send(s.question)}
                    disabled={isSending}
                    className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {t.chatSuggestions.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => void send(s.question)}
                    disabled={isSending}
                    className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
                  >
                    {s.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowMisconceptions(true)}
                  className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground hover:border-primary hover:text-primary"
                >
                  {t.chatMisconceptionsLabel}
                </button>
              </div>
            )}
          </div>
        )}
        {messages.map((m) => (
          <ChatBubble
            key={m.id}
            message={m}
            onScrollToContact={onScrollToContact}
          />
        ))}
        {isSending && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner className="size-4" />
            {t.chatSending}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2">
            <p className="text-sm text-destructive">{t.chatErrorGeneric}</p>
            {lastFailedMessage && (
              <button
                type="button"
                aria-label={t.chatRetryAriaLabel}
                onClick={() => void send(lastFailedMessage)}
                disabled={isSending}
                className="flex size-6 shrink-0 items-center justify-center rounded-full border border-destructive/50 text-destructive hover:bg-destructive/10 disabled:opacity-50"
              >
                <RotateCw className="size-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-end gap-2">
        <Textarea
          id={inputId}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t.chatInputPlaceholder}
          rows={2}
          className="min-h-0 flex-1 resize-none"
        />
        <Button onClick={() => void send()} disabled={isSending || !input.trim()}>
          {t.chatSendButton}
        </Button>
      </div>
    </div>
  );
  }
);

function ChatBubble({
  message,
  onScrollToContact,
}: {
  message: ChatMessage;
  onScrollToContact: () => void;
}) {
  const { language } = useLanguage();
  const t = strings[language];

  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
        {message.text}
      </div>
    );
  }

  // FE-7: distinguish response_type variants visually.
  const isRefusal = message.responseType === "refusal";
  const isAdviceRedirect = message.responseType === "advice_redirect";

  const bubbleClass = isRefusal
    ? "border border-dashed border-muted-foreground/40 bg-muted/40 text-muted-foreground"
    : isAdviceRedirect
    ? "border border-primary/40 bg-primary/10"
    : "bg-secondary/50";

  return (
    <div
      className={`mr-auto flex max-w-[85%] flex-col gap-1 rounded-lg px-3 py-2 text-sm ${bubbleClass}`}
    >
      {message.formUpdated && (
        <Badge variant="secondary" className="w-fit">
          {t.chatFormUpdatedIndicator}
        </Badge>
      )}
      <span>{message.text}</span>
      {/* clarify: no form change, prompting for more info — reply text carries the prompt, no extra UI needed */}
      {isAdviceRedirect && (
        <button
          type="button"
          onClick={onScrollToContact}
          className="w-fit text-xs font-medium text-primary underline underline-offset-2"
        >
          {t.chatAdviceRedirectCta}
        </button>
      )}
      {message.isContactCta && (
        <Button size="sm" className="w-fit" onClick={onScrollToContact}>
          {t.contactBannerCta}
        </Button>
      )}
    </div>
  );
}
