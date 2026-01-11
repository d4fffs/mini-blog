import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class AdminMiddleware {
    async handle(ctx: HttpContext, next: NextFn) {
        /**
         * Middleware logic goes here
         */
        const user = ctx.auth.user

        if (!user || user.role !== 'admin') {
            return ctx.response.unauthorized('You are not authorized to access this resource')
        }

        return next()
    }
}
