<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'full_name' => [
                'required',
                'string',
                'max:255',
                'regex:/^\S+(?:\s+\S+){3,}$/u',
            ],

            'email' => [
                'required',
                'string',
                'email',
                'max:254',
                Rule::unique('users', 'email'),
            ],

            'gender' => [
                'required',
                Rule::in(['male', 'female']),
            ],

            'date_of_birth' => [
                'required',
                'date_format:Y-m-d',
                'before:today',
            ],

            'password' => [
                'bail',
                'required',
                'string',
                'min:8',
                'confirmed',
                function ($attribute, $value, $fail) {
                    if (strlen($value) > 72) {
                        $fail('كلمة المرور طويلة جدًا.');
                    }
                },
            ],

            'password_confirmation' => [
                'required',
                'string',
            ],

            'role' => ['missing'],

            'account_status' => ['missing'],
        ];
    }

    public function messages(): array
    {
        return [
            'full_name.required' => 'الرجاء إدخال الاسم الكامل.',
            'full_name.regex' => 'الرجاء إدخال الاسم الرباعي.',
            'full_name.max' => 'الاسم الكامل طويل جدًا.',

            'email.required' => 'الرجاء إدخال البريد الإلكتروني.',
            'email.email' => 'الرجاء إدخال بريد إلكتروني صحيح.',
            'email.unique' => 'البريد الإلكتروني مسجل مسبقًا.',
            'email.max' => 'البريد الإلكتروني طويل جدًا.',

            'gender.required' => 'الرجاء تحديد الجنس.',
            'gender.in' => 'قيمة الجنس غير صحيحة.',

            'date_of_birth.required' => 'الرجاء إدخال تاريخ الميلاد.',
            'date_of_birth.date_format' => 'صيغة تاريخ الميلاد غير صحيحة.',
            'date_of_birth.before' => 'تاريخ الميلاد يجب أن يكون قبل اليوم.',

            'password.required' => 'الرجاء إدخال كلمة المرور.',
            'password.min' => 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.',
            'password.confirmed' => 'كلمة المرور وتأكيدها غير متطابقين.',

            'password_confirmation.required' => 'الرجاء تأكيد كلمة المرور.',

            'role.missing' => 'لا يمكنك تحديد صلاحية الحساب.',
            'account_status.missing' => 'لا يمكنك تحديد حالة الحساب.',
        ];
    }
}