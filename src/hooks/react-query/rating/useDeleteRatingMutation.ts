import { useMutation } from '@tanstack/react-query'
import { deleteFromArray } from 'endoh-utils/dist/array'
import { RatingDto } from '../../../types/domain/rating/RatingDto'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import useAuthStore from '../../zustand/useAuthStore'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useDeleteRatingMutation = () => {
  const setQueryDataSafely = useSetQueryDataSafely()
  const { getAuthUserId } = useAuthStore()

  const axios = useAxios()
  return useMutation(
    (entry: RatingDto) =>
      axios.delete(urls.api.myRatingId(entry.id)).then((res) => res.data),
    {
      onSuccess: async (_, prevEntry) => {
        await setQueryDataSafely<RatingDto[]>([urls.api.myRatings], (curr) => {
          return deleteFromArray(curr, (i) => i.id === prevEntry.id)
        })

        await setQueryDataSafely<RatingDto[]>(
          [urls.api.plannedItemsV2(getAuthUserId(), prevEntry.status)],
          (curr) => {
            return deleteFromArray(curr, (i) => i.id === prevEntry.id)
          }
        )

        myNotifications.success('Rating deleted!')
      },
    }
  )
}

export default useDeleteRatingMutation
