import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { X, Send, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

interface Message {
  text: string;
  senderId: string;
  senderName: string;
  senderType: string;
  createdAt?: string;
}

interface Chat {
  _id: string;
  landlordId: { _id: string; fullName: string };
  tenantId: { _id: string; fullName: string };
  messages: Message[];
}

interface Props {
  chatId: string;
  onClose: () => void;
  otherPersonName: string;
}

const socket: Socket = io('http://localhost:5000');

const ChatWindow: React.FC<Props> = ({ chatId, onClose, otherPersonName }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load existing messages
  useEffect(() => {
    const fetchChat = async () => {
      try {
        const token = localStorage.getItem('rentwise_token');
        const res = await fetch(`http://localhost:5000/api/chats/${chatId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setMessages(data.messages || []);
      } catch (err) {
        toast.error('Could not load messages');
      } finally {
        setLoading(false);
      }
    };
    fetchChat();
  }, [chatId]);

  // Join chat room and listen for messages
  useEffect(() => {
    socket.emit('join_chat', chatId);
    socket.on('receive_message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });
    return () => {
      socket.off('receive_message');
    };
  }, [chatId]);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const storedUser = JSON.parse(localStorage.getItem('rentwise_user') || '{}');
const message: Message = {
  text: newMessage,
  senderId: storedUser?._id || storedUser?.id || '',
  senderName: storedUser?.fullName || user?.fullName || 'User',
  senderType: storedUser?.userType || user?.userType || 'TENANT',
  createdAt: new Date().toISOString()
};
    socket.emit('send_message', { chatId, message });
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-3xl shadow-2xl shadow-slate-300/50 flex flex-col overflow-hidden z-50 border border-slate-100">
      
      {/* Header */}
      <div className="bg-[#0A1A12] p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center">
            <MessageCircle size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-black text-sm">{otherPersonName}</p>
            <p className="text-white/40 text-xs font-medium">Online</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
        {loading && (
          <p className="text-center text-slate-400 text-sm font-medium mt-8">Loading messages...</p>
        )}
        {!loading && messages.length === 0 && (
          <div className="text-center mt-16 space-y-2">
            <MessageCircle size={40} className="text-slate-200 mx-auto" />
            <p className="text-slate-400 text-sm font-medium">No messages yet</p>
            <p className="text-slate-300 text-xs">Say hello to start the conversation!</p>
          </div>
        )}
        {messages.map((msg, idx) => {
          const isMe = msg.senderId === user?._id;
          return (
            <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-4 py-3 rounded-2xl ${isMe ? 'bg-emerald-500 text-white rounded-br-sm' : 'bg-white text-slate-800 rounded-bl-sm shadow-sm'}`}>
                {!isMe && <p className="text-xs font-black text-emerald-600 mb-1">{msg.senderName}</p>}
                <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                <p className={`text-xs mt-1 ${isMe ? 'text-white/60' : 'text-slate-400'}`}>
                  {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-100 flex items-center gap-3">
        <input
          type="text"
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 px-4 py-3 bg-slate-50 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500/20 placeholder:text-slate-300"
        />
        <button
          onClick={sendMessage}
          disabled={!newMessage.trim()}
          className="w-11 h-11 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 rounded-2xl flex items-center justify-center transition-all active:scale-95"
        >
          <Send size={18} className="text-white" />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;