import type { ClubMe } from '~/types/club'

/** The signed-in member's dashboard data, shared by all club pages. */
export function useClub() {
  const me = useState<ClubMe | null>('club-me', () => null)
  const loading = useState('club-me-loading', () => false)
  const { $axios } = useNuxtApp()

  async function refresh() {
    loading.value = true
    try {
      me.value = (await $axios.get<ClubMe>('/club/me')).data
    } finally {
      loading.value = false
    }
    return me.value
  }

  return { me, loading, refresh }
}

export const WEEKDAYS = ['nedjeljom', 'ponedjeljkom', 'utorkom', 'srijedom', 'četvrtkom', 'petkom', 'subotom']
export const WEEKDAY_SHORT = ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub']

/** "×2 bodova subotom 10:00–12:00" style summary of a promotion's rule. */
export function promotionSummary(p: {
  kind: string
  multiplier: number | null
  bonusPoints: number | null
  minAmount: string | number | null
  weekdays: number[]
  startTime: string | null
  endTime: string | null
}) {
  const what =
    p.kind === 'multiplier'
      ? `${p.multiplier === 2 ? 'Dvostruki' : p.multiplier === 3 ? 'Trostruki' : `×${p.multiplier}`} bodovi`
      : p.kind === 'bonus'
        ? `+${p.bonusPoints} bonus bodova${p.minAmount ? ` za kupnju od ${formatPrice(Number(p.minAmount))}` : ''}`
        : ''
  const days = p.weekdays.length && p.weekdays.length < 7 ? p.weekdays.map(d => WEEKDAYS[d]).join(', ') : ''
  const hours = p.startTime || p.endTime ? `${p.startTime ?? '00:00'}–${p.endTime ?? '23:59'}` : ''
  return [what, days, hours].filter(Boolean).join(' · ')
}

export const formatPoints = (n: number) => n.toLocaleString('hr-HR')
