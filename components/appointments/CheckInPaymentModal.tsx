"use client";

import React, { useState, useEffect } from "react";
import { X, UserCheck, AlertCircle, IndianRupee, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, type ConsultationPaymentMethod } from "@/lib/api";
import { PAYMENT_METHOD_OPTIONS } from "@/components/appointments/BookingPaymentSection";
import { formatIstDate, formatIstTime12h } from "@/lib/date-utils";

export interface CheckInAppointmentTarget {
    id: number;
    reference: string;
    appointment_type: string;
    appointment_date: string;
    start_time: string;
    end_time?: string;
    consultation_fee?: string | number;
    paid_amount?: string | number;
    outstanding_amount?: string | number;
    payment_status?: string;
    payment_status_label?: string;
    patient?: {
        name: string;
        mobile_number?: string;
        file_number?: string | null;
    };
    doctor?: {
        name: string;
    };
    check_in_eligibility?: {
        eligible?: boolean;
        check_in_type?: string | null;
        requires_late_confirmation?: boolean;
        warning_message?: string | null;
        requires_payment?: boolean;
        consultation_fee?: string;
        outstanding_amount?: string;
        payment_status?: string;
    };
}

interface CheckInPaymentModalProps {
    appointment: CheckInAppointmentTarget | null;
    onClose: () => void;
    onSuccess: (result: { appointment: any; message?: string }) => void;
}

