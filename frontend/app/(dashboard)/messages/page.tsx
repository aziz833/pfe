"use client"

import React, { useState, useEffect, useRef } from "react"
import { useAppData } from "@/context/AppDataContext"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Send, Search, MoreVertical, Phone, Video, 
  CheckCheck, Smile, Paperclip, Mic, User,
  Circle, ChevronLeft, MessageSquare, ShieldCheck
} from "lucide-react"

export default function MessagesPage() {
  const { appData, addMessage, markMessageRead } = useAppData()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [selectedContact, setSelectedContact] = useState<any>(null)
  const [messageInput, setMessageInput] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const user = localStorage.getItem('sma_user')
    if (user) {
      setCurrentUser(JSON.parse(user))
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
    
    // Mark messages as read when selecting a contact
    if (selectedContact && currentUser) {
      appData.messages
        .filter(m => m.de === selectedContact.id && m.a === currentUser.id && !m.lu)
        .forEach(m => markMessageRead(m.id))
    }
  }, [selectedContact, appData.messages, currentUser])

  if (!currentUser) return null

  // Contacts logic: Everyone can talk to everyone except themselves
  const contacts = appData.membres.filter(m => m.id !== currentUser.id)
  
  const filteredContacts = contacts.filter(c => 
    c.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const chatMessages = selectedContact 
    ? appData.messages.filter(m => 
        (m.de === currentUser.id && m.a === selectedContact.id) ||
        (m.de === selectedContact.id && m.a === currentUser.id)
      ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : []

  const handleSend = () => {
    if (!messageInput.trim() || !selectedContact) return
    
    addMessage({
      de: currentUser.id,
      a: selectedContact.id,
      contenu: messageInput,
      date: new Date().toISOString(),
      lu: false
    })
    setMessageInput("")
  }

  const getUnreadCount = (contactId: string) => {
    return appData.messages.filter(m => m.de === contactId && m.a === currentUser.id && !m.lu).length
  }

  return (
    <div className="h-[calc(100vh-160px)] bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex overflow-hidden">
      
      {/* Sidebar: Contacts */}
      <div className="w-80 md:w-96 border-r border-slate-100 flex flex-col bg-slate-50/30">
        <div className="p-8 pb-4">
           <h1 className="text-2xl font-black text-[#0F172A] mb-6 flex items-center gap-3">
             <MessageSquare className="text-[#06B6D4]" /> Messages
           </h1>
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text"
                placeholder="Rechercher un contact..."
                className="w-full bg-white border border-slate-100 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-[#0F172A] focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 custom-scrollbar">
           {filteredContacts.map(contact => {
             const unread = getUnreadCount(contact.id)
             const isSelected = selectedContact?.id === contact.id
             const lastMsg = appData.messages
               .filter(m => (m.de === currentUser.id && m.a === contact.id) || (m.de === contact.id && m.a === currentUser.id))
               .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]

             return (
               <button 
                 key={contact.id}
                 onClick={() => setSelectedContact(contact)}
                 className={`w-full p-4 rounded-3xl flex items-center gap-4 transition-all group ${isSelected ? 'bg-white shadow-lg shadow-slate-200/50 scale-[1.02] border border-slate-100' : 'hover:bg-white/50'}`}
               >
                  <div className="relative shrink-0">
                     <div 
                       className="size-12 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-inner"
                       style={{ backgroundColor: contact.couleur }}
                     >
                        {contact.initiales}
                     </div>
                     <div className={`absolute -bottom-1 -right-1 size-4 rounded-full border-2 border-white ${contact.actif ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                     <div className="flex justify-between items-center mb-0.5">
                        <p className="font-black text-[#0F172A] text-sm truncate">{contact.nom}</p>
                        {lastMsg && <span className="text-[9px] font-bold text-slate-300">{new Date(lastMsg.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>}
                     </div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{contact.role === 'chef_projet' ? 'Team Lead' : contact.role}</p>
                     <p className={`text-xs truncate ${unread > 0 ? 'font-black text-[#0F172A]' : 'text-slate-400 font-medium'}`}>
                        {lastMsg ? lastMsg.contenu : 'Démarrer une conversation'}
                     </p>
                  </div>
                  {unread > 0 && (
                    <div className="size-5 bg-[#06B6D4] text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                       {unread}
                    </div>
                  )}
               </button>
             )
           })}
        </div>
      </div>

      {/* Main: Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
         {selectedContact ? (
           <>
             {/* Chat Header */}
             <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-4">
                   <div 
                     className="size-10 rounded-xl flex items-center justify-center text-white font-black text-xs"
                     style={{ backgroundColor: selectedContact.couleur }}
                   >
                      {selectedContact.initiales}
                   </div>
                   <div>
                      <h3 className="font-black text-[#0F172A] text-sm flex items-center gap-2">
                        {selectedContact.nom}
                        {selectedContact.role === 'chef_projet' && <ShieldCheck size={14} className="text-[#06B6D4]" />}
                      </h3>
                      <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                         <Circle size={8} fill="currentColor" /> {selectedContact.actif ? 'En ligne' : 'Hors ligne'}
                      </p>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                   <button className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 transition-all"><Phone size={18} /></button>
                   <button className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 transition-all"><Video size={18} /></button>
                   <button className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 transition-all"><MoreVertical size={18} /></button>
                </div>
             </div>

             {/* Messages List */}
             <div 
               ref={scrollRef}
               className="flex-1 overflow-y-auto p-10 space-y-8 custom-scrollbar bg-slate-50/20"
             >
                {chatMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 grayscale">
                     <MessageSquare size={64} className="mb-4" />
                     <p className="text-sm font-black uppercase tracking-[0.2em]">Aucun message</p>
                  </div>
                ) : (
                  chatMessages.map((msg, i) => {
                    const isMine = msg.de === currentUser.id
                    return (
                      <motion.div 
                        key={msg.id || i}
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                         <div className={`max-w-[70%] group`}>
                            <div className={`p-5 rounded-[2rem] text-sm font-medium shadow-sm ${isMine ? 'bg-[#0F172A] text-white rounded-tr-none' : 'bg-white text-[#0F172A] border border-slate-100 rounded-tl-none'}`}>
                               {msg.contenu}
                            </div>
                            <div className={`flex items-center gap-2 mt-2 px-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                               <span className="text-[9px] font-bold text-slate-300 uppercase">{new Date(msg.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                               {isMine && <CheckCheck size={14} className={msg.lu ? "text-[#06B6D4]" : "text-slate-200"} />}
                            </div>
                         </div>
                      </motion.div>
                    )
                  })
                )}
             </div>

             {/* Chat Input */}
             <div className="p-8 bg-white border-t border-slate-100">
                <div className="bg-slate-50 rounded-[2.5rem] p-2 pl-6 flex items-center gap-4 border border-slate-100 focus-within:ring-4 focus-within:ring-cyan-50 focus-within:border-[#06B6D4] transition-all">
                   <button className="text-slate-300 hover:text-slate-500 transition-colors"><Smile size={20} /></button>
                   <button className="text-slate-300 hover:text-slate-500 transition-colors"><Paperclip size={20} /></button>
                   <input 
                     type="text"
                     placeholder="Votre message..."
                     className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-bold text-[#0F172A] placeholder:text-slate-300 py-3"
                     value={messageInput}
                     onChange={e => setMessageInput(e.target.value)}
                     onKeyDown={e => e.key === 'Enter' && handleSend()}
                   />
                   <button className="text-slate-300 hover:text-slate-500 transition-colors px-2"><Mic size={20} /></button>
                   <button 
                     onClick={handleSend}
                     disabled={!messageInput.trim()}
                     className="bg-[#0F172A] text-white size-12 rounded-[1.5rem] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-slate-200 disabled:opacity-50 disabled:shadow-none"
                   >
                      <Send size={18} className="translate-x-0.5 -translate-y-0.5" />
                   </button>
                </div>
             </div>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center p-20 text-center space-y-6">
              <div className="size-32 bg-slate-50 rounded-[3rem] flex items-center justify-center text-[#06B6D4] shadow-inner transform -rotate-6">
                 <MessageSquare size={56} />
              </div>
              <div className="space-y-2">
                 <h2 className="text-2xl font-black text-[#0F172A]">Sélectionnez une conversation</h2>
                 <p className="text-slate-400 font-medium max-w-sm">Communiquez en temps réel avec votre équipe pour accélérer le développement de vos projets.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 w-full max-w-md pt-6">
                 <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col items-center gap-2">
                    <ShieldCheck className="text-[#06B6D4]" size={20} />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Canal Sécurisé</p>
                 </div>
                 <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col items-center gap-2">
                    <CheckCheck className="text-emerald-500" size={20} />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchro Live</p>
                 </div>
              </div>
           </div>
         )}
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CBD5E1;
        }
      `}</style>
    </div>
  )
}
