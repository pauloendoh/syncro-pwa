import { useMutation } from '@tanstack/react-query'
import { RatingDto } from '../../../types/domain/rating/RatingDto'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

export const useUpdateInterestMutationV2 = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    (input: {
      ratingId: string
      interestLevel?: number | null
      myHoursLeft?: number | null
    }) =>
      axios
        .patch<true>(urls.api.entryInterest(input.ratingId), {
          interestLevel: input.interestLevel,
          myHoursLeft: input.myHoursLeft,
        })
        .then((res) => res.data),
    {
      onSuccess: async (saved, input) => {
        const queryKey = [urls.api.myInterestsV2]
        await setQueryDataSafely<RatingDto[]>(queryKey, (curr) => {
          if (!curr) return []
          const copy = [...curr]
          const rating = copy.find((r) => r.id === input.ratingId)
          if (rating && input.interestLevel !== undefined) {
            rating.interestLevel = input.interestLevel
          }
          if (rating && input.myHoursLeft !== undefined) {
            rating.myHoursLeft = input.myHoursLeft
          }

          return copy
        })
      },
    }
  )
}
