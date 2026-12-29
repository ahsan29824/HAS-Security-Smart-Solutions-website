<?php

namespace App\Support;

use Symfony\Component\HttpFoundation\StreamedResponse;

/** A list the owner can open in Excel. */
class Csv
{
    /**
     * @param  list<string>  $headings
     * @param  iterable<array<int, mixed>>  $rows
     */
    public static function download(string $name, array $headings, iterable $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($headings, $rows) {
            $file = fopen('php://output', 'w');
            // Excel needs this mark to read Urdu and other non-English letters.
            fwrite($file, "\xEF\xBB\xBF");
            fputcsv($file, $headings, escape: '');

            foreach ($rows as $row) {
                fputcsv($file, array_map(self::cell(...), $row), escape: '');
            }

            fclose($file);
        }, $name.'-'.today()->toDateString().'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** Text typed by a visitor must never run as a formula when the file is opened. */
    private static function cell(mixed $value): string
    {
        $value = (string) $value;

        return preg_match('/^\s*[=+\-@]/', $value) ? "'{$value}" : $value;
    }
}
