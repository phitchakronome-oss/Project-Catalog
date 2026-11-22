export default defineNuxtRouteMiddleware(async (to) => {
  const { currentUser, checkAuth } = useAuth()
  if (!currentUser.value) {
    await checkAuth()
  }
  if (!currentUser.value) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
  if (!currentUser.value.emailVerified) {
    return navigateTo(`/verify-email?redirect=${encodeURIComponent(to.fullPath)}`)
  }
  if (currentUser.value.role?.toLowerCase() !== 'admin') {
    return navigateTo('/')
  }
})
