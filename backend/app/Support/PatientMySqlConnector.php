<?php

namespace App\Support;

use Illuminate\Database\Connectors\MySqlConnector;
use Illuminate\Support\Sleep;
use PDOException;

/**
 * The shared hosting refuses new MySQL connections for a second or two after about twenty in a row
 * ("Operation not permitted"). Waiting briefly lets a busy moment pass without an error page.
 */
class PatientMySqlConnector extends MySqlConnector
{
    private const array WAITS_MS = [300, 700, 1200, 2000];

    protected function createPdoConnection($dsn, $username, #[\SensitiveParameter] $password, $options)
    {
        foreach (self::WAITS_MS as $wait) {
            try {
                return $this->open($dsn, $username, $password, $options);
            } catch (PDOException $e) {
                if (! str_contains($e->getMessage(), '[2002] Operation not permitted')) {
                    throw $e;
                }

                Sleep::for($wait + random_int(0, 200))->milliseconds();
            }
        }

        return $this->open($dsn, $username, $password, $options);
    }

    protected function open($dsn, $username, #[\SensitiveParameter] $password, $options)
    {
        return parent::createPdoConnection($dsn, $username, $password, $options);
    }
}
