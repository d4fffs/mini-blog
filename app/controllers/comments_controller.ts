import type { HttpContext } from '@adonisjs/core/http'
import Comment from '#models/comment'
import Post from '#models/post'
import Notification from '#models/notification'

export default class CommentsController {
  async index({ inertia }: HttpContext) {
    const comments = await Comment.query()
      .preload('post')
      .orderBy('created_at', 'desc')

    return inertia.render('comments/index', { comments })
  }

  async store({ request, response, params, auth }: HttpContext) {
    const data = request.only(['content', 'parent_id'])
    const user = auth.user!

    const comment = await Comment.create({
      postId: params.postId,
      parentId: data.parent_id || null,
      authorName: user.fullName ?? 'User',
      authorEmail: user.email,
      content: data.content
    })

    // Notify post author
    const post = await Post.findOrFail(params.postId)
    if (post.userId !== user.id) {
      await Notification.create({
        userId: post.userId,
        type: 'comment',
        data: {
          author_name: user.fullName || 'Seseorang',
          post_title: post.title,
          post_slug: post.slug,
          comment_id: comment.id
        }
      })
    }

    return response.redirect().back()
  }

  async destroy({ params, response }: HttpContext) {
    const comment = await Comment.findOrFail(params.id)
    await comment.delete()

    return response.redirect().back()
  }
}