'use client';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from '@english-learning/ui';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface QuestionFormData {
  question: string;
  questionVi: string;
  type: string;
  level: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  explanationVi: string;
  category: string;
  order: number;
  published: boolean;
}

export default function QuestionFormPage() {
  const router = useRouter();
  const params = useParams();
  const isEdit = !!params?.id;

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<QuestionFormData>({
    question: '',
    questionVi: '',
    type: 'MULTIPLE_CHOICE',
    level: 'INTERMEDIATE',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    explanationVi: '',
    category: 'Grammar',
    order: 0,
    published: true,
  });

  const levels = ['BEGINNER', 'ELEMENTARY', 'INTERMEDIATE', 'UPPER_INTERMEDIATE', 'ADVANCED'];
  const categories = ['Grammar', 'Vocabulary', 'Reading', 'Listening'];
  const questionTypes = ['MULTIPLE_CHOICE', 'FILL_IN_BLANK', 'TRUE_FALSE'];

  useEffect(() => {
    if (isEdit && params.id) {
      fetchQuestion(params.id as string);
    }
  }, [isEdit, params.id]);

  const fetchQuestion = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/placement-test/${id}`);
      if (response.ok) {
        const data = await response.json();
        setFormData({
          question: data.question,
          questionVi: data.questionVi || '',
          type: data.type,
          level: data.level,
          options: (data.options as string[]) || ['', '', '', ''],
          correctAnswer: data.correctAnswer,
          explanation: data.explanation || '',
          explanationVi: data.explanationVi || '',
          category: data.category,
          order: data.order,
          published: data.published,
        });
      }
    } catch (error) {
      console.error('Failed to fetch question:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = isEdit ? `/api/admin/placement-test/${params.id}` : '/api/admin/placement-test';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          options: formData.type === 'MULTIPLE_CHOICE' ? formData.options.filter((o) => o) : null,
        }),
      });

      if (response.ok) {
        router.push('/admin/placement-test');
      }
    } catch (error) {
      console.error('Failed to save question:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/placement-test">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{isEdit ? 'Edit' : 'Create'} Question</h1>
          <p className="text-muted-foreground">
            {isEdit ? 'Update an existing' : 'Add a new'} placement test question
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Question Details</CardTitle>
            <CardDescription>Enter the question information below</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Question Text */}
            <div className="space-y-2">
              <Label htmlFor="question">Question (English) *</Label>
              <Textarea
                id="question"
                value={formData.question}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({ ...formData, question: e.target.value })
                }
                placeholder="Enter question text..."
                required
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="questionVi">Question (Vietnamese)</Label>
              <Textarea
                id="questionVi"
                value={formData.questionVi}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({ ...formData, questionVi: e.target.value })
                }
                placeholder="Enter Vietnamese translation..."
                rows={3}
              />
            </div>

            {/* Metadata */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="type">Question Type *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: string) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {questionTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="level">Level *</Label>
                <Select
                  value={formData.level}
                  onValueChange={(value: string) => setFormData({ ...formData, level: value })}
                >
                  <SelectTrigger id="level">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {levels.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: string) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Options for Multiple Choice */}
            {formData.type === 'MULTIPLE_CHOICE' && (
              <div className="space-y-2">
                <Label>Answer Options *</Label>
                <div className="space-y-2">
                  {/* Fixed 4 options for Multiple Choice */}
                  {[0, 1, 2, 3].map((index) => (
                    <Input
                      key={index}
                      value={formData.options[index] || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        updateOption(index, e.target.value)
                      }
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      required={index < 2}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Correct Answer */}
            <div className="space-y-2">
              <Label htmlFor="correctAnswer">Correct Answer *</Label>
              <Input
                id="correctAnswer"
                value={formData.correctAnswer}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, correctAnswer: e.target.value })
                }
                placeholder={
                  formData.type === 'MULTIPLE_CHOICE'
                    ? 'e.g., A, B, C, or D'
                    : 'Enter correct answer'
                }
                required
              />
            </div>

            {/* Explanation */}
            <div className="space-y-2">
              <Label htmlFor="explanation">Explanation (English)</Label>
              <Textarea
                id="explanation"
                value={formData.explanation}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({ ...formData, explanation: e.target.value })
                }
                placeholder="Explain why this is the correct answer..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="explanationVi">Explanation (Vietnamese)</Label>
              <Textarea
                id="explanationVi"
                value={formData.explanationVi}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({ ...formData, explanationVi: e.target.value })
                }
                placeholder="Giải thích tại sao đây là câu trả lời đúng..."
                rows={3}
              />
            </div>

            {/* Order and Published */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="order">Display Order</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, order: Number.parseInt(e.target.value) || 0 })
                  }
                  placeholder="0"
                />
              </div>

              <div className="flex items-center space-x-2 pt-8">
                <Switch
                  id="published"
                  checked={formData.published}
                  onCheckedChange={(checked) => setFormData({ ...formData, published: checked })}
                />
                <Label htmlFor="published">Published</Label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4">
              <Link href="/admin/placement-test">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : isEdit ? 'Update Question' : 'Create Question'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
