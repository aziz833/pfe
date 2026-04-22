"use client"

import React, { useEffect, useState } from "react"
import { useAuthStore } from "@/lib/store"
import axios from "axios"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { BookOpen, FileText, Calendar, ChevronRight, X, LayoutGrid, Search } from "lucide-react"
import ReactMarkdown from 'react-markdown'
import { Badge } from "@/components/ui/badge"
import { motion, AnimatePresence } from "framer-motion"

interface Specification {
  id: string
  project_title: string
  project_summary: string
  markdown_content: string
  methodology: string
  created_at: string
}

export default function SpecificationsPage() {
  const [specs, setSpecs] = useState<Specification[]>([])
  const [loading, setLoading] = useState(true)
  const token = useAuthStore(state => state.token)

  const fetchSpecs = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/specifications/", {
        headers: { Authorization: `Bearer ${token || ""}` }
      })
      setSpecs(res.data)
    } catch (err) {
      console.error("Failed to fetch specifications", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchSpecs()
  }, [token])

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-6">
           <div className="size-16 rounded-[1.5rem] bg-[#0F172A] flex items-center justify-center text-white shadow-xl">
              <FileText size={32} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Cahiers des Charges</h1>
              <div className="flex items-center gap-2 mt-1">
                 <Badge className="bg-[#06B6D4] text-white border-none font-bold px-3 py-0.5 uppercase tracking-widest text-[9px]">
                   MÉTHODOLOGIE SMA
                 </Badge>
                 <span className="text-slate-400 text-sm font-medium">Besoins techniques et fonctionnels</span>
              </div>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative group hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                className="pl-12 pr-6 py-3 bg-white border border-slate-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all w-64 shadow-sm"
                placeholder="Rechercher un document..."
              />
           </div>
        </div>
      </header>

      {loading ? (
        <div className="py-40 flex flex-col items-center justify-center">
           <div className="size-16 rounded-full border-4 border-slate-100 border-t-[#06B6D4] animate-spin" />
           <p className="font-black text-[10px] text-slate-300 uppercase tracking-[0.3em] mt-8">Extraction des spécifications...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {specs.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center gap-6"
              >
                <div className="size-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200">
                  <BookOpen size={40} />
                </div>
                <div className="space-y-2">
                   <p className="text-xl font-black text-slate-300 uppercase tracking-tight">Aucun document généré</p>
                   <p className="text-sm text-slate-400 font-medium italic">Négociez une nouvelle idée avec l'Assistant SMA pour générer un CDC.</p>
                </div>
              </motion.div>
            ) : (
              specs.map((spec, i) => (
                <motion.div
                  key={spec.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="professional-card rounded-[3rem] p-8 h-full flex flex-col group hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 bg-white relative overflow-hidden">
                    <div className="flex justify-between items-start mb-6">
                       <div className="size-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                          <BookOpen size={24} />
                       </div>
                       <Badge className="bg-slate-50 text-slate-400 border-none font-black text-[9px] px-3 py-1 tracking-widest uppercase">
                          {spec.methodology}
                       </Badge>
                    </div>

                    <div className="mb-8">
                       <h3 className="text-2xl font-black text-[#0F172A] leading-tight mb-3 group-hover:text-[#06B6D4] transition-colors">{spec.project_title}</h3>
                       <p className="text-sm text-slate-400 font-medium leading-relaxed line-clamp-3">
                         {spec.project_summary}
                       </p>
                    </div>

                    <div className="mt-auto space-y-6">
                       <div className="flex items-center gap-3 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                          <Calendar size={14} /> GÉNÉRÉ LE : {new Date(spec.created_at).toLocaleDateString()}
                       </div>

                        <Dialog>
                          <DialogTrigger 
                            render={
                              <button className="w-full py-4 bg-white border border-slate-100 rounded-2xl text-[11px] font-black text-[#0F172A] uppercase tracking-[0.15em] shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2 group/btn">
                                CONSULTER LE DOCUMENT <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                              </button>
                            }
                          />
                         <DialogContent className="max-w-5xl max-h-[90vh] p-0 overflow-hidden border-none rounded-[3.5rem] shadow-2xl">
                            <div className="flex flex-col h-full bg-white">
                               <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                                  <div className="flex items-center gap-4">
                                     <div className="size-12 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center shadow-lg"><FileText size={24} /></div>
                                     <div>
                                        <h2 className="text-xl font-black text-[#0F172A] tracking-tight">{spec.project_title}</h2>
                                        <p className="text-[10px] font-black text-[#06B6D4] uppercase tracking-widest">DOCUMENTATION TECHNIQUE SMA</p>
                                     </div>
                                  </div>
                               </div>
                               <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                                  <div className="prose prose-slate max-w-none prose-headings:font-black prose-headings:text-[#0F172A] prose-p:font-medium prose-p:text-slate-600">
                                     <ReactMarkdown>{spec.markdown_content}</ReactMarkdown>
                                  </div>
                               </div>
                            </div>
                         </DialogContent>
                       </Dialog>
                    </div>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
