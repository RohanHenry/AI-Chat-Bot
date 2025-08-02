import { useState, useEffect, useRef } from 'react';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [aiReady, setAiReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messageEndRef = useRef(null);

  useEffect(() => {
    const checkReady = setInterval(() => {
      if (
        window.puter &&
        window.puter.ai &&
        typeof window.puter.ai.chat === "function"
      ) {
        setAiReady(true);
        clearInterval(checkReady);
      }
    }, 300);
    return () => clearInterval(checkReady);
  }, []);

  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  };

  useEffect(scrollToBottom, [messages]);

  const addMessages = (msg, isUser) => {
    setMessages((prev) => [
      ...prev,
      { content: msg, isUser, id: Date.now() + Math.random() }
    ]);
  };

  const sendMessage = async () => {
    const message = inputValue.trim();
    if (!message) return;

    if (!aiReady) {
      addMessages("AI service is still loading. Please wait...", false);
      return;
    }

    addMessages(message, true);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await window.puter.ai.chat(message);
      const reply =
        typeof response === "string"
          ? response
          : response.message?.content || "No reply received";
      addMessages(reply, false);
    } catch (err) {
      addMessages(`Error: ${err.message || "Something went wrong."}`, false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2027] via-[#203a43] to-[#2c5364] text-white flex flex-col items-center justify-center p-4 gap-6">
      <h1 className="text-5xl sm:text-6xl font-extrabold bg-gradient-to-r from-green-300 via-blue-500 to-purple-600 bg-clip-text text-transparent text-center animate-pulse">
        AI Chat Bot
      </h1>

      <div
        className={`px-4 py-2 rounded-full text-sm shadow-md ${
          aiReady
            ? "bg-green-400/10 text-green-300 border border-green-400/20 animate-pulse"
            : "bg-yellow-400/10 text-yellow-200 border border-yellow-300/20"
        }`}
      >
        {aiReady ? "✅ AI Ready" : "⏳ Waiting for AI..."}
      </div>

      <div className="w-full max-w-2xl rounded-3xl bg-white/5 border border-white/10 backdrop-blur-lg p-6 shadow-xl transition-all duration-300">
        <div className="h-80 overflow-y-auto border-b border-white/10 mb-6 p-4 space-y-2">
          {messages.length === 0 && (
            <div className="text-center text-gray-400 mt-24">
              Start a conversation below...
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 rounded-xl max-w-[75%] shadow-lg text-sm backdrop-blur-sm ${
                msg.isUser
                  ? "bg-gradient-to-r from-blue-700 to-indigo-600 text-white ml-auto text-right"
                  : "bg-gradient-to-r from-emerald-700 to-sky-700 text-white mr-auto"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          ))}

          {isLoading && (
            <div className="p-4 rounded-xl max-w-xs bg-gradient-to-r from-purple-600 to-blue-600 text-white">
              <div className="flex items-center gap-2">
                <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div>
                Thinking...
              </div>
            </div>
          )}

          <div ref={messageEndRef}></div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={
              aiReady
                ? "💬 Type your message..."
                : "⏳ Waiting for AI to be ready..."
            }
            disabled={!aiReady || isLoading}
            className="flex-1 px-5 py-3 rounded-full bg-white/10 border border-white/20 placeholder-gray-300 text-white backdrop-blur-lg focus:ring-2 focus:ring-blue-400 focus:outline-none transition disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            onClick={sendMessage}
            disabled={!aiReady || isLoading || !inputValue.trim()}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-blue-500 hover:to-cyan-400 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div>
                Sending...
              </div>
            ) : (
              "Send"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
