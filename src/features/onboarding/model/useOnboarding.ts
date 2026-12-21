import { skipToken, useQuery } from '@tanstack/react-query'
import { listConnections } from '../../connections/api/connections'
import { listRules } from '../../rules/api/rules'
import { listMessages } from '../../messages/api/messages'

export function useOnboarding(connectionId: string | null) {
  const connections = useQuery({ queryKey: ['connections'], queryFn: listConnections, refetchOnMount: 'always', refetchOnWindowFocus: true })
  const available = connections.data?.filter((item) => item.status === 'CONNECTED') ?? []
  const selected = available.find((item) => String(item.id) === connectionId) ?? available.find((item) => item.provider === 'SLACK') ?? available[0]
  const rules = useQuery({ queryKey: ['rules', selected?.id], queryFn: selected ? () => listRules(selected.id) : skipToken, refetchOnMount: 'always', refetchOnWindowFocus: true })
  const hasRules = (rules.data?.length ?? 0) > 0
  const messages = useQuery({
    queryKey: ['onboarding', 'messages'], queryFn: () => listMessages({}),
    refetchOnMount: 'always', refetchOnWindowFocus: true,
    refetchInterval: (query) => selected && hasRules && query.state.data?.items.length === 0 ? 10_000 : false,
  })
  const complete = (messages.data?.items.length ?? 0) > 0
  const loading = connections.isPending || messages.isPending || (!!selected && rules.isPending)
  const error = connections.error || messages.error || (selected ? rules.error : null)
  const checking = connections.isFetching || messages.isFetching || (!!selected && rules.isFetching)
  async function refresh() {
    await Promise.all([connections.refetch(), messages.refetch(), ...(selected ? [rules.refetch()] : [])])
  }
  return { available, selected, rules: rules.data ?? [], hasRules, complete, loading, error, checking, refresh }
}
