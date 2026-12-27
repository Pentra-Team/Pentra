<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\EmailVerificationService;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Http\Request;
use Throwable;

class EmailVerificationController extends Controller
{
    public function verify(
        Request $request,
        EmailVerificationService $service
    ) {

        $data = $request->validate([
            'email' => ['required', 'email', 'max:254'],
            'code' => ['required', 'string', 'regex:/^[0-9]{6}$/'],
        ], [
            'email.required' => 'الرجاء إدخال البريد الإلكتروني.',
            'email.email' => 'البريد الإلكتروني غير صحيح.',
            'code.required' => 'الرجاء إدخال رمز التحقق.',
            'code.regex' => 'رمز التحقق يجب أن يتكون من 6 أرقام.',
        ]);


        $user = User::where('email', $data['email'])->first();

        if (!$user) {

            return response()->json([
                'message' => 'رمز التحقق غير صحيح أو لم يعد صالحاً.',
            ], 422);

        }


        try {

            $result = $service->verifyCode($user, $data['code']);

        } catch (LockTimeoutException $exception) {

            return response()->json([
                'message' => 'يرجى المحاولة مرة أخرى بعد قليل.',
            ], 429);

        }


        if ($result === 'verified') {

            return response()->json([
                'message' => 'تم تأكيد البريد الإلكتروني وتفعيل الحساب بنجاح.',
                'verified' => true,
            ], 200);

        }


        if ($result === 'locked') {

            return response()->json([
                'message' => 'تم تجاوز عدد المحاولات المسموحة، يرجى الانتظار حتى انتهاء القفل.',
            ], 429);

        }


        if ($result === 'expired') {

            return response()->json([
                'message' => 'انتهت صلاحية الرمز، يرجى طلب رمز جديد.',
            ], 422);

        }


        return response()->json([
            'message' => 'رمز التحقق غير صحيح أو لم يعد صالحاً.',
        ], 422);

    }


    public function resend(
        Request $request,
        EmailVerificationService $service
    ) {

        $data = $request->validate([
            'email' => ['required', 'email', 'max:254'],
        ]);


        $user = User::where('email', $data['email'])->first();

        if ($user) {

            try {

                $service->sendCode($user);

            } catch (Throwable $exception) {

                report($exception);

            }

        }


        return response()->json([
            'message' => 'إذا كان حسابك بانتظار التحقق ومتاحاً لإعادة الإرسال، سيتم إرسال رمز جديد إلى بريدك الإلكتروني.',
        ], 200);

    }
}