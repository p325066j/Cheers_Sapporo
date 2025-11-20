export interface MessageAttachment {
  id: string;
  url: string;
  type: string;
  sizeBytes: number;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  body: string;
  attachments: MessageAttachment[];
  createdAt: string;
  readBy: string[];
  flagged?: boolean;
}

export interface Thread {
  id: string;
  projectId: string;
  participants: string[];
  createdAt: string;
  updatedAt: string;
  lastMessageAt?: string;
  mutedBy: string[];
  closedAt?: string;
}
