import { allCountries, CountryData } from 'country-telephone-data';

export const DEFAULT_COUNTRY: CountryData =
  allCountries.find((c) => c.iso2 === 'eg') ?? {
    name: 'Egypt',
    iso2: 'eg',
    dialCode: '20',
    priority: 0,
  };

const COUNTRIES_BY_DIAL_DESC = [...allCountries].sort(
  (a, b) => b.dialCode.length - a.dialCode.length
);

export function parsePhoneNumber(phone: string | undefined | null): {
  country: CountryData;
  localNumber: string;
} {
  const raw = (phone ?? '').trim();
  if (!raw) {
    return { country: DEFAULT_COUNTRY, localNumber: '' };
  }

  if (raw.startsWith('+')) {
    const matched = COUNTRIES_BY_DIAL_DESC.find((c) => raw.startsWith(`+${c.dialCode}`));
    if (matched) {
      let local = raw.slice(matched.dialCode.length + 1);
      if (matched.iso2 === 'eg' && local.startsWith('0')) {
        local = local.slice(1);
      }
      return { country: matched, localNumber: local };
    }
  }

  if (/^01[0125][0-9]{8}$/.test(raw)) {
    return { country: DEFAULT_COUNTRY, localNumber: raw.slice(1) };
  }

  return { country: DEFAULT_COUNTRY, localNumber: raw };
}

export function formatPhoneNumber(
  rawInput: string,
  country: CountryData
): { phone: string; error: string } {
  const cleaned = rawInput.replace(/\s+/g, '').trim();
  if (!cleaned) {
    return { phone: '', error: '' };
  }

  if (country.iso2 === 'eg') {
    const local = cleaned.startsWith('0') ? cleaned : `0${cleaned}`;
    if (!/^01[0125][0-9]{8}$/.test(local)) {
      return {
        phone: '',
        error: 'Please enter a valid Egyptian mobile number (e.g. 01551234567)',
      };
    }
    return { phone: local, error: '' };
  }

  return { phone: `+${country.dialCode}${cleaned}`, error: '' };
}
