
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\EmailChangeController;
use App\Http\Controllers\Auth\PasswordChangeController;
use App\Http\Controllers\Auth\AccountClosureController;
use App\Http\Controllers\ProfileController;
use App\Http\Middleware\PentraSession;

// إنشاء الحساب

Route::post('/register', [RegisterController::class, 'store'])
    ->middleware('throttle:10,1,register');

// التحقق من البريد الإلكتروني

Route::post('/email/verify', [EmailVerificationController::class, 'verify'])
    ->middleware('throttle:15,1,email-verify');

Route::post('/email/resend', [EmailVerificationController::class, 'resend'])
    ->middleware('throttle:10,1,email-resend');

// تسجيل الدخول

Route::post('/login', [LoginController::class, 'login'])
    ->middleware('throttle:20,1,login');

// استعادة كلمة المرور

Route::post('/password/forgot', [PasswordResetController::class, 'sendCode'])
    ->middleware('throttle:10,1,password-send');

Route::post('/password/resend', [PasswordResetController::class, 'sendCode'])
    ->middleware('throttle:10,1,password-send');

Route::post('/password/verify', [PasswordResetController::class, 'verifyCode'])
    ->middleware('throttle:10,1,password-verify');

Route::post('/password/reset', [PasswordResetController::class, 'resetPassword'])
    ->middleware('throttle:10,1,password-reset');

// الوظائف المحمية

Route::middleware(PentraSession::class)->group(function () {

    Route::get('/me', [LoginController::class, 'me']);

    Route::post('/logout', [LoginController::class, 'logout']);

    // الملف الشخصي

    Route::get('/profile', [ProfileController::class, 'show']);

    Route::put('/profile', [ProfileController::class, 'update'])
        ->middleware('throttle:20,1,profile-update');

    Route::post('/profile/photo', [ProfileController::class, 'uploadPhoto'])
        ->middleware('throttle:5,1,profile-upload');

    Route::get('/profile/photo', [ProfileController::class, 'photo']);

    // تغيير البريد الإلكتروني

    Route::post('/email/change', [EmailChangeController::class, 'send'])
        ->middleware('throttle:5,1,email-change');

    Route::post('/email/change/confirm', [EmailChangeController::class, 'confirm'])
        ->middleware('throttle:10,1,email-change-confirm');

    // تغيير كلمة المرور من الملف الشخصي

    Route::post('/password/change', [PasswordChangeController::class, 'send'])
        ->middleware('throttle:5,1,password-change');

    Route::post('/password/change/confirm', [PasswordChangeController::class, 'confirm'])
        ->middleware('throttle:10,1,password-change-confirm');


    // طلب إغلاق حساب المتعلم

    Route::get('/account/closure', [AccountClosureController::class, 'show'])
        ->middleware('throttle:30,1,account-closure-show');

    Route::post('/account/closure', [AccountClosureController::class, 'store'])
        ->middleware('throttle:5,1,account-closure-store');

});