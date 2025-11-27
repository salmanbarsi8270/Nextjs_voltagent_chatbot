import React from 'react'
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm"; 
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism";

const Messagebar = ({messages, isLoading, sidebarOpen, completion}:any) => {
  return (
    <div className={`flex-1 p-6 overflow-y-auto space-y-6 ${messages.length === 0 && !isLoading ? '' : 'flex flex-col items-center'}`}>
            {/* Empty State */}
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center h-[80%] justify-center space-y-6 animate-fade-in">
                <div className="relative">
                  <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-2xl animate-pulse" />
                  <svg  xmlns="http://www.w3.org/2000/svg"  className="w-16 h-16 text-purple-400 relative transform hover:scale-110 transition-transform duration-300"  fill="none"  viewBox="0 0 24 24"  strokeWidth="1.5"  stroke="currentColor"  >
                    <path strokeLinecap="round" strokeLinejoin="round"  d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"  />
                  </svg>
                </div>
                <h1 className="font-bold text-4xl text-white tracking-tight">Welcome to Neural AI</h1>
                <p className="text-base text-gray-300 text-center max-w-md">
                  Start a conversation with your intelligent AI assistant
                </p>
                
                {/* Quick action cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 max-w-3xl">
                  {[{ icon: "✨", title: "Get Creative", desc: "Write stories, poems, or ideas" },{ icon: "💡", title: "Learn Something", desc: "Ask questions about anything" },
                    { icon: "🚀", title: "Boost Productivity", desc: "Plan, organize, and execute" }].map((card, idx) => (
                    <div key={idx} className="p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-white/10 hover:scale-105 transition-all duration-300 cursor-pointer" style={{ animationDelay: `${idx * 0.2}s` }} >
                      <div className="text-3xl mb-2">{card.icon}</div>
                      <h3 className="text-white font-semibold mb-1">{card.title}</h3>
                      <p className="text-gray-400 text-sm">{card.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MESSAGE LIST */}
            {messages.map(({msg, index}:any) => (
              <div key={index} className={`flex items-start ${sidebarOpen?"w-[70%]":"w-[70%]"} space-x-4 ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-up`} style={{ animationDelay: `${index * 0.05}s` }} >
                {/* Avatar */}
                {msg.role === "assistant" && (
                  <div className="w-10 h-10 bg-linear-to-br from-blue-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl transform hover:rotate-12 transition-transform duration-300">
                    <span className="text-white font-bold text-sm">AI</span>
                  </div>
                )}

                {/* Message bubble */}
                <div className={`p-5 max-w-2xl font-mono text-sm rounded-2xl shadow-2xl backdrop-blur-sm transform hover:scale-[1.02] transition-all duration-300 ${msg.role === "user" ? "bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-tr-none" : "bg-white/10 text-white border border-white/20 rounded-tl-none"}`}>
                    <div className="prose prose-invert">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ code({ inline, className, children, ...props }:any) { const match = /language-(\w+)/.exec(className || "");
                        return !inline ? (
                            <SyntaxHighlighter style={vscDarkPlus} language={match?.[1] || "javascript"} PreTag="div" {...props} >{String(children).replace(/\n$/, "")}</SyntaxHighlighter>
                        ) : (
                            <code className="bg-black/30 px-1 py-0.5 rounded" {...props}>{children}</code>
                        );},
                        }}>{msg.content}
                      </ReactMarkdown>
                    </div>
                </div>

                {msg.role === "user" && (
                  <div className="w-10 h-10 bg-linear-to-br from-gray-600 to-gray-700 rounded-2xl flex items-center justify-center shadow-2xl transform hover:rotate-12 transition-transform duration-300">
                    <span className="text-white font-bold text-sm">You</span>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator for streaming */}
            {isLoading && !completion && (
              <div className="w-[70%] flex flex-row justify-start items-start space-x-4 animate-slide-up">
                <div className="w-10 h-10 bg-linear-to-br from-blue-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl">
                  <span className="text-white font-bold text-sm">AI</span>
                </div>
                <div className="bg-white/10 rounded-2xl p-5 border border-white/20 backdrop-blur-sm">
                  <div className="flex space-x-2">
                    <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" />
                    <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }}/>
                  </div>
                </div>
              </div>
            )}
          </div>
  )
}

export default Messagebar
