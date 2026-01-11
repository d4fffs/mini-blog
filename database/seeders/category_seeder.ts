import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Category from '#models/category'
import string from '@adonisjs/core/helpers/string'

export default class extends BaseSeeder {
  async run() {
    await Category.updateOrCreate({ name: 'Teknologi' }, {
      name: 'Teknologi',
      slug: string.slug('Teknologi', { lower: true }),
      description: 'Berita dan tutorial seputar dunia teknologi.'
    })

    await Category.updateOrCreate({ name: 'Lifestyle' }, {
      name: 'Lifestyle',
      slug: string.slug('Lifestyle', { lower: true }),
      description: 'Inspirasi gaya hidup modern.'
    })

    await Category.updateOrCreate({ name: 'Pendidikan' }, {
      name: 'Pendidikan',
      slug: string.slug('Pendidikan', { lower: true }),
      description: 'Dunia belajar dan mengajar.'
    })

    await Category.updateOrCreate({ name: 'Kesehatan' }, {
      name: 'Kesehatan',
      slug: string.slug('Kesehatan', { lower: true }),
      description: 'Tips hidup sehat dan bugar.'
    })
  }
}