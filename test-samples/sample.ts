/**
 * Wano theme sample: TypeScript
 * Comments should stay quieter than code but remain readable.
 */

type UserId = string;

interface User {
  id: UserId;
  name: string;
  active: boolean;
  roles: string[];
}

const MAX_RETRIES = 3;
const greeting = `Hello, ${"Wano"}!`;

enum Status {
  Idle = 0,
  Loading = 1,
  Error = 2,
}

function fetchUser(id: UserId): Promise<User> {
  // Simulated network call
  return Promise.resolve({
    id,
    name: "Aiko",
    active: true,
    roles: ["editor", "viewer"],
  });
}

async function loadWithRetry(id: UserId): Promise<User | null> {
  let attempt = 0;
  while (attempt < MAX_RETRIES) {
    try {
      const user = await fetchUser(id);
      if (user.active && /editor|admin/.test(user.roles.join("|"))) {
        return user;
      }
      return null;
    } catch (err) {
      attempt += 1;
      console.error("Failed attempt", attempt, err);
    }
  }
  throw new Error(`Unable to load user ${id}`);
}

export class Session {
  constructor(private readonly user: User) {}

  get displayName(): string {
    return this.user.name.toUpperCase();
  }
}

export { Status, loadWithRetry };
