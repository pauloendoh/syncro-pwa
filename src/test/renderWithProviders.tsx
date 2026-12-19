import { MantineProvider } from '@mantine/core'
import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { ReactNode } from 'react'
import { useMyQueryClient } from '../utils/myQueryClient'

// Uses the app's real QueryClient (default queryFn -> axios -> API), so only
// the HTTP layer needs mocking (MSW).
const Providers = ({ children }: { children: ReactNode }) => {
  const queryClient = useMyQueryClient()
  queryClient.setDefaultOptions({
    ...queryClient.getDefaultOptions(),
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  })
  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider>{children}</MantineProvider>
    </QueryClientProvider>
  )
}

export const renderWithProviders = (ui: ReactNode) =>
  render(ui, { wrapper: Providers })
