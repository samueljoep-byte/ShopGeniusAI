
import { useState } from "react";
import { sendChatMessage } from "../services/chatbotService";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm ShopGenius AI. How can I help you find products today?",
    },
  ]);

  const handleSend = async (e) => {
    e.preventDefault();

    const userMessage = message.trim();
    if (!userMessage || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const reply = await sendChatMessage(userMessage);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: reply },
      ]);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Unable to contact the AI assistant. Please try again.";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: errorMessage },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="mb-3 flex h-[500px] w-[350px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-indigo-600 p-4 text-white">
            <div>
              <h3 className="font-bold">ShopGenius AI</h3>
              <p className="text-xs text-indigo-100">
                Powered by local AI
              </p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="text-xl"
              aria-label="Close chatbot"
            >
              ×
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${
                    item.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "border bg-white text-gray-800"
                  }`}
                >
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <p className="text-sm text-gray-500">
                ShopGenius AI is thinking...
              </p>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="flex gap-2 border-t bg-white p-3"
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about products..."
              className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-2xl text-white shadow-lg hover:bg-indigo-700"
        aria-label="Open ShopGenius AI"
      >
        {isOpen ? "×" : "💬"}
      </button>
    </div>
  );
}

