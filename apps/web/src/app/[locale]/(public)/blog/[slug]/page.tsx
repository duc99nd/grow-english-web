'use client';

import { Avatar, AvatarFallback, Badge, Button, Separator } from '@english-learning/ui';
import { ArrowLeft, Bookmark, Calendar, Clock, Share2, ThumbsUp } from 'lucide-react';
import Link from 'next/link';
import { redirect, useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';

// Mock data - will be replaced with API call
const blogPostsData: Record<
  string,
  {
    title: string;
    excerpt: string;
    content: string;
    category: string;
    author: { name: string; avatar: string; bio: string };
    readTime: string;
    date: string;
    tags: string[];
  }
> = {
  'ielts-writing-task-2-complete-guide': {
    title: 'The Complete Guide to IELTS Writing Task 2: From Band 5 to Band 7+',
    excerpt: 'Master the art of academic essay writing with our comprehensive guide.',
    content: `
## Introduction

IELTS Writing Task 2 is often considered the most challenging part of the writing test. In this comprehensive guide, we'll cover everything you need to know to improve your score from Band 5 to Band 7 and beyond.

## Understanding the Task

In IELTS Writing Task 2, you're asked to write an essay in response to a question or statement. The essay should be at least 250 words and takes about 40 minutes to complete.

## Essay Types

There are several types of essays you might encounter:

1. **Opinion Essays** - Express your personal view on a topic
2. **Discussion Essays** - Discuss both sides of an issue
3. **Problem/Solution Essays** - Identify problems and suggest solutions
4. **Advantages/Disadvantages Essays** - Weigh the pros and cons

## Essay Structure

A well-structured essay typically includes:

- **Introduction** (2-3 sentences): Paraphrase the question and state your position
- **Body Paragraph 1** (5-6 sentences): First main idea with examples
- **Body Paragraph 2** (5-6 sentences): Second main idea with examples
- **Conclusion** (2-3 sentences): Summarize your main points

## Tips for Band 7+

1. Use a variety of sentence structures
2. Include topic-specific vocabulary
3. Develop your ideas fully with examples
4. Ensure logical paragraph organization
5. Proofread for grammar and spelling errors

## Practice Makes Perfect

The key to success is consistent practice. Try to write at least 2-3 essays per week and get feedback from a teacher or qualified examiner.
    `,
    category: 'IELTS',
    author: {
      name: 'Dr. Sarah Chen',
      avatar: 'SC',
      bio: 'IELTS examiner with 10+ years of experience helping students achieve their target scores.',
    },
    readTime: '15 min read',
    date: 'Jan 8, 2026',
    tags: ['IELTS', 'Writing', 'Essay', 'Band 7'],
  },
  '10-common-grammar-mistakes': {
    title: '10 Common Grammar Mistakes Vietnamese Learners Make',
    excerpt: 'Avoid these frequent errors to improve your English accuracy and sound more natural.',
    content: `
## Introduction

Vietnamese learners of English often make similar grammar mistakes due to differences between the two languages. Here are the 10 most common errors and how to fix them.

## 1. Article Usage (a/an/the)

Vietnamese doesn't have articles, so learners often omit or misuse them.

**Wrong:** I bought book yesterday.
**Correct:** I bought a book yesterday.

## 2. Plural Forms

Vietnamese uses quantity words instead of changing noun forms.

**Wrong:** I have three cat.
**Correct:** I have three cats.

## 3. Subject-Verb Agreement

Forgetting to match the verb form with the subject.

**Wrong:** She go to school every day.
**Correct:** She goes to school every day.

## 4. Preposition Errors

Using incorrect prepositions is very common.

**Wrong:** I'm good in English.
**Correct:** I'm good at English.

## 5. Tense Consistency

Mixing past and present tenses in the same context.

**Wrong:** Yesterday I go to the market and buy vegetables.
**Correct:** Yesterday I went to the market and bought vegetables.

## How to Improve

- Read English books and articles daily
- Practice with native speakers
- Use grammar-checking tools
- Keep an error journal
    `,
    category: 'Grammar',
    author: {
      name: 'Minh Nguyen',
      avatar: 'MN',
      bio: 'English teacher specializing in grammar for Vietnamese learners.',
    },
    readTime: '8 min read',
    date: 'Jan 6, 2026',
    tags: ['Grammar', 'Vietnamese Learners', 'Common Mistakes'],
  },
};

export default function BlogDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const post = blogPostsData[slug];

  if (!post) {
    redirect('/blog');
  }

  return (
    <div className="container py-8 md:py-12">
      {/* Back Button */}
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Blog
      </Link>

      <article className="max-w-3xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <Badge variant="secondary" className="mb-4">
            {post.category}
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{post.title}</h1>
          <p className="text-lg text-muted-foreground mb-6">{post.excerpt}</p>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-6">
            <div className="flex items-center gap-2">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary">
                  {post.author.avatar}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">{post.author.name}</p>
                <p className="text-xs">{post.author.bio}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {post.date}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {post.readTime}
            </div>
          </div>
        </header>
        <Separator className="mb-8" />

        {/* Content */}
        <div className="prose prose-lg dark:prose-invert max-w-none mb-8">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
        <Separator className="mb-8" />
        {/* Tags */}
        <div className="mb-8">
          <h3 className="font-semibold mb-3">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <ThumbsUp className="h-4 w-4" />
            Like
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Bookmark className="h-4 w-4" />
            Save
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </article>
    </div>
  );
}
