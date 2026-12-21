import { useMutation } from '@tanstack/react-query'
import { SyncroItemDto } from '../../../types/domain/syncro-item/SyncroItemDto'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useRefreshItemInfoMutation = () => {
  const setQueryDataSafely = useSetQueryDataSafely()

  const axios = useAxios()

  return useMutation(
    (itemId: string) =>
      axios
        .put<SyncroItemDto>(urls.api.refreshItemInfo(itemId))
        .then((res) => res.data),
    {
      onSuccess: async (updatedItem) => {
        await setQueryDataSafely<SyncroItemDto>(
          [urls.api.syncroItemDetails(updatedItem.id)],
          updatedItem
        )
        myNotifications.success('Average rating updated!')
      },
    }
  )
}

export default useRefreshItemInfoMutation
