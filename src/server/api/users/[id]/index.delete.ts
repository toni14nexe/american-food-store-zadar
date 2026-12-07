import { createError, defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { forgetAuthAccount, requireAuthUser } from '~/server/utils/auth'

// Admin only (see the auth middleware). Soft delete.
export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID parameter is required' })
  if (id === requireAuthUser(event).userId)
    throw createError({ statusCode: 400, message: 'You cannot delete your own account' })

  await prisma.user.update({ where: { id }, data: { deletedAt: new Date() } })
  forgetAuthAccount(id)
  return { message: 'User deleted successfully' }
})
