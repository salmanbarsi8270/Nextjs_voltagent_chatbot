"use client";

import { useState, useEffect } from "react";
import { useCompletion } from "@ai-sdk/react";

export default function ChatUI() {
  const { input, handleInputChange, handleSubmit, completion, isLoading, error, setInput } = useCompletion({api: "/api/strem",});
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);

  // whenever streaming "completion" updates → update last assistant message
  useEffect(() => {
    if (!completion) return;

    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === "assistant") {
        const updated = [...prev];
        updated[updated.length - 1].content = completion;
        return updated;
      }
      return [...prev, { role: "assistant", content: completion }];
    });
  }, [completion]);

  const onSend = (e: any) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { role: "user", content: input }]);
    handleSubmit(e);
  };

  return (
    <div className="p-6 text-white max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Simple Chat Bot</h1>

      {/* Chat Messages */}
      <div className="space-y-3 mb-6 bg-black/20 p-4 rounded-lg h-96 overflow-y-auto">
        {messages.map((m, index) => (
          <div key={index} className={`p-2 rounded-lg ${m.role === "user" ? "bg-purple-600/40 text-right" : "bg-white/10 text-left"}`}>
            <b>{m.role === "user" ? "You" : "AI"}:</b> {m.content}
          </div>
        ))}

        {isLoading && (<p className="text-gray-400 animate-pulse">AI is typing...</p>)}
      </div>

      {/* Input Box */}
      <form onSubmit={(e) => {
        e.preventDefault();
        setInput("");
        onSend(e);
      }} className="flex space-x-2">
        <input value={input} onChange={handleInputChange} className="flex-1 bg-gray-800 p-3 rounded-lg outline-none" placeholder="Say something..." />
        <button type="submit" className="bg-purple-600 px-4 rounded-lg hover:bg-purple-500" >
          Send
        </button>
      </form>

      {error && <p className="text-red-400 mt-2">Error: {error.message}</p>}
    </div>
  );
}
