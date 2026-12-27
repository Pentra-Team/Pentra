<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\EmailVerificationController;


Route::post('/register', [RegisterController::class, 'store'])
    ->middleware('throttle:10,1,register');


Route::post('/email/verify', [EmailVerificationController::class, 'verify'])
    ->middleware('throttle:15,1,email-verify');


Route::post('/email/resend', [EmailVerificationController::class, 'resend'])
    ->middleware('throttle:10,1,email-resend');