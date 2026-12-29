<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\Auth\LoginController;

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


// الوظائف التي تتطلب تسجيل الدخول
Route::middleware(PentraSession::class)->group(function () {

    Route::get('/me', [LoginController::class, 'me']);

    Route::post('/logout', [LoginController::class, 'logout']);

});