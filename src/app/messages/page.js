"use client";
import { useState, useEffect, useMemo } from "react";
import { useMessages } from "../../contexts/MessageContext";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useModal } from "../../contexts/ModalContext";

export default function MessagesPage() {
  const { messages, sendMessage, getConversation, deleteMessage, markAsSeen, deleteConversation } = useMessages();
  const { user, blockUser, unblockUser } = useAuth();
  const { showAlert, showConfirm } = useModal();
  const router = useRouter();
  const [selectedUser, setSelectedUser] = useState(null);
  const [userAvatars, setUserAvatars] = useState({});
  const [newMessage, setNewMessage] = useState("");
  const [mounted, setMounted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState(null);
  const [activeActionId, setActiveActionId] = useState(null);

  useEffect(() => {
    // Load avatars for all users
    const loadAvatars = async () => {
      try {
        const res = await fetch('/api/db?key=accounts');
        const data = await res.json();
        const accounts = data.value || [];

        const avatarMap = {};
        for (const account of accounts) {
          const avRes = await fetch(`/api/db?key=user_avatar_${account.id}`);
          const avData = await avRes.json();
          if (avData.value) {
            avatarMap[account.name] = avData.value;
          }
        }
        setUserAvatars(avatarMap);
      } catch (err) {
        console.error("Failed to load avatars:", err);
      }
    };
    loadAvatars();
  }, []);

  const isBlocked = useMemo(() => {
    return user?.blockedUsers?.includes(selectedUser);
  }, [user, selectedUser]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    showAlert("Copied", "Signal text has been copied to your secure clipboard.");
    setActiveActionId(null);
  };

  const handleUnsend = (id) => {
    showConfirm("Unsend Signal", "Are you sure you want to retract this transmission? This cannot be undone.", () => {
      deleteMessage(id);
      setActiveActionId(null);
    });
  };

  useEffect(() => {
    setMounted(true);
    if (!user && mounted) {
      router.push("/signin");
    }
  }, [user, mounted]);

  // Extract unique conversation partners
  const chatPartners = useMemo(() => {
    if (!user || !messages) return [];
    const partners = new Set();
    messages.forEach(m => {
      if (m.from === user.name) partners.add(m.to);
      if (m.to === user.name) partners.add(m.from);
    });
    return Array.from(partners);
  }, [messages, user]);

  useEffect(() => {
    if (chatPartners.length > 0 && !selectedUser) {
      setSelectedUser(chatPartners[0]);
    }
  }, [chatPartners, selectedUser]);

  const activeConversation = useMemo(() => {
    return selectedUser ? getConversation(selectedUser) : [];
  }, [selectedUser, messages]);

  // Handle Mark as Seen in useEffect to avoid infinite loops
  useEffect(() => {
    if (selectedUser) {
      // Check if there are any messages that need to be marked as seen
      const hasUnread = messages.some(m => m.from === selectedUser && m.to === user.name && m.status !== 'seen');
      if (hasUnread) {
        markAsSeen(selectedUser);
      }
    }
  }, [selectedUser, messages, user.name]);

  const handleSend = (e) => {
    e.preventDefault();
    if (newMessage.trim() && selectedUser && !isBlocked) {
      sendMessage(selectedUser, newMessage);
      setNewMessage("");
    } else if (isBlocked) {
      showAlert("Protocol Restricted", "You have blocked this node. Unblock the user to transmit signals.");
      return;
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !selectedUser) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      sendMessage(selectedUser, file.name, "file", reader.result);
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
        const reader = new FileReader();
        reader.onloadend = () => {
          sendMessage(selectedUser, "Voice Message", "voice", reader.result);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      showAlert("Hardware Error", "Microphone access denied or not available. Please check your system permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  if (!mounted || !user) return null;

  return (
    <div className="min-h-screen bg-black pt-12 pb-20 px-6 text-white font-sans">
      <div className="max-w-6xl mx-auto h-[700px] bg-black border border-white/10 rounded-[48px] shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden flex">

        {/* Sidebar: Chat List */}
        <div className="w-80 border-r border-white/5 flex flex-col bg-black">
          <div className="p-8 border-b border-white/5">
            <h2 className="text-2xl font-black tracking-tight">Altar <span className="text-green-500">Chat</span></h2>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.3em] font-bold mt-1">Unlimited P2P Network</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {chatPartners.length === 0 ? (
              <div className="py-20 text-center opacity-40 px-4">
                <p className="text-sm font-medium">No active signals. Initiate a chat from an agent detail page.</p>
              </div>
            ) : (
              chatPartners.map(partner => (
                <button
                  key={partner}
                  onClick={() => setSelectedUser(partner)}
                  className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${selectedUser === partner
                    ? 'bg-green-500/10 border border-green-500/30'
                    : 'hover:bg-white/5 border border-transparent'
                    }`}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-green-600 to-green-400 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {userAvatars[partner] ? (
                      <img src={userAvatars[partner]} alt={partner} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-black">{partner.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="text-left overflow-hidden">
                    <p className="font-bold text-sm text-white truncate">{partner}</p>
                    <p className="text-[10px] text-green-400 font-bold uppercase tracking-widest">Online Signal</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col relative bg-black">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-black/40 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-green-600 to-green-400 flex items-center justify-center overflow-hidden shadow-lg border border-white/10 flex-shrink-0">
                    {userAvatars[selectedUser] ? (
                      <img src={userAvatars[selectedUser]} alt={selectedUser} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-lg font-black">{selectedUser.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-black text-xl text-white">{selectedUser}</h3>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                      <p className="text-[10px] text-green-400 font-bold uppercase tracking-[0.2em]">Encrypted Session</p>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setShowChatMenu(!showChatMenu)}
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-white/60 hover:text-white"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg>
                  </button>

                  {showChatMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-black border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden py-2 backdrop-blur-xl">
                      <button
                        onClick={() => {
                          if (isBlocked) {
                            unblockUser(selectedUser);
                            showAlert("Access Restored", `User ${selectedUser} has been unblocked.`);
                          } else {
                            blockUser(selectedUser);
                            showAlert("User Blocked", `User ${selectedUser} has been blocked.`);
                          }
                          setShowChatMenu(false);
                        }}
                        className="w-full text-left px-4 py-3 text-xs font-black uppercase hover:bg-white/5 transition-all flex items-center gap-3 text-white"
                      >
                        <span className="text-sm">{isBlocked ? "🔓" : "🚫"}</span> {isBlocked ? "Unblock User" : "Block User"}
                      </button>
                      <button
                        onClick={() => {
                          showConfirm("Purge History", "Are you sure you want to delete this entire chat history? This action is permanent.", () => {
                            deleteConversation(selectedUser);
                            setSelectedUser(null);
                            setShowChatMenu(false);
                          });
                        }}
                        className="w-full text-left px-4 py-3 text-xs font-black uppercase text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-3"
                      >
                        <span className="text-sm">🗑️</span> Delete Chat
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-black">
                {activeConversation.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.from === user.name ? 'items-end' : 'items-start'}`}>
                    <div className="relative group max-w-[70%]">
                      {/* Action Menu */}
                      {activeActionId === msg.id && (
                        <div className={`absolute z-[60] bottom-full mb-2 bg-black border border-white/10 rounded-xl shadow-2xl p-1 flex gap-1 ${msg.from === user.name ? 'right-0' : 'left-0'}`}>
                          <button
                            onClick={() => handleCopy(msg.text)}
                            className="px-3 py-1.5 text-[10px] font-black uppercase hover:bg-white/5 rounded-lg transition-all"
                          >
                            Copy
                          </button>
                          {msg.from === user.name && (
                            <button
                              onClick={() => handleUnsend(msg.id)}
                              className="px-3 py-1.5 text-[10px] font-black uppercase text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                            >
                              Unsend
                            </button>
                          )}
                        </div>
                      )}

                      <div
                        onClick={() => setActiveActionId(activeActionId === msg.id ? null : msg.id)}
                        className={`p-4 rounded-2xl text-sm font-medium shadow-sm transition-all cursor-pointer ${msg.from === user.name
                          ? 'bg-gradient-to-r from-green-600 to-green-400 text-white rounded-br-sm active:scale-95'
                          : 'bg-white/5 border border-white/10 text-white rounded-bl-sm active:scale-95'
                          }`}
                      >
                        {msg.type === 'file' ? (
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">📄</span>
                              <div className="overflow-hidden">
                                <p className="font-bold truncate">{msg.text}</p>
                                <p className="text-[10px] opacity-60 uppercase">Shared File</p>
                              </div>
                            </div>
                            <a
                              href={msg.fileData}
                              download={msg.text}
                              className="mt-2 block text-center p-2 rounded-lg bg-black/20 hover:bg-black/40 text-[10px] font-black uppercase tracking-widest transition-all"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Download Attachment
                            </a>
                          </div>
                        ) : msg.type === 'voice' ? (
                          <div className="flex flex-col gap-3 min-w-[240px]">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs">🎤</div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Voice Signal</span>
                              </div>
                              <span className="text-[9px] font-bold opacity-40">0:12</span>
                            </div>

                            {/* Aesthetic Audio Player */}
                            <div className="bg-black/40 rounded-xl p-3 border border-white/5 flex items-center gap-3">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const audio = e.currentTarget.closest('.group').querySelector('audio');
                                  if (audio.paused) {
                                    document.querySelectorAll('audio').forEach(a => a.pause());
                                    audio.play();
                                  } else {
                                    audio.pause();
                                  }
                                }}
                                className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg shadow-green-500/20 hover:scale-105 transition-all"
                              >
                                {playingMessageId === msg.id ? (
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
                                ) : (
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                                )}
                              </button>

                              <div className="flex-grow flex items-center gap-1 h-6">
                                {[...Array(15)].map((_, i) => (
                                  <div
                                    key={i}
                                    className={`flex-grow rounded-full transition-all duration-300 ${playingMessageId === msg.id ? 'bg-green-400 animate-pulse' : 'bg-green-500/30'}`}
                                    style={{
                                      height: `${20 + Math.random() * 80}%`,
                                      animationDelay: `${i * 0.1}s`
                                    }}
                                  ></div>
                                ))}
                              </div>
                            </div>

                            <audio
                              src={msg.fileData}
                              className="hidden"
                              onPlay={() => setPlayingMessageId(msg.id)}
                              onPause={() => setPlayingMessageId(null)}
                              onEnded={() => setPlayingMessageId(null)}
                            />
                          </div>
                        ) : (
                          msg.text
                        )}
                      </div>
                    </div>
                    {/* Seen & Timestamp Indicator */}
                    <div className={`flex items-center gap-2 mt-1 px-1 ${msg.from === user.name ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-[9px] font-black uppercase tracking-widest text-white/20">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {msg.from === user.name && (
                        <div className="flex items-center gap-1">
                          <span className={`text-[9px] font-black uppercase tracking-widest italic ${msg.status === 'seen' ? 'text-green-500/60' : 'text-white/20'}`}>
                            {msg.status === 'seen' ? 'Seen' : 'Sent'}
                          </span>
                          <div className="flex -space-x-1">
                            <div className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${msg.status === 'seen' ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 'bg-white/20'}`}></div>
                            <div className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${msg.status === 'seen' ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 'bg-white/20'}`}></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Area */}
              <div className="p-8 border-t border-white/5 bg-black">
                <form onSubmit={handleSend} className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <label className={`p-3 rounded-2xl hover:bg-white/5 text-white/40 hover:text-green-400 transition-all cursor-pointer group ${isBlocked ? 'opacity-20 pointer-events-none' : ''}`}>
                      <input type="file" className="hidden" onChange={handleFileUpload} disabled={isBlocked} />
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.51a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>
                    </label>
                    <button
                      type="button"
                      onMouseDown={!isBlocked ? startRecording : undefined}
                      onMouseUp={!isBlocked ? stopRecording : undefined}
                      onMouseLeave={!isBlocked ? stopRecording : undefined}
                      disabled={isBlocked}
                      className={`p-3 rounded-2xl transition-all group ${isRecording ? 'bg-red-500/20 text-red-500 animate-pulse' : 'hover:bg-white/5 text-white/40 hover:text-green-400'} ${isBlocked ? 'opacity-20' : ''}`}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>
                    </button>
                  </div>

                  <div className="relative flex-grow">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      disabled={isBlocked}
                      placeholder={isBlocked ? "UNBLOCK USER TO TRANSMIT SIGNALS" : isRecording ? "Recording Audio Signal..." : `Transmit message to ${selectedUser}...`}
                      className={`w-full bg-white/5 border p-5 pr-20 rounded-3xl outline-none focus:ring-4 transition-all text-sm font-medium text-white placeholder:text-gray-600 ${isBlocked ? 'border-white/5 opacity-50 cursor-not-allowed text-center uppercase tracking-[0.2em]' : isRecording ? 'border-red-500/50 ring-red-500/10' : 'border-white/10 focus:border-green-500 ring-green-500/10'}`}
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim() || isRecording || isBlocked}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-green-500 hover:bg-green-400 text-white px-6 py-3 rounded-[20px] font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 shadow-lg shadow-green-500/20"
                    >
                      {isRecording ? "REC" : "Send"}
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <div className="w-24 h-24 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center text-4xl mb-6 animate-pulse">
                💬
              </div>
              <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">Encrypted Messaging</h3>
              <p className="text-white/40 max-w-sm text-sm leading-relaxed font-medium">
                Connect with AI creators and buyers across the Altar Network. Select a signal from the left to begin your unlimited session.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
