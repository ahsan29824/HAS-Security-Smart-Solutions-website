<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inquiries', function (Blueprint $table) {
            $table->string('status', 20)->default('new')->after('message')->index();
            $table->date('follow_up_on')->nullable()->after('status')->index();
            $table->text('admin_note')->nullable()->after('follow_up_on');
        });

        DB::table('inquiries')->where('is_handled', true)->update(['status' => 'contacted']);

        Schema::table('inquiries', function (Blueprint $table) {
            $table->dropIndex(['is_handled']);
            $table->dropColumn('is_handled');
        });
    }

    public function down(): void
    {
        Schema::table('inquiries', fn (Blueprint $table) => $table->boolean('is_handled')->default(false)->index());

        DB::table('inquiries')->whereNot('status', 'new')->update(['is_handled' => true]);

        Schema::table('inquiries', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['follow_up_on']);
            $table->dropColumn(['status', 'follow_up_on', 'admin_note']);
        });
    }
};
