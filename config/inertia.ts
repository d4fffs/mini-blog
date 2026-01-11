import { defineConfig } from '@adonisjs/inertia'
import type { InferSharedProps } from '@adonisjs/inertia/types'

const inertiaConfig = defineConfig({
  /**
   * Path to the Edge view that will be used as the root view for Inertia responses
   */
  rootView: 'inertia_layout',

  /**
   * Data that should be shared with all rendered pages
   */
  sharedData: {
    user: async (ctx) => {
      if (!ctx.auth.user) return null

      const Notification = (await import('#models/notification')).default
      const unreadNotifications = await Notification.query()
        .where('user_id', ctx.auth.user.id)
        .whereNull('read_at')
        .orderBy('created_at', 'desc')
        .limit(10)

      return {
        id: ctx.auth.user.id,
        fullName: ctx.auth.user.fullName,
        email: ctx.auth.user.email,
        role: ctx.auth.user.role,
        notifications: unreadNotifications.map(n => ({
          id: n.id,
          type: n.type,
          data: n.data,
          created_at: n.createdAt.toISO()
        }))
      }
    },
  },

  /**
   * Options for the server-side rendering
   */
  ssr: {
    enabled: false,
    entrypoint: 'inertia/app/ssr.tsx'
  }
})

export default inertiaConfig

declare module '@adonisjs/inertia/types' {
  export interface SharedProps extends InferSharedProps<typeof inertiaConfig> { }
}