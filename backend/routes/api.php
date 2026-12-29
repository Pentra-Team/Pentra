<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;

use App\Http\Middleware\PentraSession;


// إنشاء الحساب
Route::post('/register', [RegisterController::class, 'store'])
    ->middleware('throttle:10,1,register');


// التحقق من البريد الإلكتروني
Route::post('/email/verify', [EmailVerificationController::class, 'verify'])
    ->middleware('throttle:15,1,email-verify');


// إعادة إرسال رمز التحقق
Route::post('/email/resend', [EmailVerificationController::class, 'resend'])
    ->middleware('throttle:10,1,email-resend');


// تسجيل الدخول
Route::post('/login', [LoginController::class, 'login'])
    ->middleware('throttle:20,1,login');


// استعادة كلمة المرور
Route::post('/password/forgot', [PasswordResetController::class, 'sendCode'])
    ->middleware('throttle:10,1,password-send');


// إعادة إرسال رمز الاستعادة
Route::post('/password/resend', [PasswordResetController::class, 'sendCode'])
    ->middleware('throttle:10,1,password-send');


// التحقق من رمز الاستعادة
Route::post('/password/verify', [PasswordResetController::class, 'verifyCode'])
    ->middleware('throttle:10,1,password-verify');


// تحديث كلمة المرور
Route::post('/password/reset', [PasswordResetController::class, 'resetPassword'])
    ->middleware('throttle:10,1,password-reset');


// الوظائف التي تتطلب تسجيل الدخول
Route::middleware(PentraSession::class)->group(function () {

    Route::get('/me', [LoginController::class, 'me']);

    Route::post('/logout', [LoginController::class, 'logout']);

});