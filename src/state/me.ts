import { users } from '../mock/users'
import { useAccount } from './account'
import { usePersona } from './persona'

/** The signed-in user as shown in the app: A2 edits first, then the A1 profile, then the mock user (Nazar). */
export function useMe() {
  const account = useAccount()
  const { profile } = usePersona()
  const base = profile
    ? { name: profile.displayName, handle: profile.username, avatar: undefined as string | undefined }
    : { name: users.nazar.name, handle: users.nazar.handle, avatar: users.nazar.avatar as string | undefined }
  return {
    name: account.displayName ?? base.name,
    handle: account.username ?? base.handle,
    avatar: account.avatar ?? base.avatar,
    /** The handle before any A2 edit: always free for this user. */
    originalHandle: base.handle,
  }
}
