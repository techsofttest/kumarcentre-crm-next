export interface CountryCodeOption {
  code: string;
  label: string;
}

export const DEFAULT_COUNTRY_CODE = "+91";

export const SUPPORTED_COUNTRY_CODES: CountryCodeOption[] = [
  { code: "+91", label: "India (+91)" },
];

export function sanitizeNationalDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function splitPhoneNumber(
  value: string | null | undefined,
  defaultCountryCode: string = DEFAULT_COUNTRY_CODE
): { countryCode: string; nationalNumber: string } {
  const trimmed = (value ?? "").trim();
  if (!trimmed) {
    return { countryCode: defaultCountryCode, nationalNumber: "" };
  }

  if (trimmed.startsWith("+")) {
    const sorted = [...SUPPORTED_COUNTRY_CODES].sort(
      (a, b) => b.code.length - a.code.length
    );

    for (const option of sorted) {
      if (trimmed.startsWith(option.code)) {
        return {
          countryCode: option.code,
          nationalNumber: sanitizeNationalDigits(
            trimmed.slice(option.code.length)
          ),
        };
      }
    }
  }

  return {
    countryCode: defaultCountryCode,
    nationalNumber: sanitizeNationalDigits(trimmed),
  };
}

export function formatFullPhoneNumber(
  countryCode: string,
  nationalNumber: string
): string {
  const digits = sanitizeNationalDigits(nationalNumber);
  if (!digits) {
    return "";
  }
  return `${countryCode}${digits}`;
}

export function validatePhoneValue(
  value: string | null | undefined,
  options: { required?: boolean; label?: string } = {}
): string | null {
  const { required = false, label = "Mobile number" } = options;
  const { nationalNumber } = splitPhoneNumber(value);

  if (!nationalNumber) {
    return required ? `${label} is required.` : null;
  }

  if (!/^\d+$/.test(nationalNumber)) {
    return `${label} must contain digits only.`;
  }

  return null;
}
