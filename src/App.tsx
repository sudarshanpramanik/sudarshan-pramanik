/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from 'react';
import { 
  Home, 
  PlaySquare, 
  Users, 
  MessageCircle, 
  User as UserIcon, 
  Menu, 
  Search, 
  Bell, 
  PlusSquare, 
  Heart, 
  MessageSquare, 
  Share2, 
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Send,
  X,
  Clock,
  ThumbsUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { storage } from './services/storage.ts';
import { User, Video, AppView, Message, Notification } from './types.ts';

// --- Sub-components ---

const AuthModal = ({ isOpen, onClose, onAuth }: { isOpen: boolean, onClose: () => void, onAuth: (user: User) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleAuth = () => {
    if (!username || !password) return;
    const users = storage.getUsers();
    
    if (isLogin) {
      const user = users.find(u => u.username === username);
      if (user) {
        onAuth(user);
        onClose();
      } else {
        alert('User not found');
      }
    } else {
      if (users.find(u => u.username === username)) {
        alert('Username taken');
        return;
      }
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        username,
        displayName: username,
        profileImage: `https://picsum.photos/seed/${username}/200`,
        subscribers: [],
        following: [],
        joinedAt: new Date().toISOString(),
      };
      storage.saveUser(newUser);
      onAuth(newUser);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Enter username"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="••••••••"
            />
          </div>
          <button 
            onClick={handleAuth}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-colors mt-4"
          >
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
        
        <p className="text-center text-zinc-500 mt-6 text-sm">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-red-500 hover:underline font-medium"
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </motion.div>
    </div>
  );
};

interface VideoCardProps {
  video: Video;
  onClick: (v: Video) => void;
  key?: string | number;
}

const VideoCard = ({ video, onClick }: VideoCardProps) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="group cursor-pointer"
      onClick={() => onClick(video)}
    >
      <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-800 mb-3">
        <img 
          src={video.thumbnailUrl} 
          alt={video.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        {video.isShort && (
          <div className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
            Short
          </div>
        )}
      </div>
      <div className="flex gap-3">
        <img 
          src={video.authorImage} 
          alt={video.authorName} 
          className="w-9 h-9 rounded-full object-cover border border-zinc-800"
          referrerPolicy="no-referrer"
        />
        <div>
          <h3 className="text-white font-semibold line-clamp-2 leading-tight mb-1 group-hover:text-red-400 transition-colors">
            {video.title}
          </h3>
          <p className="text-zinc-400 text-sm">{video.authorName}</p>
          <p className="text-zinc-500 text-xs mt-0.5">
            {video.views.toLocaleString()} views • {new Date(video.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const ShortPlayer = ({ video, onInteract }: { video: Video, onInteract: (type: 'like' | 'comment' | 'share') => void }) => {
  return (
    <div className="relative h-full w-full max-w-[450px] mx-auto bg-black rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]">
       <video 
        src={video.videoUrl} 
        className="w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 p-6 flex flex-col justify-end">
        <div className="flex justify-between items-end gap-4 overflow-hidden">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <img src={video.authorImage} className="w-10 h-10 rounded-full border-2 border-white shadow-lg" referrerPolicy="no-referrer" />
              <span className="text-white font-bold drop-shadow-md">@{video.authorName.toLowerCase().replace(' ', '')}</span>
              <button className="bg-white text-black text-xs font-bold px-3 py-1 rounded-full hover:bg-zinc-200 transition-colors ml-2">Follow</button>
            </div>
            <p className="text-white text-sm line-clamp-2 drop-shadow-md pr-4">{video.description}</p>
          </div>
          
          <div className="flex flex-col gap-6 items-center">
             <button onClick={() => onInteract('like')} className="flex flex-col items-center gap-1 group">
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-red-500 transition-colors">
                  <Heart size={24} className="text-white" />
                </div>
                <span className="text-white text-xs font-bold">{video.likes.length}</span>
             </button>
             <button onClick={() => onInteract('comment')} className="flex flex-col items-center gap-1 group">
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                  <MessageSquare size={24} className="text-white" />
                </div>
                <span className="text-white text-xs font-bold">{video.comments.length}</span>
             </button>
             <button onClick={() => onInteract('share')} className="flex flex-col items-center gap-1 group">
                <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-green-500 transition-colors">
                  <Share2 size={24} className="text-white" />
                </div>
                <span className="text-white text-xs font-bold">Share</span>
             </button>
             <button className="w-12 h-12 rounded-lg bg-white/10 backdrop-blur-md overflow-hidden animate-pulse">
                <img src={video.thumbnailUrl} className="w-full h-full object-cover grayscale opacity-50" referrerPolicy="no-referrer" />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const UploadModal = ({ isOpen, onClose, onUpload, currentUser }: { isOpen: boolean, onClose: () => void, onUpload: (v: Video) => void, currentUser: User | null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isShort, setIsShort] = useState(false);

  const handleSubmit = () => {
    if (!currentUser || !title || !videoUrl) return;
    const newVideo: Video = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      authorName: currentUser.displayName,
      authorImage: currentUser.profileImage,
      title,
      description,
      thumbnailUrl: thumbnailUrl || `https://picsum.photos/seed/${Math.random()}/800/450`,
      videoUrl,
      views: 0,
      likes: [],
      createdAt: new Date().toISOString(),
      comments: [],
      isShort
    };
    onUpload(newVideo);
    onClose();
    // Reset
    setTitle('');
    setDescription('');
    setVideoUrl('');
    setThumbnailUrl('');
    setIsShort(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/20">
           <h2 className="text-xl font-bold">Upload Video</h2>
           <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors"><X size={20} /></button>
        </div>
        <div className="p-8 grid md:grid-cols-2 gap-8">
           <div className="space-y-4">
              <div className="aspect-video bg-zinc-800 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-zinc-700 hover:border-red-500 cursor-pointer transition-colors group">
                 {videoUrl ? (
                    <video src={videoUrl} className="w-full h-full object-cover rounded-2xl" muted />
                 ) : (
                    <>
                      <PlusSquare size={40} className="text-zinc-500 mb-2 group-hover:text-red-500 transition-colors" />
                      <p className="text-sm text-zinc-400 font-medium">Click to upload or drag & drop</p>
                      <p className="text-[10px] text-zinc-600 mt-1 uppercase tracking-widest font-bold">MP4, WebM (Simulated)</p>
                    </>
                 )}
                 <input 
                  type="file" 
                  accept="video/*" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setVideoUrl(URL.createObjectURL(file));
                  }} 
                 />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Video URL (External)</label>
                <input 
                  type="text" 
                  value={videoUrl} 
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-zinc-800 rounded-xl px-4 py-2 border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  placeholder="Paste video link here..."
                />
              </div>
           </div>
           
           <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-zinc-800 rounded-xl px-4 py-3 border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-bold"
                  placeholder="Add a catchy title"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Description</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-zinc-800 rounded-xl px-4 py-3 border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm resize-none"
                  placeholder="Tell your viewers about your video..."
                />
              </div>
              
              <div className="flex items-center gap-4 py-2">
                 <button 
                  onClick={() => setIsShort(!isShort)}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${isShort ? 'bg-red-600 text-white shadow-lg' : 'bg-zinc-800 text-zinc-500 hover:text-white'}`}
                 >
                   Reel / Short
                 </button>
                 <button 
                  onClick={() => setIsShort(false)}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${!isShort ? 'bg-red-600 text-white shadow-lg' : 'bg-zinc-800 text-zinc-500 hover:text-white'}`}
                 >
                   Full Video
                 </button>
              </div>
              
              <button 
                onClick={handleSubmit}
                className="w-full bg-white text-black font-black py-4 rounded-xl hover:bg-zinc-200 transition-all uppercase tracking-widest text-sm shadow-xl mt-4"
              >
                Publish Now
              </button>
           </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(storage.getCurrentUser());
  const [view, setView] = useState<AppView>('Home');
  const [videos, setVideos] = useState<Video[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedChatUser, setSelectedChatUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    storage.init();
    setVideos(storage.getVideos());
    if (currentUser) {
      setNotifications(storage.getNotifications(currentUser.id));
    }
  }, [currentUser]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    // Search is handled by filtering the videos list in rendering
  };

  const filteredVideos = videos.filter(v => 
    (v.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     v.authorName.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (view === 'Shorts' ? v.isShort : !v.isShort)
  );

  const shorts = videos.filter(v => v.isShort);

  const handleVideoClick = (v: Video) => {
     setActiveVideo(v);
     setView('Player');
  };

  const handleLogout = () => {
    storage.setCurrentUser(null);
    setCurrentUser(null);
    setView('Home');
  };

  const handleLike = (videoId: string) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const updatedVideos = videos.map(v => {
      if (v.id === videoId) {
        const isLiked = v.likes.includes(currentUser.id);
        const newLikes = isLiked 
          ? v.likes.filter(id => id !== currentUser.id)
          : [...v.likes, currentUser.id];
        
        const updated = { ...v, likes: newLikes };
        storage.saveVideo(updated);
        
        if (!isLiked && v.userId !== currentUser.id) {
          storage.addNotification({
            id: Math.random().toString(36).substr(2, 9),
            userId: v.userId,
            type: 'like',
            fromUserId: currentUser.id,
            fromUsername: currentUser.username,
            targetId: v.id,
            createdAt: new Date().toISOString(),
            read: false,
          });
        }
        return updated;
      }
      return v;
    });
    setVideos(updatedVideos);
  };

  const handleSendMessage = (text: string) => {
    if (!currentUser || !selectedChatUser || !text.trim()) return;
    const msg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: currentUser.id,
      receiverId: selectedChatUser.id,
      text,
      timestamp: new Date().toISOString(),
    };
    storage.saveMessage(msg);
    setMessages(storage.getMessages(currentUser.id, selectedChatUser.id));
  };

  const sidebarItems = [
    { icon: <Home size={22} />, label: 'Home', view: 'Home' as AppView },
    { icon: <PlaySquare size={22} />, label: 'Shorts', view: 'Shorts' as AppView },
    { icon: <Users size={22} />, label: 'Subscriptions', view: 'Subscriptions' as AppView },
    { icon: <MessageCircle size={22} />, label: 'Messages', view: 'Messages' as AppView },
  ];

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-black text-white' : 'bg-white text-black'} transition-colors duration-300 font-sans`}>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-inherit/80 backdrop-blur-md z-40 border-b border-zinc-800 flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <Menu size={24} />
          </button>
          <div 
            onClick={() => setView('Home')}
            className="flex items-center gap-1 cursor-pointer group"
          >
            <div className="p-1 bg-red-600 rounded-lg group-hover:scale-110 transition-transform">
               <PlaySquare className="text-white" size={20} fill="currentColor" />
            </div>
            <span className="text-xl font-bold tracking-tighter">VidGram</span>
          </div>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl px-8">
          <div className="relative w-full">
            <input 
              type="text" 
              placeholder="Explore something amazing..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-full px-5 py-2 pl-12 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-all text-sm"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          </div>
        </form>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <button 
                onClick={() => setIsUploadModalOpen(true)}
                className="hidden sm:flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-full transition-colors font-medium text-sm"
              >
                <PlusSquare size={18} />
                <span>Create</span>
              </button>
              <div className="relative group">
                 <button className="p-2 hover:bg-zinc-800 rounded-full transition-colors relative">
                  <Bell size={22} />
                  {notifications.some(n => !n.read) && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-inherit"></span>
                  )}
                </button>
                {/* Notifications Dropdown (Simulated) */}
                <div className="absolute top-full right-0 w-80 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all z-50">
                  <h4 className="font-bold mb-3">Notifications</h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {notifications.length > 0 ? notifications.map(n => (
                      <div key={n.id} className="flex gap-3 text-sm p-2 hover:bg-zinc-800 rounded-lg cursor-pointer transition-colors">
                        <div className="w-8 h-8 rounded-full bg-zinc-700 shrink-0 flex items-center justify-center">
                          {n.type === 'like' ? <Heart size={14} fill="currentColor" className="text-red-500" /> : <MessageSquare size={14} className="text-blue-500" />}
                        </div>
                        <div>
                          <p><span className="font-bold">@{n.fromUsername}</span> {n.type === 'like' ? 'liked your video' : 'sent you a message'}</p>
                          <span className="text-[10px] text-zinc-500">{new Date(n.createdAt).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    )) : <p className="text-zinc-500 text-center py-4 text-sm">No new notifications</p>}
                  </div>
                </div>
              </div>
              <div className="relative group">
                <img 
                  src={currentUser.profileImage}
                  onClick={() => setView('Profile')}
                  className="w-9 h-9 rounded-full object-cover cursor-pointer border border-zinc-800 hover:border-zinc-600 transition-colors"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-full right-0 mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all z-50">
                   <div className="p-4 border-b border-zinc-800 bg-zinc-800/30">
                      <p className="font-bold text-white tracking-tight">{currentUser.displayName}</p>
                      <p className="text-xs text-zinc-500 truncate">@{currentUser.username}</p>
                   </div>
                   <div className="p-2">
                      <button onClick={() => setView('Profile')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-zinc-800 rounded-lg transition-colors text-sm">
                        <UserIcon size={18} />
                        Your Profile
                      </button>
                      <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-zinc-800 rounded-lg transition-colors text-sm">
                        {isDarkMode ? <Home size={18} /> : <Clock size={18} />}
                        Appearance
                      </button>
                      <div className="h-px bg-zinc-800 my-1"></div>
                      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors text-sm">
                        <LogOut size={18} />
                        Sign Out
                      </button>
                   </div>
                </div>
              </div>
            </>
          ) : (
            <button 
              onClick={() => setIsAuthModalOpen(true)}
              className="bg-white text-black font-bold px-5 py-2 rounded-full hover:bg-zinc-200 transition-colors text-sm"
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Sidebar */}
      <aside className={`fixed top-16 left-0 bottom-0 bg-inherit z-30 transition-all duration-300 border-r border-zinc-800 overflow-hidden ${isSidebarOpen ? 'w-64' : 'w-0 md:w-20'}`}>
        <div className="p-3">
          {sidebarItems.map((item) => (
            <button
              key={item.label}
              onClick={() => setView(item.view)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all mb-1 ${view === item.view ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}`}
            >
              <span className={`${view === item.view ? 'text-red-500' : ''} shrink-0`}>{item.icon}</span>
              <span className={`transition-opacity duration-300 ${!isSidebarOpen ? 'opacity-0' : 'opacity-100'}`}>{item.label}</span>
            </button>
          ))}
          <div className="h-px bg-zinc-800 my-4 mx-3"></div>
          {isSidebarOpen && <p className="px-5 py-2 text-xs font-bold text-zinc-500 uppercase tracking-widest">Library</p>}
          <button className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all mb-1 text-zinc-400 hover:bg-zinc-900 hover:text-white`}>
            <Clock size={22} className="shrink-0" />
            <span className={`${!isSidebarOpen ? 'opacity-0' : 'opacity-100'}`}>History</span>
          </button>
          <button className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all mb-1 text-zinc-400 hover:bg-zinc-900 hover:text-white`}>
            <ThumbsUp size={22} className="shrink-0" />
            <span className={`${!isSidebarOpen ? 'opacity-0' : 'opacity-100'}`}>Liked Videos</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`pt-20 pt transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-0 md:ml-20'} min-h-screen px-4 md:px-8 pb-10`}>
        <AnimatePresence mode="wait">
          {view === 'Home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10 max-w-[1800px] mx-auto"
            >
              {filteredVideos.map((v) => (
                <VideoCard key={v.id} video={v} onClick={handleVideoClick} />
              ))}
            </motion.div>
          )}

          {view === 'Shorts' && (
            <motion.div 
               key="shorts"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="h-[calc(100vh-120px)] flex flex-col items-center justify-center p-4 relative"
            >
              <div className="w-full max-w-md h-full snap-y snap-mandatory overflow-y-auto no-scrollbar rounded-3xl">
                {shorts.map((v, idx) => (
                  <div key={v.id} className="h-full w-full snap-start shrink-0 mb-6">
                     <ShortPlayer video={v} onInteract={(type) => handleLike(v.id)} />
                  </div>
                ))}
              </div>
              <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 hidden lg:flex">
                 <button className="p-3 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors shadow-lg"><ChevronLeft className="rotate-90" /></button>
                 <button className="p-3 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors shadow-lg"><ChevronRight className="rotate-90" /></button>
              </div>
            </motion.div>
          )}

          {view === 'Player' && activeVideo && (
            <motion.div 
              key="player"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8"
            >
              <div className="flex-1">
                <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
                  <video 
                    src={activeVideo.videoUrl} 
                    className="w-full h-full"
                    controls
                    autoPlay
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="mt-6">
                  <h1 className="text-2xl font-bold mb-4">{activeVideo.title}</h1>
                  <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-b border-zinc-800">
                    <div className="flex items-center gap-4">
                      <img src={activeVideo.authorImage} className="w-12 h-12 rounded-full border border-zinc-700" referrerPolicy="no-referrer" />
                      <div>
                        <p className="font-bold">@{activeVideo.authorName}</p>
                        <p className="text-xs text-zinc-500">2.4M subscribers</p>
                      </div>
                      <button className="bg-white text-black font-bold px-6 py-2 rounded-full ml-4 hover:bg-zinc-200 transition-colors duration-200">Subscribe</button>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="flex items-center bg-zinc-800 rounded-full overflow-hidden">
                          <button 
                            onClick={() => handleLike(activeVideo.id)}
                            className="flex items-center gap-2 px-5 py-2 hover:bg-zinc-700 transition-colors border-r border-zinc-700"
                          >
                            <ThumbsUp size={18} fill={activeVideo.likes.includes(currentUser?.id || '') ? "currentColor" : "none"} />
                            <span className="font-bold">{activeVideo.likes.length}</span>
                          </button>
                          <button className="p-2 px-4 hover:bg-zinc-700 transition-colors">
                            <ThumbsUp size={18} className="rotate-180" />
                          </button>
                       </div>
                       <button className="flex items-center gap-2 bg-zinc-800 px-5 py-2 rounded-full hover:bg-zinc-700 transition-colors font-bold">
                         <Share2 size={18} />
                         Share
                       </button>
                       <button className="p-3 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors">
                         <MoreVertical size={18} />
                       </button>
                    </div>
                  </div>
                  <div className="bg-zinc-900/50 p-4 rounded-xl mt-4 text-sm whitespace-pre-wrap leading-relaxed">
                    <div className="flex gap-2 font-bold mb-2">
                      <span>{activeVideo.views.toLocaleString()} views</span>
                      <span>Dec 14, 2024</span>
                    </div>
                    {activeVideo.description}
                  </div>
                </div>
              </div>
              
              <div className="w-full lg:w-[350px] shrink-0 space-y-4">
                 <h3 className="font-bold flex items-center gap-2 mb-4">
                    <Clock size={18} className="text-red-500" />
                    Up Next
                 </h3>
                 {videos.filter(v => v.id !== activeVideo.id && !v.isShort).slice(0, 8).map(v => (
                   <div key={v.id} onClick={() => setActiveVideo(v)} className="flex gap-3 group cursor-pointer">
                      <div className="w-32 aspect-video shrink-0 rounded-lg overflow-hidden bg-zinc-800">
                         <img src={v.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1">
                         <h4 className="text-sm font-bold line-clamp-2 leading-tight group-hover:text-red-400 transition-colors">{v.title}</h4>
                         <p className="text-xs text-zinc-500 mt-1">{v.authorName}</p>
                         <p className="text-xs text-zinc-600 font-medium">1M views</p>
                      </div>
                   </div>
                 ))}
              </div>
            </motion.div>
          )}

          {view === 'Messages' && (
            <motion.div 
               key="messages"
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.98 }}
               className="h-[calc(100vh-120px)] max-w-5xl mx-auto flex bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl mt-4"
            >
              {/* Chat List */}
              <div className="w-full md:w-80 border-r border-zinc-800 flex flex-col h-full bg-zinc-950/20">
                <div className="p-6 border-b border-zinc-800">
                   <h2 className="text-xl font-black italic tracking-tighter">Direct</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {storage.getUsers().filter(u => u.id !== currentUser?.id).map(user => (
                    <div 
                      key={user.id} 
                      onClick={() => {
                        setSelectedChatUser(user);
                        if(currentUser) setMessages(storage.getMessages(currentUser.id, user.id));
                      }}
                      className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${selectedChatUser?.id === user.id ? 'bg-red-600/10 border-l-4 border-red-500' : 'hover:bg-zinc-800'}`}
                    >
                      <img src={user.profileImage} className="w-12 h-12 rounded-full border border-zinc-800" referrerPolicy="no-referrer" />
                      <div className="overflow-hidden">
                        <p className="font-bold truncate">{user.displayName}</p>
                        <p className="text-xs text-zinc-500 truncate">@{user.username}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat Window */}
              <div className="hidden md:flex flex-1 flex-col bg-zinc-900/30">
                {selectedChatUser ? (
                  <>
                    <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/20">
                       <div className="flex items-center gap-3">
                         <img src={selectedChatUser.profileImage} className="w-10 h-10 rounded-full" referrerPolicy="no-referrer" />
                         <span className="font-bold">{selectedChatUser.displayName}</span>
                       </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 flex flex-col custom-scrollbar">
                      {messages.map(m => (
                        <div key={m.id} className={`max-w-[70%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${m.senderId === currentUser?.id ? 'bg-red-600 text-white self-end rounded-br-none' : 'bg-zinc-800 text-white self-start rounded-bl-none'}`}>
                          {m.text}
                          <div className="text-[10px] mt-2 opacity-60 text-right uppercase font-bold tracking-widest">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                        </div>
                      ))}
                    </div>
                    <div className="p-6 bg-zinc-950/20 border-t border-zinc-800">
                      <div className="flex gap-4">
                        <input 
                          type="text" 
                          placeholder="Write a message..." 
                          className="flex-1 bg-zinc-800 border-none rounded-2xl px-6 py-3 text-sm focus:ring-2 focus:ring-red-500 transition-all font-medium"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSendMessage((e.target as HTMLInputElement).value);
                              (e.target as HTMLInputElement).value = '';
                            }
                          }}
                        />
                        <button className="bg-red-600 p-3 rounded-2xl hover:bg-red-700 transition-colors text-white shadow-lg">
                          <Send size={20} />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-12 text-center">
                    <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mb-6">
                       <MessageCircle size={40} className="text-zinc-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Your Messages</h3>
                    <p className="max-w-xs text-sm">Send private photos and messages to a friend or group.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'Profile' && currentUser && (
             <motion.div 
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto"
             >
                <div className="flex flex-col md:flex-row items-center gap-10 py-10 border-b border-zinc-800">
                   <div className="relative group">
                     <img src={currentUser.profileImage} className="w-40 h-40 rounded-full object-cover border-4 border-red-600 p-1 shadow-2xl" referrerPolicy="no-referrer" />
                     <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                        <PlusSquare className="text-white" />
                     </div>
                   </div>
                   <div className="flex-1 text-center md:text-left">
                     <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
                        <h2 className="text-3xl font-black italic tracking-tighter">@{currentUser.username}</h2>
                        <button className="bg-zinc-800 hover:bg-zinc-700 font-bold px-6 py-2 rounded-xl transition-all border border-zinc-700">Edit Profile</button>
                        <button className="p-2 hover:bg-zinc-800 rounded-xl transition-colors"><MoreVertical size={20} /></button>
                     </div>
                     <div className="flex items-center justify-center md:justify-start gap-10 mb-6">
                        <div className="flex items-center gap-2"><span className="font-bold text-xl">{videos.filter(v => v.userId === currentUser.id).length}</span> <span className="text-zinc-500 text-sm font-medium">videos</span></div>
                        <div className="flex items-center gap-2"><span className="font-bold text-xl">{currentUser.subscribers.length}</span> <span className="text-zinc-500 text-sm font-medium">subscribers</span></div>
                        <div className="flex items-center gap-2"><span className="font-bold text-xl">{currentUser.following.length}</span> <span className="text-zinc-500 text-sm font-medium">following</span></div>
                     </div>
                     <p className="font-bold text-lg mb-1">{currentUser.displayName}</p>
                     <p className="text-zinc-400 text-sm max-w-sm mx-auto md:mx-0 leading-relaxed font-medium">{currentUser.bio || 'Digital creator and explorer.'}</p>
                   </div>
                </div>

                <div className="flex justify-center border-b border-zinc-800">
                   <button className="px-10 py-4 border-b-2 border-white font-bold text-sm tracking-widest uppercase flex items-center gap-2">
                     <PlaySquare size={16} />
                     Videos
                   </button>
                   <button className="px-10 py-4 text-zinc-500 hover:text-white transition-colors font-bold text-sm tracking-widest uppercase flex items-center gap-2">
                     <Heart size={16} />
                     Liked
                   </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-10">
                   {videos.filter(v => v.userId === currentUser.id).map(v => (
                     <div key={v.id} onClick={() => handleVideoClick(v)} className="relative aspect-square group cursor-pointer rounded-2xl overflow-hidden ring-1 ring-zinc-800">
                        <img src={v.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 text-white font-bold">
                           <div className="flex items-center gap-1"><Heart fill="currentColor" size={20} /> {v.likes.length}</div>
                           <div className="flex items-center gap-1"><MessageSquare fill="currentColor" size={20} /> {v.comments.length}</div>
                        </div>
                     </div>
                   ))}
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals & Overlay */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onAuth={(u) => {
          setCurrentUser(u);
          storage.setCurrentUser(u);
        }}
      />

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        currentUser={currentUser}
        onUpload={(v) => {
          storage.saveVideo(v);
          setVideos([v, ...videos]);
        }}
      />

      {/* Video Overlay (if needed for shorts navigation, currently integrated into views) */}
    </div>
  );
}
