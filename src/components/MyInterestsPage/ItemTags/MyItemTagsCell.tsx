import {
  ActionIcon,
  Anchor,
  Checkbox,
  Flex,
  Popover,
  ScrollArea,
  Text,
  TextInput,
} from '@mantine/core'
import { useState } from 'react'
import { MdAdd } from 'react-icons/md'
import { UserItemTagDto } from '../../../hooks/react-query/user-item-tag/types/UserItemTagDto'
import { useSaveItemTagMutation } from '../../../hooks/react-query/user-item-tag/useSaveItemTagMutation'
import { useSetItemTagsMutation } from '../../../hooks/react-query/user-item-tag/useSetItemTagsMutation'
import FlexCol from '../../_common/flex/FlexCol'
import { ItemTagBadge } from './ItemTagBadge'
import { getRandomItemTagColor } from './itemTagColors'

type Props = {
  syncroItemId: string
  allTags: UserItemTagDto[]
  onManageTags: () => void
}

export const MyItemTagsCell = ({
  syncroItemId,
  allTags,
  onManageTags,
}: Props) => {
  const [opened, setOpened] = useState(false)
  const [newTagName, setNewTagName] = useState('')

  const { mutate: setItemTags } = useSetItemTagsMutation()
  const { mutate: saveTag, isLoading: isCreating } = useSaveItemTagMutation()

  const itemTags = allTags.filter((t) => t.syncroItemIds.includes(syncroItemId))
  const itemTagIds = itemTags.map((t) => t.id)

  const toggleTag = (tagId: string, checked: boolean) => {
    const tagIds = checked
      ? [...itemTagIds, tagId]
      : itemTagIds.filter((id) => id !== tagId)
    setItemTags({ syncroItemId, tagIds })
  }

  const createTag = () => {
    const name = newTagName.trim()
    if (!name) return
    saveTag(
      { name, color: getRandomItemTagColor() },
      {
        onSuccess: (created) => {
          setNewTagName('')
          setItemTags({ syncroItemId, tagIds: [...itemTagIds, created.id] })
        },
      },
    )
  }

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      width={260}
      shadow="md"
      withinPortal
    >
      <Popover.Target>
        <td className="clickable" onClick={() => setOpened((o) => !o)}>
          <Flex gap={6} wrap="wrap">
            {itemTags.map((tag) => (
              <ItemTagBadge key={tag.id} color={tag.color}>
                {tag.name}
              </ItemTagBadge>
            ))}
          </Flex>
        </td>
      </Popover.Target>
      <Popover.Dropdown>
        <FlexCol gap={8}>
          {allTags.length === 0 && (
            <Text size="sm" color="dimmed">
              You don't have tags yet. Create one below.
            </Text>
          )}

          <ScrollArea.Autosize mah={240}>
            <FlexCol gap={8}>
              {allTags.map((tag) => (
                <Checkbox
                  key={tag.id}
                  checked={itemTagIds.includes(tag.id)}
                  onChange={(e) => toggleTag(tag.id, e.currentTarget.checked)}
                  label={
                    <ItemTagBadge color={tag.color}>{tag.name}</ItemTagBadge>
                  }
                />
              ))}
            </FlexCol>
          </ScrollArea.Autosize>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              createTag()
            }}
          >
            <TextInput
              size="xs"
              placeholder="New tag"
              value={newTagName}
              maxLength={50}
              onChange={(e) => setNewTagName(e.currentTarget.value)}
              rightSection={
                <ActionIcon
                  type="submit"
                  size="sm"
                  loading={isCreating}
                  disabled={!newTagName.trim()}
                  aria-label="Create tag"
                >
                  <MdAdd />
                </ActionIcon>
              }
            />
          </form>

          <Anchor
            size="xs"
            onClick={() => {
              setOpened(false)
              onManageTags()
            }}
          >
            Manage tags
          </Anchor>
        </FlexCol>
      </Popover.Dropdown>
    </Popover>
  )
}
