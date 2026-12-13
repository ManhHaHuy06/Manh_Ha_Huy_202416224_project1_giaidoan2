# F08 Research

- An advisory transaction lock covers ticket enqueue, allocation, transfer and close to serialize queue/load changes. Worker drains a bounded number of tickets, one transaction at a time. Worker locks candidate before ticket and rechecks ACTIVE/AVAILABLE.
- Existing staff_open_work SUPPORT entry measures unfinished work, remains through RESOLVED and is removed on customer close. Manager transfer rechecks target and updates assignment history and guard together. Lock old and new staff in stable ID order before locking ticket.
- Readiness uses account fields, with unavailable as the initial state because no readiness data exists for old accounts. Reset when account status or role changes. The trigger shares the D07 transaction and rolls back if lock is rejected. Worker retries after commits, avoiding a gate/account lock inversion.
- Least Workload compares load, oldest assignment time (NULL first), existing canonical staff identifier, then stable ID. FIFO uses timestamp and ID after serialization. Only owner is allowed to close. History supports F09 attribution.
