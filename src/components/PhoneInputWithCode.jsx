import React, { useMemo } from 'react';
import { Country } from 'country-state-city';

const COUNTRY_CODES = (() => {
  const seen = new Set();
  const priorityIso = ['GB', 'IN', 'US', 'CA', 'AU', 'AE', 'SG', 'DE', 'FR'];
  const all = Country.getAllCountries()
    .map((c) => {
      const cleanCode = String(c.phonecode || '').replace(/[^0-9]/g, '');
      return cleanCode ? { iso: c.isoCode, name: c.name, code: `+${cleanCode}` } : null;
    })
    .filter(Boolean);

  const prioritized = [];
  priorityIso.forEach((iso) => {
    const match = all.find((item) => item.iso === iso);
    if (match && !seen.has(`${match.iso}-${match.code}`)) {
      seen.add(`${match.iso}-${match.code}`);
      prioritized.push(match);
    }
  });

  const rest = all
    .filter((item) => {
      const key = `${item.iso}-${item.code}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return [...prioritized, ...rest];
})();

const SORTED_CODES_BY_LEN = [...new Set(COUNTRY_CODES.map((c) => c.code))].sort((a, b) => b.length - a.length);

const splitPhoneValue = (val, defaultCode = '+44') => {
  const str = String(val || '').trim();
  if (!str) return { code: defaultCode, number: '' };
  if (str.startsWith('+')) {
    const matched = SORTED_CODES_BY_LEN.find((c) => str === c || str.startsWith(`${c} `) || str.startsWith(c));
    if (matched) {
      return {
        code: matched,
        number: str.slice(matched.length).trim(),
      };
    }
  }
  return { code: defaultCode, number: str };
};

const PhoneInputWithCode = ({ value, onChange, placeholder = 'Phone number', defaultCode = '+44', hasError = false }) => {
  const { code, number } = useMemo(() => splitPhoneValue(value, defaultCode), [value, defaultCode]);

  const handleCodeChange = (newCode) => {
    onChange(number ? `${newCode} ${number}` : '');
  };

  const handleNumberChange = (newNum) => {
    const trimmed = newNum.replace(/^\s+/, '');
    onChange(trimmed ? `${code} ${trimmed}` : '');
  };

  return (
    <div className="accd-phone-group">
      <select
        className="form-select accd-phone-code-select"
        value={code}
        onChange={(e) => handleCodeChange(e.target.value)}
        aria-label="Country dial code"
      >
        {COUNTRY_CODES.map((item) => (
          <option key={`${item.iso}-${item.code}`} value={item.code}>
            {item.iso} ({item.code})
          </option>
        ))}
      </select>
      <input
        type="text"
        className={`form-input accd-phone-num-input${hasError ? ' accd-phone-input-error' : ''}`}
        placeholder={placeholder}
        value={number}
        onChange={(e) => handleNumberChange(e.target.value)}
      />
    </div>
  );
};

export default PhoneInputWithCode;
