# Persistence (planned)

Implement one versioned localStorage save with try/catch around reading, parsing and writing. Check supported version and minimal fields; offer Start new run for corrupt or incompatible data. Keep playing in memory if storage is unavailable. No Zod save schema or migration system.
