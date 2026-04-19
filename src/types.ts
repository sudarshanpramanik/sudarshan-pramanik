/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string;
  displayName: string;
  profileImage: string;
  bio?: string;
  subscribers: string[]; // IDs of users subscribed to this user
  following: string[]; // IDs of users this user follows
  joinedAt: string;
}

export interface Video {
  id: string;
  userId: string;
  authorName: string;
  authorImage: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  views: number;
  likes: string[]; // User IDs
  createdAt: string;
  comments: Comment[];
  isShort?: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  userImage: string;
  text: string;
  createdAt: string;
  likes: string[];
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'subscribe' | 'message';
  fromUserId: string;
  fromUsername: string;
  targetId?: string; // Video ID or Message ID
  createdAt: string;
  read: boolean;
}

export type AppView = 'Home' | 'Shorts' | 'Subscriptions' | 'Messages' | 'Profile' | 'WatchLater' | 'Player';
