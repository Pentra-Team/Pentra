<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class PasswordResetController extends Controller
{
    private const CODE_MINUTES = 5;
    private const MAX_ATTEMPTS = 3;
    private const LOCK_MINUTES = 50;
    private const RESEND_SECONDS = 60;

    private function key($email)
    {
        return 'password_reset:' . hash('sha256', $email);
    }

    private function codeHash($email, $code)
    {
        return hash_hmac(
            'sha256',
            $email . '|' . $code,
            config('app.key')
        );
    }

    private function eligibleUser($email)
    {
        return User::where('email', $email)
            ->where('role', 'learner')
            ->where('account_status', 'active')
            ->whereNotNull('email_verified_at')
            ->whereNull('closed_at');
    }

    private function limited($seconds)
    {
        return response()->json([
            'message' => 'يرجى الانتظار قبل المحاولة مرة أخرى.',
            'retry_after' => $seconds
        ], 429);
    }

    private function withLock($email, $callback)
    {
        return Cache::lock($this->key($email) . ':lock', 30)
            ->get($callback) ?: $this->limited(2);
    }

    // إرسال رمز استعادة كلمة المرور

    public function sendCode(Request $request)
    {
        $request->validate([
            'email' => 'required|email|max:254'
        ]);

        $email = strtolower(trim($request->email));

        return $this->withLock($email, function () use ($email) {

            $key = $this->key($email);

            $blocked = (int) Cache::get($key . ':blocked', 0);

            if ($blocked > time()) {
                return $this->limited($blocked - time());
            }

            $cooldown = (int) Cache::get($key . ':cooldown', 0);

            if ($cooldown > time()) {
                return $this->limited($cooldown - time());
            }

            $user = $this->eligibleUser($email)->first();

            $code = (string) random_int(100000, 999999);

            Cache::put($key . ':code', [
                'hash' => $this->codeHash($email, $code),
                'user_id' => $user?->id
            ], now()->addMinutes(self::CODE_MINUTES));

            Cache::put(
                $key . ':cooldown',
                time() + self::RESEND_SECONDS,
                self::RESEND_SECONDS
            );

            if ($user) {

                try {

                    Mail::raw(
                        "رمز استعادة كلمة المرور في PENTRA: $code\n"
                        . "صلاحية الرمز 5 دقائق.",
                        function ($message) use ($user) {
                            $message->to($user->email)
                                ->subject('PENTRA Password Reset');
                        }
                    );

                } catch (\Throwable $error) {

                    Cache::forget($key . ':code');
                    report($error);

                }
            }

            return response()->json([
                'message' => 'إذا كان البريد مرتبطاً بحساب صالح، فسيتم إرسال رمز التحقق.',
                'resend_after' => self::RESEND_SECONDS
            ]);
        });
    }

    // التحقق من الرمز

    public function verifyCode(Request $request)
    {
        $request->validate([
            'email' => 'required|email|max:254',
            'code' => 'required|digits:6'
        ]);

        $email = strtolower(trim($request->email));
        $code = (string) $request->code;

        return $this->withLock($email, function () use ($email, $code) {

            $key = $this->key($email);

            $blocked = (int) Cache::get($key . ':blocked', 0);

            if ($blocked > time()) {
                return $this->limited($blocked - time());
            }

            $saved = Cache::get($key . ':code');

            if (!$saved) {
                return response()->json([
                    'message' => 'انتهت صلاحية الرمز، يرجى طلب رمز جديد.'
                ], 422);
            }

            if (
                !$saved['user_id'] ||
                !hash_equals(
                    $saved['hash'],
                    $this->codeHash($email, $code)
                )
            ) {
                $attempts = (int) Cache::get($key . ':attempts', 0) + 1;

                Cache::put(
                    $key . ':attempts',
                    $attempts,
                    now()->addMinutes(self::LOCK_MINUTES)
                );

                if ($attempts >= self::MAX_ATTEMPTS) {

                    $seconds = self::LOCK_MINUTES * 60;

                    Cache::put(
                        $key . ':blocked',
                        time() + $seconds,
                        $seconds
                    );

                    Cache::forget($key . ':code');
                    Cache::forget($key . ':attempts');

                    return $this->limited($seconds);
                }

                return response()->json([
                    'message' => 'رمز التحقق غير صحيح.',
                    'remaining_attempts' => self::MAX_ATTEMPTS - $attempts
                ], 422);
            }

            $token = DB::transaction(function () use ($email, $saved) {

                $user = $this->eligibleUser($email)
                    ->where('id', $saved['user_id'])
                    ->lockForUpdate()
                    ->first();

                if (!$user) {
                    return null;
                }

                // إلغاء الرموز السابقة
                DB::table('password_reset_requests')
                    ->where('user_id', $user->id)
                    ->whereNull('used_at')
                    ->update(['used_at' => now()]);

                $token = bin2hex(random_bytes(32));

                DB::table('password_reset_requests')->insert([
                    'user_id' => $user->id,
                    'reset_token_hash' => hash('sha256', $token),
                    'created_at' => now(),
                    'expires_at' => now()->addMinutes(10)
                ]);

                return $token;
            });

            Cache::forget($key . ':code');
            Cache::forget($key . ':attempts');

            if (!$token) {
                return response()->json([
                    'message' => 'تعذر التحقق من الرمز.'
                ], 422);
            }

            return response()->json([
                'message' => 'تم التحقق من الرمز بنجاح.',
                'reset_token' => $token
            ])->header('Cache-Control', 'no-store');
        });
    }

    // تعيين كلمة المرور الجديدة

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|max:254',
            'reset_token' => 'required|string|regex:/^[a-f0-9]{64}$/D',
            'password' => 'required|string|min:8|max:72|confirmed'
        ], [
            'password.min' => 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.',
            'password.confirmed' => 'كلمة المرور وتأكيدها غير متطابقين.'
        ]);

        if (strlen($request->password) > 72) {
            return response()->json([
                'message' => 'كلمة المرور أطول من الحد المسموح.'
            ], 422);
        }

        $email = strtolower(trim($request->email));

        return $this->withLock($email, function () use ($request, $email) {

            $updated = DB::transaction(function () use ($request, $email) {

                $user = $this->eligibleUser($email)
                    ->lockForUpdate()
                    ->first();

                if (!$user) {
                    return false;
                }

                $reset = DB::table('password_reset_requests')
                    ->where('user_id', $user->id)
                    ->where(
                        'reset_token_hash',
                        hash('sha256', $request->reset_token)
                    )
                    ->whereNull('used_at')
                    ->where('expires_at', '>', now())
                    ->lockForUpdate()
                    ->first();

                if (!$reset) {
                    return false;
                }

                // تحديث كلمة المرور
                $user->password = Hash::make($request->password);
                $user->save();

                // إلغاء رموز استعادة كلمة المرور
                DB::table('password_reset_requests')
                    ->where('user_id', $user->id)
                    ->whereNull('used_at')
                    ->update(['used_at' => now()]);

                // إلغاء جميع جلسات تسجيل الدخول السابقة
                DB::table('user_sessions')
                    ->where('user_id', $user->id)
                    ->whereNull('revoked_at')
                    ->update(['revoked_at' => now()]);

                return true;
            });

            if (!$updated) {
                return response()->json([
                    'message' => 'طلب الاستعادة غير صالح أو منتهي الصلاحية.'
                ], 422);
            }

            Cache::forget($this->key($email) . ':code');
            Cache::forget($this->key($email) . ':attempts');

            return response()->json([
                'message' => 'تم تحديث كلمة المرور بنجاح.'
            ]);
        });
    }
}