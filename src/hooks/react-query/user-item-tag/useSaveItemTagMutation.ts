import { useMutation } from '@tanstack/react-query'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { UserItemTagDto } from './types/UserItemTagDto'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

export type SaveItemTagPayload = {
  id?: string
  name: string
  color: string
}

const sortByName = (tags: UserItemTagDto[]) =>
  [...tags].sort((a, b) => a.name.localeCompare(b.name))

export const useSaveItemTagMutation = () => {
  const axios = useAxios()
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    ({ id, ...payload }: SaveItemTagPayload) => {
      if (id)
        return axios
          .put<UserItemTagDto>(urls.api.userItemTag.tagId(id), payload)
          .then((res) => res.data)

      return axios
        .post<UserItemTagDto>(urls.api.userItemTag.myTags(), payload)
        .then((res) => res.data)
    },
    {
      onSuccess: async (saved) => {
        await setQueryDataSafely<UserItemTagDto[]>(
          [urls.api.userItemTag.myTags()],
          (curr = []) => {
            const found = curr.find((t) => t.id === saved.id)
            if (found)
              return sortByName(
                curr.map((t) =>
                  t.id === saved.id
                    ? { ...t, name: saved.name, color: saved.color }
                    : t,
                ),
              )
            return sortByName([
              ...curr,
              { ...saved, syncroItemIds: saved.syncroItemIds ?? [] },
            ])
          },
        )
      },
    },
  )
}
