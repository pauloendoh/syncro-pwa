import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { UserSettingsDto } from '../../../../hooks/react-query/user-settings/types/UserSettingsDto'
import useAuthStore from '../../../../hooks/zustand/useAuthStore'
import { server } from '../../../../test/msw/server'
import { renderWithProviders } from '../../../../test/renderWithProviders'
import { QueryParams } from '../../../../utils/queryParams'
import { urls } from '../../../../utils/urls/urls'
import { AuthUserGetDto } from '../../../../types/domain/auth/AuthUserGetDto'
import FeedSettingsModal from './FeedSettingsModal'

// the modal is opened through the URL query (?feedSettingsModal=open)
vi.mock('next/router', () => {
  const router = {
    query: { [QueryParams.feedSettingsModal]: 'open' },
    push: vi.fn(),
    back: vi.fn(),
  }
  return { default: router, useRouter: () => router }
})

const settings: UserSettingsDto = {
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  emailUserIsFollowingYou: true,
  emailDirectMessage: true,
  emailUserRecommendedItem: 'daily',
  feedMinimumRating: 0,
  feedExcludeItemTypes: [],
  feedExcludeRatedOrPlanned: false,
  onboardingStatus: 'finished',
  onboardingFavoriteGenre: 'movie',
  scoringSystem: 'tenPoints',
  minRatingForSharing: null,
  showDefaultStatusIsInProgressNow: false,
}

describe('FeedSettingsModal', () => {
  beforeEach(() => {
    useAuthStore.setState({
      authUser: { id: 'user-1', token: 'token' } as AuthUserGetDto,
    })
    server.use(http.get(urls.api.settings, () => HttpResponse.json(settings)))
  })

  it('shows only the item types in use (no "Book (old)" nor "Music")', async () => {
    renderWithProviders(<FeedSettingsModal />)

    const itemTypesTitle = await screen.findByText('Item types')
    const itemTypesSection = itemTypesTitle.parentElement as HTMLElement
    const checkboxes = within(itemTypesSection).getAllByRole('checkbox')

    expect(checkboxes).toHaveLength(5)
    for (const label of ['Movie', 'TV Series', 'Game', 'Manga', 'Book']) {
      const checkbox = within(itemTypesSection).getByLabelText(label)
      expect(checkbox).toBeChecked()
    }

    expect(screen.queryByLabelText('Book (old)')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Music')).not.toBeInTheDocument()
  })
})
