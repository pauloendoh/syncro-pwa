import { useQuery } from '@tanstack/react-query'
import { AxiosError } from 'axios'

import { urls } from '../../../utils/urls/urls'
import { useAuthUser } from '../../domains/auth/useAuthUser'
import { UserItemTagDto } from './types/UserItemTagDto'

export const useMyItemTagsQuery = () => {
  const authUser = useAuthUser()
  return useQuery<UserItemTagDto[], AxiosError>(
    [urls.api.userItemTag.myTags()],
    {
      enabled: !!authUser,
    },
  )
}
