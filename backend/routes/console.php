<?php

use Illuminate\Support\Facades\Schedule;

// Old logins and used password links are of no use to anyone.
Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::command('auth:clear-resets')->daily();
