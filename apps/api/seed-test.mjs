if (process.env.SUPABASE_TEST_PROJECT_NAME !== 'gestion-staff-test') {
  throw new Error(
    'Seed interrompu : SUPABASE_TEST_PROJECT_NAME doit être gestion-staff-test',
  );
}

await import('./seed.mjs');
