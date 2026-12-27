<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Throwable;

class EmailVerificationService
{
    private const CODE_LIFETIME = 300;
    private const RESEND_COOLDOWN = 60;
    private const MAX_ATTEMPTS = 5;
    private const LOCK_TIME = 600;


    private function cacheKey(User $user): string
    {
        return 'email_verification:' . $user->id;
    }


    private function hashCode(User $user, string $code): string
    {
        return hash_hmac(
            'sha256',
            $user->id . '|' . $user->email . '|' . $code,
            config('app.key')
        );
    }


    private function canVerify(User $user): bool
    {
        return $user->role === 'learner'
            && $user->account_status === 'pending'
            && $user->email_verified_at === null
            && $user->closed_at === null;
    }


    public function sendCode(User $user): bool
    {
        $key = $this->cacheKey($user);

        return Cache::lock($key . ':mutex', 60)->block(5, function () use ($user, $key) {

            $user->refresh();

            if (!$this->canVerify($user)) {
                return false;
            }

            if (Cache::has($key . ':blocked')) {
                return false;
            }

            if (Cache::has($key . ':cooldown')) {
                return false;
            }

            $oldHash = Cache::get($key . ':code');

            do {

                $code = (string) random_int(100000, 999999);

                $hashedCode = $this->hashCode($user, $code);

            } while ($oldHash !== null && hash_equals($oldHash, $hashedCode));


            Cache::put(
                $key . ':code',
                $hashedCode,
                self::CODE_LIFETIME
            );

            Cache::put(
                $key . ':cooldown',
                true,
                self::RESEND_COOLDOWN
            );


            try {

                Mail::raw(
                    "مرحباً {$user->full_name}\n\n"
                    . "رمز تأكيد بريدك الإلكتروني في PENTRA هو: {$code}\n\n"
                    . "الرمز صالح لمدة 5 دقائق.\n"
                    . "يرجى عدم مشاركة الرمز مع أي شخص.",

                    function ($message) use ($user) {

                        $message->to($user->email)
                            ->subject('PENTRA - Email Verification');

                    }
                );

            } catch (Throwable $exception) {

                Cache::forget($key . ':code');

                throw $exception;

            }

            return true;

        });
    }


    public function verifyCode(User $user, string $code): string
    {
        $key = $this->cacheKey($user);

        return Cache::lock($key . ':mutex', 60)->block(5, function () use ($user, $code, $key) {

            $user->refresh();

            if (!$this->canVerify($user)) {
                return 'invalid';
            }

            if (Cache::has($key . ':blocked')) {
                return 'locked';
            }

            $storedCode = Cache::get($key . ':code');

            if ($storedCode === null) {
                return 'expired';
            }


            if (!hash_equals($storedCode, $this->hashCode($user, $code))) {

                $attempts = (int) Cache::get($key . ':attempts', 0);

                $attempts++;

                Cache::put(
                    $key . ':attempts',
                    $attempts,
                    self::LOCK_TIME
                );

                if ($attempts >= self::MAX_ATTEMPTS) {

                    Cache::put(
                        $key . ':blocked',
                        true,
                        self::LOCK_TIME
                    );

                    Cache::forget($key . ':code');
                    Cache::forget($key . ':attempts');

                    return 'locked';
                }

                return 'invalid';
            }


            $updated = User::whereKey($user->id)
                ->where('role', 'learner')
                ->where('account_status', 'pending')
                ->where('email', $user->email)
                ->whereNull('email_verified_at')
                ->whereNull('closed_at')
                ->update([
                    'email_verified_at' => now(),
                    'account_status' => 'active',
                ]);

            if ($updated !== 1) {
                return 'invalid';
            }


            Cache::forget($key . ':code');
            Cache::forget($key . ':attempts');
            Cache::forget($key . ':blocked');
            Cache::forget($key . ':cooldown');

            return 'verified';

        });
    }
}