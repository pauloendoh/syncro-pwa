import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook } from '@testing-library/react'
import { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { useSetQueryDataSafely } from './useSetQueryDataSafely'

const queryKey = ['items']

const setup = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(() => useSetQueryDataSafely(), { wrapper })
  return { queryClient, setQueryDataSafely: result.current }
}

describe('useSetQueryDataSafely', () => {
  it('is not overwritten by a fetch that was in flight', async () => {
    const { queryClient, setQueryDataSafely } = setup()
    queryClient.setQueryData<string[]>(queryKey, ['a'])

    // a refetch starts and answers late, with data older than the update
    let answerLateFetch = (_: string[]) => {}
    const lateFetch = queryClient
      .fetchQuery<string[]>({
        queryKey,
        queryFn: () =>
          new Promise<string[]>((resolve) => {
            answerLateFetch = resolve
          }),
      })
      .catch(() => {}) // cancelled

    await setQueryDataSafely<string[]>(queryKey, (curr) => [
      ...(curr ?? []),
      'b',
    ])

    answerLateFetch(['a'])
    await lateFetch

    expect(queryClient.getQueryData(queryKey)).toEqual(['a', 'b'])
  })

  it('refetches instead of writing when the cache is empty and the updater is a function', async () => {
    const { queryClient, setQueryDataSafely } = setup()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')

    await setQueryDataSafely<string[]>(queryKey, (curr) => [
      ...(curr ?? []),
      'b',
    ])

    expect(queryClient.getQueryData(queryKey)).toBeUndefined()
    expect(invalidate).toHaveBeenCalledWith(queryKey, { exact: true })
  })

  it('writes a plain value even when the cache is empty', async () => {
    const { queryClient, setQueryDataSafely } = setup()

    await setQueryDataSafely<string[]>(queryKey, ['saved'])

    expect(queryClient.getQueryData(queryKey)).toEqual(['saved'])
  })
})
