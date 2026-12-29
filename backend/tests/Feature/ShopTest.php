<?php

namespace Tests\Feature;

use App\Enums\InquiryStatus;
use App\Enums\OrderStatus;
use App\Enums\StockStatus;
use App\Filament\Pages\ShopSettings;
use App\Filament\Resources\Brands\Pages\ManageBrands;
use App\Filament\Resources\Categories\Pages\ManageCategories;
use App\Filament\Resources\Customers\Pages\ListCustomers;
use App\Filament\Resources\Inquiries\Pages\ListInquiries;
use App\Filament\Resources\Orders\Pages\EditOrder;
use App\Filament\Resources\Orders\Pages\ListOrders;
use App\Filament\Resources\Products\Pages\CreateProduct;
use App\Filament\Resources\Products\Pages\EditProduct;
use App\Filament\Resources\Products\Pages\ListProducts;
use App\Filament\Widgets\LatestInquiries;
use App\Filament\Widgets\LatestOrders;
use App\Filament\Widgets\SalesChart;
use App\Filament\Widgets\ShopStats;
use App\Mail\InquiryReceived;
use App\Mail\OrderPlaced;
use App\Mail\OrderUpdate;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Inquiry;
use App\Models\Order;
use App\Models\Product;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\ResetCustomerPassword;
use App\Support\PatientMySqlConnector;
use Database\Seeders\DatabaseSeeder;
use Filament\Actions\Testing\TestAction;
use Filament\Auth\Pages\Login;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Once;
use Illuminate\Support\Sleep;
use Illuminate\Support\Str;
use Livewire\Livewire;
use PDO;
use PDOException;
use Tests\TestCase;

class ShopTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutDefer();
        Http::preventStrayRequests();
        Http::fake();
        Mail::fake();
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);
        Setting::put('show_prices', '1');
    }

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->forceFill(['is_admin' => true])->save();

        return $user;
    }

    private function priced(): Product
    {
        return Product::whereNotNull('price')->firstOrFail();
    }

    private function orderFor(Product $product, array $change = []): array
    {
        return [
            'checkout_key' => (string) Str::uuid(), 'customer_name' => 'Ali Khan', 'phone' => '+92 300 1234567',
            'address' => 'House 1, Gulshan', 'city' => 'Karachi', 'payment_method' => 'cod',
            'expected_total' => $product->price * 2, 'items' => [['product_id' => $product->id, 'quantity' => 2]], ...$change,
        ];
    }

    public function test_catalogue_filters_search_and_price_sort(): void
    {
        $this->getJson('/api/v1/categories')->assertOk()->assertJsonCount(8, 'data');
        $this->getJson('/api/v1/products?search=hikvision+bullet')->assertOk()->assertJsonPath('data.0.brand.slug', 'hikvision');
        $this->assertSame(['hikvision'], $this->getJson('/api/v1/products?brand=hikvision')->collect('data')->pluck('brand.slug')->unique()->all());

        $prices = $this->getJson('/api/v1/products?sort=price_asc&per_page=48')->collect('data')->pluck('price');
        $known = $prices->filter()->values();
        $this->assertEquals($known->sort()->values(), $known);
        $this->assertNull($prices->last());

        $range = $this->getJson('/api/v1/products?min_price=5000&max_price=20000&per_page=48')->collect('data')->pluck('price');
        $this->assertNotEmpty($range);
        $this->assertTrue($range->every(fn ($p) => $p >= 5000 && $p <= 20000));

        $soldOut = Product::first();
        $soldOut->update(['stock_status' => 'out_of_stock']);
        $listed = $this->getJson('/api/v1/products?in_stock=1&per_page=48')->assertOk()->collect('data');
        $this->assertNotEmpty($listed);
        $this->assertNotContains($soldOut->id, $listed->pluck('id'));
    }

    public function test_the_range_is_added_once_and_never_overwrites_the_shop(): void
    {
        $before = Product::count();
        $lastId = Product::max('id');
        $total = count(json_decode(file_get_contents(database_path('seeders/data/range.json')), true)['products']);
        Product::first()->update(['sku' => 'ds-7616nxi-i2/s', 'name' => 'Edited by the owner']);

        $this->artisan('shop:add-range')->assertSuccessful();
        $this->assertSame($before + $total - 1, Product::count());
        $this->assertDatabaseHas('products', ['sku' => 'ds-7616nxi-i2/s', 'name' => 'Edited by the owner']);

        $this->artisan('shop:add-range')->assertSuccessful();
        $this->assertSame($before + $total - 1, Product::count());

        // The range has no agreed stock, so nothing in it may claim to be in stock.
        $this->assertSame(0, Product::whereJsonLength('images', 0)->where('stock_status', 'in_stock')->count());
        $slug = Product::where('stock_status', 'on_order')->value('slug');
        $this->getJson("/api/v1/products/{$slug}")->assertOk()->assertJsonPath('data.purchasable', false);
        $this->assertLessThanOrEqual($lastId, collect($this->getJson('/api/v1/products')->json('data'))->max('id'));
    }

    public function test_a_refused_database_connection_is_tried_again_after_a_wait(): void
    {
        Sleep::fake();
        $connector = new class extends PatientMySqlConnector
        {
            public ?PDO $pdo = null;

            public int $tries = 0;

            public int $refusals = 2;

            public string $error = 'SQLSTATE[HY000] [2002] Operation not permitted';

            protected function open($dsn, $username, #[\SensitiveParameter] $password, $options)
            {
                return ++$this->tries > $this->refusals ? $this->pdo : throw new PDOException($this->error);
            }
        };

        $connector->pdo = $this->createStub(PDO::class);

        $this->assertInstanceOf(PatientMySqlConnector::class, app('db.connector.mysql'));
        $this->assertInstanceOf(PDO::class, $connector->createConnection('', [], []));
        $this->assertSame(3, $connector->tries);
        Sleep::assertSleptTimes(2);

        // A wrong password is reported at once.
        [$connector->tries, $connector->error] = [0, 'SQLSTATE[HY000] [1045] Access denied'];
        $this->assertThrows(fn () => $connector->createConnection('', [], []), PDOException::class);
        $this->assertSame(1, $connector->tries);
        Sleep::assertSleptTimes(2);
    }

    public function test_photos_are_added_only_to_products_without_one(): void
    {
        [$bare, $done] = Product::take(2)->get();
        $bare->update(['images' => []]);
        $kept = $done->images;
        $folder = Storage::disk('public')->path('incoming');
        Storage::disk('public')->put("incoming/{$bare->slug}.webp", 'new photo');
        Storage::disk('public')->put("incoming/{$done->slug}.webp", 'other photo');

        $this->artisan('shop:add-photos', ['folder' => $folder])->assertSuccessful();

        $this->assertSame(["products/photos/{$bare->slug}.webp"], $bare->fresh()->images);
        Storage::disk('public')->assertExists($bare->fresh()->images[0]);
        $this->assertSame($kept, $done->fresh()->images);
    }

    public function test_hidden_products_and_categories_are_not_public(): void
    {
        $product = $this->priced();
        $product->update(['is_active' => false]);
        $this->getJson("/api/v1/products/{$product->slug}")->assertNotFound();

        $product->update(['is_active' => true]);
        $product->category->update(['is_active' => false]);
        $this->getJson("/api/v1/products/{$product->slug}")->assertNotFound();
    }

    public function test_description_html_is_cleaned(): void
    {
        $product = $this->priced();
        $product->update(['description' => '<p>Good</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>']);
        $html = $this->getJson("/api/v1/products/{$product->slug}")->json('data.description');
        $this->assertStringContainsString('Good', $html);
        $this->assertStringNotContainsString('script', $html);
    }

    public function test_guest_order_is_stored_once_and_emailed(): void
    {
        $product = $this->priced();
        $payload = $this->orderFor($product);
        $token = $this->postJson('/api/v1/orders', $payload)->assertCreated()->assertJsonPath('data.total', $product->price * 2)->json('data.token');
        $this->postJson('/api/v1/orders', $payload)->assertOk()->assertJsonPath('data.token', $token);

        $order = Order::sole();
        $this->assertSame('03001234567', $order->phone);
        $this->assertSame(2, $order->items->sole()->quantity);
        Mail::assertSent(OrderPlaced::class, 1);
        Mail::assertSent(OrderPlaced::class, fn ($mail) => $mail->hasTo('hasanansarisolution@gmail.com') && str_contains($mail->render(), $order->number));
        $this->getJson("/api/v1/orders/{$token}")->assertOk()->assertJsonMissingPath('data.admin_note');
    }

    public function test_order_is_refused_when_price_or_stock_changed(): void
    {
        $product = $this->priced();
        $payload = $this->orderFor($product);
        $product->update(['price' => $product->price + 100]);
        $this->postJson('/api/v1/orders', $payload)->assertJsonValidationErrorFor('expected_total');

        $product->update(['stock_status' => 'out_of_stock']);
        $this->postJson('/api/v1/orders', $payload)->assertJsonValidationErrorFor('items');
        $this->assertSame(0, Order::count());
    }

    public function test_products_without_price_cannot_be_ordered(): void
    {
        $product = Product::whereNull('price')->firstOrFail();
        $this->postJson('/api/v1/orders', $this->orderFor($product, ['expected_total' => 0]))->assertJsonValidationErrorFor('items');
    }

    public function test_bank_details_only_show_on_bank_transfer_orders(): void
    {
        Setting::put('bank_details', 'Test Bank 123');
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced()))->assertJsonMissingPath('data.bank_details');
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced(), ['payment_method' => 'bank_transfer']))->assertJsonPath('data.bank_details', 'Test Bank 123');
    }

    public function test_customer_registers_logs_in_by_phone_and_sees_only_own_orders(): void
    {
        $token = $this->postJson('/api/v1/auth/register', [
            'name' => 'Sara', 'email' => 'sara@example.test', 'phone' => '0300-1112233',
            'password' => 'long-password', 'password_confirmation' => 'long-password', 'is_admin' => true,
        ])->assertCreated()->json('token');
        $this->assertFalse(User::firstWhere('email', 'sara@example.test')->is_admin);
        $this->postJson('/api/v1/auth/login', ['login' => '+923001112233', 'password' => 'long-password'])->assertOk();
        $this->postJson('/api/v1/auth/login', ['login' => '03001112233', 'password' => 'wrong'])->assertUnprocessable();

        $this->postJson('/api/v1/orders', $this->orderFor($this->priced()));
        $this->withToken($token)->postJson('/api/v1/orders', $this->orderFor($this->priced()))->assertCreated();
        $this->withToken($token)->getJson('/api/v1/auth/orders')->assertOk()->assertJsonCount(1, 'data');
        $this->withToken($token)->putJson('/api/v1/auth/me', ['name' => 'Sara K', 'phone' => '03001112233', 'city' => 'Karachi'])->assertJsonPath('data.city', 'Karachi');
    }

    public function test_customer_area_needs_login(): void
    {
        $this->getJson('/api/v1/auth/orders')->assertUnauthorized();
        $this->get('/api/v1/auth/orders')->assertUnauthorized();
    }

    public function test_password_reset_works_for_customers_only(): void
    {
        Notification::fake();
        $customer = User::factory()->create();
        $admin = $this->admin();
        $this->postJson('/api/v1/auth/forgot-password', ['email' => $admin->email])->assertOk();
        $this->postJson('/api/v1/auth/forgot-password', ['email' => $customer->email])->assertOk();
        Notification::assertNotSentTo($admin, ResetCustomerPassword::class);

        $url = '';
        Notification::assertSentTo($customer, ResetCustomerPassword::class, function ($n) use ($customer, &$url) {
            $url = $n->toMail($customer)->actionUrl;

            return true;
        });
        parse_str(parse_url($url, PHP_URL_QUERY), $query);
        $this->postJson('/api/v1/auth/reset-password', [...$query, 'password' => 'brand-new-pass', 'password_confirmation' => 'brand-new-pass'])->assertOk();
        $this->postJson('/api/v1/auth/login', ['login' => $customer->email, 'password' => 'brand-new-pass'])->assertOk();
    }

    public function test_inquiry_is_stored_and_emailed_and_bots_are_ignored(): void
    {
        $data = ['name' => 'Ali', 'phone' => '03001234567', 'message' => 'Need 4 cameras', 'area' => 'Clifton'];
        $this->postJson('/api/v1/inquiries', $data)->assertCreated();
        $this->postJson('/api/v1/inquiries', [...$data, 'website' => 'http://spam.test'])->assertCreated();
        $this->postJson('/api/v1/inquiries', [...$data, 'phone' => '12'])->assertJsonValidationErrorFor('phone');
        $this->assertSame(1, Inquiry::count());
        Mail::assertSent(InquiryReceived::class, fn ($m) => $m->hasTo('hasanansarisolution@gmail.com') && str_contains($m->render(), 'Need 4 cameras'));
    }

    public function test_login_tries_are_limited(): void
    {
        foreach (range(1, 6) as $_) {
            $this->postJson('/api/v1/auth/login', ['login' => 'a@b.test', 'password' => 'x'])->assertUnprocessable();
        }
        $this->postJson('/api/v1/auth/login', ['login' => 'a@b.test', 'password' => 'x'])->assertTooManyRequests();
    }

    public function test_only_admin_can_open_the_panel(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/register')->assertNotFound();
        $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
        $admin = $this->admin();
        $this->actingAs($admin)->get('/admin')->assertOk();
        $this->postJson('/api/v1/auth/login', ['login' => $admin->email, 'password' => 'password'])->assertUnprocessable();
    }

    public function test_admin_adds_edits_reprices_and_deletes_a_product(): void
    {
        $this->actingAs($this->admin());
        config(['app.revalidate_secret' => 'secret']);

        Livewire::test(CreateProduct::class)->fillForm([
            'name' => 'Test Camera', 'category_id' => Category::first()->id, 'price' => 5000, 'stock_status' => 'in_stock',
            'images' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.png')],
            'specifications' => ['Resolution' => '2MP'], 'description' => '<p>Hello</p>',
        ])->call('create')->assertHasNoFormErrors();

        $product = Product::firstWhere('slug', 'test-camera');
        $this->assertCount(2, $product->images);
        Http::assertSent(fn ($r) => str_ends_with($r->url(), '/api/revalidate') && $r->hasHeader('Authorization', 'Bearer secret'));

        Livewire::test(EditProduct::class, ['record' => $product->id])->fillForm(['name' => 'Better Camera'])->call('save')->assertHasNoFormErrors();
        $this->assertSame(['Better Camera', 'test-camera'], [$product->refresh()->name, $product->slug]);

        Livewire::test(ListProducts::class)->assertOk()->call('updateTableColumnState', 'price', (string) $product->id, '6500');
        $this->assertSame(6500, $product->refresh()->price);
        Livewire::test(ListProducts::class)->call('updateTableColumnState', 'price', (string) $product->id, '-5');
        $this->assertSame(6500, $product->refresh()->price);
        Livewire::test(ListProducts::class)->call('updateTableColumnState', 'price', (string) $product->id, '');
        $this->assertNull($product->refresh()->price);

        Livewire::test(ListProducts::class)->callAction(TestAction::make('delete')->table($product));
        $this->assertModelMissing($product);
    }

    public function test_category_with_products_cannot_be_deleted(): void
    {
        $this->actingAs($this->admin());
        $full = Category::first();
        $empty = Category::create(['name' => 'Empty']);
        Livewire::test(ManageCategories::class)->callAction(TestAction::make('delete')->table($full))->assertNotified('This category still has products');
        Livewire::test(ManageCategories::class)->callAction(TestAction::make('delete')->table($empty));
        $this->assertModelExists($full);
        $this->assertModelMissing($empty);
    }

    public function test_admin_updates_order_status_and_reads_inquiries(): void
    {
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced()));
        $order = Order::sole();
        Inquiry::create(['name' => 'Ali', 'phone' => '03001234567', 'message' => 'Hi']);
        $this->actingAs($this->admin());

        Livewire::test(ListOrders::class)->assertSee($order->number)->call('updateTableColumnState', 'status', (string) $order->id, 'confirmed');
        $this->assertSame(OrderStatus::Confirmed, $order->refresh()->status);
        Livewire::test(EditOrder::class, ['record' => $order->id])->assertSee('Ali Khan')->fillForm(['status' => 'dispatched'])->call('save')->assertHasNoFormErrors();
        $this->assertSame(OrderStatus::Dispatched, $order->refresh()->status);

        Livewire::test(ListInquiries::class)->assertSee('Ali')->mountAction(TestAction::make('view')->table(Inquiry::sole()))->assertOk();
        Livewire::test(ManageBrands::class)->assertSee('Hikvision');
        Livewire::test(ShopSettings::class)->fillForm(['bank_details' => 'Meezan'])->call('save')->assertNotified();
        $this->assertSame('Meezan', Setting::get('bank_details'));
        Livewire::test(ShopStats::class)->assertSee('Orders to confirm')->assertSee('New inquiries');
    }

    public function test_malformed_input_gets_a_clear_answer_instead_of_a_server_error(): void
    {
        $this->getJson('/api/v1/filters?category[]=a')->assertJsonValidationErrorFor('category');

        $customer = ['name' => 'Sara', 'email' => 'sara@example.test', 'phone' => '03001112233'];
        foreach (["abc\0defghi", str_repeat('x', 73)] as $password) {
            $this->postJson('/api/v1/auth/register', [...$customer, 'password' => $password, 'password_confirmation' => $password])
                ->assertJsonValidationErrorFor('password');
        }
        $this->assertDatabaseMissing('users', ['email' => 'sara@example.test']);
    }

    public function test_registering_twice_at_the_same_moment_makes_one_account(): void
    {
        $data = [
            'name' => 'Sara', 'email' => 'sara@example.test', 'phone' => '03001112233',
            'password' => 'long-password', 'password_confirmation' => 'long-password',
        ];
        // The other request saves its account after this one has passed validation.
        User::creating(function (User $user) {
            if (User::doesntExist()) {
                User::withoutEvents(fn () => User::factory()->create(['email' => $user->email]));
            }
        });

        $this->postJson('/api/v1/auth/register', $data)->assertJsonValidationErrorFor('email');
        $this->assertSame(1, User::count());
    }

    public function test_order_ignores_values_only_the_shop_may_set(): void
    {
        $product = $this->priced();
        $other = User::factory()->create();
        $this->postJson('/api/v1/orders', $this->orderFor($product, [
            'user_id' => $other->id, 'status' => 'completed', 'total' => 1, 'admin_note' => 'free', 'customer_note' => '<b>Hi</b>',
        ]))->assertCreated();

        $order = Order::sole();
        $this->assertSame([null, OrderStatus::Pending, $product->price * 2, null], [$order->user_id, $order->status, $order->total, $order->admin_note]);
        $this->assertStringNotContainsString('<b>Hi</b>', (new OrderPlaced($order))->render());

        foreach ([0, -5, 100] as $quantity) {
            $this->postJson('/api/v1/orders', $this->orderFor($product, ['items' => [['product_id' => $product->id, 'quantity' => $quantity]]]))
                ->assertJsonValidationErrorFor('items.0.quantity');
        }
    }

    public function test_status_set_by_admin_reaches_the_customer_and_the_private_note_does_not(): void
    {
        $product = $this->priced();
        $token = $this->postJson('/api/v1/orders', $this->orderFor($product))->json('data.token');
        $this->actingAs($this->admin());

        Livewire::test(EditOrder::class, ['record' => Order::sole()->id])
            ->fillForm(['status' => 'confirmed', 'admin_note' => 'Call after 5'])->call('save')->assertHasNoFormErrors();
        $this->getJson("/api/v1/orders/{$token}")->assertJsonPath('data.status', 'confirmed')->assertDontSee('Call after 5');
        $this->assertSame('Call after 5', Order::sole()->admin_note);

        $name = $product->name;
        $product->delete();
        $this->getJson("/api/v1/orders/{$token}")->assertOk()->assertJsonPath('data.items.0.name', $name);
    }

    public function test_admin_login_form_accepts_only_the_admin(): void
    {
        $admin = $this->admin();
        $login = fn (string $email, string $password) => Livewire::test(Login::class)
            ->fillForm(['email' => $email, 'password' => $password])->call('authenticate');

        $login($admin->email, 'wrong')->assertHasFormErrors(['email']);
        $login(User::factory()->create()->email, 'password')->assertHasFormErrors(['email']);
        $this->assertGuest();
        $login($admin->email, 'password')->assertHasNoFormErrors();
        $this->assertAuthenticatedAs($admin);
    }

    public function test_admin_hides_shows_and_deletes_many_products(): void
    {
        $this->actingAs($this->admin());
        $products = Product::limit(2)->get();
        $visible = fn () => Product::whereKey($products->modelKeys())->where('is_active', true)->count();

        Livewire::test(ListProducts::class)->selectTableRecords($products->modelKeys())->callAction(TestAction::make('hide')->table()->bulk());
        $this->assertSame(0, $visible());
        Livewire::test(ListProducts::class)->selectTableRecords($products->modelKeys())->callAction(TestAction::make('show')->table()->bulk());
        $this->assertSame(2, $visible());
        Livewire::test(ListProducts::class)->selectTableRecords($products->modelKeys())->callAction(TestAction::make('delete')->table()->bulk());
        $products->each(fn (Product $product) => $this->assertModelMissing($product));
    }

    public function test_product_form_refuses_bad_values(): void
    {
        $this->actingAs($this->admin());
        $sku = Product::whereNotNull('sku')->value('sku');

        Livewire::test(CreateProduct::class)->fillForm([
            'name' => '', 'category_id' => null, 'price' => -1, 'sku' => $sku,
            'images' => [UploadedFile::fake()->create('shell.php', 5, 'application/x-php')],
        ])->call('create')->assertHasFormErrors(['name', 'category_id', 'price', 'sku', 'images']);
    }

    public function test_admin_manages_categories_brands_and_inquiries(): void
    {
        $this->actingAs($this->admin());

        Livewire::test(ManageCategories::class)->callAction('create', ['name' => 'Solar', 'icon' => 'shield'])->assertHasNoFormErrors();
        $this->assertSame('solar', $this->getJson('/api/v1/categories')->json('data.8.slug'));
        $category = Category::firstWhere('slug', 'solar');
        Livewire::test(ManageCategories::class)->call('updateTableColumnState', 'is_active', (string) $category->id, false);
        $this->getJson('/api/v1/categories')->assertJsonCount(8, 'data');

        Livewire::test(ManageBrands::class)->callAction('create', ['name' => 'Hikvision'])->assertHasFormErrors(['name']);
        Livewire::test(ManageBrands::class)->callAction('create', ['name' => 'Ezviz'])->assertHasNoFormErrors();
        $brand = Brand::firstWhere('slug', 'hikvision');
        $product = $brand->products()->firstOrFail();
        Livewire::test(ManageBrands::class)->callAction(TestAction::make('delete')->table($brand));
        $this->assertModelExists($product);
        $this->assertNull($product->refresh()->brand_id);

        $inquiry = Inquiry::create(['name' => 'Ali', 'phone' => '03001234567', 'message' => 'Hi']);
        Livewire::test(ListInquiries::class)->call('updateTableColumnState', 'status', (string) $inquiry->id, 'quoted');
        $this->assertSame(InquiryStatus::Quoted, $inquiry->refresh()->status);
        Livewire::test(ListInquiries::class)->callAction(TestAction::make('delete')->table($inquiry));
        $this->assertModelMissing($inquiry);
    }

    public function test_admin_finds_orders_by_number_phone_and_status(): void
    {
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced()));
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced(), ['phone' => '03110000000', 'payment_method' => 'quote']));
        [$first, $second] = Order::orderBy('id')->get()->all();
        $this->actingAs($this->admin());

        foreach ([$first->number, '03001234567'] as $term) {
            Livewire::test(ListOrders::class)->searchTable($term)->assertCanSeeTableRecords([$first])->assertCanNotSeeTableRecords([$second]);
        }
        Livewire::test(ListOrders::class)->filterTable('payment_method', 'quote')->assertCanSeeTableRecords([$second])->assertCanNotSeeTableRecords([$first]);
        Livewire::test(ListOrders::class)->filterTable('status', 'completed')->assertCanNotSeeTableRecords([$first, $second]);
    }

    public function test_admin_command_never_turns_a_customer_into_an_admin(): void
    {
        $customer = User::factory()->create();
        $this->artisan('admin:create', ['--name' => 'X', '--email' => $customer->email, '--password' => 'long-password'])->assertFailed();
        $this->assertFalse($customer->refresh()->is_admin);
        $this->artisan('admin:create', ['--name' => 'X', '--email' => 'owner@example.test', '--password' => 'short'])->assertFailed();
        $this->artisan('admin:create', ['--name' => 'X', '--email' => 'owner@example.test', '--password' => 'long-password'])->assertSuccessful();
        $this->assertTrue(User::firstWhere('email', 'owner@example.test')->is_admin);
    }

    public function test_customer_is_emailed_about_the_order_and_each_new_status(): void
    {
        Setting::put('bank_details', 'Test Bank 123');
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced(), ['email' => 'ali@example.test', 'payment_method' => 'bank_transfer', 'customer_name' => '<b>Ali</b>']))->assertCreated();
        $order = Order::sole();
        Mail::assertSent(OrderUpdate::class, fn ($m) => $m->hasTo('ali@example.test') && $m->hasSubject("We received your order: {$order->number}")
            && str_contains($m->render(), 'Test Bank 123') && str_contains($m->render(), $order->public_token) && ! str_contains($m->render(), '<b>Ali</b>'));

        $this->actingAs($this->admin());
        Livewire::test(ListOrders::class)->call('updateTableColumnState', 'status', (string) $order->id, 'dispatched');
        Mail::assertSent(OrderUpdate::class, fn ($m) => $m->hasSubject("Your order is on its way: {$order->number}"));
        Livewire::test(EditOrder::class, ['record' => $order->id])->fillForm(['admin_note' => 'Paid'])->call('save');
        Mail::assertSent(OrderUpdate::class, 2);
    }

    public function test_order_email_uses_the_account_address_and_is_skipped_without_one(): void
    {
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced()))->assertCreated();
        Mail::assertNotSent(OrderUpdate::class);

        $customer = User::factory()->create();
        $this->withToken($customer->createToken('t')->plainTextToken)->postJson('/api/v1/orders', $this->orderFor($this->priced()))->assertCreated();
        Mail::assertSent(OrderUpdate::class, fn ($m) => $m->hasTo($customer->email));
    }

    public function test_invoice_opens_for_the_admin_only(): void
    {
        $this->postJson('/api/v1/orders', $this->orderFor($this->priced(), ['customer_name' => '<i>Ali</i>']));
        $order = Order::sole();
        $url = route('filament.admin.invoice', $order);

        $this->get($url)->assertRedirect('/admin/login');
        $this->actingAs(User::factory()->create())->get($url)->assertForbidden();
        $this->actingAs($this->admin())->get($url)->assertOk()
            ->assertSee($order->number)->assertSee('Rs. '.number_format($order->total))->assertDontSee('<i>Ali</i>', false);
    }

    public function test_admin_sees_customers_and_deleting_one_keeps_the_orders(): void
    {
        $admin = $this->admin();
        $customer = User::factory()->create();
        $token = $customer->createToken('t')->plainTextToken;
        $this->withToken($token)->postJson('/api/v1/orders', $this->orderFor($this->priced()))->assertCreated();
        $order = Order::sole();
        $order->update(['status' => 'completed']);
        $this->actingAs($admin);

        Livewire::test(ListCustomers::class)->assertCanSeeTableRecords([$customer])->assertCanNotSeeTableRecords([$admin])
            ->assertTableColumnFormattedStateSet('orders_sum_total', 'Rs. '.number_format($order->total), $customer)
            ->mountAction(TestAction::make('view')->table($customer))->assertMountedActionModalSee([$customer->email, $order->number]);
        Livewire::test(ListCustomers::class)->callAction(TestAction::make('delete')->table($customer));

        $this->assertModelMissing($customer);
        $this->assertNull($order->refresh()->user_id);
        $this->assertDatabaseEmpty('personal_access_tokens');
    }

    public function test_dashboard_shows_sales_without_cancelled_orders_and_quotes(): void
    {
        $product = $this->priced();
        $this->postJson('/api/v1/orders', $this->orderFor($product));
        $this->postJson('/api/v1/orders', $this->orderFor($product, ['payment_method' => 'quote']));
        $this->postJson('/api/v1/orders', $this->orderFor($product));
        Order::latest('id')->first()->update(['status' => 'cancelled']);
        $this->actingAs($this->admin());

        $this->assertSame($product->price * 2, (int) Order::sales()->sum('total'));
        $data = (new \ReflectionMethod(SalesChart::class, 'getData'))->invoke(new SalesChart)['datasets'][0]['data'];
        $this->assertCount(30, $data);
        $this->assertSame([$product->price * 2, $product->price * 2], [end($data), array_sum($data)]);
        Livewire::test(LatestOrders::class)->assertCountTableRecords(3);
        $this->get('/admin')->assertOk();
    }

    public function test_prices_are_hidden_until_the_owner_switches_them_on(): void
    {
        $product = $this->priced();
        Setting::query()->where('key', 'show_prices')->delete();
        Once::flush();

        foreach (['products?per_page=48', "products/{$product->slug}/related", 'products?featured=1'] as $path) {
            $this->assertSame([null], $this->getJson("/api/v1/$path")->assertOk()->collect('data')->pluck('price')->unique()->values()->all());
        }
        $this->getJson("/api/v1/products/{$product->slug}")->assertJsonPath('data.price', null)->assertJsonPath('data.purchasable', false);
        $this->postJson('/api/v1/cart', ['ids' => [$product->id]])->assertJsonPath('data.0.price', null);
        $this->getJson('/api/v1/filters')->assertJsonPath('data.max_price', 0)->assertJsonPath('data.prices', false);

        $order = $this->getJson('/api/v1/products?per_page=48')->collect('data')->pluck('id')->all();
        foreach (['sort=price_asc', 'sort=price_desc', 'min_price=1', 'max_price=2'] as $query) {
            $this->assertSame($order, $this->getJson("/api/v1/products?per_page=48&$query")->collect('data')->pluck('id')->all());
        }
        $this->postJson('/api/v1/orders', $this->orderFor($product))->assertUnprocessable()->assertJsonValidationErrors('items');

        $this->actingAs($this->admin());
        Livewire::test(ShopSettings::class)->assertFormSet(['show_prices' => false])->fillForm(['show_prices' => true])->call('save')->assertNotified();
        $this->getJson("/api/v1/products/{$product->slug}")->assertJsonPath('data.price', $product->price)->assertJsonPath('data.purchasable', true);
        $this->getJson('/api/v1/filters')->assertJsonPath('data.prices', true);
    }

    public function test_the_setup_link_creates_the_first_admin_only_once(): void
    {
        User::where('is_admin', true)->delete();
        Artisan::call('admin:link', ['email' => 'owner@example.test']);
        $link = trim(Artisan::output());
        $form = ['password' => 'owner-password', 'password_confirmation' => 'owner-password'];

        $this->get('/setup/wrong-token')->assertNotFound();
        $this->post($link.'x', $form)->assertNotFound();
        $this->get($link)->assertOk()->assertSee('owner@example.test');
        $this->post($link, ['password' => 'short', 'password_confirmation' => 'short'])->assertSessionHasErrors('password');
        $this->assertSame(0, User::where('is_admin', true)->count());

        $this->post($link, $form)->assertRedirect('/admin/login');
        $this->assertTrue(Hash::check('owner-password', User::firstWhere('email', 'owner@example.test')->password));
        $this->get($link)->assertNotFound();
        $this->post($link, $form)->assertNotFound();
        $this->artisan('admin:link', ['email' => 'second@example.test'])->assertFailed();
    }

    public function test_the_setup_link_expires(): void
    {
        User::where('is_admin', true)->delete();
        Artisan::call('admin:link', ['email' => 'owner@example.test']);
        $link = trim(Artisan::output());

        $this->travel(25)->hours();
        $this->get($link)->assertNotFound();
    }

    public function test_admin_adds_and_follows_up_an_inquiry(): void
    {
        $this->actingAs($this->admin());
        $caller = ['name' => 'Bilal', 'phone' => '+92 300 1234567', 'message' => 'Four cameras', 'status' => 'new'];

        Livewire::test(ListInquiries::class)->callAction('create', [...$caller, 'phone' => '12'])->assertHasFormErrors(['phone']);
        Livewire::test(ListInquiries::class)->callAction('create', $caller)->assertHasNoFormErrors();
        $inquiry = Inquiry::sole();
        $this->assertSame('03001234567', $inquiry->phone);

        Livewire::test(ListInquiries::class)
            ->assertActionHasUrl(TestAction::make('whatsapp')->table($inquiry), 'https://wa.me/923001234567?text='.rawurlencode('Assalam o Alaikum Bilal, this is HAS Security about your inquiry.'))
            ->callAction(TestAction::make('edit')->table($inquiry), ['status' => 'quoted', 'follow_up_on' => today()->toDateString(), 'admin_note' => 'Gave Rs. 60,000'])
            ->assertHasNoFormErrors();
        $this->assertSame('Gave Rs. 60,000', $inquiry->refresh()->admin_note);
        $this->assertTrue($inquiry->isDue());
    }

    public function test_dashboard_lists_new_and_due_inquiries_only(): void
    {
        $add = fn (string $status, ?string $day) => Inquiry::create(['name' => 'Ali', 'phone' => '03001234567', 'message' => 'Hi', 'status' => $status, 'follow_up_on' => $day]);
        $shown = [$add('new', null), $add('contacted', today()->subDay()->toDateString()), $add('quoted', today()->toDateString())];
        $hidden = [$add('contacted', null), $add('quoted', today()->addDay()->toDateString()), $add('won', today()->toDateString()), $add('lost', today()->subDay()->toDateString())];
        $this->actingAs($this->admin());

        Livewire::test(LatestInquiries::class)->assertCanSeeTableRecords($shown)->assertCanNotSeeTableRecords($hidden);
        Livewire::test(ListInquiries::class)->filterTable('due')->assertCountTableRecords(2);
        $this->assertSame(2, Inquiry::due()->count());
    }

    public function test_dashboard_shows_orders_only_while_prices_are_shown(): void
    {
        $this->assertTrue(SalesChart::canView() && LatestOrders::canView());
        Setting::put('show_prices', '0');
        $this->assertFalse(SalesChart::canView() || LatestOrders::canView());
        $this->actingAs($this->admin());
        Livewire::test(ShopStats::class)->assertSee('Call back due')->assertSee('Inquiries this month')->assertDontSee('Orders to confirm');
        $this->get('/admin')->assertOk();
    }

    public function test_excel_files_hold_the_filtered_list_and_no_formulas(): void
    {
        $this->actingAs($this->admin());
        Inquiry::create(['name' => '=HYPERLINK("http://bad.test")', 'phone' => '03001234567', 'message' => 'سلام']);
        Inquiry::create(['name' => 'Closed', 'phone' => '03007654321', 'message' => 'Hi', 'status' => 'lost']);
        $file = fn ($test) => base64_decode($test->effects['download']['content']);

        $inquiries = $file(Livewire::test(ListInquiries::class)->filterTable('status', ['new'])->callAction('export')->assertFileDownloaded());
        $this->assertStringContainsString("'=HYPERLINK", $inquiries);
        $this->assertStringContainsString('0300-1234567', $inquiries);
        $this->assertStringContainsString('سلام', $inquiries);
        $this->assertStringNotContainsString('Closed', $inquiries);

        $products = $file(Livewire::test(ListProducts::class)->callAction('export')->assertFileDownloaded());
        $this->assertSame(Product::count() + 1, substr_count($products, "\n"));
    }

    public function test_admin_changes_stock_and_category_of_many_products(): void
    {
        $this->actingAs($this->admin());
        $products = Product::limit(2)->get();
        $category = Category::whereNotIn('id', $products->pluck('category_id'))->firstOrFail();

        Livewire::test(ListProducts::class)->selectTableRecords($products->modelKeys())->callAction(TestAction::make('stock')->table()->bulk(), ['stock_status' => 'on_order']);
        Livewire::test(ListProducts::class)->selectTableRecords($products->modelKeys())->callAction(TestAction::make('category')->table()->bulk(), ['category_id' => $category->id]);

        $products->each(function (Product $product) use ($category) {
            $this->assertSame(StockStatus::OnOrder, $product->refresh()->stock_status);
            $this->assertSame($category->id, $product->category_id);
        });
    }
}
