import { useMutation } from '@tanstack/react-query'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { UserSettingsDto } from './types/UserSettingsDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

const useUpdateSettingsMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    (payload: UserSettingsDto) =>
      axios
        .put<UserSettingsDto>(urls.api.settings, payload)
        .then((res) => res.data),
    {
      onSuccess: async (saved) => {
        // myNotifications.success('Settings saved!')
        await setQueryDataSafely<UserSettingsDto>([urls.api.settings], saved)
      },
    }
  )
}

export default useUpdateSettingsMutation
