import type { HttpContext } from '@adonisjs/core/http'
import Notification from '#models/notification'
import { DateTime } from 'luxon'

export default class NotificationsController {
    async index({ inertia, auth }: HttpContext) {
        const user = auth.user!
        const notifications = await Notification.query()
            .where('user_id', user.id)
            .orderBy('created_at', 'desc')
            .limit(50)

        return inertia.render('admin/notifications/index', {
            notifications: notifications.map(n => ({
                id: n.id,
                type: n.type,
                data: n.data,
                read_at: n.readAt?.toISO(),
                created_at: n.createdAt.toISO()
            }))
        })
    }

    async update({ params, response, auth }: HttpContext) {
        const user = auth.user!
        const notification = await Notification.query()
            .where('id', params.id)
            .where('user_id', user.id)
            .firstOrFail()

        notification.readAt = DateTime.now()
        await notification.save()

        return response.redirect().back()
    }

    async markAllRead({ response, auth }: HttpContext) {
        const user = auth.user!
        await Notification.query()
            .where('user_id', user.id)
            .whereNull('read_at')
            .update({ read_at: DateTime.now().toSQL() })

        return response.redirect().back()
    }

    async destroy({ params, response, auth }: HttpContext) {
        const user = auth.user!
        const notification = await Notification.query()
            .where('id', params.id)
            .where('user_id', user.id)
            .firstOrFail()

        await notification.delete()

        return response.redirect().back()
    }
}