import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class AuthMiddleware {
  async handle({ auth, response }: HttpContext, next: NextFn) {
    await auth.check()

    if (!auth.isAuthenticated) {
      return response.redirect('/login')
    }

    return next()
  }
}