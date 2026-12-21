import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';

describe('BlogController', () => {
  let controller: BlogController;
  let service: BlogService;

  const mockBlogService = {
    findAll: vi.fn(),
    count: vi.fn(),
    findFeatured: vi.fn(),
    getCategories: vi.fn(),
    findOne: vi.fn(),
    findBySlug: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BlogController],
      providers: [
        {
          provide: BlogService,
          useValue: mockBlogService,
        },
      ],
    }).compile();

    controller = module.get<BlogController>(BlogController);
    service = module.get<BlogService>(BlogService);
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return blog posts with pagination', async () => {
      const mockPosts = [
        { id: '1', title: 'Post 1', slug: 'post-1' },
        { id: '2', title: 'Post 2', slug: 'post-2' },
      ];
      mockBlogService.findAll.mockResolvedValue(mockPosts);
      mockBlogService.count.mockResolvedValue(2);
      mockBlogService.findFeatured.mockResolvedValue([]);

      const result = await controller.findAll();

      expect(result).toEqual({
        posts: mockPosts,
        total: 2,
        featured: [],
      });
    });

    it('should filter by category', async () => {
      mockBlogService.findAll.mockResolvedValue([]);
      mockBlogService.count.mockResolvedValue(0);

      await controller.findAll('Grammar');

      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a blog post by slug', async () => {
      const mockPost = { id: '1', title: 'Post 1', slug: 'post-1' };
      mockBlogService.findOne.mockResolvedValue(mockPost);

      const result = await controller.findOne('post-1');

      expect(result).toEqual(mockPost);
      expect(service.findOne).toHaveBeenCalledWith('post-1');
    });

    it('should throw NotFoundException if post not found', async () => {
      mockBlogService.findOne.mockResolvedValue(null);

      await expect(controller.findOne('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new blog post', async () => {
      const postData = { title: 'New Post', slug: 'new-post', content: 'Content' };
      const createdPost = { id: '3', ...postData };
      mockBlogService.create.mockResolvedValue(createdPost);

      const result = await controller.create(postData);

      expect(result).toEqual(createdPost);
      expect(service.create).toHaveBeenCalledWith(postData);
    });
  });

  describe('update', () => {
    it('should update a blog post', async () => {
      const updateData = { title: 'Updated Post' };
      const updatedPost = { id: '1', title: 'Updated Post', slug: 'post-1' };
      mockBlogService.update.mockResolvedValue(updatedPost);

      const result = await controller.update('1', updateData);

      expect(result).toEqual(updatedPost);
      expect(service.update).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('delete', () => {
    it('should delete a blog post', async () => {
      mockBlogService.delete.mockResolvedValue({ id: '1' });

      await controller.delete('1');

      expect(service.delete).toHaveBeenCalledWith('1');
    });
  });

  describe('findFeatured', () => {
    it('should return featured blog posts', async () => {
      const mockPosts = [
        { id: '1', title: 'Featured Post 1', slug: 'featured-1' },
        { id: '2', title: 'Featured Post 2', slug: 'featured-2' },
      ];
      mockBlogService.findFeatured.mockResolvedValue(mockPosts);

      const result = await controller.findAll();

      expect(result.featured).toEqual(mockPosts);
      expect(service.findFeatured).toHaveBeenCalled();
    });
  });

  describe('getCategories', () => {
    it('should return blog categories', async () => {
      const mockCategories = ['Grammar', 'Vocabulary', 'Listening'];
      mockBlogService.getCategories.mockResolvedValue(mockCategories);

      const result = await controller.getCategories();

      expect(result).toEqual(mockCategories);
      expect(service.getCategories).toHaveBeenCalled();
    });
  });
});
