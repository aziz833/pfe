"use client"

import React, { useEffect, useState, useRef } from "react"
import { Send, User, Bot, Paperclip, MoreVertical, Hash } from "lucide-react"
import { useAppData } from "@/context/AppDataContext"
import { useAuthStore } from "@/lib/store"

export default function ChatInterface() {
  const { appData, addMessage } = useAppData()
  const { user } = useAuthStore()
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const messages = appData.messages || []

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !user) return

    const newMsg = {
      id: `msg${Date.now()}`,
      sender_id: user.user_id || user.id,
      sender_name: user.full_name,
      content: input,
      is_system: false,
      created_at: new Date().toISOString()
    }

    addMessage(newMsg)
    setInput("")
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-2xl bg-[#06B6D4]/10 flex items-center justify-center text-[#06B6D4]">
            <Hash size={20} />
          </div>
          <div>
             <h3 className="text-sm font-black text-[#0F172A] uppercase tracking-widest">Canal Général</h3>
             <p className="text-[10px] text-slate-400 font-bold">Équipe NETINFO SMA</p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
      >
        {messages.length === 0 && (
          <div className="text-center text-slate-400 text-xs mt-10 font-bold uppercase tracking-widest">
            Aucun message. Commencez la discussion !
          </div>
        )}
        {messages.map((msg: any) => {
          const isMe = msg.sender_id === (user?.user_id || user?.id)
          const isSystem = msg.is_system

          if (isSystem) {
            return (
              <div key={msg.id} className="flex justify-center my-4">
                 <div className="bg-slate-50 border border-slate-100 rounded-full px-4 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Bot size={12} className="text-[#06B6D4]" />
                    {msg.content}
                 </div>
              </div>
            )
          }

          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] flex ${isMe ? "flex-row-reverse" : "flex-row"} gap-2`}>
                <div className={`size-8 rounded-xl shrink-0 flex items-center justify-center text-[10px] font-black ${
                  isMe ? "bg-[#06B6D4] text-white" : "bg-slate-100 text-slate-400"
                 }`}>
                  {msg.sender_name ? msg.sender_name.charAt(0).toUpperCase() : <User size={14} />}
                </div>
                <div className="space-y-1">
                  {!isMe && <p className="text-[9px] font-black text-slate-400 ml-1 mb-1 uppercase tracking-widest">{msg.sender_name}</p>}
                  <div className={`px-4 py-3 text-sm font-medium ${
                    isMe 
                      ? "bg-[#06B6D4] text-white rounded-2xl rounded-tr-sm" 
                      : "bg-slate-50 border border-slate-100 text-[#0F172A] rounded-2xl rounded-tl-sm"
                  }`}>
                    {msg.content}
                  </div>
                  <p className={`text-[8px] font-bold text-slate-300 ${isMe ? "text-right mr-1" : "text-left ml-1"}`}>
                    {new Date(msg.created_at || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Input area */}
      <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100">
         <div className="relative flex gap-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Écrivez un message..."
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pl-4 pr-12 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50 focus:border-[#06B6D4] transition-all font-medium"
            />
            <button 
              type="submit"
              className="size-12 shrink-0 bg-[#06B6D4] text-white rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-cyan-100 disabled:opacity-50 disabled:shadow-none"
              disabled={!input.trim()}
            >
              <Send size={18} />
            </button>
         </div>
      </form>
    </div>
  )
}
