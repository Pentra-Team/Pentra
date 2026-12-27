<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Services\EmailVerificationService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Throwable;

class RegisterController extends Controller
{
    public function store(
        RegisterRequest $request,
        EmailVerificationService $service
    ): JsonResponse {

        $data = $request->validated();


        $user = new User();

        $user->full_name = $data['full_name'];
        $user->email = $data['email'];
        $user->gender = $data['gender'];
        $user->date_of_birth = $data['date_of_birth'];
        $user->password = $data['password'];

        $user->role = 'learner';
        $user->account_status = 'pending';


        try {

            $user->save();

        } catch (QueryException $exception) {

            if ((int) ($exception->errorInfo[1] ?? 0) === 1062) {

                throw ValidationException::withMessages([
                    'email' => ['البريد الإلكتروني مسجل مسبقاً.'],
                ]);

            }

            throw $exception;

        }


        $verificationSent = false;

        try {

            $verificationSent = $service->sendCode($user);

        } catch (Throwable $exception) {

            report($exception);

        }


        return response()->json([

            'message' => 'تم إنشاء الحساب بنجاح.',

            'verification_sent' => $verificationSent,

            'user' => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'account_status' => $user->account_status,
            ],

        ], 201);

    }
}