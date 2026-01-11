import type { HttpContext } from '@adonisjs/core/http'
import Post from '#models/post'
import Category from '#models/category'

export default class BlogController {
  async index({ inertia, request }: HttpContext) {
    const categorySlug = request.input('category')
    const searchQuery = request.input('search')
    const sortBy = request.input('sort', 'latest')
    const timeFilter = request.input('time') // 'short' or 'long'

    const query = Post.query()
      .where('status', 'published')
      .whereNotNull('published_at')

    if (categorySlug) {
      query.whereHas('category', (catQuery) => {
        catQuery.where('slug', categorySlug)
      })
    }

    if (searchQuery) {
      query.where((subQuery) => {
        subQuery.where('title', 'like', `%${searchQuery}%`)
          .orWhere('content', 'like', `%${searchQuery}%`)
          .orWhereHas('tags', (tagQuery) => {
            tagQuery.where('name', 'like', `%${searchQuery}%`)
          })
          .orWhereHas('user', (userQuery) => {
            userQuery.where('full_name', 'like', `%${searchQuery}%`)
          })
      })
    }

    if (timeFilter === 'short') {
      // Assuming readingTime is calculated from content. 
      // Since it's a getter, we might need a raw query or approximate based on word count.
      // 200 words/min. < 5 mins = < 1000 words.
      query.whereRaw('LENGTH(content) - LENGTH(REPLACE(content, " ", "")) + 1 < 1000')
    } else if (timeFilter === 'long') {
      query.whereRaw('LENGTH(content) - LENGTH(REPLACE(content, " ", "")) + 1 >= 1000')
    }

    // Handle sorting
    if (sortBy === 'latest') {
      query.orderBy('published_at', 'desc')
    } else if (sortBy === 'oldest') {
      query.orderBy('published_at', 'asc')
    } else if (sortBy === 'popular') {
      query.withCount('likes')
      query.orderBy('likes_count', 'desc')
    } else {
      query.orderBy('published_at', 'desc')
    }

    const posts = await query
      .preload('user')
      .preload('category')
      .preload('tags')
      .preload('images')
      .preload('likes')

    const categories = await Category.all()

    // Serialize posts properly
    const serializedPosts = posts.map(post => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      reading_time: post.readingTime,
      category: post.category ? { name: post.category.name, slug: post.category.slug } : null,
      tags: post.tags.map(t => ({ name: t.name, slug: t.slug })),
      likes_count: post.likes.length,
      published_at: post.publishedAt?.toISO() || post.createdAt.toISO(),
      user: {
        full_name: post.user.fullName
      },
      thumbnail: post.images[0]?.url || null
    }))

    return inertia.render('blog/index', {
      posts: serializedPosts,
      categories: categories.map(c => ({ name: c.name, slug: c.slug })),
      currentCategory: categorySlug || null,
      search: searchQuery || '',
      sortBy: sortBy,
      currentTimeFilter: timeFilter || null
    })
  }

  async show({ params, inertia, response, auth }: HttpContext) {
    try {
      const post = await Post.query()
        .where('slug', params.slug)
        .where('status', 'published')
        .preload('user')
        .preload('category')
        .preload('tags')
        .preload('images')
        .preload('likes')
        .preload('comments', (query) => {
          query.orderBy('created_at', 'asc') // Ascending for tree building
        })
        .firstOrFail()

      const isLiked = auth.user ? post.likes.some(like => like.userId === auth.user!.id) : false

      // Structure comments into a tree
      const commentMap = new Map()
      const rootComments: any[] = []

      post.comments.forEach(comment => {
        const commentData = {
          id: comment.id,
          author_name: comment.authorName,
          content: comment.content,
          created_at: comment.createdAt.toISO(),
          replies: []
        }
        commentMap.set(comment.id, commentData)

        if (comment.parentId) {
          const parent = commentMap.get(comment.parentId)
          if (parent) {
            parent.replies.push(commentData)
          }
        } else {
          rootComments.push(commentData)
        }
      })

      const serializedPost = {
        id: post.id,
        title: post.title,
        content: post.content,
        reading_time: post.readingTime,
        category: post.category ? { name: post.category.name, slug: post.category.slug } : null,
        tags: post.tags.map(t => ({ name: t.name, slug: t.slug })),
        likes_count: post.likes.length,
        is_liked: isLiked,
        published_at: post.publishedAt?.toISO() || post.createdAt.toISO(),
        user: {
          full_name: post.user.fullName
        },
        comments: rootComments,
        images: post.images.map(img => ({
          url: img.url
        }))
      }

      return inertia.render('blog/show', { post: serializedPost })
    } catch (error) {
      console.error(error)
      return response.redirect('/blog')
    }
  }
}