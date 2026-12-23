"use client";

import React from "react";
import { IndianRupee, CheckCircle2, Clock } from "lucide-react";
import type { AppointmentPaymentItem } from "@/lib/api";

export interface AppointmentPaymentBadgeProps {
    appointmentType?: string | null;
    paymentStatus?: string | null;
    consultationFee?: string | number | null;
}

export function AppointmentPaymentBadge({
    appointmentType,
    paymentStatus,
    consultationFee,
}: AppointmentPaymentBadgeProps) {
    if (appointmentType !== "new_registration") {
        return null;
    }

    const fee = Number(consultationFee ?? 0);

    if (paymentStatus === "paid") {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-semibold">
                <CheckCircle2 className="h-3 w-3" />
                Paid ₹{fee.toFixed(0)}
            </span>
        );
    }

    if (paymentStatus === "pending" && fee > 0) {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 text-[10px] font-semibold">
                <Clock className="h-3 w-3" />
                Fee Pending ₹{fee.toFixed(0)}
            </span>
        );
    }

    return (
        <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 px-2 py-0.5 text-[10px] font-medium">
            Fee Not Required
        </span>
    );
}

interface AppointmentPaymentSummaryBoxProps {
    appointmentType?: string | null;
    consultationFee?: string | number | null;
    paidAmount?: string | number | null;
    outstandingAmount?: string | number | null;
    paymentStatus?: string | null;
    paymentStatusLabel?: string | null;
    payments?: AppointmentPaymentItem[];
}

export function AppointmentPaymentSummaryBox({
    appointmentType,
    consultationFee,
    paidAmount,
    outstandingAmount,
    paymentStatus,
    paymentStatusLabel,
    payments = [],
}: AppointmentPaymentSummaryBoxProps) {
    if (appointmentType !== "new_registration") {
        return null;
    }

    const fee = Number(consultationFee ?? 0);
    const paid = Number(paidAmount ?? 0);
    const outstanding = Number(outstandingAmount ?? (paymentStatus === "pending" ? Math.max(0, fee - paid) : 0));

    return (
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-zinc-800/40 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-black/5 dark:border-white/5 pb-2">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5 text-purple-600" />
                    Consultation Payment
                </span>
                <AppointmentPaymentBadge
                    appointmentType={appointmentType}
                    paymentStatus={paymentStatus}
                    consultationFee={fee}
                />
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                    <span className="text-foreground/50 block">Consultation Fee</span>
                    <span className="font-mono font-bold text-foreground">₹{fee.toFixed(2)}</span>
                </div>
                <div>
                    <span className="text-foreground/50 block">Amount Paid</span>
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        ₹{paid.toFixed(2)}
                    </span>
                </div>
                <div>
                    <span className="text-foreground/50 block">Outstanding</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                        ₹{outstanding.toFixed(2)}
                    </span>
                </div>
            </div>

            {payments.length > 0 ? (
                <div className="space-y-2 pt-2 border-t border-black/5 dark:border-white/5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">
                        Payment History
                    </div>
                    {payments.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-2.5 text-[11px] space-y-1"
                        >
                            <div className="flex items-center justify-between font-semibold">
                                <span className="font-mono text-purple-700 dark:text-purple-300">
                                    {p.transaction_number}
                                </span>
                                <span className="font-mono text-emerald-700 dark:text-emerald-400">
                                    ₹{Number(p.amount).toFixed(2)}
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-1 text-foreground/70">
                                <span>
                                    {p.payment_method_label} • {p.collection_stage_label}
                                </span>
                                <span>{p.paid_at_formatted || p.paid_at}</span>
                            </div>
                            {(p.reference_number || p.collected_by?.name) && (
                                <div className="flex flex-wrap items-center justify-between gap-1 text-foreground/60">
                                    <span>{p.reference_number ? `Ref: ${p.reference_number}` : ""}</span>
                                    <span>{p.collected_by?.name ? `By: ${p.collected_by.name}` : ""}</span>
                                </div>
                            )}
                            {p.notes && <div className="text-foreground/60 italic">{p.notes}</div>}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-[11px] text-foreground/60">
                    Status: {paymentStatusLabel || (paymentStatus === "not_required" ? "Not Required" : "Pending Collection at Check-in")}
                </div>
            )}
        </div>
    );
}
