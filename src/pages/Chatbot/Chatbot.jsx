import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  Trash2,
  Wallet,
  TrendingDown,
  PiggyBank,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import aiService from "../../Services/aiService";
import "./Chatbot.css";

const suggestions = [
  { icon: Wallet, text: "How much did I spend this month?" },
  { icon: TrendingDown, text: "Which category has the highest expenses?" },
  { icon: PiggyBank, text: "Give me some budgeting tips." },
];

function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const [financialDataEnabled, setFinancialDataEnabled] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      try {
        const history = await aiService.getHistory();
        if (active) setMessages(history);
      } catch {
        if (active) setError("Unable to load your previous conversations.");
      } finally {
        if (active) setLoadingHistory(false);
      }
    };

    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text = input) => {
    const cleanMessage = text.trim();
    if (!cleanMessage || loading) return;

    setInput("");
    setError("");
    setLoading(true);

    // Optimistic user message. The server stores the authoritative copy.
    const temporaryId = `temporary-${Date.now()}`;
    setMessages((current) => [
      ...current,
      {
        id: temporaryId,
        role: "user",
        content: cleanMessage,
        created_at: new Date().toISOString(),
      },
    ]);

    try {
      const result = await aiService.sendMessage(cleanMessage);
      setFinancialDataEnabled(Boolean(result.financialDataEnabled));
      setMessages((current) => [
        ...current.filter((item) => item.id !== temporaryId),
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: result.reply,
          created_at: new Date().toISOString(),
        },
      ]);
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        "Something went wrong. Please try again.";
      setError(message);
      // Keep the user's message visible so they can retry or copy it.
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearConversation = async () => {
    if (loading || messages.length === 0) return;
    const confirmed = window.confirm(
      "Clear your FinTrack AI conversation history?"
    );
    if (!confirmed) return;

    try {
      await aiService.clearHistory();
      setMessages([]);
      setError("");
    } catch {
      setError("Unable to clear chat history. Please try again.");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  return (
    <section className="chatbot-page">
      <div className="chatbot-heading">
        <div>
          <div className="chatbot-title-row">
            <div className="chatbot-title-icon"><Bot size={25} /></div>
            <div>
              <h1>FinTrack AI</h1>
              <p>Your personal finance assistant</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="chat-clear-button"
          onClick={clearConversation}
          disabled={loading || messages.length === 0}
        >
          <Trash2 size={16} />
          Clear chat
        </button>
      </div>

      <div className={`chat-data-notice ${financialDataEnabled ? "enabled" : ""}`}>
        <AlertCircle size={17} />
        <span>
          {financialDataEnabled
            ? "Financial insights are enabled for this session. Your backend only sends data belonging to your account."
            : "Financial data sharing is currently disabled. FinTrack AI can answer general questions, but cannot see your transactions or budgets yet."}
        </span>
      </div>

      <div className="chatbot-panel">
        <div className="chatbot-messages">
          {loadingHistory ? (
            <div className="chat-loading-state">
              <LoaderCircle className="chat-spinner" size={24} />
              <span>Loading your conversations...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="chatbot-welcome">
              <div className="chatbot-welcome-icon"><Sparkles size={27} /></div>
              <h2>Hi! I'm your FinTrack assistant.</h2>
              <p>
                Ask me about budgeting, spending habits, or how to use
                FinTrack. I'll help you make sense of your money.
              </p>
              <div className="chat-suggestions">
                {suggestions.map((suggestion) => {
                  const Icon = suggestion.icon;
                  return (
                    <button
                      type="button"
                      key={suggestion.text}
                      onClick={() => sendMessage(suggestion.text)}
                      disabled={loading}
                    >
                      <Icon size={17} />
                      <span>{suggestion.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                className={`chat-message-row ${message.role === "user" ? "user" : "assistant"}`}
                key={message.id}
              >
                {message.role === "assistant" && (
                  <div className="chat-message-avatar"><Bot size={17} /></div>
                )}
                <div className="chat-message-bubble">
                  <div className="chat-message-content">{message.content}</div>
                  <time>
                    {message.created_at
                      ? new Date(message.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </time>
                </div>
                {message.role === "user" && (
                  <div className="chat-user-avatar">You</div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="chat-message-row assistant">
              <div className="chat-message-avatar"><Bot size={17} /></div>
              <div className="chat-message-bubble chat-typing">
                <span /><span /><span />
              </div>
            </div>
          )}

          {error && <div className="chat-error">{error}</div>}
          <div ref={bottomRef} />
        </div>

        <form className="chat-input-area" onSubmit={handleSubmit}>
          <div className="chat-input-wrap">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSubmit(event);
                }
              }}
              placeholder="Ask FinTrack AI a question..."
              rows={1}
              maxLength={1200}
              disabled={loading || loadingHistory}
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!input.trim() || loading || loadingHistory}
            >
              {loading ? <LoaderCircle className="chat-spinner" size={19} /> : <Send size={19} />}
            </button>
          </div>
          <div className="chat-input-footer">
            <span>Enter to send · Shift + Enter for a new line</span>
            <span>{input.length}/1200</span>
          </div>
        </form>
      </div>

      <p className="chatbot-disclaimer">
        FinTrack AI provides general budgeting information, not professional
        financial, investment, tax, or legal advice. Verify important figures
        against your transaction records.
      </p>
    </section>
  );
}

export default Chatbot;
