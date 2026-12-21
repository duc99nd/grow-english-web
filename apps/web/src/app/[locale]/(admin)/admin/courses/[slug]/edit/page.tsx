'use client';
import { CloudinaryUploadWidget } from '@/components/admin/CloudinaryUploadWidget';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@english-learning/ui';

export default function AdminCourseEditPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">Edit Course</h1>
        <p className="text-muted-foreground">Update course details and curriculum</p>
      </div>

      {/* Basic Info */}
      <div className="space-y-4 border p-4 rounded-lg">
        <h2 className="font-semibold text-lg">Basic Information</h2>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Course Title</Label>
            <Input defaultValue="IELTS Writing Task 2" />
          </div>
          <div className="grid gap-2">
            <Label>Description</Label>
            <Textarea defaultValue="Learn to write high-scoring essays..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Level</Label>
              <Select defaultValue="intermediate">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <Select defaultValue="published">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Video Upload Demo */}
      <div className="space-y-4 border p-4 rounded-lg">
        <h2 className="font-semibold text-lg">Add New Lesson Video</h2>
        <CloudinaryUploadWidget
          folder="english-learning/courses"
          onUploadSuccess={(result) => {
            alert(`Uploaded: ${result.publicId}`);
          }}
        />
      </div>

      <div className="flex justify-end gap-4">
        <Button variant="outline">Cancel</Button>
        <Button>Save Changes</Button>
      </div>
    </div>
  );
}
