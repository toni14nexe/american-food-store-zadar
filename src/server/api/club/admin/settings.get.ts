import { defineEventHandler } from 'h3'
import { getClubSettings } from '~/server/utils/club'

export default defineEventHandler(() => getClubSettings())
