"use client"

import React from 'react'
import { Check, X, Bell, Info, AlertTriangle, MessageSquare, Calendar } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

const NotificationPanel = ({ onClose, currentUserId }: { onClose: () => void, currentUserId: string }) => {
  const { appData, markNotificationAsRead, setAppData } = useAppData()
  
  const myNotifs = appData.notifications.filter((n: any) => n.pour === currentUserId)
  const unreadCount = myNotifs.filter((n: any) => !n.lu).length

  const getIcon = (type: string) => {
    switch (type) {
      case 'livrable_valide': return <div className="bg-emerald-100 p-2 rounded-full text-emerald-600"><Check size={16} /></div>
      case 'livrable_rejete': return <div className="bg-rose-100 p-2 rounded-full text-rose-600"><X size={16} /></div>
      case 'nouvelle_tache': return <div className="bg-blue-100 p-2 rounded-full text-blue-600"><Info size={16} /></div>
      case 'deadline_proche': return <div className="bg-orange-100 p-2 rounded-full text-orange-600"><AlertTriangle size={16} /></div>
      case 'message': return <div className="bg-slate-100 p-2 rounded-full text-slate-600"><MessageSquare size={16} /></div>
      case 'invitation_reunion': return <div className="bg-purple-100 p-2 rounded-full text-purple-600"><Calendar size={16} /></div>
      default: return <div className="bg-blue-100 p-2 rounded-full text-blue-600"><Bell size={16} /></div>
    }
  }

  const markAllAsRead = () => {
    setAppData((prev: any) => ({
      ...prev,
      notifications: prev.notifications.map((n: any) => ({ ...n, lu: true }))
    }))
  }

  return (
    <div className="absolute right-0 mt-2 w-[360px] bg-white rounded-3xl shadow-2xl border border-slate-100 z-[100] overflow-hidden animate-fade-in">
      <div className="p-5 border-b border-slate-50 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-[#0F172A]">Notifications</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            {unreadCount} non lues
          </p>
        </div>
        <button 
          onClick={markAllAsRead}
          className="text-[10px] font-bold text-[#06B6D4] hover:underline"
        >
          Tout marquer comme lu
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
        {myNotifs.length === 0 ? (
          <div className="p-10 text-center">
            <Bell size={32} className="mx-auto text-slate-200 mb-3" />
            <p className="text-sm text-slate-400 font-medium">Aucune notification pour le moment</p>
          </div>
        ) : (
          myNotifs.map((notif: any, index: number) => (
            <div 
              key={`${notif.id}-${index}`}
              onClick={() => markNotificationAsRead(notif.id)}
              className={`p-4 flex gap-4 cursor-pointer transition-colors hover:bg-slate-50 ${!notif.lu ? 'bg-cyan-50/30' : ''}`}
            >
              <div className="shrink-0">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className={`text-sm font-bold truncate ${!notif.lu ? 'text-[#0F172A]' : 'text-slate-600'}`}>
                    {notif.titre}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap ml-2">
                    {formatDistanceToNow(new Date(notif.date), { addSuffix: true, locale: fr })}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {notif.message}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
        <button className="text-xs font-bold text-slate-500 hover:text-[#06B6D4] transition-colors">
          Voir toutes les notifications
        </button>
      </div>
    </div>
  )
}

export default NotificationPanel;
