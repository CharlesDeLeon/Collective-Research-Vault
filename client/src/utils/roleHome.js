import { normalizeRole } from './roles'

const ROLE_HOME = {
  student: '/student',
  adviser: '/adviser/dashboard',
  external_panelist: '/panelist/dashboard',
  sysadmin: '/admin/dashboard',
}

const ROLE_PROFILE = {
  student: '/student/profile',
  adviser: '/adviser/profile',
  external_panelist: '/panelist/profile',
  sysadmin: '/admin/profile',
}

export const getRoleHome = (role) => ROLE_HOME[normalizeRole(role)] ?? '/login'
export const getRoleProfile = (role) => ROLE_PROFILE[normalizeRole(role)] ?? '/login'