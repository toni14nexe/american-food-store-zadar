export type Balance = { total: number; reserved: number; spendable: number; expiringSoon: number }

export type ClubMe = {
  profile: {
    id: string
    email: string
    firstname: string | null
    lastname: string | null
    mobile: string | null
    birthday: string | null
    marketingConsent: boolean
    role: string | null
    memberSince: string
  }
  balance: Balance
  nextReward: { id: string; title: string; points: number; image: string | null } | null
  affordableRewards: number
  unreadNotifications: number
  pendingReceipts: number
  settings: { pointsPerEuro: number; pointsValidMonths: number; receiptMaxAgeDays: number; couponValidDays: number }
}

export type Reward = {
  id: string
  title: string
  description: string | null
  image: string | null
  points: number
  availableTo?: string | null
  active?: boolean
  sortOrder?: number
  availableFrom?: string | null
  redeemed?: number
}

export type Promotion = {
  id: string
  title: string
  description: string | null
  image: string | null
  kind: 'multiplier' | 'bonus' | 'info'
  multiplier: number | null
  bonusPoints: number | null
  minAmount: string | number | null
  weekdays: number[]
  startTime: string | null
  endTime: string | null
  startsAt: string
  endsAt: string
  active?: boolean
}

export type ClubReceipt = {
  id: string
  image: string
  amount: string | number | null
  purchasedAt: string | null
  status: 'pending' | 'approved' | 'rejected'
  points: number | null
  note: string | null
  createdAt: string
}

export type ClubCoupon = {
  id: string
  code: string
  title: string
  points: number
  status: 'active' | 'redeemed' | 'cancelled'
  expiresAt: string
  redeemedAt: string | null
  createdAt: string
  reward: { image: string | null }
}

export type PointEntry = {
  id: string
  points: number
  type: string
  description: string
  expiresAt: string | null
  remaining: number
  createdAt: string
}

export type ClubNotification = {
  id: string
  title: string
  body: string
  link: string | null
  createdAt: string
  unread: boolean
}
