"use client";

import React, { useState, useEffect, useCallback } from "react";
import { IndianRupee, RefreshCw, Loader2, ChevronDown, ChevronUp, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, type TodaysCollectionSummaryResponse } from "@/lib/api";

interface TodaysConsultationCollectionsCardProps {
    refreshSignal?: number;
}

export function TodaysConsultationCollectionsCard({
    refreshSignal = 0,
}: TodaysConsultationCollectionsCardProps) {
    const [data, setData] = useState<TodaysCollectionSummaryResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [showTransactions, setShowTransactions] = useState(false);

    const loadSummary = useCallback(async () => {
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const res = await api.getTodaysConsultationCollections();
            setData(res);
        } catch (err: any) {
            setErrorMessage(err.message || "Failed to load today's consultation collections.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSummary();
    }, [loadSummary, refreshSignal]);

    return (
        <div className="flex flex-col gap-4 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-zinc-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 dark:border-white/5 pb-4">
                <div>
                    <h2 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                        <IndianRupee className="h-4 w-4 text-emerald-600" />
                        Today&apos;s Consultation Collections
                    </h2>
                    <p className="text-xs text-foreground/60">
                        New Registration consultation fees collected today ({data?.date || "IST"})
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowTransactions((prev) => !prev)}
                        className="text-xs"
                    >
                        <Receipt className="h-3.5 w-3.5 mr-1.5" />
                        {showTransactions ? "Hide Transactions" : `Transactions (${data?.summary.transaction_count ?? 0})`}
                        {showTransactions ? <ChevronUp className="h-3.5 w-3.5 ml-1" /> : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        icon={RefreshCw}
                        onClick={loadSummary}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                </div>
            </div>

            {errorMessage && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                    {errorMessage}
                </div>
            )}

            {isLoading && !data ? (
                <div className="flex h-20 items-center justify-center text-xs text-foreground/50">
                    <Loader2 className="h-4 w-4 animate-spin mr-2 text-emerald-600" />
                    Loading today&apos;s collection summary...
                </div>
            ) : data ? (
                <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="rounded-xl border border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                                Total Collected Today
                            </span>
                            <div className="mt-1 text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400">
                                ₹{Number(data.summary.total_collected).toFixed(2)}
                            </div>
                        </div>

                        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50/60 dark:bg-zinc-800/40 p-4">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                                Transactions
                            </span>
                            <div className="mt-1 text-2xl font-bold text-foreground">
                                {data.summary.transaction_count}
                            </div>
                        </div>

                        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50/60 dark:bg-zinc-800/40 p-4">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                                Collected at Booking
                            </span>
                            <div className="mt-1 text-xl font-bold font-mono text-foreground">
                                ₹{Number(data.summary.booking_collected).toFixed(2)}
                            </div>
                        </div>

                        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50/60 dark:bg-zinc-800/40 p-4">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                                Collected at Check-in
                            </span>
                            <div className="mt-1 text-xl font-bold font-mono text-foreground">
                                ₹{Number(data.summary.check_in_collected).toFixed(2)}
                            </div>
                        </div>
                    </div>

                    {/* Payment Method Breakdown */}
                    <div className="flex flex-wrap gap-2">
                        {data.summary.by_payment_method.map((m) => (
                            <div
                                key={m.payment_method}
                                className="inline-flex items-center gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-zinc-800/50 px-3 py-1.5 text-xs"
                            >
                                <span className="font-semibold text-foreground/80">{m.label}:</span>
                                <span className="font-mono font-bold text-foreground">₹{Number(m.total).toFixed(2)}</span>
                                <span className="text-[11px] text-foreground/50">({m.count})</span>
                            </div>
                        ))}
                    </div>

                    {/* Today's Transaction List */}
                    {showTransactions && (
                        <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/10">
                            {data.transactions.length === 0 ? (
                                <div className="p-6 text-center text-xs text-foreground/50">
                                    No consultation payments collected today.
                                </div>
                            ) : (
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-black/10 bg-slate-50/60 dark:border-white/10 dark:bg-white/5 uppercase tracking-wider text-foreground/60 text-[10px]">
                                        <tr>
                                            <th className="px-3.5 py-2.5">Txn #</th>
                                            <th className="px-3.5 py-2.5">Time</th>
                                            <th className="px-3.5 py-2.5">Patient & File #</th>
                                            <th className="px-3.5 py-2.5">Doctor</th>
                                            <th className="px-3.5 py-2.5">Appt Ref</th>
                                            <th className="px-3.5 py-2.5">Stage</th>
                                            <th className="px-3.5 py-2.5">Method</th>
                                            <th className="px-3.5 py-2.5">Collected By</th>
                                            <th className="px-3.5 py-2.5 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                                        {data.transactions.map((txn) => (
                                            <tr key={txn.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                                                <td className="px-3.5 py-2.5 font-mono font-semibold text-purple-700 dark:text-purple-300">
                                                    {txn.transaction_number}
                                                </td>
                                                <td className="px-3.5 py-2.5 font-mono text-foreground/80">
                                                    {txn.paid_time}
                                                </td>
                                                <td className="px-3.5 py-2.5">
                                                    <div className="font-semibold text-foreground">{txn.patient_name || "—"}</div>
                                                    {txn.patient_file_number && (
                                                        <div className="text-[10px] font-mono text-foreground/60">
                                                            {txn.patient_file_number}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-3.5 py-2.5 text-foreground/80">{txn.doctor_name || "—"}</td>
                                                <td className="px-3.5 py-2.5 font-mono text-foreground/80">
                                                    {txn.appointment_reference || "—"}
                                                </td>
                                                <td className="px-3.5 py-2.5">
                                                    <span className="rounded bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold">
                                                        {txn.collection_stage_label}
                                                    </span>
                                                </td>
                                                <td className="px-3.5 py-2.5">
                                                    <div>{txn.payment_method_label}</div>
                                                    {txn.reference_number && (
                                                        <div className="text-[10px] font-mono text-foreground/50">
                                                            Ref: {txn.reference_number}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-3.5 py-2.5 text-foreground/80">
                                                    {txn.collected_by_name || "—"}
                                                </td>
                                                <td className="px-3.5 py-2.5 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                                                    ₹{Number(txn.amount).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                </>
            ) : null}
        </div>
    );
}
