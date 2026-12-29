<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    // تجهيز بيانات الملف الشخصي

    private function profileData(User $user)
    {
        $names = preg_split('/\s+/u', trim($user->full_name));

        return [
            'id' => $user->id,
            'full_name' => $user->full_name,
            'first_name' => $names[0] ?? '',
            'last_name' => count($names) > 1 ? end($names) : '',
            'email' => $user->email,
            'gender' => $user->gender,
            'phone' => $user->phone,
            'city' => $user->city,
            'email_verified' => $user->hasVerifiedEmail(),

            'photo_url' => $user->profile_image_path
                ? '/api/profile/photo?v=' . hash(
                    'sha256',
                    $user->profile_image_path
                )
                : null
        ];
    }

    // التحقق من مصدر الطلبات التي تعدل البيانات

    private function checkOrigin(Request $request)
    {
        abort_unless(
            $request->headers->get('Origin') === rtrim(config('app.url'), '/'),
            403,
            'مصدر الطلب غير مسموح.'
        );
    }

    // عرض الملف الشخصي

    public function show(Request $request)
    {
        $user = $request->attributes->get('pentra_user');

        return response()->json([
            'user' => $this->profileData($user)
        ]);
    }

    // تعديل المعلومات الشخصية

    public function update(Request $request)
    {
        $this->checkOrigin($request);

        $data = $request->validate([

            'first_name' => [
                'required',
                'string',
                'max:100',
                'regex:/^[\pL\pM\'’-]+$/u'
            ],

            'last_name' => [
                'required',
                'string',
                'max:100',
                'regex:/^[\pL\pM\'’-]+$/u'
            ],

            'phone' => [
                'nullable',
                'string',
                'max:32',
                'regex:/^\+?[0-9][0-9 ()-]{5,30}$/D'
            ],

            'city' => 'nullable|string|max:100',

            'user_id' => 'prohibited',
            'role' => 'prohibited',
            'email' => 'prohibited',
            'password' => 'prohibited',
            'account_status' => 'prohibited'

        ], [

            'first_name.required' => 'الاسم الأول مطلوب.',
            'first_name.regex' => 'الرجاء إدخال اسم أول صحيح.',
            'last_name.required' => 'اسم العائلة مطلوب.',
            'last_name.regex' => 'الرجاء إدخال اسم عائلة صحيح.',
            'phone.regex' => 'رقم الهاتف غير صحيح.',
            'city.max' => 'اسم المدينة طويل جداً.'

        ]);

        $user = $request->attributes->get('pentra_user');

        // الاحتفاظ بالأسماء الوسطى من الاسم الرباعي

        $names = preg_split('/\s+/u', trim($user->full_name));

        $middleNames = array_slice($names, 1, -1);

        $fullName = implode(' ', array_merge(
            [$data['first_name']],
            $middleNames,
            [$data['last_name']]
        ));

        if (mb_strlen($fullName) > 255) {

            return response()->json([
                'message' => 'الاسم الكامل طويل جداً.'
            ], 422);

        }

        $user->full_name = $fullName;
        $user->phone = $data['phone'] ?? null;
        $user->city = $data['city'] ?? null;

        $user->save();

        return response()->json([
            'message' => 'تم حفظ التغييرات بنجاح.',
            'user' => $this->profileData($user)
        ]);
    }

    // رفع الصورة الشخصية

    public function uploadPhoto(Request $request)
    {
        $this->checkOrigin($request);

        $request->validate([

            'photo' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
                'dimensions:max_width=4096,max_height=4096'
            ]

        ], [

            'photo.required' => 'الرجاء اختيار صورة.',
            'photo.image' => 'الملف المختار ليس صورة صحيحة.',
            'photo.mimes' => 'صيغة الصورة غير مدعومة.',
            'photo.max' => 'حجم الصورة يجب ألا يتجاوز 2MB.',
            'photo.dimensions' => 'أبعاد الصورة أكبر من الحد المسموح.'

        ]);

        $userId = $request->attributes->get('pentra_user')->id;

        // تخزين الصورة خارج المجلد العام

        $path = $request->file('photo')
            ->store('profile-photos', 'local');

        if (!$path) {

            return response()->json([
                'message' => 'تعذر حفظ الصورة.'
            ], 500);

        }

        $oldPath = null;

        try {

            $user = DB::transaction(function () use (
                $userId,
                $path,
                &$oldPath
            ) {

                $user = User::lockForUpdate()->findOrFail($userId);

                $oldPath = $user->profile_image_path;

                $user->profile_image_path = $path;
                $user->save();

                return $user;
            });

        } catch (\Throwable $error) {

            Storage::disk('local')->delete($path);

            throw $error;
        }

        // حذف الصورة القديمة بعد نجاح التحديث

        if (
            $oldPath &&
            $oldPath !== $path &&
            str_starts_with($oldPath, 'profile-photos/')
        ) {

            Storage::disk('local')->delete($oldPath);

        }

        return response()->json([
            'message' => 'تم تحديث الصورة الشخصية بنجاح.',
            'user' => $this->profileData($user)
        ]);
    }

    // عرض الصورة الشخصية للمستخدم المسجل

    public function photo(Request $request)
    {
        $user = $request->attributes->get('pentra_user');

        $path = $user->profile_image_path;

        $disk = Storage::disk('local');

        abort_unless(
            $path &&
            preg_match(
                '/\Aprofile-photos\/[a-zA-Z0-9]+\.(jpg|jpeg|png|webp)\z/',
                $path
            ) &&
            $disk->exists($path),
            404
        );

        return response()->file($disk->path($path), [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff'
        ]);
    }
}