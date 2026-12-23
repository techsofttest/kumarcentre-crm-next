"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Receipt,
    Search,
    Loader2,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertifyToast } from "@/components/ui/alertify-toast";
import { api } from "@/lib/api";
import { getRoleDashboardPath, normalizeRole } from "@/lib/roles";
import { formatIstDate } from "@/lib/date-utils";

interface ConsultationLedgerEntry {
    id: number;
    transaction_number: string;
    paid_at: string | null;
    paid_at_formatted: string | null;
    amount: number;
    payment_method: string;
    payment_method_label: string;
    reference_number: string | null;
    collection_stage: string;
    collection_stage_label: string;
    appointment_id: number;
    appointment_reference: string | null;
    appointment_date: string | null;
    appointment_status: string | null;
    patient_name: string | null;
    patient_file_number: string | null;
    patient_mobile_number: string | null;
    doctor_name: string | null;
    collected_by_name: string | null;
    notes: string | null;
}

export default function ConsultationLedgerPage() {
    const router = useRouter();

    const [entries, setEntries] = useState<ConsultationLedgerEntry[]>([]);
    const [summary, setSummary] = useState({
        total_collected: 0,
        booking_collected: 0,
        check_in_collected: 0,
        pending_fees: 0,
        transaction_count: 0,
    });
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [isUnauthorized, setIsUnauthorized] = useState(false);

    const [searchQuery, setSearchQuery] = useState("");
    const [stageFilter, setStageFilter] = useState<"" | "booking" | "check_in">("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        const storedRole = localStorage.getItem("userRole");
        const normalized = normalizeRole(storedRole);
        if (normalized !== "admin" && normalized !== "Receptionist") {
            setIsUnauthorized(true);
            router.replace(getRoleDashboardPath(storedRole));
        }
    }, [router]);

    const fetchLedger = async () => {
        const storedRole = typeof window !== "undefined" ? localStorage.getItem("userRole") : null;
        const normalized = normalizeRole(storedRole);
        if (normalized !== "admin" && normalized !== "Receptionist") {
            return;
        }

        setIsLoading(true);
        setErrorMessage(null);
        try {
            const res = await api.getConsultationLedger({
                page,
                search: searchQuery.trim() || undefined,
                collection_stage: stageFilter || undefined,
            });
            setEntries(res.data || []);
            setSummary(res.summary);
            setMeta(res.meta || { current_page: 1, last_page: 1, total: 0 });
        } catch (err: any) {
            setErrorMessage(err.message || "Failed to load consultation fee ledger.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchLedger();
        }, 250);
        return () => clearTimeout(timer);
    }, [page, searchQuery, stageFilter]);

    if (isUnauthorized) {
        return null;
    }

    return (
        <div className="flex flex-col min-h-screen w-full bg-background p-6 md:p-8 space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                        <Receipt className="h-8 w-8 text-purple-600" />
                        Consultation Fee Ledger
                    </h1>
                    <p className="text-sm text-foreground/60 mt-1">
                        Read-only ledger of New Registration consultation fee collections across Booking and Check-in
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={fetchLedger} disabled={isLoading} className="gap-2">
                        <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                        Refresh Ledger
                    </Button>

                    <Link href="/dashboard/appointments">
                        <Button variant="outline" size="sm" className="gap-2">
                            <Calendar className="h-4 w-4 text-purple-600" />
                            Appointments
                        </Button>
                    </Link>
                </div>
            </div>

            <AlertifyToast type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />

            {/* Financial Overview Cards (4 KPIs) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-5 space-y-1 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Total Collections</span>
                    <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                        ₹{summary.total_collected.toLocaleString()}
                    </div>
                    <span className="text-xs text-emerald-600/80">
                        {summary.transaction_count} recorded {summary.transaction_count === 1 ? "payment" : "payments"}
                    </span>
                </div>

                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-5 space-y-1 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Collected at Booking</span>
                    <div className="text-2xl font-bold font-mono text-foreground mt-1">
                        ₹{summary.booking_collected.toLocaleString()}
                    </div>
                    <span className="text-xs text-foreground/50">Upfront desk collections</span>
                </div>

                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-5 space-y-1 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Collected at Check-in</span>
                    <div className="text-2xl font-bold font-mono text-purple-600 dark:text-purple-400 mt-1">
                        ₹{summary.check_in_collected.toLocaleString()}
                    </div>
                    <span className="text-xs text-purple-600/80">Settled on arrival</span>
                </div>

                <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-5 space-y-1 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Pending Fees</span>
                    <div className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
                        ₹{summary.pending_fees.toLocaleString()}
                    </div>
                    <span className="text-xs text-amber-600/80">Awaiting check-in collection</span>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    {[
                        { value: "" as const, label: "All Stages" },
                        { value: "booking" as const, label: "At Booking" },
                        { value: "check_in" as const, label: "At Check-in" },
                    ].map((opt) => (
                        <button
                            key={opt.value || "all"}
                            type="button"
                            onClick={() => {
                                setPage(1);
                                setStageFilter(opt.value);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                stageFilter === opt.value
                                    ? "bg-purple-600 text-white"
                                    : "border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 text-foreground/70 hover:text-foreground"
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                    <input
                        type="text"
                        placeholder="Search Txn #, Appt Ref, Patient, Doctor..."
                        value={searchQuery}
                        onChange={(e) => {
                            setPage(1);
                            setSearchQuery(e.target.value);
                        }}
                        className="h-10 w-full rounded-lg border border-black/15 bg-white dark:bg-zinc-900 pl-9 pr-4 text-xs text-foreground focus:border-purple-600 focus:outline-none dark:border-white/15"
                    />
                </div>
            </div>

            {/* Read-Only Consultation Ledger Table */}
            <div className="rounded-xl border border-black/15 bg-white dark:bg-zinc-900 dark:border-white/15 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-foreground">
                        <thead className="border-b border-black/10 bg-zinc-50 text-[11px] uppercase tracking-wider text-foreground/60 dark:border-white/10 dark:bg-zinc-800/50">
                            <tr>
                                <th className="px-5 py-3.5 font-bold">Txn #</th>
                                <th className="px-5 py-3.5 font-bold">Paid At</th>
                                <th className="px-5 py-3.5 font-bold">Patient / Appt Ref</th>
                                <th className="px-5 py-3.5 font-bold">Doctor</th>
                                <th className="px-5 py-3.5 font-bold">Collection Stage</th>
                                <th className="px-5 py-3.5 font-bold">Payment Method</th>
                                <th className="px-5 py-3.5 text-right font-bold">Amount (₹)</th>
                                <th className="px-5 py-3.5 font-bold">Collected By</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5 dark:divide-white/5">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={8} className="py-12 text-center text-foreground/50">
                                        <div className="flex items-center justify-center gap-2">
                                            <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
                                            <span>Loading consultation fee ledger...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : entries.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-12 text-center text-foreground/50">
                                        No consultation fee payments found matching your query.
                                    </td>
                                </tr>
                            ) : (
                                entries.map((e) => (
                                    <tr key={e.id} className="hover:bg-black/[.02] dark:hover:bg-white/[.02]">
                                        <td className="px-5 py-4 font-mono font-bold text-purple-600 whitespace-nowrap">
                                            {e.transaction_number}
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span>{e.paid_at_formatted || formatIstDate(e.paid_at, "—")}</span>
                                                {e.appointment_date && (
                                                    <span className="text-[11px] text-foreground/50">
                                                        Appt: {formatIstDate(e.appointment_date, e.appointment_date)}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-foreground">{e.patient_name || "—"}</span>
                                                <div className="flex items-center gap-1.5 text-[11px] text-foreground/50">
                                                    {e.appointment_reference && (
                                                        <span className="font-mono">Appt: {e.appointment_reference}</span>
                                                    )}
                                                    {e.patient_file_number && (
                                                        <span className="font-mono">({e.patient_file_number})</span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap font-medium text-foreground/80">
                                            {e.doctor_name || "—"}
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                                    e.collection_stage === "booking"
                                                        ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                                                        : "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300"
                                                }`}
                                            >
                                                {e.collection_stage_label}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="font-medium uppercase text-foreground/70">
                                                    {e.payment_method_label || e.payment_method || "—"}
                                                </span>
                                                {e.reference_number && (
                                                    <span className="text-[11px] font-mono text-foreground/50">
                                                        Ref: {e.reference_number}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                                            +₹{Number(e.amount || 0).toLocaleString()}
                                        </td>

                                        <td className="px-5 py-4 text-foreground/70 whitespace-nowrap">
                                            {e.collected_by_name || "—"}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {meta.last_page > 1 && (
                    <div className="flex items-center justify-between border-t border-black/10 dark:border-white/10 px-5 py-3.5 text-xs">
                        <span className="text-foreground/60">
                            Page {meta.current_page} of {meta.last_page} ({meta.total} transactions)
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1 || isLoading}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="h-8 px-2.5"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= meta.last_page || isLoading}
                                onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                                className="h-8 px-2.5"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
