export interface JwtPayload {
  userId: string
  email: string
  role: 'customer' | 'organizer' | 'admin'
}

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'customer' | 'organizer' | 'admin'
}

export type Variables = {
  user: AuthUser
}
