"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism";

import Header from "../components/Header";
import Slider from "../complition/Slider";
import Inputarea from "./Inputarea";

export default function AIChatPage() {
  const { messages, sendMessage, handleInputChange, handleSubmit, status, error } = useChat();

  const isLoading = status === "streaming" || status === 'submitted';

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-screen bg-linear-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">

      {/* HEADER */}
      <Header
        setSidebarOpen={setSidebarOpen}
        isLoading={isLoading}
        sidebarOpen={sidebarOpen}
      />

      <div className="relative flex h-[calc(100vh-80px)]">

        {/* Slider / Sidebar */}
        <Slider setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* MAIN CHAT WINDOW */}
        <div className="flex-1 flex flex-col relative">

          {/* MESSAGE LIST */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start space-x-4 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
                    <span className="text-white font-bold text-sm">AI</span>
                  </div>
                )}

                <div
                  className={`p-5 max-w-2xl font-mono text-sm rounded-2xl shadow-2xl backdrop-blur-sm ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-tr-none"
                      : "bg-white/10 text-white border border-white/20 rounded-tl-none"
                  }`}
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({ inline, className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || "");
                        return !inline ? (
                          <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={match?.[1] || "javascript"}
                            PreTag="div"
                            {...props}
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        ) : (
                          <code className="bg-black/30 px-1 py-0.5 rounded">
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>

                {msg.role === "user" && (
                  <div className="w-10 h-10 bg-gradient-to-br from-gray-600 to-gray-700 rounded-2xl flex items-center justify-center shadow-xl">
                    <span className="text-white font-bold text-sm">You</span>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl">
                  <span className="text-white font-bold text-sm">AI</span>
                </div>

                <div className="bg-white/10 rounded-2xl p-5 border border-white/20 backdrop-blur-sm">
                  <div className="flex space-x-2">
                    <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.15s" }}
                    ></div>
                    <div
                      className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.3s" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ERROR */}
          {error && (
            <p className="text-center text-red-400 font-mono">
              Error: {error.message}
            </p>
          )}

          {/* INPUT AREA */}
          <Inputarea
            isLoading={isLoading}
            onSend={handleSubmit}
            input={sendMessage}
            setInput={() => {}}
            handleInputChange={handleInputChange}
          />
        </div>
      </div>
    </div>
  );
}
