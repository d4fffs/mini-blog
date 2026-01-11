import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

// Auth routes
router.get('/login', '#controllers/auth/login_controller.show').as('login.show').use(middleware.guest())
router.post('/login', '#controllers/auth/login_controller.store').as('login.store')
router.post('/logout', '#controllers/auth/login_controller.destroy').as('logout')
router.get('/register', '#controllers/auth/register_controller.show').as('register.show').use(middleware.guest())
router.post('/register', '#controllers/auth/register_controller.store').as('register.store')

// Public blog routes
router.get('/blog', '#controllers/blog_controller.index')
router.get('/blog/:slug', '#controllers/blog_controller.show')

// Profile routes (protected)
router.group(() => {
  router.get('/profile', '#controllers/profile_controller.edit').as('profile.edit')
  router.put('/profile', '#controllers/profile_controller.update').as('profile.update')
}).use(middleware.auth())

// Public comment & like routes (requires login)
router.post('/posts/:postId/comments', '#controllers/comments_controller.store').use(middleware.auth())
router.post('/posts/:postId/like', '#controllers/likes_controller.toggle').use(middleware.auth())

// Admin routes (protected) - GABUNGKAN JADI SATU
router.group(() => {
  router.resource('posts', '#controllers/posts_controller')
  router.get('comments', '#controllers/comments_controller.index')
  router.delete('comments/:id', '#controllers/comments_controller.destroy')
  router.get('notifications', '#controllers/notifications_controller.index')
  router.patch('notifications/:id', '#controllers/notifications_controller.update')
  router.post('notifications/mark-all-read', '#controllers/notifications_controller.markAllRead')
  router.delete('notifications/:id', '#controllers/notifications_controller.destroy')
}).prefix('/admin').use([middleware.auth(), middleware.admin()])

// Redirect root to blog or admin based on role
router.get('/', async ({ auth, response }) => {
  if (await auth.check()) {
    return response.redirect(auth.user!.role === 'admin' ? '/admin/posts' : '/blog')
  }
  return response.redirect('/blog')
})