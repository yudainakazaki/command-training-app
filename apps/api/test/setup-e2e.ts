// Ensure required env vars exist for the Nest app under test. The DB is not
// actually reachable in CI/e2e; PrismaService handles connection failure
// gracefully so liveness still responds.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??=
  'postgresql://user:pass@localhost:5432/command_dojo_test?schema=public';
