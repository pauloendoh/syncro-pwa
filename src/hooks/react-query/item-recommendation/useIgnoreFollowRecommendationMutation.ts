import { useMutation } from '@tanstack/react-query'
import { deleteFromArray } from 'endoh-utils'
import { RatingSimilarityByTypeDto } from '../../../types/domain/rating/RatingSimilarityByTypeDto'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useIgnoreFollowRecommendationMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    (payload: { ignoreUserId: string }) =>
      axios
        .post(urls.api.ignoreFollowRecommendation, payload)
        .then((res) => res.data),
    {
      onSuccess: async (_, payload) => {
        await setQueryDataSafely<RatingSimilarityByTypeDto[]>(
          [urls.api.userRecommendationsForMe],
          (oldData) => {
            return deleteFromArray(
              oldData,
              (item) => item.userB.id === payload.ignoreUserId
            )
          }
        )
      },
    }
  )
}

export default useIgnoreFollowRecommendationMutation
