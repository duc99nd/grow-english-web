import Cookies from 'js-cookie';
import * as fc from 'fast-check';
import { beforeEach, describe, expect, it } from 'vitest';
import { type User, useAuthStore } from './auth-store';
import { useUIStore } from './ui-store';

// Helper to create a valid User object from arbitrary data
function createUser(data: {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | { id: string; name: string; permissions: string[] };
  locale: 'EN' | 'VI';
}): User {
  return {
    id: data.id,
    email: data.email,
    name: data.name,
    image: null,
    role: data.role,
    locale: data.locale,
  };
}

// Arbitrary for generating valid User data
const userArbitrary = fc.record({
  id: fc.uuid(),
  email: fc.emailAddress(),
  name: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: null }),
  role: fc.oneof(
    fc.constant('USER' as const),
    fc.record({
      id: fc.uuid(),
      name: fc.string(),
      permissions: fc.array(fc.string()),
    })
  ),
  locale: fc.constantFrom('EN' as const, 'VI' as const),
});

const tokenArbitrary = fc.string({ minLength: 10, maxLength: 200 });

/**
 * Property 2: Zustand Store State Integrity
 *
 * For any sequence of state updates to a Zustand store, final state
 * SHALL correctly reflect all applied updates in order.
 *
 * **Validates: Requirements 3.2, 3.3**
 */
