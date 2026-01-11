import type { HttpContext } from '@adonisjs/core/http'
import Post from '#models/post'
import PostImage from '#models/post_image'
import Category from '#models/category'
import Tag from '#models/tag'
import { DateTime } from 'luxon'
import app from '@adonisjs/core/services/app'
import { cuid } from '@adonisjs/core/helpers'
import string from '@adonisjs/core/helpers/string'

export default class PostsController {
  async index({ inertia }: HttpContext) {
    const posts = await Post.query()
      .preload('user')
      .preload('images')
      .preload('category')
      .preload('tags')
      .preload('comments', (query) => {
        query.orderBy('created_at', 'desc')
      })
      .orderBy('created_at', 'desc')

    const serializedPosts = posts.map(post => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      status: post.status,
      reading_time: post.readingTime,
      category: post.category ? { name: post.category.name } : null,
      tags: post.tags.map(tag => tag.name),
      created_at: post.createdAt.toISO(),
      published_at: post.publishedAt?.toISO() || null,
      comments: post.comments.map(comment => ({
        id: comment.id,
        author_name: comment.authorName,
        author_email: comment.authorEmail,
        content: comment.content,
        created_at: comment.createdAt.toISO()
      })),
      images: post.images.map(img => ({
        id: img.id,
        url: img.url
      }))
    }))

    return inertia.render('posts/index', { posts: serializedPosts })
  }

  async create({ inertia }: HttpContext) {
    const categories = await Category.all()
    return inertia.render('posts/create', {
      categories: categories.map(c => ({ id: c.id, name: c.name }))
    })
  }

  async store({ request, response, auth }: HttpContext) {
    const data = request.only(['title', 'content', 'status', 'category_id', 'tags'])

    const post = await Post.create({
      title: data.title,
      content: data.content,
      status: data.status,
      categoryId: data.category_id || null,
      userId: auth.user!.id,
      publishedAt: data.status === 'published' ? DateTime.now() : null,
    })

    // Handle Tags
    if (data.tags) {
      const tagNames = data.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0)
      const tagIds: number[] = []

      for (const name of tagNames) {
        const tag = await Tag.firstOrCreate(
          { name },
          {
            name,
            slug: string.slug(name, { lower: true })
          }
        )
        tagIds.push(tag.id)
      }
      await post.related('tags').sync(tagIds)
    }

    // Collect all files that start with 'images'
    const allFiles = request.allFiles()
    const uploadedImages: any[] = []

    for (const key in allFiles) {
      if (key === 'images' || key.startsWith('images[')) {
        const file = allFiles[key]
        if (Array.isArray(file)) {
          uploadedImages.push(...file)
        } else {
          uploadedImages.push(file)
        }
      }
    }

    for (let image of uploadedImages) {
      if (
        image.size <= 5 * 1024 * 1024 &&
        ['jpg', 'png', 'jpeg', 'webp'].includes(image.extname?.toLowerCase())
      ) {
        const fileName = `${cuid()}.${image.extname}`
        await image.move(app.makePath('public/uploads'), {
          name: fileName
        })
        await PostImage.create({
          postId: post.id,
          url: `/uploads/${fileName}`,
        })
      }
    }

    return response.redirect(`/admin/posts`)
  }

  async edit({ params, inertia }: HttpContext) {
    const post = await Post.query()
      .where('id', params.id)
      .preload('images')
      .preload('tags')
      .firstOrFail()

    const categories = await Category.all()

    const serializedPost = {
      id: post.id,
      title: post.title,
      content: post.content,
      status: post.status,
      category_id: post.categoryId,
      tags: post.tags.map(t => t.name).join(', '),
      images: post.images.map(img => ({
        id: img.id,
        url: img.url
      }))
    }

    return inertia.render('posts/edit', {
      post: serializedPost,
      categories: categories.map(c => ({ id: c.id, name: c.name }))
    })
  }

  async update({ params, request, response }: HttpContext) {
    const post = await Post.findOrFail(params.id)
    const data = request.only(['title', 'content', 'status', 'category_id', 'tags', 'delete_images'])

    // Set published_at when changing from draft to published
    if (data.status === 'published' && post.status === 'draft') {
      post.publishedAt = DateTime.now()
    }

    // Keep published_at if already published
    if (data.status === 'published' && !post.publishedAt) {
      post.publishedAt = DateTime.now()
    }

    post.merge({
      title: data.title,
      content: data.content,
      status: data.status,
      categoryId: data.category_id || null
    })
    await post.save()

    // Handle Tags Sync
    if (data.tags !== undefined) {
      const tagNames = data.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0)
      const tagIds: number[] = []

      for (const name of tagNames) {
        const tag = await Tag.firstOrCreate(
          { name },
          {
            name,
            slug: string.slug(name, { lower: true })
          }
        )
        tagIds.push(tag.id)
      }
      await post.related('tags').sync(tagIds)
    }

    // Handle image deletion
    if (data.delete_images && Array.isArray(data.delete_images)) {
      for (let imgId of data.delete_images) {
        const img = await PostImage.find(imgId)
        if (img) await img.delete()
      }
    }

    // Handle new image uploads
    const allFiles = request.allFiles()
    const uploadedImages: any[] = []

    for (const key in allFiles) {
      if (key === 'images' || key.startsWith('images[')) {
        const file = allFiles[key]
        if (Array.isArray(file)) {
          uploadedImages.push(...file)
        } else {
          uploadedImages.push(file)
        }
      }
    }

    for (let image of uploadedImages) {
      if (
        image.size <= 5 * 1024 * 1024 &&
        ['jpg', 'png', 'jpeg', 'webp'].includes(image.extname?.toLowerCase())
      ) {
        const fileName = `${cuid()}.${image.extname}`
        await image.move(app.makePath('public/uploads'), {
          name: fileName
        })
        await PostImage.create({
          postId: post.id,
          url: `/uploads/${fileName}`,
        })
      }
    }

    return response.redirect('/admin/posts')
  }

  async destroy({ params, response }: HttpContext) {
    const post = await Post.findOrFail(params.id)
    await post.delete()

    return response.redirect('/admin/posts')
  }
}