function createIdempotencyKey(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return `chk-${crypto.randomUUID()}`;
    }
    return `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckInPaymentModal({ appointment, onClose, onSuccess }: CheckInPaymentModalProps) {
    const [lateWarning, setLateWarning] = useState<string | null>(null);
    const [lateConfirmed, setLateConfirmed] = useState(false);
    const [remarks, setRemarks] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<ConsultationPaymentMethod>("cash");
    const [referenceNumber, setReferenceNumber] = useState("");
    const [paymentNotes, setPaymentNotes] = useState("");
    const [idempotencyKey, setIdempotencyKey] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!appointment) return;

        const isLate = Boolean(appointment.check_in_eligibility?.requires_late_confirmation);
        setLateWarning(
            isLate
                ? appointment.check_in_eligibility?.warning_message ||
                  "The scheduled appointment time has passed. Are you sure you want to check in this patient?"
                : null
        );
        setLateConfirmed(false);
        setRemarks("");
        setPaymentMethod("cash");
        setReferenceNumber("");
        setPaymentNotes("");
        setIdempotencyKey(createIdempotencyKey());
        setErrorMessage(null);
    }, [appointment]);

    if (!appointment) return null;

    const isNewRegistration = appointment.appointment_type === "new_registration";
    const feeValue = Number(
        appointment.check_in_eligibility?.consultation_fee ?? appointment.consultation_fee ?? 0
    );
    const outstandingValue = Number(
        appointment.check_in_eligibility?.outstanding_amount ?? appointment.outstanding_amount ?? feeValue
    );
    const paymentStatus =
        appointment.check_in_eligibility?.payment_status ?? appointment.payment_status ?? "not_required";
    const requiresPayment =
        Boolean(appointment.check_in_eligibility?.requires_payment) ||
        (isNewRegistration && paymentStatus === "pending" && feeValue > 0);

    const needsLateStepFirst = Boolean(lateWarning) && !lateConfirmed;

    const handleConfirmLateStep = async () => {
        // Call server without confirm_late if not yet verified, or transition directly after explicit confirmation
        setErrorMessage(null);

        if (requiresPayment) {
            setLateConfirmed(true);
            return;
        }

        // For non-pending appointments, confirming late check-in submits directly
        await submitCheckIn(true);
    };

    const submitCheckIn = async (confirmLateFlag: boolean) => {
        setIsSubmitting(true);
        setErrorMessage(null);

        try {
            const payload: {
                confirm_late?: boolean;
                check_in_remarks?: string;
                payment?: {
                    payment_method: ConsultationPaymentMethod;
                    reference_number?: string;
                    notes?: string;
                    idempotency_key?: string;
                };
            } = {};

            if (confirmLateFlag) {
                payload.confirm_late = true;
            }
            if (remarks.trim()) {
                payload.check_in_remarks = remarks.trim();
            }
            if (requiresPayment) {
                payload.payment = {
                    payment_method: paymentMethod,
                    reference_number: referenceNumber.trim() || undefined,
                    notes: paymentNotes.trim() || undefined,
                    idempotency_key: idempotencyKey,
                };
            }

            const res = await api.checkInAppointment(appointment.id, payload);

            if (res.requires_confirmation) {
                setLateWarning(
                    res.warning_message ||
                    "The scheduled appointment time has passed. Are you sure you want to check in this patient?"
                );
                setLateConfirmed(false);
                return;
            }

            onSuccess({
                appointment: res.appointment,
                message: res.message,
            });
        } catch (err: any) {
            setErrorMessage(err.message || "Failed to complete check-in.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await submitCheckIn(Boolean(lateWarning) && lateConfirmed);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900 space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
                    <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-sky-600" />
                        {needsLateStepFirst
                            ? "Late Check-In Confirmation"
                            : requiresPayment
                            ? "Collect Consultation Fee & Check In"
                            : "Confirm Patient Check-In"}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="text-foreground/50 hover:text-foreground"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Appointment & Patient Context */}
                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-zinc-800/50 p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-foreground">{appointment.patient?.name}</span>
                        <span className="font-mono text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                            {appointment.reference}
                        </span>
                    </div>
                    <div className="text-foreground/70 flex flex-wrap gap-x-2">
                        <span>{appointment.doctor?.name}</span>
                        <span>•</span>
                        <span className="capitalize">{appointment.appointment_type.replace(/_/g, " ")}</span>
                    </div>
                    <div className="text-foreground/60 font-mono text-[11px]">
                        {formatIstDate(appointment.appointment_date, "")} • {formatIstTime12h(appointment.start_time, "", true)}
                        {appointment.patient?.file_number ? ` • File: ${appointment.patient.file_number}` : ""}
                    </div>
                </div>

                {errorMessage && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                {needsLateStepFirst ? (
                    <div className="space-y-4">
                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                            <p className="font-semibold mb-1">Scheduled Time Passed</p>
                            <p>{lateWarning}</p>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-foreground/70 mb-1">
                                Check-in Remarks (Optional)
                            </label>
                            <input
                                type="text"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                placeholder="Optional arrival remarks..."
                                className="w-full rounded-lg border border-black/15 bg-white dark:border-white/15 dark:bg-zinc-800 px-3 py-2 text-xs text-foreground focus:border-purple-600 focus:outline-none"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="filled"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={handleConfirmLateStep}
                                className="bg-amber-600 hover:bg-amber-700 text-white"
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center gap-1.5">
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking In...
                                    </span>
                                ) : requiresPayment ? (
                                    "Confirm Late Check-In & Proceed to Payment"
                                ) : (
                                    "Confirm Late Check-In"
                                )}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        {isNewRegistration && (
                            <div
                                className={`rounded-xl border p-3.5 text-xs ${
                                    requiresPayment
                                        ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                                        : "border-black/10 bg-slate-50 dark:border-white/10 dark:bg-zinc-800/40"
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-foreground/80 flex items-center gap-1.5">
                                        <IndianRupee className="h-3.5 w-3.5" /> Consultation Fee
                                    </span>
                                    <span className="font-mono font-bold text-sm text-foreground">
                                        ₹{(requiresPayment ? outstandingValue : feeValue).toFixed(2)}
                                    </span>
                                </div>
                                <div className="mt-1 flex items-center justify-between text-[11px]">
                                    <span className="text-foreground/60">Payment Status</span>
                                    {paymentStatus === "paid" ? (
                                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                            <CheckCircle2 className="h-3 w-3" /> Paid (No further collection)
                                        </span>
                                    ) : paymentStatus === "not_required" ? (
                                        <span className="font-semibold text-foreground/70">Not Required</span>
                                    ) : (
                                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                                            Pending Collection
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {requiresPayment && (
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold text-foreground/80 mb-1">
                                        Payment Method <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value as ConsultationPaymentMethod)}
                                        className="w-full rounded-lg border border-black/15 bg-white dark:border-white/15 dark:bg-zinc-800 px-3 py-2 text-xs text-foreground focus:border-purple-600 focus:outline-none"
                                    >
                                        {PAYMENT_METHOD_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-foreground/80 mb-1">
                                        Reference Number (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={referenceNumber}
                                        onChange={(e) => setReferenceNumber(e.target.value)}
                                        placeholder="UPI / Card / Bank reference..."
                                        className="w-full rounded-lg border border-black/15 bg-white dark:border-white/15 dark:bg-zinc-800 px-3 py-2 text-xs text-foreground focus:border-purple-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-foreground/80 mb-1">
                                        Payment Notes (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={paymentNotes}
                                        onChange={(e) => setPaymentNotes(e.target.value)}
                                        placeholder="Optional payment note..."
                                        className="w-full rounded-lg border border-black/15 bg-white dark:border-white/15 dark:bg-zinc-800 px-3 py-2 text-xs text-foreground focus:border-purple-600 focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}

                        {!lateWarning && (
                            <div>
                                <label className="block text-xs font-medium text-foreground/70 mb-1">
                                    Check-in Remarks (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Optional arrival remarks..."
                                    className="w-full rounded-lg border border-black/15 bg-white dark:border-white/15 dark:bg-zinc-800 px-3 py-2 text-xs text-foreground focus:border-purple-600 focus:outline-none"
                                />
                            </div>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="filled"
                                size="sm"
                                disabled={isSubmitting}
                                className="bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1.5"
                            >
                                {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                {isSubmitting
                                    ? "Processing..."
                                    : requiresPayment
                                    ? `Collect ₹${outstandingValue.toFixed(2)} & Check In`
                                    : "Confirm Check In"}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