describe('Feature: state-management, Property 2: Zustand Store State Integrity', () => {
  beforeEach(() => {
    // Reset stores to initial state before each test
    useAuthStore.setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
    useUIStore.setState({
      theme: 'system',
      sidebarOpen: true,
      modalOpen: null,
    });
  });

  it('auth store: setUser correctly updates all auth state fields', () => {
    fc.assert(
      fc.property(userArbitrary, tokenArbitrary, (userData, token) => {
        const user = createUser(userData);

        // Apply setUser
        useAuthStore.getState().setUser(user, token, token);

        const state = useAuthStore.getState();

        // Verify all fields are correctly set
        expect(state.user).toEqual(user);
        expect(state.accessToken).toBe(token);
        expect(state.refreshToken).toBe(token);
        expect(state.isAuthenticated).toBe(true);

        return (
          state.user?.id === user.id &&
          state.accessToken === token &&
          state.isAuthenticated === true
        );
      }),
      { numRuns: 100 }
    );
  });

  it('auth store: logout correctly clears all auth state', () => {
    fc.assert(
      fc.property(userArbitrary, tokenArbitrary, (userData, token) => {
        const user = createUser(userData);

        // First set user, then logout
        useAuthStore.getState().setUser(user, token, token);
        useAuthStore.getState().logout();

        const state = useAuthStore.getState();

        // Verify all fields are cleared
        expect(state.user).toBeNull();
        expect(state.accessToken).toBeNull();
        expect(state.refreshToken).toBeNull();
        expect(state.isAuthenticated).toBe(false);

        return state.user === null && state.accessToken === null && state.isAuthenticated === false;
      }),
      { numRuns: 100 }
    );
  });

  it('auth store: updateUser correctly merges partial updates', () => {
    fc.assert(
      fc.property(
        userArbitrary,
        tokenArbitrary,
        fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: null }),
        fc.constantFrom('EN' as const, 'VI' as const),
        (userData, token, newName, newLocale) => {
          const user = createUser(userData);

          // Set initial user
          useAuthStore.getState().setUser(user, token, token);

          // Apply partial update
          useAuthStore.getState().updateUser({ name: newName, locale: newLocale });

          const state = useAuthStore.getState();

          // Verify update was applied correctly
          expect(state.user?.name).toBe(newName);
          expect(state.user?.locale).toBe(newLocale);
          // Other fields should remain unchanged
          expect(state.user?.id).toBe(user.id);
          expect(state.user?.email).toBe(user.email);
          expect(state.user?.role).toEqual(user.role);

          return (
            state.user?.name === newName &&
            state.user?.locale === newLocale &&
            state.user?.id === user.id
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('ui store: setTheme correctly updates theme', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light' as const, 'dark' as const, 'system' as const),
        (theme) => {
          useUIStore.getState().setTheme(theme);

          const state = useUIStore.getState();

          expect(state.theme).toBe(theme);

          return state.theme === theme;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('ui store: toggleSidebar correctly toggles state', () => {
    fc.assert(
      fc.property(fc.boolean(), (initialState) => {
        // Set initial sidebar state
        useUIStore.setState({ sidebarOpen: initialState });

        // Toggle
        useUIStore.getState().toggleSidebar();

        const state = useUIStore.getState();

        // Should be opposite of initial
        expect(state.sidebarOpen).toBe(!initialState);

        return state.sidebarOpen === !initialState;
      }),
      { numRuns: 100 }
    );
  });

  it('ui store: openModal and closeModal correctly manage modal state', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 50 }), (modalId) => {
        // Open modal
        useUIStore.getState().openModal(modalId);

        let state = useUIStore.getState();
        expect(state.modalOpen).toBe(modalId);

        // Close modal
        useUIStore.getState().closeModal();

        state = useUIStore.getState();
        expect(state.modalOpen).toBeNull();

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('auth store: sequence of operations maintains state integrity', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(
            fc.record({
              type: fc.constant('setUser'),
              user: userArbitrary,
              token: tokenArbitrary,
            }),
            fc.record({ type: fc.constant('logout') }),
            fc.record({
              type: fc.constant('updateUser'),
              name: fc.option(fc.string({ minLength: 1 }), { nil: null }),
            })
          ),
          { minLength: 1, maxLength: 10 }
        ),
        (operations) => {
          // Reset state
          useAuthStore.setState({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
          });

          let expectedUser: User | null = null;
          let expectedToken: string | null = null;
          let expectedIsAuthenticated = false;

          // Apply operations and track expected state
          for (const op of operations) {
            if (op.type === 'setUser' && 'user' in op && 'token' in op) {
              const user = createUser(op.user);
              useAuthStore.getState().setUser(user, op.token, op.token);
              expectedUser = user;
              expectedToken = op.token;
              expectedIsAuthenticated = true;
            } else if (op.type === 'logout') {
              useAuthStore.getState().logout();
              expectedUser = null;
              expectedToken = null;
              expectedIsAuthenticated = false;
            } else if (op.type === 'updateUser' && 'name' in op && expectedUser) {
              useAuthStore.getState().updateUser({ name: op.name });

              expectedUser = { ...(expectedUser as User), name: op.name };
            }
          }

          const state = useAuthStore.getState();

          // Verify final state matches expected
          expect(state.isAuthenticated).toBe(expectedIsAuthenticated);
          expect(state.accessToken).toBe(expectedToken);

          if (expectedUser === null) {
            expect(state.user).toBeNull();
          } else {
            expect(state.user?.id).toBe(expectedUser.id);
            expect(state.user?.name).toBe(expectedUser.name);
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Property 3: Zustand Persist Round-Trip
 *
 * For any state change to persisted fields in Zustand, reading from localStorage
 * and hydrating SHALL produce equivalent state.
 *
 * **Validates: Requirements 3.4**
 */
describe('Feature: state-management, Property 3: Zustand Persist Round-Trip', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    // Reset stores to initial state
    useAuthStore.setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
    useUIStore.setState({
      theme: 'system',
      sidebarOpen: true,
      modalOpen: null,
    });
  });

  it('auth store: persisted fields round-trip through cookies', () => {
    fc.assert(
      fc.property(userArbitrary, tokenArbitrary, (userData, token) => {
        const user = createUser(userData);

        // Set user (this triggers persist)
        useAuthStore.getState().setUser(user, token, token);

        // Get what was persisted to localStorage
        const persisted = Cookies.get('auth-storage');
        expect(persisted).not.toBeNull();

        const parsed = JSON.parse(persisted as string);

        // Verify persisted data matches (only partialize fields: user, accessToken, refreshToken)
        expect(parsed.state.user.id).toBe(user.id);
        expect(parsed.state.user.email).toBe(user.email);
        expect(parsed.state.user.name).toBe(user.name);
        expect(parsed.state.user.role).toEqual(user.role);
        expect(parsed.state.user.locale).toBe(user.locale);
        expect(parsed.state.accessToken).toBe(token);

        // The persisted session includes the authentication flag.
        expect(parsed.state.isAuthenticated).toBe(true);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('ui store: persisted fields round-trip through localStorage', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light' as const, 'dark' as const, 'system' as const),
        fc.boolean(),
        (theme, sidebarOpen) => {
          // Set UI state
          useUIStore.getState().setTheme(theme);
          useUIStore.setState({ sidebarOpen });

          // Get what was persisted to localStorage
          const persisted = localStorage.getItem('ui-storage');
          expect(persisted).not.toBeNull();

          const parsed = JSON.parse(persisted as string);

          // Verify persisted data matches (only partialize fields: theme, sidebarOpen)
          expect(parsed.state.theme).toBe(theme);
          expect(parsed.state.sidebarOpen).toBe(sidebarOpen);

          // modalOpen should NOT be persisted (not in partialize)
          expect(parsed.state.modalOpen).toBeUndefined();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('auth store: hydration from cookies restores persisted state', () => {
    fc.assert(
      fc.property(userArbitrary, tokenArbitrary, (userData, token) => {
        const user = createUser(userData);

        // Manually set localStorage with persisted format
        const persistedState = {
          state: {
            user,
            accessToken: token,
            refreshToken: token,
            isAuthenticated: true,
          },
          version: 0,
        };
        Cookies.set('auth-storage', JSON.stringify(persistedState));

        // Trigger rehydration by calling persist's rehydrate
        useAuthStore.persist.rehydrate();

        const state = useAuthStore.getState();

        // Verify hydrated state matches
        expect(state.user?.id).toBe(user.id);
        expect(state.user?.email).toBe(user.email);
        expect(state.accessToken).toBe(token);

        return state.user?.id === user.id && state.accessToken === token;
      }),
      { numRuns: 100 }
    );
  });

  it('ui store: hydration from localStorage restores persisted state', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light' as const, 'dark' as const, 'system' as const),
        fc.boolean(),
        (theme, sidebarOpen) => {
          // Manually set localStorage with persisted format
          const persistedState = {
            state: { theme, sidebarOpen },
            version: 0,
          };
          localStorage.setItem('ui-storage', JSON.stringify(persistedState));

          // Trigger rehydration
          useUIStore.persist.rehydrate();

          const state = useUIStore.getState();

          // Verify hydrated state matches
          expect(state.theme).toBe(theme);
          expect(state.sidebarOpen).toBe(sidebarOpen);

          return state.theme === theme && state.sidebarOpen === sidebarOpen;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('auth store: serialization round-trip preserves data structure', () => {
    fc.assert(
      fc.property(userArbitrary, tokenArbitrary, (userData, token) => {
        const user = createUser(userData);

        // Test serialization format used by persist
        const stateToSerialize = {
          user,
          accessToken: token,
          refreshToken: token,
        };
        const serialized = JSON.stringify(stateToSerialize);
        const deserialized = JSON.parse(serialized);

        // Verify round-trip preserves all fields
        expect(deserialized.user.id).toBe(user.id);
        expect(deserialized.user.email).toBe(user.email);
        expect(deserialized.user.name).toBe(user.name);
        expect(deserialized.user.role).toEqual(user.role);
        expect(deserialized.user.locale).toBe(user.locale);
        expect(deserialized.accessToken).toBe(token);

        return deserialized.user.id === user.id && deserialized.accessToken === token;
      }),
      { numRuns: 100 }
    );
  });

  it('ui store: serialization round-trip preserves data structure', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light' as const, 'dark' as const, 'system' as const),
        fc.boolean(),
        (theme, sidebarOpen) => {
          // Test serialization format used by persist
          const stateToSerialize = { theme, sidebarOpen };
          const serialized = JSON.stringify(stateToSerialize);
          const deserialized = JSON.parse(serialized);

          // Verify round-trip preserves all fields
          expect(deserialized.theme).toBe(theme);
          expect(deserialized.sidebarOpen).toBe(sidebarOpen);

          return deserialized.theme === theme && deserialized.sidebarOpen === sidebarOpen;
        }
      ),
      { numRuns: 100 }
    );
  });
});
