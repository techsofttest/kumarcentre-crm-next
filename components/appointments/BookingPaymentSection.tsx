"use client";

import React from "react";
import { IndianRupee, CreditCard, Clock } from "lucide-react";
import type { ConsultationPaymentMethod } from "@/lib/api";

export const PAYMENT_METHOD_OPTIONS: Array<{ value: ConsultationPaymentMethod; label: string }> = [
    { value: "cash", label: "Cash" },
    { value: "upi", label: "UPI / QR" },
    { value: "card", label: "Credit / Debit Card" },
    { value: "bank_transfer", label: "Bank Transfer / NEFT" },
    { value: "other", label: "Other" },
];

export interface BookingPaymentSectionProps {
    appointmentType: string;
    doctorName?: string;
    consultationFee: number;
    collectPayment: boolean;
    onCollectPaymentChange: (collect: boolean) => void;
    paymentMethod: ConsultationPaymentMethod;
    onPaymentMethodChange: (method: ConsultationPaymentMethod) => void;
    paymentReference: string;
    onPaymentReferenceChange: (ref: string) => void;
    paymentNotes: string;
    onPaymentNotesChange: (notes: string) => void;
}

export function BookingPaymentSection({
    appointmentType,
    doctorName,
    consultationFee,
    collectPayment,
    onCollectPaymentChange,
    paymentMethod,
    onPaymentMethodChange,
    paymentReference,
    onPaymentReferenceChange,
    paymentNotes,
    onPaymentNotesChange,
}: BookingPaymentSectionProps) {
    if (appointmentType !== "new_registration") {
        return null;
    }

    const formattedFee = Number.isFinite(consultationFee) ? consultationFee.toFixed(2) : "0.00";
    const hasFee = consultationFee > 0;

    return (
        <div className="rounded-xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-zinc-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/5 dark:border-white/5 pb-3">
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 flex items-center gap-2">
                        <IndianRupee className="h-4 w-4" /> Consultation Fee
                    </h2>
                    <p className="text-xs text-foreground/60 mt-0.5">
                        {doctorName ? `Applicable fee for ${doctorName} (New Registration)` : "Select a doctor to view consultation fee"}
                    </p>
                </div>
                <div className="text-right">
                    <span className="text-[11px] uppercase tracking-wider text-foreground/50 block">Consultation Fee</span>
                    <span className="text-lg font-bold font-mono text-foreground">₹{formattedFee}</span>
                </div>
            </div>

            {!hasFee ? (
                <div className="rounded-lg border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-zinc-800/40 px-4 py-3 text-xs text-foreground/70">
                    No consultation fee configured for this doctor (`₹0.00`). Payment status will be recorded as <span className="font-semibold">Not Required</span>.
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => onCollectPaymentChange(false)}
                            className={`flex items-start gap-3 text-left p-3.5 rounded-xl border transition-all ${
                                !collectPayment
                                    ? "border-purple-600 bg-purple-50/60 dark:bg-purple-950/30 ring-1 ring-purple-600"
                                    : "border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20 bg-white dark:bg-zinc-800/40"
                            }`}
                        >
                            <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                                <div className="text-xs font-bold text-foreground">Collect at Check-in</div>
                                <div className="text-[11px] text-foreground/60 mt-0.5">
                                    Save appointment with Pending payment; collect ₹{formattedFee} on arrival.
                                </div>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => onCollectPaymentChange(true)}
                            className={`flex items-start gap-3 text-left p-3.5 rounded-xl border transition-all ${
                                collectPayment
                                    ? "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/30 ring-1 ring-emerald-600"
                                    : "border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20 bg-white dark:bg-zinc-800/40"
                            }`}
                        >
                            <CreditCard className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                                <div className="text-xs font-bold text-foreground">Collect Now</div>
                                <div className="text-[11px] text-foreground/60 mt-0.5">
                                    Record full ₹{formattedFee} payment immediately with booking.
                                </div>
                            </div>
                        </button>
                    </div>

                    {collectPayment && (
                        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/30 dark:bg-emerald-950/15 p-4 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-foreground/80 mb-1">
                                        Payment Method <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(e) => onPaymentMethodChange(e.target.value as ConsultationPaymentMethod)}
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
                                        Transaction / Reference # (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={paymentReference}
                                        onChange={(e) => onPaymentReferenceChange(e.target.value)}
                                        placeholder="e.g. UPI UTR, Card Auth Code"
                                        className="w-full rounded-lg border border-black/15 bg-white dark:border-white/15 dark:bg-zinc-800 px-3 py-2 text-xs text-foreground focus:border-purple-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-foreground/80 mb-1">
                                    Payment Notes (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={paymentNotes}
                                    onChange={(e) => onPaymentNotesChange(e.target.value)}
                                    placeholder="Optional front desk payment remarks..."
                                    className="w-full rounded-lg border border-black/15 bg-white dark:border-white/15 dark:bg-zinc-800 px-3 py-2 text-xs text-foreground focus:border-purple-600 focus:outline-none"
                                />
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
