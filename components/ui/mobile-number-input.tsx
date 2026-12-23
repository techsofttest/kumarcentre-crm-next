"use client";

import React, { useState } from "react";
import {
  DEFAULT_COUNTRY_CODE,
  SUPPORTED_COUNTRY_CODES,
  formatFullPhoneNumber,
  sanitizeNationalDigits,
  splitPhoneNumber,
  validatePhoneValue,
  type CountryCodeOption,
} from "@/lib/phone";

export interface MobileNumberInputProps {
  value: string;
  onChange: (fullNumber: string) => void;
  countryCode?: string;
  onCountryCodeChange?: (code: string) => void;
  countryCodes?: CountryCodeOption[];
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  label?: string;
  id?: string;
  name?: string;
  className?: string;
  inputClassName?: string;
  error?: string | null;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export function MobileNumberInput({
  value,
  onChange,
  countryCode: controlledCountryCode,
  onCountryCodeChange,
  countryCodes = SUPPORTED_COUNTRY_CODES,
  required = false,
  disabled = false,
  readOnly = false,
  placeholder = "Enter digits only",
  label = "Mobile number",
  id,
  name,
  className = "",
  inputClassName = "",
  error: externalError,
  onKeyDown,
}: MobileNumberInputProps) {
  const [touched, setTouched] = useState(false);

  const parsed = splitPhoneNumber(
    value,
    controlledCountryCode || DEFAULT_COUNTRY_CODE
  );
  const activeCountryCode = controlledCountryCode || parsed.countryCode;
  const nationalDigits = parsed.nationalNumber;

  const internalError = touched
    ? validatePhoneValue(value, { required, label })
    : null;
  const displayedError = externalError || internalError;

  const handleDigitsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = sanitizeNationalDigits(e.target.value);
    onChange(formatFullPhoneNumber(activeCountryCode, digitsOnly));
  };

  const handleCountryChange = (nextCode: string) => {
    onCountryCodeChange?.(nextCode);
    if (nationalDigits) {
      onChange(formatFullPhoneNumber(nextCode, nationalDigits));
    }
  };

  const hasMultipleCodes = countryCodes.length > 1 && Boolean(onCountryCodeChange);

  return (
    <div className={className}>
      <div
        className={`flex items-stretch overflow-hidden rounded-lg border bg-white dark:bg-zinc-900 transition-colors ${
          displayedError
            ? "border-red-400 focus-within:border-red-500"
            : "border-black/15 dark:border-white/15 focus-within:border-purple-600"
        } ${disabled ? "opacity-60" : ""}`}
      >
        {hasMultipleCodes ? (
          <select
            aria-label="Country code"
            value={activeCountryCode}
            disabled={disabled || readOnly}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="border-r border-black/10 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800 px-2.5 text-xs font-semibold text-foreground/80 focus:outline-none"
          >
            {countryCodes.map((cc) => (
              <option key={cc.code} value={cc.code}>
                {cc.code}
              </option>
            ))}
          </select>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex items-center border-r border-black/10 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800 px-3 text-xs font-semibold text-foreground/80 select-none"
          >
            {activeCountryCode}
          </span>
        )}

        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={nationalDigits}
          onChange={handleDigitsChange}
          onBlur={() => setTouched(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={`w-full bg-transparent px-3 py-2 text-xs text-foreground placeholder:text-foreground/40 focus:outline-none ${inputClassName}`}
        />
      </div>

      {displayedError && (
        <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
          {displayedError}
        </p>
      )}
    </div>
  );
}
