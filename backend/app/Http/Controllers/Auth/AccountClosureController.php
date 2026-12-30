<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AccountClosureController extends Controller
{
    private const TABLE = 'learner_account_closure_requests';

    // إرجاع رسالة خطأ

    private function error($message, $status = 422)
    {
        return response()->json([
            'message' => $message
        ], $status);
    }

    // التحقق من مصدر الطلب

    private function validOrigin(Request $request)
    {
        return $request->header('Origin') ===
            rtrim(config('app.url'), '/');
    }

    // تنسيق بيانات طلب الإغلاق

    private function formatClosure($closure)
    {
        if (!$closure) {
            return null;
        }

        return [
            'id' => $closure->id,
            'closure_reason' => $closure->closure_reason,
            'request_status' => $closure->request_status,
            'review_reason' => $closure->review_reason,
            'requested_at' => $closure->requested_at,
            'reviewed_at' => $closure->reviewed_at,
            'closed_at' => $closure->closed_at
        ];
    }

    // استخراج آخر طلب إغلاق

    private function latestClosure($userId)
    {
        return DB::table(self::TABLE)
            ->where('learner_id', $userId)
            ->orderByDesc('id')
            ->first();
    }

    // استخراج الالتزامات الحالية

    private function obligations($userId)
    {
        $activeEnrollments = DB::table('enrollments')
            ->where('learner_id', $userId)
            ->where('enrollment_status', 'active')
            ->count();

        $pendingPayments = DB::table('payments')
            ->where('learner_id', $userId)
            ->where('payment_status', 'pending')
            ->count();

        $pendingWithdrawals = DB::table(
            'course_withdrawal_requests as withdrawals'
        )
            ->join(
                'enrollments',
                'enrollments.id',
                '=',
                'withdrawals.enrollment_id'
            )
            ->where('enrollments.learner_id', $userId)
            ->whereIn('withdrawals.request_status', [
                'pending_trainer',
                'pending_admin'
            ])
            ->count();

        return [
            'active_enrollments' => $activeEnrollments,

            'pending_payments' => $pendingPayments,

            'pending_withdrawals' => $pendingWithdrawals,

            'has_obligations' =>
                $activeEnrollments > 0 ||
                $pendingPayments > 0 ||
                $pendingWithdrawals > 0
        ];
    }

    // =====================================
    // عرض حالة طلب إغلاق الحساب
    // =====================================

    public function show(Request $request)
    {
        $user = $request->attributes->get('pentra_user');

        if (!$user) {
            return $this->error(
                'يجب تسجيل الدخول أولاً.',
                401
            );
        }

        if ($user->role !== 'learner') {
            return $this->error(
                'هذه الوظيفة مخصصة للمتعلمين.',
                403
            );
        }

        $closure = $this->latestClosure($user->id);

        return response()->json([
            'closure_request' => $this->formatClosure($closure),

            'obligations' => $this->obligations($user->id),

            'account_status' => $user->account_status
        ]);
    }

    // =====================================
    // تقديم طلب إغلاق الحساب
    // =====================================

    public function store(Request $request)
    {
        if (!$this->validOrigin($request)) {
            return $this->error(
                'الطلب غير مسموح.',
                403
            );
        }

        $sessionUser = $request->attributes->get(
            'pentra_user'
        );

        $sessionId = $request->attributes->get(
            'pentra_session_id'
        );

        if (!$sessionUser || !$sessionId) {
            return $this->error(
                'يجب تسجيل الدخول أولاً.',
                401
            );
        }

        if ($sessionUser->role !== 'learner') {
            return $this->error(
                'هذه الوظيفة مخصصة للمتعلمين.',
                403
            );
        }

        // التحقق من البيانات ومنع تعديل الحقول الإدارية

        $request->validate([
            'closure_reason' => 'required|string|max:300',

            'learner_id' => 'prohibited',

            'request_status' => 'prohibited',

            'reviewed_by_admin_id' => 'prohibited',

            'review_reason' => 'prohibited',

            'requested_at' => 'prohibited',

            'reviewed_at' => 'prohibited',

            'closed_at' => 'prohibited'

        ], [

            'closure_reason.required' =>
                'الرجاء إدخال سبب إغلاق الحساب.',

            'closure_reason.max' =>
                'سبب الإغلاق يجب ألا يتجاوز 300 حرف.'

        ]);

        $reason = trim($request->closure_reason);

        if ($reason === '') {
            return $this->error(
                'الرجاء إدخال سبب إغلاق الحساب.'
            );
        }

        return DB::transaction(function () use (
            $sessionUser,
            $sessionId,
            $reason
        ) {

            // قفل سجل المستخدم لمنع الطلبات المتكررة المتزامنة

            $user = User::where('id', $sessionUser->id)
                ->lockForUpdate()
                ->first();

            if (
                !$user ||
                $user->role !== 'learner' ||
                $user->account_status !== 'active' ||
                !$user->hasVerifiedEmail() ||
                $user->closed_at !== null
            ) {
                return $this->error(
                    'الحساب غير مؤهل لتقديم الطلب.',
                    401
                );
            }

            // التحقق من أن الجلسة ما زالت فعالة

            $session = DB::table('user_sessions')
                ->where('id', $sessionId)
                ->where('user_id', $user->id)
                ->whereNull('revoked_at')
                ->lockForUpdate()
                ->first();

            if (!$session) {
                return $this->error(
                    'جلسة تسجيل الدخول غير صالحة.',
                    401
                );
            }

            // منع وجود أكثر من طلب معلق

            $pending = DB::table(self::TABLE)
                ->where('learner_id', $user->id)
                ->where('request_status', 'pending')
                ->orderByDesc('id')
                ->first();

            if ($pending) {
                return response()->json([
                    'message' =>
                        'لديك طلب إغلاق حساب قيد المراجعة بالفعل.',

                    'closure_request' =>
                        $this->formatClosure($pending)

                ], 409);
            }

            // منع تقديم طلب جديد لحساب سبق اعتماد إغلاقه

            $approved = DB::table(self::TABLE)
                ->where('learner_id', $user->id)
                ->where('request_status', 'approved')
                ->exists();

            if ($approved) {
                return $this->error(
                    'يوجد طلب إغلاق معتمد لهذا الحساب.',
                    409
                );
            }

            // حفظ طلب الإغلاق

            $requestId = DB::table(self::TABLE)
                ->insertGetId([
                    'learner_id' => $user->id,

                    'closure_reason' => $reason,

                    'request_status' => 'pending',

                    'reviewed_by_admin_id' => null,

                    'review_reason' => null,

                    'requested_at' => now(),

                    'reviewed_at' => null,

                    'closed_at' => null
                ]);

            $closure = DB::table(self::TABLE)
                ->where('id', $requestId)
                ->first();

            // لا يتم إغلاق الحساب أو إلغاء الجلسات هنا

            return response()->json([
                'message' =>
                    'تم إرسال طلب إغلاق الحساب إلى الإدارة بنجاح.',

                'closure_request' =>
                    $this->formatClosure($closure),

                'obligations' =>
                    $this->obligations($user->id),

                'account_status' =>
                    $user->account_status

            ], 201);
        });
    }
}