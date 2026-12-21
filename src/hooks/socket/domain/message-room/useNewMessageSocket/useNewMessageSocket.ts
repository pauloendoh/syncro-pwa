import { useQueryClient } from '@tanstack/react-query'
import { upsert } from 'endoh-utils'
import { useEffect } from 'react'
import { socketEvents } from '../../../../../utils/socketEvents'
import { urls } from '../../../../../utils/urls/urls'
import { MessageDto } from '../../../../react-query/message/types/MessageDto'
import { MessageRoomDto } from '../../../../react-query/message/types/MessageRoomDto'
import { useSetQueryDataSafely } from '../../../../react-query/useSetQueryDataSafely'
import { useMyRouterQuery } from '../../../../useMyRouterQuery'
import { useMySocketEvent } from '../../../useMySocketEvent'

export const useNewMessageSocket = () => {
  const { lastMessage, connected, mainSocket } = useMySocketEvent<{
    messageRoomId: string
    message: MessageDto
  }>(socketEvents.newMessage)
  const queryClient = useQueryClient()
  const setQueryDataSafely = useSetQueryDataSafely()

  const { roomId } = useMyRouterQuery()

  useEffect(() => {
    if (!connected) return
    if (!lastMessage) return

    const hasMessageRooms =
      queryClient.getQueryData<MessageRoomDto[]>([urls.api.messageRooms]) !==
      undefined
    if (!hasMessageRooms || roomId !== lastMessage.messageRoomId) {
      queryClient.invalidateQueries([urls.api.unreadMessagesRooms])
    }

    setQueryDataSafely<MessageDto[]>(
      [urls.api.messagesByRoomId(lastMessage.messageRoomId)],
      (curr) =>
        upsert(
          curr,
          lastMessage.message,
          (i) => i.id === lastMessage.message.id
        )
    )

    setQueryDataSafely<MessageRoomDto[]>(
      [urls.api.messageRooms],
      (currMessageRooms) =>
        currMessageRooms?.map((room) => {
          const isTargetRoom = room.id === lastMessage.messageRoomId
          return {
            ...room,
            messages: isTargetRoom ? [lastMessage.message] : room.messages,
          }
        })
    )
  }, [lastMessage, connected, mainSocket])
}
