import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany, manyToMany, beforeSave } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import Comment from './comment.js'
import PostImage from './post_image.js'
import Category from './category.js'
import Tag from './tag.js'
import Like from './like.js'
import string from '@adonisjs/core/helpers/string'

export default class Post extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare categoryId: number | null

  @column()
  declare title: string

  @column()
  declare slug: string

  @column()
  declare content: string

  @column()
  declare status: 'draft' | 'published'

  @column.dateTime()
  declare publishedAt: DateTime | null

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Category)
  declare category: BelongsTo<typeof Category>

  @manyToMany(() => Tag)
  declare tags: ManyToMany<typeof Tag>

  @hasMany(() => Comment)
  declare comments: HasMany<typeof Comment>

  @hasMany(() => PostImage)
  declare images: HasMany<typeof PostImage>

  @hasMany(() => Like)
  declare likes: HasMany<typeof Like>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  /**
   * Estimation reading time in minutes
   */
  get readingTime() {
    const wordsPerMinute = 200
    const noOfWords = this.content.split(/\s+/).length
    return Math.ceil(noOfWords / wordsPerMinute)
  }

  @beforeSave()
  static async generateSlug(post: Post) {
    if (post.$dirty.title) {
      post.slug = string.slug(post.title, { lower: true })

      // Handle duplicate slugs
      const existingPost = await Post.query()
        .where('slug', post.slug)
        .whereNot('id', post.id || 0)
        .first()

      if (existingPost) {
        post.slug = `${post.slug}-${Date.now()}`
      }
    }
  }
}