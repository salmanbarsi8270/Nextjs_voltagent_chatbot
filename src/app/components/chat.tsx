// src/app/chat/page.tsx
"use client";

import { Fragment, useEffect, useState, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import { PromptInput, PromptInputBody, type PromptInputMessage, PromptInputSubmit, PromptInputTextarea, PromptInputToolbar, PromptInputTools } from "@/components/ai-elements/prompt-input";
import { Response } from "@/components/ai-elements/response";
import { Loader } from "@/components/ai-elements/loader";

// Declare webkitSpeechRecognition type
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

interface VoiceState {
  isPlaying: boolean;
  isPaused: boolean;
  currentAudio: HTMLAudioElement | null;
  currentMessageId: string | null;
}

export default function RAGChatBot() {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const { messages, sendMessage, status, stop } = useChat();
  const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>({ isPlaying: false, isPaused: false, currentAudio: null, currentMessageId: null});
  const [isplaying, setisplaying] = useState(false)

  const toggleListening = async () => {
    if (!recorder) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRec = new MediaRecorder(stream);
        setRecorder(mediaRec);

        mediaRec.ondataavailable = (e) => chunks.current.push(e.data);

        mediaRec.onstop = async () => {
          const audioBlob = new Blob(chunks.current, { type: "audio/webm" });
          chunks.current = [];

          setIsVoiceLoading(true);

          try {
            const res = await fetch("/api/voice", { method: "POST", body: audioBlob });
            const data = await res.json();

            console.log("🟢 Transcribed:", data.transcription);
            if (data.transcription?.trim()) {
              sendMessage({ text: data.transcription });
            }
          } catch (err) {
            console.error("Voice Error:", err);
          }

          setIsVoiceLoading(false);
        };

        mediaRec.start();
        setIsListening(true);
      } catch (error) {
        console.error("Error accessing microphone:", error);
        alert("Microphone access denied. Please allow microphone permissions.");
      }
    } else {
      recorder.stop();
      recorder.stream.getTracks().forEach(track => track.stop());
      setRecorder(null);
      setIsListening(false);
    }
  };

  const stopCurrentAudio = () => {
    if (voiceState.currentAudio) {
      voiceState.currentAudio.pause();
      voiceState.currentAudio.currentTime = 0;
    }
  };

  const playVoice = async (text: string, messageId: string) => {
    // Stop any currently playing audio
    stopCurrentAudio();

    try {
      setisplaying(true)
      const res = await fetch("/api/sound", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) throw new Error("Failed to generate audio");
      setisplaying(false)

      const blob = await res.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);

      setVoiceState({ isPlaying: true, isPaused: false, currentAudio: audio, currentMessageId: messageId});

      audio.onended = () => {
        setVoiceState({ isPlaying: false, isPaused: false, currentAudio: null, currentMessageId: null});
        URL.revokeObjectURL(audioUrl);
      };

      audio.onerror = () => {
        setVoiceState({ isPlaying: false, isPaused: false, currentAudio: null, currentMessageId: null});
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
    } catch (error) {
      console.error("Error playing audio:", error);
      setVoiceState({ isPlaying: false, isPaused: false, currentAudio: null, currentMessageId: null});
    }
  };

  const pauseVoice = () => {
    if (voiceState.currentAudio && voiceState.isPlaying) {
      voiceState.currentAudio.pause();
      setVoiceState(prev => ({ ...prev, isPlaying: false, isPaused: true}));
    }
  };

  const resumeVoice = async () => {
    if (voiceState.currentAudio && voiceState.isPaused) {
      try {
        await voiceState.currentAudio.play();
        setVoiceState(prev => ({ ...prev, isPlaying: true, isPaused: false}));
      } catch (error) {
        console.error("Error resuming audio:", error);
      }
    }
  };

  const handleSubmit = (message: PromptInputMessage) => {
    const textToSend = message.text || input;
    if (!textToSend.trim()) {
      return;
    }
    sendMessage({ text: textToSend });
    setInput("");
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCurrentAudio();
      if (recorder) {
        recorder.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-linear-to-br from-blue-50 via-white to-indigo-50">
      <div className="flex flex-col h-full">
        {/* Minimal Header */}
        <div className="shrink-0 px-6 py-4 border-b border-gray-200/60 bg-white/80 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-linear-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">AI Assistant</h1>
                <p className="text-sm text-gray-600">Ask me anything about your documents</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isListening && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span>Listening...</span>
                </div>
              )}
              {voiceState.isPlaying && (
                <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Speaking...</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                <div className={`w-2 h-2 rounded-full ${status === "streaming" ? "bg-green-500 animate-pulse" : "bg-gray-300"}`}></div>
                <span>{status === "streaming" ? "Thinking..." : "Ready"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            <Conversation className="flex-1">
              <ConversationContent className="p-6">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center px-4 max-w-2xl mx-auto">
                    <div className="w-24 h-24 bg-linear-to-br from-blue-100 to-indigo-100 rounded-3xl flex items-center justify-center mb-8 shadow-sm">
                      <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-4">Welcome to AI Assistant</h3>
                    <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                      How can I help you today? Ask me questions, request summaries, or explore specific topics from your documents.
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <kbd className="px-2 py-1 text-xs bg-white border border-gray-300 rounded shadow-sm">Enter</kbd>
                        <span>to send</span>
                      </div>
                      <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                        <span>for voice input</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((message) => (
                      <div key={message.id} className="mb-8 last:mb-0">
                        {message.parts.map((part, i) => {
                          switch (part.type) {
                            case "text":
                              const isCurrentMessage = message.id === voiceState.currentMessageId;
                              const isPlaying = isCurrentMessage && voiceState.isPlaying;
                              const isPaused = isCurrentMessage && voiceState.isPaused;

                              return (
                                <Fragment key={`${message.id}-${i}`}>
                                  <Message from={message.role}>
                                    <MessageContent style={{backgroundColor:"transparent"}}>
                                      <div className={`flex items-start gap-4 max-w-4xl mx-auto ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${ message.role === 'user' ? 'bg-linear-to-br from-blue-500 to-blue-600 text-white' : 'bg-linear-to-br from-gray-100 to-gray-200 text-gray-600'}`}>
                                          {message.role === 'user' ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                          ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                            </svg>
                                          )}
                                        </div>
                                        <div className={`flex-1 min-w-0 ${message.role === 'user' ? 'text-right' : ''}`}>
                                          <div className={`inline-block max-w-2xl px-6 py-4 rounded-2xl ${message.role === 'user' ? 'bg-linear-to-br from-blue-500 to-blue-600 text-white rounded-br-md shadow-sm' : 'bg-white border border-gray-200/60 shadow-sm rounded-bl-md' }`}>
                                            <Response className="leading-relaxed text-left">{part.text}</Response>
                                          </div>
                                          <div className={`flex items-center mt-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <span className="text-xs text-gray-500">
                                              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {message.role === "assistant" && (
                                              <div className="flex items-center gap-1 ml-3">
                                                {!isPlaying && !isPaused && (
                                                  <button onClick={() => playVoice(part.text, message.id)} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200" title="Play Voice" >
                                                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5L6 9H4a1 1 0 00-1 1v4a1 1 0 001 1h2l5 4V5z" />
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.54 8.46a5 5 0 010 7.08M18.07 5.93a9 9 0 010 12.72" />
                                                    </svg>
                                                  </button>
                                                )}
                                                {isPlaying && (
                                                  <button onClick={pauseVoice} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200" title="Pause Voice"  >
                                                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                  </button>
                                                )}
                                                {isPaused && (
                                                  <button  onClick={resumeVoice} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200" title="Resume Voice" >
                                                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                  </button>
                                                )}
                                                {(isPlaying || isPaused) && (
                                                  <button onClick={stopCurrentAudio} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200" title="Stop Voice"  >
                                                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10h6v4H9z" />
                                                    </svg>
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </div>  
                                    </MessageContent>
                                  </Message>
                                </Fragment>
                              );
                            default:
                              return null;
                          }
                        })}
                      </div>
                    ))}
                    
                    {(status === "submitted" || status === "streaming") && (
                      <div className="w-full flex flex-row justify-start">
                        <div className="w-10 h-10 rounded-xl bg-linear-to-br from-gray-100 to-gray-200 flex items-center justify-center shrink-0 shadow-sm">
                          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                        </div>
                        <div className="flex-1 ml-5">
                          <div className="bg-white border border-gray-200/60 shadow-sm rounded-2xl rounded-bl-md px-6 py-4 inline-block">
                            <Loader />
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </ConversationContent>
              <ConversationScrollButton />
            </Conversation>
          </div>
        </div>

        {/* Input Area */}
        <div className="shrink-0 border-t border-gray-200/60 bg-white/80 backdrop-blur-sm p-6">
          <div className="max-w-4xl mx-auto">
            <PromptInput onSubmit={status === "streaming" ? stop : handleSubmit} className="w-full">
              <PromptInputBody>
                <div className="relative">
                  <PromptInputTextarea  value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question about your documents or use voice input..."
                    className="min-h-[70px] max-h-[200px] resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500 rounded-xl text-base pr-12"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (input.trim()) {
                          handleSubmit({ text: input });
                        }
                      }
                    }}
                  />
                  {/* Microphone Button */}
                  <button onClick={toggleListening} className={`absolute right-3 top-3 p-2 rounded-lg transition-all duration-200 ${isListening ? 'bg-red-100 text-red-600 animate-pulse shadow-inner' : 'bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-blue-600 shadow-sm'}`}
                    title={isListening ? "Stop listening" : "Start voice input"} disabled={isVoiceLoading} >
                    {isVoiceLoading ? (
                      <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                    )}
                  </button>
                </div>
              </PromptInputBody>
              <PromptInputToolbar className="mt-4">
                <PromptInputTools>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <button className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      <span>Attach</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <kbd className="px-2 py-1 text-xs bg-white border border-gray-300 rounded shadow-sm">Enter</kbd>
                      <span>to send</span>
                    </div>
                  </div>
                  {isVoiceLoading && (
                    <div className="w-full flex justify-center mb-3">
                      <div className="flex items-center gap-3 text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                        <span className="font-medium text-sm">Processing voice input...</span>
                      </div>
                    </div>
                  )}
                  {isplaying && (
                    <div className="w-full flex justify-center mb-3">
                      <div className="flex items-center gap-3 text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                        <span className="font-medium text-sm">Processing voice input...</span>
                      </div>
                    </div>
                  )}
                </PromptInputTools>
                <PromptInputSubmit disabled={!input.trim() && status !== "streaming"} status={status} className="bg-linear-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-all duration-200 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-sm hover:shadow"  />
              </PromptInputToolbar>
            </PromptInput>
          </div>
        </div>
      </div>
    </div>
  );
}