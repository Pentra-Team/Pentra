<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class PasswordChangeController extends Controller
{
    private const TOKEN_MINUTES = 10;
    private const RESEND_SECONDS = 60;

    // إرجاع رسالة خطأ

    private function error($message, $status = 422)
    {
        return response()->json([
            'message' => $message
        ], $status);
    }

    // التحقق من مصدر الطلب

    private function validOrigin(Request $request)
    {
        return $request->header('Origin') ===
            rtrim(config('app.url'), '/');
    }

    // تشفير رمز التحقق وربطه بالجلسة

    private function tokenHash($token, $sessionId)
    {
        return hash(
            'sha256',
            'profile-password-change|' . $sessionId . '|' . $token
        );
    }

    // التحقق من صلاحية المستخدم

    private function eligibleUser($id)
    {
        return User::where('id', $id)
            ->where('role', 'learner')
            ->where('account_status', 'active')
            ->whereNotNull('email_verified_at')
            ->whereNull('closed_at');
    }

    // التحقق من جلسة المستخدم

    private function validSession($userId, $sessionId)
    {
        return DB::table('user_sessions')
            ->where('id', $sessionId)
            ->where('user_id', $userId)
            ->whereNull('revoked_at')
            ->exists();
    }

    private function cacheKey($email)
    {
        return 'password_reset:' .
            hash('sha256', strtolower(trim($email)));
    }

    // ============================================
    // إرسال رابط تغيير كلمة المرور
    // ============================================

    public function send(Request $request)
    {
        if (!$this->validOrigin($request)) {
            return $this->error('الطلب غير مسموح.', 403);
        }

        $request->validate([
            'current_password' => 'required|string|max:255'
        ]);

        if (strlen($request->current_password) > 72) {
            return $this->error('كلمة المرور الحالية غير صحيحة.');
        }

        $sessionUser = $request->attributes->get('pentra_user');

        $sessionId = $request->attributes->get('pentra_session_id');

        if (!$sessionUser || !$sessionId) {
            return $this->error('يجب تسجيل الدخول أولاً.', 401);
        }

        $key = $this->cacheKey($sessionUser->email);

        return Cache::lock($key . ':lock', 30)->get(
            function () use ($request, $sessionUser, $sessionId, $key) {

                $result = DB::transaction(function () use (
                    $request,
                    $sessionUser,
                    $sessionId
                ) {

                    $user = $this->eligibleUser($sessionUser->id)
                        ->lockForUpdate()
                        ->first();

                    if (
                        !$user ||
                        !$this->validSession($sessionUser->id, $sessionId) ||
                        strcasecmp($user->email, $sessionUser->email) !== 0
                    ) {
                        return [
                            'error' => 'جلسة تسجيل الدخول غير صالحة.',
                            'status' => 401
                        ];
                    }

                    // التحقق من كلمة المرور الحالية

                    if (!Hash::check(
                        $request->current_password,
                        $user->password
                    )) {
                        return [
                            'error' => 'كلمة المرور الحالية غير صحيحة.',
                            'status' => 422
                        ];
                    }

                    // منع تكرار الطلب خلال دقيقة

                    $recentRequest = DB::table('password_reset_requests')
                        ->where('user_id', $user->id)
                        ->where(
                            'created_at',
                            '>',
                            now()->subSeconds(self::RESEND_SECONDS)
                        )
                        ->exists();

                    if ($recentRequest) {
                        return [
                            'error' => 'يرجى الانتظار دقيقة قبل طلب رابط جديد.',
                            'status' => 429
                        ];
                    }

                    // إبطال الرموز السابقة

                    DB::table('password_reset_requests')
                        ->where('user_id', $user->id)
                        ->whereNull('used_at')
                        ->update([
                            'used_at' => now()
                        ]);

                    // إنشاء رمز جديد

                    $token = bin2hex(random_bytes(32));

                    $requestId = DB::table('password_reset_requests')
                        ->insertGetId([
                            'user_id' => $user->id,

                            'reset_token_hash' => $this->tokenHash(
                                $token,
                                $sessionId
                            ),

                            'created_at' => now(),

                            'expires_at' => now()->addMinutes(
                                self::TOKEN_MINUTES
                            )
                        ]);

                    return [
                        'id' => $requestId,
                        'email' => $user->email,
                        'token' => $token
                    ];
                });

                if (isset($result['error'])) {
                    return $this->error(
                        $result['error'],
                        $result['status']
                    );
                }

                Cache::forget($key . ':code');
                Cache::forget($key . ':attempts');

                // إنشاء رابط التحقق

                $link = rtrim(config('app.url'), '/')
                    . '/profile.html#password-change='
                    . $result['token'];

                // إرسال رسالة البريد الإلكتروني

                try {

                    Mail::raw(
                        "PENTRA Password Change\n\n"
                        . "تم طلب تغيير كلمة المرور لحسابك.\n\n"
                        . "رابط تغيير كلمة المرور:\n"
                        . $link . "\n\n"
                        . "صلاحية الرابط 10 دقائق.\n"
                        . "افتح الرابط من المتصفح الذي سجلت الدخول منه.\n"
                        . "إذا لم تطلب التغيير، تجاهل الرسالة.",

                        function ($message) use ($result) {

                            $message->to($result['email'])
                                ->subject('PENTRA Password Change');

                        }
                    );

                } catch (\Throwable $error) {

                    DB::table('password_reset_requests')
                        ->where('id', $result['id'])
                        ->whereNull('used_at')
                        ->update([
                            'used_at' => now()
                        ]);

                    report($error);

                    return $this->error(
                        'تعذر إرسال رابط تغيير كلمة المرور.',
                        503
                    );
                }

                return response()->json([
                    'message' => 'تم إرسال رابط تغيير كلمة المرور بنجاح.',
                    'resend_after' => self::RESEND_SECONDS
                ], 201)->header('Cache-Control', 'no-store');

            }
        ) ?: $this->error(
            'يرجى المحاولة مرة أخرى بعد قليل.',
            429
        );
    }

    // ============================================
    // تأكيد الرابط وتغيير كلمة المرور
    // ============================================

    public function confirm(Request $request)
    {
        if (!$this->validOrigin($request)) {
            return $this->error('الطلب غير مسموح.', 403);
        }

        $request->validate([
            'token' => 'required|string|regex:/^[a-f0-9]{64}$/D',

            'password' => 'required|string|min:8|max:72|confirmed',

            'revoke_other_sessions' => 'required|boolean'

        ], [

            'password.min' =>
                'كلمة المرور يجب أن تكون 8 أحرف على الأقل.',

            'password.confirmed' =>
                'كلمة المرور وتأكيدها غير متطابقين.'

        ]);

        if (strlen($request->password) > 72) {
            return $this->error(
                'كلمة المرور أطول من الحد المسموح.'
            );
        }

        $sessionUser = $request->attributes->get('pentra_user');

        $sessionId = $request->attributes->get('pentra_session_id');

        if (!$sessionUser || !$sessionId) {
            return $this->error('يجب تسجيل الدخول أولاً.', 401);
        }

        $key = $this->cacheKey($sessionUser->email);

        return Cache::lock($key . ':lock', 30)->get(
            function () use ($request, $sessionUser, $sessionId, $key) {

                $result = DB::transaction(function () use (
                    $request,
                    $sessionUser,
                    $sessionId
                ) {

                    $user = $this->eligibleUser($sessionUser->id)
                        ->lockForUpdate()
                        ->first();

                    if (
                        !$user ||
                        !$this->validSession($sessionUser->id, $sessionId) ||
                        strcasecmp($user->email, $sessionUser->email) !== 0
                    ) {
                        return [
                            'error' => 'جلسة تسجيل الدخول غير صالحة.',
                            'status' => 401
                        ];
                    }

                    // التحقق من رمز تغيير كلمة المرور

                    $reset = DB::table('password_reset_requests')
                        ->where('user_id', $user->id)
                        ->where(
                            'reset_token_hash',
                            $this->tokenHash(
                                $request->token,
                                $sessionId
                            )
                        )
                        ->whereNull('used_at')
                        ->where('expires_at', '>', now())
                        ->lockForUpdate()
                        ->first();

                    if (!$reset) {
                        return [
                            'error' => 'الرابط غير صالح أو منتهي الصلاحية.',
                            'status' => 422
                        ];
                    }

                    // منع استخدام كلمة المرور الحالية

                    if (Hash::check(
                        $request->password,
                        $user->password
                    )) {
                        return [
                            'error' => 'اختر كلمة مرور تختلف عن الحالية.',
                            'status' => 422
                        ];
                    }

                    // تحديث كلمة المرور

                    $user->password = Hash::make(
                        $request->password
                    );

                    $user->save();

                    // إبطال روابط استعادة كلمة المرور

                    DB::table('password_reset_requests')
                        ->where('user_id', $user->id)
                        ->whereNull('used_at')
                        ->update([
                            'used_at' => now()
                        ]);

                    // إلغاء طلبات تغيير البريد المعلقة

                    DB::table('email_change_requests')
                        ->where('user_id', $user->id)
                        ->where('request_status', 'pending')
                        ->update([
                            'request_status' => 'cancelled'
                        ]);

                    $revokedSessions = 0;

                    // إنهاء الجلسات الأخرى حسب اختيار المستخدم

                    if ($request->boolean('revoke_other_sessions')) {

                        $revokedSessions = DB::table('user_sessions')
                            ->where('user_id', $user->id)
                            ->where('id', '!=', $sessionId)
                            ->whereNull('revoked_at')
                            ->update([
                                'revoked_at' => now()
                            ]);
                    }

                    return [
                        'email' => $user->email,
                        'revoked_sessions' => $revokedSessions
                    ];
                });

                if (isset($result['error'])) {
                    return $this->error(
                        $result['error'],
                        $result['status']
                    );
                }

                Cache::forget($key . ':code');
                Cache::forget($key . ':attempts');

                // إرسال إشعار بنجاح تغيير كلمة المرور

                try {

                    Mail::raw(
                        "تم تغيير كلمة مرور حسابك في PENTRA بنجاح.\n\n"
                        . "إذا لم تقم بهذا الإجراء، يرجى استعادة كلمة المرور فوراً.",

                        function ($message) use ($result) {

                            $message->to($result['email'])
                                ->subject('PENTRA Password Change Notification');

                        }
                    );

                } catch (\Throwable $error) {

                    report($error);

                }

                return response()->json([
                    'message' => 'تم تغيير كلمة المرور بنجاح.',
                    'revoked_sessions' => $result['revoked_sessions'],
                    'current_session_active' => true

                ], 200)->header('Cache-Control', 'no-store');

            }
        ) ?: $this->error(
            'يرجى المحاولة مرة أخرى بعد قليل.',
            429
        );
    }
}