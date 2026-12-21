import { useMutation } from '@tanstack/react-query'
import { upsert } from 'endoh-utils'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { ItemRecommendationDto } from '../notification/types/ItemRecommendationDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useRecommendItemMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()
  return useMutation(
    ({ userId, itemId }: { userId: string; itemId: string }) =>
      axios
        .post<ItemRecommendationDto>(urls.api.recommendItem(itemId, userId))
        .then((res) => res.data),
    {
      onSuccess: async (returnedRecommendation, payload) => {
        myNotifications.success('Item recommended')
        await setQueryDataSafely<ItemRecommendationDto[]>(
          [urls.api.recommendationsFromMe],
          (curr) => {
            return upsert(
              curr,
              returnedRecommendation,
              (r) => r.itemId === returnedRecommendation.id
            )
          }
        )
      },
    }
  )
}

export default useRecommendItemMutation
