# Persistence

The run adapter reads and writes one versioned localStorage record with shape and compatibility checks. The provider starts fresh when a save cannot be loaded and keeps progress in memory if storage is unavailable.
