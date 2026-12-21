'use client';

import { PermissionGuard } from '@/components/admin/permission-guard';
import { Link } from '@/i18n/routing';
import type { Category, Post } from '@/types/community';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@english-learning/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Edit, Eye, Plus, Trash2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

async function fetchPendingPosts() {
  const res = await fetch('/api/admin/community/posts/pending');
  if (!res.ok) throw new Error('Failed to fetch pending posts');
  return res.json() as Promise<{ posts: Post[]; total: number }>;
}

async function approvePost(id: string) {
  const res = await fetch(`/api/admin/community/posts/${id}/approve`, {
    method: 'PUT',
  });
  if (!res.ok) throw new Error('Failed to approve post');
  return res.json();
}

async function rejectPost(id: string) {
  const res = await fetch(`/api/admin/community/posts/${id}/reject`, {
    method: 'PUT',
  });
  if (!res.ok) throw new Error('Failed to reject post');
  return res.json();
}

async function fetchCategories() {
  const res = await fetch('/api/community/categories');
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json() as Promise<Category[]>;
}

async function createCategory(data: Partial<Category>) {
  const res = await fetch('/api/community/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create category');
  return res.json();
}

async function deleteCategory(id: string) {
  const res = await fetch(`/api/community/categories/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete category');
  return res.json();
}

export default function AdminCommunityPage() {
  const _t = useTranslations();
  const queryClient = useQueryClient();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategorySlug, setNewCategorySlug] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const { data: postsData, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['admin-pending-posts'],
    queryFn: fetchPendingPosts,
  });

  const { data: categoriesData, isLoading: isLoadingCategories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: fetchCategories,
  });

  const approveMutation = useMutation({
    mutationFn: approvePost,
    onSuccess: () => {
      toast.success('Post approved successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-pending-posts'] });
    },
    onError: () => toast.error('Failed to approve post'),
  });

  const rejectMutation = useMutation({
    mutationFn: rejectPost,
    onSuccess: () => {
      toast.success('Post rejected');
      queryClient.invalidateQueries({ queryKey: ['admin-pending-posts'] });
    },
    onError: () => toast.error('Failed to reject post'),
  });

  const createCategoryMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      toast.success('Category created');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setIsCreateDialogOpen(false);
      setNewCategoryName('');
      setNewCategorySlug('');
    },
    onError: () => toast.error('Failed to create category'),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      toast.success('Category deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: () => toast.error('Failed to delete category (ensure it has no posts)'),
  });

  const handleCreateCategory = () => {
    if (!newCategoryName || !newCategorySlug) return;
    createCategoryMutation.mutate({
      name: newCategoryName,
      slug: newCategorySlug,
      // Default color/icon for now
      color: '#3b82f6',
    });
  };

  return (
    <PermissionGuard
      required="community:read"
      fallback={<div className="p-4 text-center">Access Denied</div>}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Community Moderation</h1>
        </div>

        <Tabs defaultValue="moderation" className="space-y-4">
          <TabsList>
            <TabsTrigger value="moderation">Moderation Queue</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
          </TabsList>

          <TabsContent value="moderation">
            <Card>
              <CardHeader>
                <CardTitle>Pending Posts</CardTitle>
                <CardDescription>
                  Review and moderate user submitted posts before they go public.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingPosts ? (
                  <div className="text-center py-4">Loading...</div>
                ) : postsData?.posts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No pending posts to review.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Author</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {postsData?.posts.map((post) => (
                        <TableRow key={post.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                  {post.author.name.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="font-medium text-sm">{post.author.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {post.author.level || 'User'}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[300px]">
                            <div className="font-medium truncate">{post.title}</div>
                            <div className="text-xs text-muted-foreground truncate">
                              {post.content.slice(0, 50)}...
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {post.category.name}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link href={`/community/posts/${post.id}`} target="_blank">
                                <Button type="button" size="icon" variant="ghost" title="View Post">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </Link>
                              <PermissionGuard required="community:moderate">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="default"
                                  className="bg-green-600 hover:bg-green-700"
                                  title="Approve"
                                  onClick={() => approveMutation.mutate(post.id)}
                                  disabled={approveMutation.isPending}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="destructive"
                                  title="Reject"
                                  onClick={() => rejectMutation.mutate(post.id)}
                                  disabled={rejectMutation.isPending}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </PermissionGuard>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Categories</CardTitle>
                  <CardDescription>Manage community discussion categories.</CardDescription>
                </div>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <PermissionGuard required="community:moderate">
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        New Category
                      </Button>
                    </DialogTrigger>
                  </PermissionGuard>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Category</DialogTitle>
                      <DialogDescription>Add a new category for community posts.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          value={newCategoryName}
                          onChange={(e) => {
                            setNewCategoryName(e.target.value);
                            if (!newCategorySlug) {
                              setNewCategorySlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                            }
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="slug">Slug</Label>
                        <Input
                          id="slug"
                          value={newCategorySlug}
                          onChange={(e) => setNewCategorySlug(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button
                        onClick={handleCreateCategory}
                        disabled={createCategoryMutation.isPending}
                      >
                        Create
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {isLoadingCategories ? (
                  <div>Loading...</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead>Post Count</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categoriesData?.map((category) => (
                        <TableRow key={category.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: category.color || '#94a3b8' }}
                              />
                              {category.name}
                            </div>
                          </TableCell>
                          <TableCell>{category.slug}</TableCell>
                          <TableCell>{category.postCount || 0}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button size="icon" variant="ghost" title="Edit">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-destructive hover:bg-destructive/10"
                                title="Delete"
                                onClick={() => deleteCategoryMutation.mutate(category.id)}
                                disabled={
                                  deleteCategoryMutation.isPending || category.postCount > 0
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PermissionGuard>
  );
}
