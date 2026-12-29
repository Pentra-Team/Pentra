<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

class LoginController extends Controller
{
    private const COOKIE_NAME = 'pentra_session';

    private function allowedOrigin(Request $request): bool
    {
        $origin = $request->header('Origin');

        return !$origin || in_array(
            $origin,
            config('cors.allowed_origins', []),
            true
        );
    }

    private function secureCookie(): bool
    {
        return !app()->environment('local', 'testing');
    }

    public function login(LoginRequest $request)
    {
        if (!$this->allowedOrigin($request) || !$request->isJson()) {
            return response()->json([
                'message' => 'الطلب غير مسموح.'
            ], 403);
        }

        $data = $request->validated();

        $email = strtolower($data['email']);

        $key = 'login:' . hash(
            'sha256',
            $email . '|' . $request->ip()
        );

        // منع المحاولات المتكررة
        if (RateLimiter::tooManyAttempts($key, 5)) {

            return response()->json([
                'message' => 'محاولات كثيرة، يرجى المحاولة لاحقاً.',
                'retry_after' => RateLimiter::availableIn($key)
            ], 429);
        }

        // البحث عن المستخدم
        $user = User::where('email', $email)->first();

        // التحقق من كلمة المرور
        if (!$user) {

            Hash::make($data['password']);

            RateLimiter::hit($key, 60);

            return response()->json([
                'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
            ], 401);
        }

        if (!Hash::check($data['password'], $user->password)) {

            RateLimiter::hit($key, 60);

            return response()->json([
                'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
            ], 401);
        }

        RateLimiter::clear($key);

        // السماح للمتعلم فقط من هذه الصفحة
        if ($user->role !== 'learner') {

            return response()->json([
                'message' => 'هذه الصفحة مخصصة لحسابات المتعلمين.'
            ], 403);
        }

        // منع الحسابات المغلقة
        if ($user->closed_at !== null) {

            return response()->json([
                'message' => 'هذا الحساب مغلق.'
            ], 403);
        }

        // التحقق من البريد الإلكتروني
        if (!$user->hasVerifiedEmail()) {

            return response()->json([
                'message' => 'يجب تأكيد البريد الإلكتروني أولاً.',
                'verification_required' => true
            ], 403);
        }

        // التحقق من حالة الحساب
        if ($user->account_status !== 'active') {

            return response()->json([
                'message' => 'الحساب غير نشط.'
            ], 403);
        }

        // إنشاء رمز جلسة عشوائي
        $token = bin2hex(random_bytes(32));

        $tokenHash = hash('sha256', $token);

        $oldToken = $request->cookie(self::COOKIE_NAME);

        DB::transaction(function () use (
            $user,
            $tokenHash,
            $oldToken
        ) {

            // إلغاء الجلسة السابقة لهذا المتصفح
            if (
                is_string($oldToken) &&
                preg_match('/^[a-f0-9]{64}$/D', $oldToken)
            ) {
                DB::table('user_sessions')
                    ->where(
                        'session_identifier_hash',
                        hash('sha256', $oldToken)
                    )
                    ->whereNull('revoked_at')
                    ->update([
                        'revoked_at' => now()
                    ]);
            }

            // حفظ الجلسة الجديدة
            DB::table('user_sessions')->insert([
                'user_id' => $user->id,
                'session_identifier_hash' => $tokenHash,
                'created_at' => now(),
                'last_activity_at' => now(),
                'revoked_at' => null
            ]);
        });

        // مدة الاحتفاظ بالجلسة عند اختيار تذكرني
        $minutes = ($data['remember'] ?? false)
            ? 30 * 24 * 60
            : 0;

        return response()->json([
            'message' => 'تم تسجيل الدخول بنجاح.',

            'user' => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'email' => $user->email,
                'role' => $user->role
            ]

        ], 200)

        ->header('Cache-Control', 'no-store')

        ->cookie(
            self::COOKIE_NAME,
            $token,
            $minutes,
            '/api',
            null,
            $this->secureCookie(),
            true,
            false,
            'lax'
        );
    }

    // جلب بيانات المستخدم الحالي
    public function me(Request $request)
    {
        $user = $request->attributes->get('pentra_user');

        return response()->json([
            'user' => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'email' => $user->email,
                'role' => $user->role
            ]
        ]);
    }

    // تسجيل الخروج
    public function logout(Request $request)
    {
        if (!$this->allowedOrigin($request) || !$request->isJson()) {

            return response()->json([
                'message' => 'الطلب غير مسموح.'
            ], 403);
        }

        $sessionId = $request->attributes
            ->get('pentra_session_id');

        DB::table('user_sessions')
            ->where('id', $sessionId)
            ->update([
                'revoked_at' => now()
            ]);

        return response()->json([
            'message' => 'تم تسجيل الخروج بنجاح.'
        ])

        ->cookie(
            self::COOKIE_NAME,
            '',
            -1,
            '/api',
            null,
            $this->secureCookie(),
            true,
            false,
            'lax'
        );
    }
}