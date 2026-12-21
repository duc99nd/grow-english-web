'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@english-learning/ui';
import { Download, FileText, MessageSquare } from 'lucide-react';
import { User } from 'lucide-react';
import { Comments } from './Comments';
import { Transcript } from './Transcript';

interface LessonTabsProps {
  description?: string | null;
  attachments?: string[];
  transcript?: string | null;
  lessonId: string;
  slug: string;
  instructor?: {
    name: string | null;
    image: string | null;
    bio?: string | null;
  };
  locale?: 'en' | 'vi';
}

export function LessonTabs({
  description,
  attachments = [],
  transcript,
  lessonId,
  slug,
  instructor,
  locale = 'vi',
}: LessonTabsProps) {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0">
        <TabsTrigger
          value="overview"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
        >
          <FileText className="w-4 h-4 mr-2" />
          {locale === 'vi' ? 'Tổng quan' : 'Overview'}
        </TabsTrigger>
        <TabsTrigger
          value="transcript"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
        >
          <FileText className="w-4 h-4 mr-2" />
          {locale === 'vi' ? 'Nội dung' : 'Transcript'}
        </TabsTrigger>
        <TabsTrigger
          value="qa"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Q&A
        </TabsTrigger>
        {attachments.length > 0 && (
          <TabsTrigger
            value="resources"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
          >
            <Download className="w-4 h-4 mr-2" />
            {locale === 'vi' ? 'Tài liệu' : 'Resources'}
          </TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="overview" className="p-6">
        <div className="max-w-3xl">
          {description ? (
            <div className="prose prose-sm dark:prose-invert max-w-none mb-8">
              <p>{description}</p>
            </div>
          ) : (
            <p className="text-muted-foreground mb-8">
              {locale === 'vi'
                ? 'Không có mô tả cho bài học này.'
                : 'No description available for this lesson.'}
            </p>
          )}

          {/* Instructor Info */}
          {instructor && (
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">
                {locale === 'vi' ? 'Giảng viên' : 'Instructor'}
              </h3>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                  {instructor.image ? (
                    <img
                      src={instructor.image}
                      alt={instructor.name || ''}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <div className="font-medium">{instructor.name}</div>
                  {instructor.bio && (
                    <p className="text-sm text-muted-foreground mt-1">{instructor.bio}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </TabsContent>

      <TabsContent value="transcript" className="p-0">
        <Transcript content={transcript || null} />
      </TabsContent>

      <TabsContent value="qa" className="p-6">
        <Comments lessonId={lessonId} slug={slug} />
      </TabsContent>

      {attachments.length > 0 && (
        <TabsContent value="resources" className="p-6">
          <ul className="space-y-2">
            {attachments.map((url, index) => {
              const fileName = url.split('/').pop() || `Resource ${index + 1}`;
              const resourceKey = `resource-${index}-${fileName}`;
              return (
                <li key={resourceKey}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <Download className="w-4 h-4 text-primary" />
                    <span className="text-sm">{fileName}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </TabsContent>
      )}
    </Tabs>
  );
}
