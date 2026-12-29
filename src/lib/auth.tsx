import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ClerkProvider, useAuth as useClerkAuth } from '@clerk/clerk-react';
import type { SystemHealth, UserProfile } from '@shared/types';
import {
  api,
  type DemoStudioInfo,
  getActiveDemoUserId,
  setActiveDemoUserId,
  setAuthTokenGetter,
} from './api';

const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

interface StudioAuthContextValue {
  isClerkMode: boolean;
  isLoaded: boolean;
  isSignedIn: boolean;
  health: SystemHealth | null;
  profile: UserProfile | null;
  demoStudios: DemoStudioInfo[];
  activeDemoUserId: string;
  switchDemoStudio: (userId: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const StudioAuthContext = createContext<StudioAuthContextValue | null>(null);

function DemoAuthInner({ children }: { children: ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [demoStudios, setDemoStudios] = useState<DemoStudioInfo[]>([]);
  const [activeDemoUserId, setLocalDemoUserId] = useState<string>(getActiveDemoUserId());

  const refreshProfile = async () => {
    try {
      const p = await api.getStudioProfile();
      setProfile(p);
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    setAuthTokenGetter(null);
    let mounted = true;
    (async () => {
      try {
        const [h, studiosResp, prof] = await Promise.all([
          api.getHealth(),
          api.getDemoStudios(),
          api.getStudioProfile(),
        ]);
        if (!mounted) return;
        setHealth(h);
        setDemoStudios(studiosResp.studios);
        setProfile(prof);
      } catch {
        // leave null
      } finally {
        if (mounted) setIsLoaded(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const switchDemoStudio = async (userId: string) => {
    setActiveDemoUserId(userId);
    setLocalDemoUserId(userId);
    await refreshProfile();
  };

  return (
    <StudioAuthContext.Provider
      value={{
        isClerkMode: false,
        isLoaded,
        isSignedIn: true,
        health,
        profile,
        demoStudios,
        activeDemoUserId,
        switchDemoStudio,
        refreshProfile,
      }}
    >
      {children}
    </StudioAuthContext.Provider>
  );
}

function ClerkAuthInner({ children }: { children: ReactNode }) {
  const { isLoaded: clerkLoaded, isSignedIn, getToken } = useClerkAuth();
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const refreshProfile = async () => {
    if (!isSignedIn) {
      setProfile(null);
      return;
    }
    try {
      const p = await api.getStudioProfile();
      setProfile(p);
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    setAuthTokenGetter(() => getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  useEffect(() => {
    api.getHealth().then(setHealth).catch(() => {});
  }, []);

  useEffect(() => {
    if (clerkLoaded && isSignedIn) {
      refreshProfile();
    } else if (clerkLoaded && !isSignedIn) {
      setProfile(null);
    }
  }, [clerkLoaded, isSignedIn]);

  return (
    <StudioAuthContext.Provider
      value={{
        isClerkMode: true,
        isLoaded: clerkLoaded,
        isSignedIn: Boolean(isSignedIn),
        health,
        profile,
        demoStudios: [],
        activeDemoUserId: '',
        switchDemoStudio: async () => {},
        refreshProfile,
      }}
    >
      {children}
    </StudioAuthContext.Provider>
  );
}

export function StudioAuthProvider({ children }: { children: ReactNode }) {
  if (CLERK_KEY && CLERK_KEY.trim().length > 0) {
    return (
      <ClerkProvider publishableKey={CLERK_KEY}>
        <ClerkAuthInner>{children}</ClerkAuthInner>
      </ClerkProvider>
    );
  }
  return <DemoAuthInner>{children}</DemoAuthInner>;
}

export function useStudioAuth() {
  const ctx = useContext(StudioAuthContext);
  if (!ctx) {
    throw new Error('useStudioAuth must be used inside StudioAuthProvider');
  }
  return ctx;
}
