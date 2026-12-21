import { useMutation } from '@tanstack/react-query'
import { SyncroItemDto } from '../../../types/domain/syncro-item/SyncroItemDto'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useEditItemMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()
  return useMutation(
    async (payload: SyncroItemDto) => {
      const { mangaExtraInfo, ...cleanPayload } = payload
      return axios
        .put<SyncroItemDto>(urls.api.syncroItem, cleanPayload)
        .then((res) => res.data)
    },
    {
      onSuccess: async (saved) => {
        myNotifications.success('Item saved!')
        await setQueryDataSafely<SyncroItemDto>(
          [urls.api.syncroItemDetails(saved.id)],
          saved
        )
      },
    }
  )
}

export default useEditItemMutation
