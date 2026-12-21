import { useMutation } from '@tanstack/react-query'
import { upsert } from 'endoh-utils'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { SharedListDto } from './types/SharedListDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

export const useCreateSharedListMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    (payload: { userIds: string[]; title: string }) =>
      axios
        .post<SharedListDto>(urls.api.sharedList.createSharedList(), payload)
        .then((res) => res.data),
    {
      onSuccess: async (saved) => {
        await setQueryDataSafely<SharedListDto[]>(
          [urls.api.sharedList.mySharedLists()],
          (curr) => upsert(curr, saved, (i) => i.id === saved.id)
        )

        myNotifications.success('Shared list created!')
      },
    }
  )
}
