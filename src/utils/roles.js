export const ROLES = {
  CUSTOMER:  'customer',
  MANAGER:   'manager',
  DEVELOPER: 'developer',
}

export const DEVELOPER_STATUS = {
  PENDING:  'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
}

export function getBootstrapManagerEmails() {
  const raw = import.meta.env.VITE_BOOTSTRAP_MANAGER_EMAILS || ''
  return raw.split(',').map(e => e.trim().toLowerCase()).filter(Boolean)
}

export function isBootstrapManager(email) {
  return getBootstrapManagerEmails().includes(email.toLowerCase())
}

export function canAccessAdmin(profile) {
  return profile?.role === ROLES.MANAGER
}

export function canAccessDashboard(profile) {
  return profile?.role === ROLES.MANAGER
}

export function canAccessDeveloperDashboard(profile) {
  return (
    profile?.role === ROLES.DEVELOPER &&
    profile?.developerRequestStatus === DEVELOPER_STATUS.APPROVED
  )
}
