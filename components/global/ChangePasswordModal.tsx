"use client";

import { useState, useEffect } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";

interface ChangePasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

export function ChangePasswordModal({ isOpen, onClose, onSuccess }: ChangePasswordModalProps) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setShowCurrent(false);
            setShowNew(false);
            setShowConfirm(false);
            setErrorMessage(null);
        }
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (newPassword.length < 8) {
            setErrorMessage("New password must be at least 8 characters long.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMessage("New password and confirmation do not match.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await api.changePassword({
                current_password: currentPassword,
                password: newPassword,
                password_confirmation: confirmPassword,
            });
            onClose();
            onSuccess?.(res.message || "Password changed successfully.");
        } catch (err: unknown) {
            if (err instanceof ApiError) {
                setErrorMessage(err.message || "Failed to update password.");
            } else {
                setErrorMessage("Failed to update password.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Change Password"
            description="Update your account password. Minimum 8 characters required."
            maxWidth="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {errorMessage && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                        <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-foreground/70">
                        Current Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <input
                            type={showCurrent ? "text" : "password"}
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-lg border border-black/10 bg-slate-50 px-3 py-2 pr-9 text-xs text-foreground focus:border-purple-600 focus:outline-none dark:border-white/10 dark:bg-zinc-800/60"
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrent((v) => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-foreground/50 hover:text-foreground"
                            aria-label={showCurrent ? "Hide current password" : "Show current password"}
                        >
                            {showCurrent ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-foreground/70">
                        New Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <input
                            type={showNew ? "text" : "password"}
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            className="w-full rounded-lg border border-black/10 bg-slate-50 px-3 py-2 pr-9 text-xs text-foreground focus:border-purple-600 focus:outline-none dark:border-white/10 dark:bg-zinc-800/60"
                        />
                        <button
                            type="button"
                            onClick={() => setShowNew((v) => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-foreground/50 hover:text-foreground"
                            aria-label={showNew ? "Hide new password" : "Show new password"}
                        >
                            {showNew ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-foreground/70">
                        Confirm New Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <input
                            type={showConfirm ? "text" : "password"}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full rounded-lg border border-black/10 bg-slate-50 px-3 py-2 pr-9 text-xs text-foreground focus:border-purple-600 focus:outline-none dark:border-white/10 dark:bg-zinc-800/60"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirm((v) => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-foreground/50 hover:text-foreground"
                            aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                        >
                            {showConfirm ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>

                <div className="space-y-1 rounded-lg border border-black/5 bg-slate-50 p-3 text-[11px] text-foreground/60 dark:border-white/5 dark:bg-zinc-800/40">
                    <span className="flex items-center gap-1 font-semibold text-foreground/80">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        Password Requirements
                    </span>
                    <p>• Must be at least 8 characters in length.</p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="filled"
                        size="sm"
                        disabled={isSubmitting || !currentPassword || !newPassword || !confirmPassword}
                        className="flex items-center gap-1.5 bg-purple-600 font-semibold text-white hover:bg-purple-700"
                    >
                        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        <Lock className="h-4 w-4" />
                        Update Password
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
