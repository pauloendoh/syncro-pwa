import { useMutation } from '@tanstack/react-query'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { UserFeedbackDto } from './types/UserFeedbackDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useSaveFeedbackMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    (payload: UserFeedbackDto) =>
      axios
        .post<UserFeedbackDto>(urls.api.feedback, payload)
        .then((res) => res.data),
    {
      onSuccess: async (saved) => {
        myNotifications.success('Feedback saved!')
        await setQueryDataSafely<UserFeedbackDto>([urls.api.feedback], saved)
      },
    }
  )
}

export default useSaveFeedbackMutation
