<?php

namespace App\Http\Middleware;

use App\Models\User;

use Closure;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class PentraSession
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->cookie('pentra_session');

        // التحقق من وجود رمز الجلسة
        if (
            !is_string($token) ||
            !preg_match('/^[a-f0-9]{64}$/D', $token)
        ) {

            return response()->json([
                'message' => 'يجب تسجيل الدخول أولاً.'
            ], 401);
        }

        $tokenHash = hash('sha256', $token);

        // البحث عن جلسة غير ملغاة
        $session = DB::table('user_sessions')
            ->where('session_identifier_hash', $tokenHash)
            ->whereNull('revoked_at')
            ->first();

        if (!$session) {

            return response()->json([
                'message' => 'الجلسة غير صالحة.'
            ], 401);
        }

        $user = User::find($session->user_id);

        // التحقق من انتهاء الجلسة
        $expired =
            Carbon::parse($session->created_at)
                ->lte(now()->subDays(30))

            ||

            Carbon::parse($session->last_activity_at)
                ->lte(now()->subDays(7));

        // التحقق من الجلسة والحساب
        if (
            $expired ||
            !$user ||
            $user->role !== 'learner' ||
            $user->account_status !== 'active' ||
            !$user->hasVerifiedEmail() ||
            $user->closed_at !== null
        ) {

            DB::table('user_sessions')
                ->where('id', $session->id)
                ->update([
                    'revoked_at' => now()
                ]);

            return response()->json([
                'message' => 'انتهت الجلسة، يرجى تسجيل الدخول مجدداً.'
            ], 401);
        }

        // تحديث آخر نشاط
        DB::table('user_sessions')
            ->where('id', $session->id)
            ->update([
                'last_activity_at' => now()
            ]);

        // تمرير بيانات المستخدم إلى Controller
        $request->attributes->set('pentra_user', $user);

        $request->attributes->set(
            'pentra_session_id',
            $session->id
        );

        $response = $next($request);

        $response->headers->set(
            'Cache-Control',
            'no-store'
        );

        return $response;
    }
}