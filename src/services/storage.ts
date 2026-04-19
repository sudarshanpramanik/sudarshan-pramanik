/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Video, Message, Notification, Comment } from '../types.ts';

const KEYS = {
  USERS: 'vidgram_users',
  VIDEOS: 'vidgram_videos',
  CURRENT_USER: 'vidgram_current_user',
  MESSAGES: 'vidgram_messages',
  NOTIFICATIONS: 'vidgram_notifications',
};

// Initial Mock Data
const MOCK_USERS: User[] = [
  {
    id: 'user1',
    username: 'pixel_art',
    displayName: 'Pixel Master',
    profileImage: 'https://picsum.photos/seed/pixel/200',
    bio: 'Creating digital worlds one pixel at a time.',
    subscribers: ['user2'],
    following: [],
    joinedAt: new Date().toISOString(),
  },
  {
    id: 'user2',
    username: 'travel_bug',
    displayName: 'Nature Wanderer',
    profileImage: 'https://picsum.photos/seed/nature/200',
    bio: 'Exploring the beauty of Earth.',
    subscribers: [],
    following: ['user1'],
    joinedAt: new Date().toISOString(),
  }
];

const MOCK_VIDEOS: Video[] = [
  {
    id: 'v1',
    userId: 'user1',
    authorName: 'Pixel Master',
    authorImage: 'https://picsum.photos/seed/pixel/200',
    title: 'The Secret Life of Pixels',
    description: 'A deep dive into how digital art is born.',
    thumbnailUrl: 'https://picsum.photos/seed/art/800/450',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    views: 1250,
    likes: ['user2'],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    comments: [],
  },
  {
    id: 'v2',
    userId: 'user2',
    authorName: 'Nature Wanderer',
    authorImage: 'https://picsum.photos/seed/nature/200',
    title: 'Mountain Sunset 4K',
    description: 'Beautiful capture from the Alps.',
    thumbnailUrl: 'https://picsum.photos/seed/mountains/800/450',
    videoUrl: 'https://www.w3schools.com/html/movie.mp4',
    views: 890,
    likes: [],
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    comments: [],
  },
  {
    id: 's1',
    userId: 'user1',
    authorName: 'Pixel Master',
    authorImage: 'https://picsum.photos/seed/pixel/200',
    title: 'Neon Drift',
    description: 'Late night vibes #shorts',
    thumbnailUrl: 'https://picsum.photos/seed/neon/450/800',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    views: 5000,
    likes: ['user2'],
    createdAt: new Date().toISOString(),
    comments: [],
    isShort: true,
  },
  {
    id: 's2',
    userId: 'user2',
    authorName: 'Nature Wanderer',
    authorImage: 'https://picsum.photos/seed/nature/200',
    title: 'Rainforest Rain',
    description: 'Soothe your soul. #shorts #reels',
    thumbnailUrl: 'https://picsum.photos/seed/rain/450/800',
    videoUrl: 'https://www.w3schools.com/html/movie.mp4',
    views: 12000,
    likes: ['user1'],
    createdAt: new Date().toISOString(),
    comments: [],
    isShort: true,
  }
];

export const storage = {
  // Initialization
  init: () => {
    if (!localStorage.getItem(KEYS.USERS)) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(MOCK_USERS));
    }
    if (!localStorage.getItem(KEYS.VIDEOS)) {
      localStorage.setItem(KEYS.VIDEOS, JSON.stringify(MOCK_VIDEOS));
    }
    if (!localStorage.getItem(KEYS.MESSAGES)) {
      localStorage.setItem(KEYS.MESSAGES, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify([]));
    }
  },

  // Auth
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  },

  getUsers: (): User[] => {
    return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  },

  saveUser: (user: User) => {
    const users = storage.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      users[index] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  // Videos
  getVideos: (): Video[] => {
    return JSON.parse(localStorage.getItem(KEYS.VIDEOS) || '[]');
  },

  saveVideo: (video: Video) => {
    const videos = storage.getVideos();
    const index = videos.findIndex(v => v.id === video.id);
    if (index >= 0) {
      videos[index] = video;
    } else {
      videos.unshift(video);
    }
    localStorage.setItem(KEYS.VIDEOS, JSON.stringify(videos));
  },

  // Messages
  getMessages: (userId1: string, userId2: string): Message[] => {
    const allMessages: Message[] = JSON.parse(localStorage.getItem(KEYS.MESSAGES) || '[]');
    return allMessages.filter(m => 
      (m.senderId === userId1 && m.receiverId === userId2) ||
      (m.senderId === userId2 && m.receiverId === userId1)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  },

  saveMessage: (msg: Message) => {
    const allMessages: Message[] = JSON.parse(localStorage.getItem(KEYS.MESSAGES) || '[]');
    allMessages.push(msg);
    localStorage.setItem(KEYS.MESSAGES, JSON.stringify(allMessages));
    
    // Create notification
    storage.addNotification({
      id: Math.random().toString(36).substr(2, 9),
      userId: msg.receiverId,
      type: 'message',
      fromUserId: msg.senderId,
      fromUsername: storage.getUsers().find(u => u.id === msg.senderId)?.username || 'Someone',
      targetId: msg.id,
      createdAt: new Date().toISOString(),
      read: false,
    });
  },

  // Notifications
  getNotifications: (userId: string): Notification[] => {
    const all: Notification[] = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    return all.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  addNotification: (notif: Notification) => {
    const all: Notification[] = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    all.push(notif);
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(all));
  },

  markNotificationsRead: (userId: string) => {
    const all: Notification[] = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    const updated = all.map(n => n.userId === userId ? { ...n, read: true } : n);
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(updated));
  }
};
