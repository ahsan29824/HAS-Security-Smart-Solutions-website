<?php

namespace App\Filament\Widgets;

use App\Models\Order;
use App\Models\Setting;
use Filament\Widgets\ChartWidget;

class SalesChart extends ChartWidget
{
    protected static ?int $sort = 3;

    protected int|string|array $columnSpan = 'full';

    protected ?string $heading = 'Orders in the last 30 days';

    protected ?string $description = 'Rupees per day, without cancelled orders and quotes';

    protected ?string $maxHeight = '260px';

    protected ?array $options = [
        'plugins' => ['legend' => ['display' => false]],
        'scales' => ['y' => ['beginAtZero' => true], 'x' => ['grid' => ['display' => false]]],
    ];

    /** Orders only come in while prices are shown. */
    public static function canView(): bool
    {
        return Setting::showsPrices();
    }

    protected function getType(): string
    {
        return 'bar';
    }

    protected function getData(): array
    {
        $start = today()->subDays(29);
        $totals = Order::sales()->where('created_at', '>=', $start)
            ->selectRaw('date(created_at) as day, sum(total) as total')->groupBy('day')->pluck('total', 'day');
        $days = collect(range(0, 29))->map(fn (int $day) => $start->copy()->addDays($day));

        return [
            'datasets' => [['label' => 'Rs.', 'data' => $days->map(fn ($day) => (int) ($totals[$day->toDateString()] ?? 0))->all(), 'borderRadius' => 4]],
            'labels' => $days->map(fn ($day) => $day->format('d M'))->all(),
        ];
    }
}
