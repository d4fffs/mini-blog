import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class RegisterController {
    async show({ inertia }: HttpContext) {
        return inertia.render('auth/register')
    }

    async store({ request, response, auth }: HttpContext) {
        const data = request.only(['fullName', 'email', 'password'])

        // Basic validation
        if (!data.email || !data.password || !data.fullName) {
            // In a real app, use a proper validator and return errors
            return response.redirect().back()
        }

        // Check if user already exists
        const existingUser = await User.findBy('email', data.email)
        if (existingUser) {
            return response.redirect().back()
        }

        const user = await User.create({
            fullName: data.fullName,
            email: data.email,
            password: data.password,
            role: 'user' // Default role
        })

        await auth.use('web').login(user)

        return response.redirect('/')
    }
}
