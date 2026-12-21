import { useMutation } from '@tanstack/react-query'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { NotificationDto } from './types/NotificationDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useHideNotificationDotsMutation = () => {
  const setQueryDataSafely = useSetQueryDataSafely()

  const axios = useAxios()

  return useMutation(
    () =>
      axios
        .delete<NotificationDto[]>(urls.api.hideNotificationDots)
        .then((res) => res.data),
    {
      onSuccess: async (data) => {
        await setQueryDataSafely<NotificationDto[]>(
          [urls.api.notifications],
          data
        )
      },
    }
  )
}

export default useHideNotificationDotsMutation
