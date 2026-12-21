'use client';

import { Avatar, AvatarFallback, Badge, Button, Input } from '@english-learning/ui';
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Headphones,
  Lightbulb,
  Mic,
  PenTool,
  Search,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';

const featuredPost = {
  id: 1,
  slug: 'ielts-writing-task-2-complete-guide',
  title: 'The Complete Guide to IELTS Writing Task 2: From Band 5 to Band 7+',
  excerpt:
    'Master the art of academic essay writing with our comprehensive guide. Learn proven strategies, understand the marking criteria, and practice with real examples.',
  image: null,
  category: 'IELTS',
  author: { name: 'Dr. Sarah Chen', avatar: 'SC' },
  readTime: '15 min read',
  date: 'Jan 8, 2026',
  tags: ['IELTS', 'Writing', 'Essay'],
};

const blogPosts = [
  {
    id: 2,
    slug: '10-common-grammar-mistakes',
    title: '10 Common Grammar Mistakes Vietnamese Learners Make',
    excerpt: 'Avoid these frequent errors to improve your English accuracy and sound more natural.',
    category: 'Grammar',
    author: { name: 'Minh Nguyen', avatar: 'MN' },
    readTime: '8 min read',
    date: 'Jan 6, 2026',
  },
  {
    id: 3,
    slug: 'improve-listening-skills',
    title: 'How to Improve Your English Listening Skills in 30 Days',
    excerpt:
      'A practical day-by-day plan to boost your listening comprehension with podcasts, movies, and exercises.',
    category: 'Listening',
    author: { name: 'Linh Tran', avatar: 'LT' },
    readTime: '10 min read',
    date: 'Jan 4, 2026',
  },
  {
    id: 4,
    slug: 'toeic-listening-strategies',
    title: 'TOEIC Listening: 7 Strategies to Score 400+',
    excerpt: 'Expert tips and techniques to maximize your TOEIC Listening score.',
    category: 'TOEIC',
    author: { name: 'Hoang Le', avatar: 'HL' },
    readTime: '12 min read',
    date: 'Jan 2, 2026',
  },
  {
    id: 5,
    slug: 'speaking-practice-at-home',
    title: 'How to Practice Speaking English at Home (Without a Partner)',
    excerpt:
      "Creative techniques to improve your speaking skills when you don't have anyone to practice with.",
    category: 'Speaking',
    author: { name: 'Thu Pham', avatar: 'TP' },
    readTime: '7 min read',
    date: 'Dec 30, 2025',
  },
  {
    id: 6,
    slug: 'business-email-writing',
    title: 'Professional Email Writing: Templates and Tips for Business English',
    excerpt: 'Write clear, professional emails that impress your colleagues and clients.',
    category: 'Business',
    author: { name: 'Dr. Sarah Chen', avatar: 'SC' },
    readTime: '9 min read',
    date: 'Dec 28, 2025',
  },
];

const categories = [
  { name: 'All', count: 156, icon: BookOpen },
  { name: 'Grammar', count: 32, icon: PenTool },
  { name: 'Vocabulary', count: 28, icon: Lightbulb },
  { name: 'Listening', count: 24, icon: Headphones },
  { name: 'Speaking', count: 22, icon: Mic },
  { name: 'IELTS', count: 18, icon: GraduationCap },
  { name: 'TOEIC', count: 15, icon: GraduationCap },
  { name: 'Business', count: 17, icon: TrendingUp },
];

const categoryColors: Record<string, string> = {
  Grammar: 'bg-purple-500',
  Vocabulary: 'bg-amber-500',
  Listening: 'bg-primary',
  Speaking: 'bg-accent',
  IELTS: 'bg-red-500',
  TOEIC: 'bg-blue-500',
  Business: 'bg-emerald-500',
};

const BlogCard = React.memo(function BlogCard({ post }: { post: (typeof blogPosts)[0] }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group bg-card rounded-xl border overflow-hidden hover:shadow-lg transition-all duration-300"
    >
      <div className="aspect-video bg-muted relative overflow-hidden">
        <div className="w-full h-full bg-gradient-to-br from-primary/10 to-info/10 flex items-center justify-center">
          <BookOpen className="h-12 w-12 text-primary/30" />
        </div>
        <Badge
          className={`absolute top-3 left-3 ${categoryColors[post.category] || 'bg-primary'} text-white border-0`}
        >
          {post.category}
        </Badge>
      </div>
      <div className="p-5">
        <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {post.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{post.excerpt}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {post.author.avatar}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">{post.author.name}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {post.readTime}
          </div>
        </div>
      </div>
    </Link>
  );
});

export default function BlogPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredPosts = useMemo(
    () =>
      blogPosts.filter((post) => {
        const matchesSearch =
          post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
        return matchesSearch && matchesCategory;
      }),
    [searchQuery, selectedCategory]
  );

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Badge variant="secondary" className="mb-4">
          Blog & Tips
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Learn English the Smart Way</h1>
        <p className="text-muted-foreground text-lg">
          Tips, strategies, and insights to accelerate your English learning journey.
        </p>
      </div>

      {/* Search & Categories */}
      <div className="flex flex-col lg:flex-row gap-6 mb-10">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search articles..."
            className="pl-10 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.slice(0, 6).map((cat) => (
            <Button
              key={cat.name}
              variant={selectedCategory === cat.name ? 'default' : 'outline'}
              size="sm"
              className="gap-1.5"
              onClick={() => setSelectedCategory(cat.name)}
            >
              <cat.icon className="h-3.5 w-3.5" />
              {cat.name}
              <span className="text-xs opacity-70">({cat.count})</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Featured Post */}
      <Link href={`/blog/${featuredPost.slug}`} className="block mb-12 group">
        <div className="bg-card rounded-2xl border overflow-hidden md:grid md:grid-cols-2 gap-0">
          <div className="aspect-video md:aspect-auto bg-gradient-to-br from-primary to-info relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <BookOpen className="h-24 w-24 text-white/20" />
            </div>
            <Badge className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm border-0">
              Featured
            </Badge>
          </div>
          <div className="p-6 md:p-8 flex flex-col justify-center">
            <Badge variant="secondary" className="w-fit mb-3">
              {featuredPost.category}
            </Badge>
            <h2 className="text-xl md:text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
              {featuredPost.title}
            </h2>
            <p className="text-muted-foreground mb-4 line-clamp-3">{featuredPost.excerpt}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {featuredPost.author.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{featuredPost.author.name}</p>
                  <p className="text-xs text-muted-foreground">{featuredPost.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                {featuredPost.readTime}
              </div>
            </div>
          </div>
        </div>
      </Link>

      {/* Blog Grid */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Latest Articles</h2>
          <Button variant="ghost" className="gap-1">
            View all
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-6">
          {filteredPosts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </div>

      {/* Newsletter CTA */}
      <div className="bg-gradient-to-r from-primary to-info rounded-2xl p-8 md:p-12 text-center text-primary-foreground">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Get Weekly English Tips</h2>
        <p className="text-lg opacity-90 mb-6 max-w-xl mx-auto">
          Subscribe to receive free learning tips, vocabulary lists, and exclusive content directly
          in your inbox.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
          <Input
            type="email"
            placeholder="Enter your email"
            className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-12"
          />
          <Button variant="secondary" size="lg" className="bg-white text-primary hover:bg-white/90">
            Subscribe
          </Button>
        </div>
      </div>
    </div>
  );
}
