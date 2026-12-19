import {
  Button,
  Container,
  Flex,
  MultiSelect,
  MultiSelectValueProps,
  Table,
  useMantineTheme,
} from '@mantine/core'
import { useLocalStorage } from '@mantine/hooks'
import { useRouter } from 'next/router'
import { forwardRef, useMemo, useState } from 'react'
import { MdLabel } from 'react-icons/md'
import { useMyItemTagsQuery } from '../../hooks/react-query/user-item-tag/useMyItemTagsQuery'
import { useMyMediaQuery } from '../../hooks/useMyMediaQuery'
import { useMyInterestsQueryV2 } from '../../hooks/react-query/rating/useMyInterestsQueryV2'
import { layoutSizes } from '../../utils/consts/layoutSizes'
import { localStorageKeys } from '../../utils/consts/localStorageKeys'
import { zIndexes } from '../../utils/zIndexes'
import FlexCol from '../_common/flex/FlexCol'
import DefaultLayout from '../_common/layout/DefaultLayout'
import CenterLoader from '../_common/overrides/CenterLoader/CenterLoader'
import { ItemTagBadge } from './ItemTags/ItemTagBadge'
import { ManageItemTagsModal } from './ItemTags/ManageItemTagsModal'
import { MyInterestTableRow } from './MyInterestTableRow/MyInterestTableRow'

type TagSelectItem = { value: string; label: string; color: string }

const TagSelectValue = ({
  label,
  color,
  onRemove,
}: MultiSelectValueProps & { color: string }) => (
  <div style={{ marginRight: 4, marginBlock: 2 }}>
    <ItemTagBadge color={color} onRemove={onRemove}>
      {label}
    </ItemTagBadge>
  </div>
)

const TagSelectItemComponent = forwardRef<HTMLDivElement, TagSelectItem>(
  ({ label, color, value: _value, ...others }, ref) => (
    <div ref={ref} {...others}>
      <ItemTagBadge color={color}>{label}</ItemTagBadge>
    </div>
  ),
)
TagSelectItemComponent.displayName = 'TagSelectItemComponent'

