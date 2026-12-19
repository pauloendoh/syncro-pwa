import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { UserItemTagDto } from '../../hooks/react-query/user-item-tag/types/UserItemTagDto'
import useAuthStore from '../../hooks/zustand/useAuthStore'
import { server } from '../../test/msw/server'
import { renderWithProviders } from '../../test/renderWithProviders'
import { AuthUserGetDto } from '../../types/domain/auth/AuthUserGetDto'
import { RatingDto } from '../../types/domain/rating/RatingDto'
import { urls } from '../../utils/urls/urls'
import { MyInterestsPage } from './MyInterestsPage'

// the selected tags live in the URL query (?tags=...)
const router = vi.hoisted(() => ({
  pathname: '/my-interests',
  asPath: '/my-interests',
  query: {} as Record<string, string | string[]>,
  replace: vi.fn(),
  push: vi.fn(),
}))
vi.mock('next/router', () => ({ default: router, useRouter: () => router }))

// navbar/sidebar/sockets are out of scope here
vi.mock('../_common/layout/DefaultLayout', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}))

const API = process.env.NEXT_PUBLIC_API_URL

const buildRating = (id: string, title: string) =>
  ({
    id: `rating-${id}`,
    syncroItemId: id,
    userId: 'user-1',
    ratingValue: null,
    status: 'PLANNED',
    interestLevel: null,
    myHoursLeft: null,
    syncroItem: {
      id,
      title,
      type: 'movie',
      imageUrl: '',
      smallImageUrl: '',
      year: 2020,
      avgRating: 8,
      ratingCount: 10,
    },
  }) as unknown as RatingDto

const ratings = [
  buildRating('item-1', 'The Ramparts of Ice'),
  buildRating('item-2', 'JoJo'),
  buildRating('item-3', 'Nodame'),
]

const tags: UserItemTagDto[] = [
  {
    id: 'tag-anime',
    name: 'Anime night',
    color: '#BE4BDB',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    syncroItemIds: ['item-1', 'item-2'],
  },
  {
    id: 'tag-comfort',
    name: 'Comfort',
    color: '#12B886',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    syncroItemIds: ['item-3'],
  },
]

const visibleTitles = () =>
  screen
    .getAllByRole('row')
    .slice(1) // header
    .map((row) => within(row).getAllByRole('cell')[1].textContent ?? '')

describe('MyInterestsPage - item tags', () => {
  beforeEach(() => {
    router.query = {}
    router.replace.mockReset()
    localStorage.clear()
    useAuthStore.setState({
      authUser: { id: 'user-1', token: 'token' } as AuthUserGetDto,
    })
    server.use(
      http.get(urls.api.myInterestsV2, () => HttpResponse.json(ratings)),
      http.get(API + urls.api.userItemTag.myTags(), () =>
        HttpResponse.json(tags),
      ),
    )
  })

  it('shows each item tags in the "My tags" column', async () => {
    renderWithProviders(<MyInterestsPage />)

    await screen.findByText('Nodame')
    expect(
      screen.getByRole('columnheader', { name: 'My tags' }),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getAllByText('Anime night').length).toBeGreaterThan(0),
    )

    const jojoRow = screen.getByText('JoJo').closest('tr')!
    expect(within(jojoRow).getByText('Anime night')).toBeInTheDocument()
    expect(within(jojoRow).queryByText('Comfort')).not.toBeInTheDocument()
  })

  it('selecting a tag in the filter puts its name in the URL', async () => {
    renderWithProviders(<MyInterestsPage />)
    await screen.findByText('Nodame')
    await waitFor(() =>
      expect(screen.getAllByText('Comfort').length).toBeGreaterThan(0),
    )

    // typing in the searchable input opens the dropdown
    fireEvent.change(screen.getByLabelText('Filter by tags'), {
      target: { value: 'Comf' },
    })
    const option = await screen.findByRole('option', { name: 'Comfort' })
    fireEvent.mouseDown(option) // Mantine selects on mousedown

    expect(router.replace).toHaveBeenCalledWith(
      { pathname: '/my-interests', query: { tags: ['Comfort'] } },
      undefined,
      { shallow: true },
    )
  })

  it('opening with ?tags= in the URL shows only the items with that tag', async () => {
    router.query = { tags: 'Anime night' }
    renderWithProviders(<MyInterestsPage />)

    await waitFor(() =>
      expect(visibleTitles()).toEqual([
        expect.stringContaining('The Ramparts of Ice'),
        expect.stringContaining('JoJo'),
      ]),
    )
  })

  it('ignores unknown tag names in the URL', async () => {
    router.query = { tags: 'Deleted tag' }
    renderWithProviders(<MyInterestsPage />)

    await screen.findByText('Nodame')
    expect(visibleTitles()).toHaveLength(3)
  })
})
