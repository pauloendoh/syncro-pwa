import { useMutation } from '@tanstack/react-query'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { UserItemTagDto } from './types/UserItemTagDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

export const useDeleteItemTagMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    (tagId: string) =>
      axios.delete(urls.api.userItemTag.tagId(tagId)).then((res) => res.data),
    {
      onSuccess: async (_, tagId) => {
        await setQueryDataSafely<UserItemTagDto[]>(
          [urls.api.userItemTag.myTags()],
          (curr = []) => curr.filter((t) => t.id !== tagId),
        )
        myNotifications.success('Tag deleted!')
      },
    },
  )
}
