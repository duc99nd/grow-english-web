export enum ReactionType {
  LIKE = 'LIKE',
  LOVE = 'LOVE',
  HAHA = 'HAHA',
  WOW = 'WOW',
  SAD = 'SAD',
  ANGRY = 'ANGRY',
  HELPFUL = 'HELPFUL',
  INSIGHTFUL = 'INSIGHTFUL',
  CELEBRATE = 'CELEBRATE',
}

export type Post = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    image?: string;
    level?: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
    color?: string;
  };
  tags: string[];
  _count: {
    comments: number;
    reactions: number;
  };
  reactionCounts?: Record<ReactionType, number>;
  userReaction?: ReactionType | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  color?: string;
  postCount: number;
};