export const MyInterestsPage = () => {
  const { data: ratings, isLoading, dataUpdatedAt } = useMyInterestsQueryV2()
  const { data: myTags } = useMyItemTagsQuery()
  const [manageTagsOpened, setManageTagsOpened] = useState(false)

  const router = useRouter()
  // the URL keeps tag names (?tags=Anime%20night), readable and shareable;
  // names are unique per user
  const selectedTagIds = useMemo(() => {
    const queryTags = router.query.tags
    const names = Array.isArray(queryTags)
      ? queryTags
      : queryTags
        ? [queryTags]
        : []
    if (!myTags) return []
    // ignores names from deleted/renamed tags
    return names
      .map((name) => myTags.find((t) => t.name === name)?.id)
      .filter((id): id is string => !!id)
  }, [router.query.tags, myTags])

  const setSelectedTagIds = (tagIds: string[]) => {
    const { tags: _tags, ...query } = router.query
    const tagNames = tagIds
      .map((id) => myTags?.find((t) => t.id === id)?.name)
      .filter((name): name is string => !!name)
    router.replace(
      { pathname: router.pathname, query: { ...query, tags: tagNames } },
      undefined,
      { shallow: true },
    )
  }

  type StatusType = 'PLANNED' | 'IN_PROGRESS' | 'ON_HOLD'
  const [statuses, setStatues] = useLocalStorage<StatusType[]>({
    key: localStorageKeys.myInterestsPage.statuses,
    defaultValue: ['PLANNED', 'IN_PROGRESS', 'ON_HOLD'],
  })

  const sortedRatings = useMemo(() => {
    return (ratings ?? [])
      .sort((a, b) => {
        // sort by interest level DESC, nulls first
        if (a.interestLevel === null && b.interestLevel === null) {
          return 0
        }

        if (a.interestLevel === null) {
          return -1
        }

        if (b.interestLevel === null) {
          return 1
        }

        if (a.interestLevel === b.interestLevel) {
          // returns lower hours left first
          return (a.myHoursLeft ?? 0) - (b.myHoursLeft ?? 0)
        }

        return b.interestLevel - a.interestLevel
      })
      .filter((rating) => {
        if (statuses.length === 0) {
          return true
        }

        return statuses.includes(rating.status as StatusType)
      })
      .filter((rating) => {
        if (selectedTagIds.length === 0 || !myTags) {
          return true
        }

        // item must have at least one of the selected tags
        return myTags.some(
          (tag) =>
            selectedTagIds.includes(tag.id) &&
            tag.syncroItemIds.includes(rating.syncroItemId ?? ''),
        )
      })
  }, [dataUpdatedAt, statuses, selectedTagIds, myTags])

  const theme = useMantineTheme()
  const { isMobile } = useMyMediaQuery()

  return (
    <DefaultLayout>
      <Container size="xl">
        <FlexCol>
          {isLoading && <CenterLoader />}

          {!isLoading && (
            <FlexCol gap={8}>
              <Flex gap={16} align="flex-end" wrap="wrap">
                <MultiSelect
                  multiple
                  value={statuses}
                  label={'Filter by status'}
                  styles={{
                    root: {
                      width: 340,
                    },
                  }}
                  data={[
                    { value: 'PLANNED', label: 'Planned' },
                    { value: 'IN_PROGRESS', label: 'In progress' },
                    { value: 'ON_HOLD', label: 'On hold' },
                  ]}
                  onChange={(values) => setStatues(values as StatusType[])}
                />
                <MultiSelect
                  value={selectedTagIds}
                  label={'Filter by tags'}
                  placeholder={myTags?.length ? 'Select tags' : 'No tags yet'}
                  searchable
                  clearable
                  styles={{
                    root: {
                      width: 300,
                    },
                  }}
                  data={(myTags ?? []).map<TagSelectItem>((tag) => ({
                    value: tag.id,
                    label: tag.name,
                    color: tag.color,
                  }))}
                  valueComponent={TagSelectValue}
                  itemComponent={TagSelectItemComponent}
                  onChange={setSelectedTagIds}
                />
                <Button
                  variant="default"
                  leftIcon={<MdLabel />}
                  onClick={() => setManageTagsOpened(true)}
                >
                  Manage tags
                </Button>
              </Flex>
              <ManageItemTagsModal
                opened={manageTagsOpened}
                onClose={() => setManageTagsOpened(false)}
                tags={myTags ?? []}
              />
              <Table
                highlightOnHover
                sx={{
                  '& th': {
                    position: 'sticky',
                    // desktop: stick below the fixed navbar
                    top: isMobile ? 0 : layoutSizes.desktopHeaderHeight,
                    zIndex: zIndexes.stickyTableHeader,
                    backgroundColor: theme.colors.dark[8],
                  },
                  '.clickable': {
                    ':hover': {
                      cursor: 'pointer',
                      backgroundColor: theme.colors.dark[8],
                    },
                  },
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        width: 40,
                      }}
                    >
                      #
                    </th>

                    <th
                      style={{
                        width: 300,
                      }}
                    >
                      Title
                    </th>

                    <th
                      style={{
                        width: 80,
                        textAlign: 'center',
                      }}
                    >
                      INT
                    </th>
                    <th
                      style={{
                        width: 80,
                        textAlign: 'center',
                      }}
                    >
                      Hours left
                    </th>
                    <th
                      style={{
                        textAlign: 'center',
                        width: 160,
                      }}
                    >
                      Source <br />
                      Rating
                    </th>
                    <th
                      style={{
                        width: 96,
                      }}
                    >
                      Status
                    </th>
                    <th
                      style={{
                        minWidth: 240,
                      }}
                    >
                      My tags
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedRatings.map((rating, index) => {
                    return (
                      <MyInterestTableRow
                        rating={rating}
                        key={rating.id}
                        index={index} // Pass the index as a prop
                        allTags={myTags ?? []}
                        onManageTags={() => setManageTagsOpened(true)}
                      />
                    )
                  })}
                </tbody>
              </Table>
            </FlexCol>
          )}
        </FlexCol>
      </Container>
    </DefaultLayout>
  )
}
