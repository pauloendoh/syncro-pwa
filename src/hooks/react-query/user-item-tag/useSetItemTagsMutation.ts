import { useMutation, useQueryClient } from '@tanstack/react-query'
import { urls } from '../../../utils/urls/urls'
import { useAxios } from '../../../utils/useAxios'
import { UserItemTagDto } from './types/UserItemTagDto'

export const useSetItemTagsMutation = () => {
  const axios = useAxios()
  const qc = useQueryClient()
  const queryKey = [urls.api.userItemTag.myTags()]
  const mutationKey = [urls.api.userItemTag.itemTags()]

  const applyToCache = (syncroItemId: string, tagIds: string[]) =>
    qc.setQueryData<UserItemTagDto[]>(queryKey, (curr = []) =>
      curr.map((tag) => {
        const others = tag.syncroItemIds.filter((id) => id !== syncroItemId)
        return {
          ...tag,
          syncroItemIds: tagIds.includes(tag.id)
            ? [...others, syncroItemId]
            : others,
        }
      }),
    )

  return useMutation(
    mutationKey,
    (payload: { syncroItemId: string; tagIds: string[] }) =>
      axios
        .put<true>(urls.api.userItemTag.itemTags(), payload)
        .then((res) => res.data),
    {
      // optimistic: tags change instantly when toggling the checkboxes
      onMutate: async (payload) => {
        await qc.cancelQueries(queryKey)
        const previous = qc.getQueryData<UserItemTagDto[]>(queryKey)
        applyToCache(payload.syncroItemId, payload.tagIds)
        return { previous }
      },
      onError: (_err, _payload, context) => {
        if (context?.previous) qc.setQueryData(queryKey, context.previous)
      },
      // PUTs from fast toggles can reach the server out of order: once the
      // last one settles, sync the cache with what the server really saved
      onSettled: () => {
        if (qc.isMutating({ mutationKey }) <= 1) qc.invalidateQueries(queryKey)
      },
    },
  )
}
