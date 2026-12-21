import { useMutation, useQueryClient } from '@tanstack/react-query'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import useAuthStore from '../../zustand/useAuthStore'
import { useUserInfoQuery } from '../user/useUserInfoQuery'
import { MessageDto, buildMessageDto } from './types/MessageDto'
import { MessageRoomDto } from './types/MessageRoomDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useSendMessageMutation = () => {
  const queryClient = useQueryClient()
  const setQueryDataSafely = useSetQueryDataSafely()

  const { authUser } = useAuthStore()
  const { data: user } = useUserInfoQuery()
  const axios = useAxios()
  return useMutation(
    async (payload: {
      content: string
      roomId: string
      replyToMessageId: string | null
    }) => {
      const message = buildMessageDto({
        roomId: payload.roomId,
        userId: authUser?.id,
        user,
        text: payload.content,
      })
      // queryClient.setQueryData<MessageDto[]>(
      //   [urls.api.messagesByRoomId(payload.roomId)],
      //   (curr) => {
      //     if (!curr) {
      //       return [message]
      //     }

      //     return [...curr, message]
      //   }
      // )

      return axios
        .post<MessageDto>(urls.api.sendMessage, payload)
        .then((res) => res.data)
    },
    {
      onSuccess: async (savedMessage, payload) => {
        // queryClient.setQueryData<MessageDto[]>(
        //   [urls.api.messagesByRoomId(payload.roomId)],
        //   (curr) => {
        //     return upsert(curr, savedMessage, (i) => {
        //       const isTrue =
        //         i.id === savedMessage.id ||
        //         (savedMessage.createdAt === i.createdAt &&
        //           savedMessage.userId === authUser?.id)

        //       console.log({ isTrue })
        //       return isTrue
        //     })
        //   }
        // )

        queryClient.invalidateQueries([
          urls.api.messagesByRoomId(payload.roomId),
        ])

        await setQueryDataSafely<MessageRoomDto[]>(
          [urls.api.messageRooms],
          (curr) => {
            if (!curr) return curr

            const room = curr.find((room) => room.id === payload.roomId)
            if (!room?.messages) {
              queryClient.invalidateQueries([urls.api.messageRooms])
              return curr
            }

            // returns a new array, so react-query notices the change
            return curr.map((room) =>
              room.id === payload.roomId
                ? {
                    ...room,
                    messages: [savedMessage, ...(room.messages ?? []).slice(1)],
                  }
                : room
            )
          }
        )
      },
    }
  )
}

export default useSendMessageMutation
