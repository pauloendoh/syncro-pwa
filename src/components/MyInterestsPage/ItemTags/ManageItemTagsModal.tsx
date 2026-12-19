import {
  ActionIcon,
  Button,
  ColorInput,
  Flex,
  Modal,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core'
import { useEffect, useState } from 'react'
import { MdCheck, MdDelete } from 'react-icons/md'
import { UserItemTagDto } from '../../../hooks/react-query/user-item-tag/types/UserItemTagDto'
import { useDeleteItemTagMutation } from '../../../hooks/react-query/user-item-tag/useDeleteItemTagMutation'
import { useSaveItemTagMutation } from '../../../hooks/react-query/user-item-tag/useSaveItemTagMutation'
import FlexCol from '../../_common/flex/FlexCol'
import { ItemTagBadge } from './ItemTagBadge'
import { getRandomItemTagColor, itemTagColors } from './itemTagColors'

type Props = {
  opened: boolean
  onClose: () => void
  tags: UserItemTagDto[]
}

const isHexColor = (color: string) => /^#[0-9a-f]{6}$/i.test(color)

const TagForm = (props: { tag?: UserItemTagDto; onSaved?: () => void }) => {
  const [name, setName] = useState(props.tag?.name ?? '')
  const [color, setColor] = useState(
    props.tag?.color ?? getRandomItemTagColor(),
  )

  useEffect(() => {
    if (!props.tag) return
    setName(props.tag.name)
    setColor(props.tag.color)
  }, [props.tag?.name, props.tag?.color])

  const { mutate: saveTag, isLoading: isSaving } = useSaveItemTagMutation()
  const { mutate: deleteTag, isLoading: isDeleting } =
    useDeleteItemTagMutation()

  const isChanged =
    !props.tag || name.trim() !== props.tag.name || color !== props.tag.color
  const canSave = !!name.trim() && isHexColor(color) && isChanged

  const submit = () => {
    if (!canSave) return
    saveTag(
      { id: props.tag?.id, name: name.trim(), color },
      {
        onSuccess: () => {
          if (!props.tag) {
            setName('')
            setColor(getRandomItemTagColor())
          }
          props.onSaved?.()
        },
      },
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <Flex gap={8} align="center">
        <TextInput
          sx={{ flex: 1 }}
          size="xs"
          placeholder={props.tag ? 'Tag name' : 'New tag name'}
          value={name}
          maxLength={50}
          onChange={(e) => setName(e.currentTarget.value)}
        />
        <ColorInput
          size="xs"
          w={120}
          format="hex"
          value={color}
          onChange={setColor}
          swatches={itemTagColors}
          swatchesPerRow={6}
          withinPortal
          aria-label="Tag color"
        />
        {props.tag ? (
          <>
            <Tooltip label="Save" withinPortal>
              <ActionIcon
                type="submit"
                color="teal"
                disabled={!canSave}
                loading={isSaving}
                aria-label="Save tag"
              >
                <MdCheck />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Delete" withinPortal>
              <ActionIcon
                color="red"
                loading={isDeleting}
                aria-label="Delete tag"
                onClick={() => {
                  if (
                    confirm(
                      `Delete tag "${props.tag!.name}"? It will be removed from all your items.`,
                    )
                  )
                    deleteTag(props.tag!.id)
                }}
              >
                <MdDelete />
              </ActionIcon>
            </Tooltip>
          </>
        ) : (
          <Button
            size="xs"
            type="submit"
            disabled={!canSave}
            loading={isSaving}
          >
            Create
          </Button>
        )}
      </Flex>
    </form>
  )
}

export const ManageItemTagsModal = ({ opened, onClose, tags }: Props) => {
  return (
    <Modal opened={opened} onClose={onClose} title="My tags" size="lg">
      <FlexCol gap={16}>
        <TagForm />

        {tags.length === 0 && (
          <Text size="sm" color="dimmed">
            You don't have tags yet.
          </Text>
        )}

        <FlexCol gap={8}>
          {tags.map((tag) => (
            <FlexCol key={tag.id} gap={4}>
              <Flex gap={8} align="center">
                <ItemTagBadge color={tag.color}>{tag.name}</ItemTagBadge>
                <Text size="xs" color="dimmed">
                  {tag.syncroItemIds.length} item(s)
                </Text>
              </Flex>
              <TagForm tag={tag} />
            </FlexCol>
          ))}
        </FlexCol>
      </FlexCol>
    </Modal>
  )
}
