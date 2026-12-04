import { useState } from "react";
import { sendChatMessage } from "../services/chatbotService";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm ShopGenius AI. Tell me what you're looking for, your budget, or the features you need. I'll help you explore our products.",
    },
  ]);

  const handleSend = async (event) => {
    event.preventDefault();

    const userMessage = message.trim();
    if (!userMessage || loading) return;

    setMessages((current) => [
      ...current,
      { role: "user", text: userMessage },
    ]);
    setMessage("");
    setLoading(true);

    try {
      const reply = await sendChatMessage(userMessage);
      setMessages((current) => [
        ...current,
        { role: "assistant", text: reply },
      ]);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "The AI assistant is temporarily unavailable. Please try again shortly.";

      setMessages((current) => [
        ...current,
        { role: "assistant", text: errorMessage },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <section
          className="mb-3 flex h-[520px] w-[360px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          aria-label="ShopGenius AI shopping assistant"
        >
          <header className="flex items-center justify-between bg-indigo-600 p-4 text-white">
            <div>
              <h3 className="font-bold">ShopGenius AI</h3>
              <p className="text-xs text-indigo-100">
                AI shopping assistant · Product-aware
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg px-2 text-xl hover:bg-indigo-500"
              aria-label="Close chatbot"
            >
              ×
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4"
            aria-live="polite"
          >
            {messages.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm leading-relaxed ${
                    item.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <p className="text-sm text-slate-500" role="status">
                ShopGenius AI is thinking...
              </p>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="flex gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about products or your budget..."
              aria-label="Message ShopGenius AI"
              maxLength={1000}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-2xl text-white shadow-lg transition hover:bg-indigo-700"
        aria-label={isOpen ? "Close ShopGenius AI" : "Open ShopGenius AI"}
        aria-expanded={isOpen}
      >
        {isOpen ? "×" : "💬"}
      </button>
    </div>
  );
}

