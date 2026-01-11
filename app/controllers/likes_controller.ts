import type { HttpContext } from '@adonisjs/core/http'
import Like from '#models/like'
import Post from '#models/post'
import Notification from '#models/notification'

export default class LikesController {
    async toggle({ params, auth, response }: HttpContext) {
        const user = auth.user!
        const postId = params.postId

        const existingLike = await Like.query()
            .where('user_id', user.id)
            .where('post_id', postId)
            .first()

        if (existingLike) {
            await existingLike.delete()
        } else {
            await Like.create({
                userId: user.id,
                postId: postId
            })

            // Notify post author
            const post = await Post.findOrFail(postId)
            if (post.userId !== user.id) {
                await Notification.create({
                    userId: post.userId,
                    type: 'like',
                    data: {
                        author_name: user.fullName || 'Seseorang',
                        post_title: post.title,
                        post_slug: post.slug
                    }
                })
            }
        }

        return response.redirect().back()
    }
}
