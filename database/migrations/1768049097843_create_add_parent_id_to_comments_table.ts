import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'comments'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('parent_id').unsigned().references('comments.id').onDelete('CASCADE').nullable().after('post_id')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['parent_id'])
      table.dropColumn('parent_id')
    })
  }
}