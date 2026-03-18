import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: string;
}

interface AuthState {
  token: string | null;
  githubToken: string | null;
  user: AuthUser | null;
  organizations: Organization[];
  currentOrgId: string | null;
  isAuthenticated: boolean;

  setAuth: (token: string, githubToken: string, user: AuthUser) => void;
  setOrganizations: (orgs: Organization[]) => void;
  setCurrentOrg: (orgId: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      githubToken: null,
      user: null,
      organizations: [],
      currentOrgId: null,
      isAuthenticated: false,

      setAuth: (token, githubToken, user) =>
        set({ token, githubToken, user, isAuthenticated: true }),

      setOrganizations: (organizations) =>
        set((state) => ({
          organizations,
          currentOrgId: state.currentOrgId || organizations[0]?.id || null,
        })),

      setCurrentOrg: (currentOrgId) => set({ currentOrgId }),

      logout: () =>
        set({
          token: null,
          githubToken: null,
          user: null,
          organizations: [],
          currentOrgId: null,
          isAuthenticated: false,
        }),
    }),
    { name: 'md-trace-auth' }
  )
);

/** Check if we're in SaaS mode (needs auth) vs local mode */
export function isSaasMode(): boolean {
  // In local mode, /api/health returns storage: "filesystem"
  // We cache this check on first load
  return useAuthStore.getState().token !== null;
}
