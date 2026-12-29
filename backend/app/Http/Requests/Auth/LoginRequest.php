<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => [
                'bail',
                'required',
                'string',
                'email',
                'max:254'
            ],

            'password' => [
                'bail',
                'required',
                'string',
                'max:72',
                function ($attribute, $value, $fail) {
                    if (strlen($value) > 72) {
                        $fail('كلمة المرور طويلة جداً.');
                    }
                }
            ],

            'remember' => [
                'sometimes',
                'boolean'
            ]
        ];
    }

    public function messages(): array
    {
        return [
            'email.required' => 'الرجاء إدخال البريد الإلكتروني.',
            'email.string' => 'البريد الإلكتروني غير صحيح.',
            'email.email' => 'الرجاء إدخال بريد إلكتروني صحيح.',
            'email.max' => 'البريد الإلكتروني طويل جداً.',

            'password.required' => 'الرجاء إدخال كلمة المرور.',
            'password.string' => 'كلمة المرور غير صحيحة.',
            'password.max' => 'كلمة المرور طويلة جداً.',

            'remember.boolean' => 'قيمة تذكرني غير صحيحة.'
        ];
    }
}