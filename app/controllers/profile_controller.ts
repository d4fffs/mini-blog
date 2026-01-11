import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
    async edit({ inertia, auth }: HttpContext) {
        const user = auth.user!
        return inertia.render('profile/edit', { user })
    }

    async update({ request, response, auth, session }: HttpContext) {
        const user = auth.user!
        const data = request.only(['fullName', 'email', 'password'])

        try {
            user.fullName = data.fullName
            user.email = data.email

            if (data.password) {
                user.password = data.password
            }

            await user.save()

            session.flash('success', 'Profil berhasil diperbarui')
            return response.redirect().back()
        } catch (error) {
            session.flash('error', 'Gagal memperbarui profil. Email mungkin sudah digunakan.')
            return response.redirect().back()
        }
    }
}
