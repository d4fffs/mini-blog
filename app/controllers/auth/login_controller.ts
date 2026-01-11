import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

export default class LoginController {
  async show({ inertia }: HttpContext) {
    return inertia.render('auth/login')
  }

  async store({ request, response, auth, session }: HttpContext) {
    const { email, password } = request.only(['email', 'password'])

    console.log('=== Login Attempt ===')
    console.log('Email:', email)
    console.log('Password:', password)

    try {
      // Cari user berdasarkan email
      const user = await User.findBy('email', email)

      console.log('User found:', user ? 'YES' : 'NO')

      // Jika user tidak ditemukan
      if (!user) {
        console.log('User not found in database')
        session.flash('error', 'Email atau password salah')
        return response.redirect().back()
      }

      console.log('User password hash:', user.password)

      // Verifikasi password
      const isPasswordValid = await hash.verify(user.password, password)

      console.log('Password valid:', isPasswordValid)

      if (!isPasswordValid) {
        console.log('Password verification failed')
        session.flash('error', 'Email atau password salah')
        return response.redirect().back()
      }

      // Login user
      await auth.use('web').login(user)

      if (user.role === 'admin') {
        return response.redirect('/admin/posts')
      }

      return response.redirect('/blog')
    } catch (error) {
      console.error('Login error:', error)
      session.flash('error', 'Terjadi kesalahan saat login')
      return response.redirect().back()
    }
  }

  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect('/blog')
  }
}