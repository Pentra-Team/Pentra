<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class EmailChangeController extends Controller
{
    private const LINK_MINUTES = 30;

    // التحقق من مصدر الطلب

    private function checkOrigin(Request $request)
    {
        abort_unless(
            $request->headers->get('Origin') ===
            rtrim(config('app.url'), '/'),
            403,
            'مصدر الطلب غير مسموح.'
        );
    }

    // إنشاء طلب تغيير البريد

    public function send(Request $request)
    {
        $this->checkOrigin($request);

        $data = $request->validate([
            'new_email' => 'required|email|max:254',
            'current_password' => 'required|string|max:255'
        ], [
            'new_email.required' => 'الرجاء إدخال البريد الجديد.',
            'new_email.email' => 'البريد الإلكتروني غير صحيح.',
            'current_password.required' => 'كلمة المرور الحالية مطلوبة.'
        ]);

        $newEmail = strtolower(trim($data['new_email']));

        $userId = $request->attributes->get('pentra_user')->id;

        $result = DB::transaction(function () use (
            $userId,
            $newEmail,
            $data
        ) {

            $user = User::lockForUpdate()->findOrFail($userId);

            // التحقق من كلمة المرور الحالية

            if (!Hash::check(
                $data['current_password'],
                $user->password
            )) {

                throw ValidationException::withMessages([
                    'current_password' => 'كلمة المرور الحالية غير صحيحة.'
                ]);

            }

            // منع استخدام نفس البريد

            if (strtolower($user->email) === $newEmail) {

                throw ValidationException::withMessages([
                    'new_email' => 'هذا هو بريدك الإلكتروني الحالي.'
                ]);

            }

            // التحقق من توفر البريد الجديد

            if (User::where('email', $newEmail)->exists()) {

                throw ValidationException::withMessages([
                    'new_email' => 'لا يمكن استخدام البريد الإلكتروني المدخل.'
                ]);

            }

            // منع تكرار الطلب خلال دقيقة

            $recent = DB::table('email_change_requests')
                ->where('user_id', $user->id)
                ->where('request_status', 'pending')
                ->where('created_at', '>', now()->subMinute())
                ->exists();

            if ($recent) {

                return response()->json([
                    'message' => 'يرجى الانتظار دقيقة قبل إرسال طلب جديد.'
                ], 429);

            }

            // إلغاء الطلبات السابقة

            DB::table('email_change_requests')
                ->where('user_id', $user->id)
                ->where('request_status', 'pending')
                ->update([
                    'request_status' => 'cancelled'
                ]);

            // إنشاء رمز آمن وعشوائي

            $token = bin2hex(random_bytes(32));

            $id = DB::table('email_change_requests')->insertGetId([
                'user_id' => $user->id,
                'new_email' => $newEmail,
                'verification_token_hash' => hash('sha256', $token),
                'request_status' => 'pending',
                'created_at' => now(),
                'expires_at' => now()->addMinutes(self::LINK_MINUTES)
            ]);

            return [
                'id' => $id,
                'token' => $token
            ];
        });

        if ($result instanceof JsonResponse) {

            return $result;

        }

        // تجهيز رابط التأكيد

        $link = rtrim(config('app.url'), '/')
            . '/profile.html#email-change='
            . $result['token'];

        // إرسال الرابط إلى البريد الجديد

        try {

            Mail::raw(

                "طلب تغيير البريد الإلكتروني في PENTRA\n\n"
                . "لتأكيد بريدك الإلكتروني الجديد افتح الرابط التالي:\n"
                . $link . "\n\n"
                . "صلاحية الرابط 30 دقيقة.\n"
                . "يجب تسجيل الدخول إلى حسابك قبل التأكيد.",

                function ($message) use ($newEmail) {

                    $message->to($newEmail)
                        ->subject('PENTRA Email Change Verification');

                }
            );

        } catch (\Throwable $error) {

            DB::table('email_change_requests')
                ->where('id', $result['id'])
                ->where('request_status', 'pending')
                ->update([
                    'request_status' => 'cancelled'
                ]);

            report($error);

            return response()->json([
                'message' => 'تعذر إرسال رابط التأكيد، حاول مرة أخرى.'
            ], 503);

        }

        return response()->json([
            'message' => 'تم إرسال رابط التأكيد إلى البريد الجديد.',
            'new_email' => $newEmail
        ], 201);
    }

    // تأكيد البريد الجديد

    public function confirm(Request $request)
    {
        $this->checkOrigin($request);

        $request->validate([
            'token' => 'required|string|regex:/^[a-f0-9]{64}$/D'
        ]);

        $userId = $request->attributes->get('pentra_user')->id;

        $sessionId = $request->attributes->get('pentra_session_id');

        $tokenHash = hash('sha256', $request->token);

        try {

            $result = DB::transaction(function () use (
                $userId,
                $tokenHash,
                $sessionId
            ) {

                $user = User::lockForUpdate()->findOrFail($userId);

                $changeRequest = DB::table('email_change_requests')
                    ->where('user_id', $user->id)
                    ->where('verification_token_hash', $tokenHash)
                    ->where('request_status', 'pending')
                    ->lockForUpdate()
                    ->first();

                // التحقق من وجود الطلب

                if (!$changeRequest) {

                    return response()->json([
                        'message' => 'رابط التأكيد غير صالح أو مستخدم سابقاً.'
                    ], 422);

                }

                // التحقق من الصلاحية

                if (now()->gte($changeRequest->expires_at)) {

                    DB::table('email_change_requests')
                        ->where('id', $changeRequest->id)
                        ->update([
                            'request_status' => 'expired'
                        ]);

                    return response()->json([
                        'message' => 'انتهت صلاحية رابط التأكيد.'
                    ], 422);

                }

                // التحقق من عدم تسجيل البريد لحساب آخر

                if (
                    User::where('email', $changeRequest->new_email)
                        ->where('id', '!=', $user->id)
                        ->exists()
                ) {

                    DB::table('email_change_requests')
                        ->where('id', $changeRequest->id)
                        ->update([
                            'request_status' => 'cancelled'
                        ]);

                    return response()->json([
                        'message' => 'البريد الإلكتروني الجديد غير متاح.'
                    ], 422);

                }

                $oldEmail = $user->email;

                // تحديث البريد الحقيقي

                $user->email = $changeRequest->new_email;
                $user->email_verified_at = now();

                $user->save();

                // منع استخدام رابط التأكيد مرة أخرى

                DB::table('email_change_requests')
                    ->where('id', $changeRequest->id)
                    ->update([
                        'request_status' => 'verified',
                        'verified_at' => now()
                    ]);

                // إلغاء طلبات استعادة كلمة المرور السابقة

                DB::table('password_reset_requests')
                    ->where('user_id', $user->id)
                    ->whereNull('used_at')
                    ->update([
                        'used_at' => now()
                    ]);

                // إلغاء الجلسات الأخرى والإبقاء على الحالية

                DB::table('user_sessions')
                    ->where('user_id', $user->id)
                    ->where('id', '!=', $sessionId)
                    ->whereNull('revoked_at')
                    ->update([
                        'revoked_at' => now()
                    ]);

                return [
                    'old_email' => $oldEmail,
                    'new_email' => $user->email
                ];

            });

        } catch (QueryException $error) {

            if (($error->errorInfo[1] ?? null) === 1062) {

                return response()->json([
                    'message' => 'البريد الإلكتروني الجديد غير متاح.'
                ], 422);

            }

            throw $error;

        }

        if ($result instanceof JsonResponse) {

            return $result;

        }

        // إشعار البريد الإلكتروني السابق

        try {

            Mail::raw(

                "تم تغيير البريد الإلكتروني المرتبط بحسابك في PENTRA.\n"
                . "إذا لم تقم بهذا الإجراء، يرجى التواصل مع الإدارة.",

                function ($message) use ($result) {

                    $message->to($result['old_email'])
                        ->subject('PENTRA Email Change Notification');

                }
            );

        } catch (\Throwable $error) {

            report($error);

        }

        return response()->json([
            'message' => 'تم تأكيد البريد الإلكتروني الجديد وتحديثه بنجاح.',
            'email' => $result['new_email']
        ]);
    }
}