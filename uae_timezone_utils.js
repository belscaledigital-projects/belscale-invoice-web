/**
 * Novarae Nexus - Unified UAE Timezone & Business Day Utilities
 * Official Standard: Gulf Standard Time (GST), UTC+4 (IANA: 'Asia/Dubai')
 * Ensures all portal metrics, invoices, proposals, and timestamps render
 * consistently in UAE time regardless of client location.
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    const exportsObj = factory();
    root.NovaraeTimezone = exportsObj;
    // Expose primary helper functions directly to window for seamless access
    Object.keys(exportsObj).forEach(key => {
      if (typeof root[key] === 'undefined') {
        root[key] = exportsObj[key];
      }
    });
  }
}(typeof self !== 'undefined' ? self : this, function () {

  const UAE_TIMEZONE = 'Asia/Dubai';

  /**
   * Returns current Date instance
   */
  function getUaeNow() {
    return new Date();
  }

  /**
   * Returns current ISO string
   */
  function getUaeIsoString(dateInput) {
    const d = dateInput ? (dateInput instanceof Date ? dateInput : new Date(dateInput)) : new Date();
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }

  /**
   * Returns 'YYYY-MM-DD' representing calendar date in Asia/Dubai
   */
  function getUaeDateString(dateInput) {
    const d = dateInput ? (dateInput instanceof Date ? dateInput : new Date(dateInput)) : new Date();
    if (isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: UAE_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d);
  }

  /**
   * Extracts { year, month, day, ymdStr } in Asia/Dubai calendar
   */
  function getUaeYMD(dateInput) {
    if (!dateInput) return null;
    let d;
    if (dateInput instanceof Date) {
      d = dateInput;
    } else if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
      const [y, m, day] = dateInput.trim().split('-').map(Number);
      return { year: y, month: m, day: day, ymdStr: dateInput.trim() };
    } else {
      d = new Date(dateInput);
    }
    if (isNaN(d.getTime())) return null;

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: UAE_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d).split('-');

    return {
      year: parseInt(parts[0], 10),
      month: parseInt(parts[1], 10),
      day: parseInt(parts[2], 10),
      ymdStr: parts.join('-')
    };
  }

  /**
   * Formats a date to standard display in UAE timezone
   * e.g. "11 Oct 2026"
   */
  function formatUaeDate(dateInput, formatType) {
    if (!dateInput) return '';
    let d;
    if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
      const [y, m, day] = dateInput.trim().split('-').map(Number);
      d = new Date(Date.UTC(y, m - 1, day, 12, 0, 0)); // Midday UTC avoids edge date shifts
    } else {
      d = new Date(dateInput);
    }
    if (isNaN(d.getTime())) return String(dateInput);

    let opts = { timeZone: UAE_TIMEZONE, day: 'numeric', month: 'short', year: 'numeric' };
    if (formatType === 'long') {
      opts = { timeZone: UAE_TIMEZONE, day: 'numeric', month: 'long', year: 'numeric' };
    } else if (formatType === 'iso') {
      return getUaeDateString(d);
    } else if (formatType === 'day-month') {
      opts = { timeZone: UAE_TIMEZONE, day: 'numeric', month: 'short' };
    }
    return new Intl.DateTimeFormat('en-US', opts).format(d);
  }

  /**
   * Formats date + time in UAE timezone
   * e.g. "11 Oct 2026, 04:30 PM GST"
   */
  function formatUaeDateTime(dateInput) {
    if (!dateInput) return '';
    const d = (dateInput instanceof Date) ? dateInput : new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);

    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: UAE_TIMEZONE,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(d);
    return `${formatted} GST`;
  }

  /**
   * Adds specified number of days to a date in UAE timezone
   */
  function addUaeDays(dateInput, numDays) {
    const ymd = getUaeYMD(dateInput) || getUaeYMD(new Date());
    if (!ymd) return getUaeDateString(new Date());
    const utc = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day + (numDays || 0)));
    return getUaeDateString(utc);
  }

  /**
   * Universal Date Display Helper
   * Formats ISO strings, dates, or timestamps into clean DD/MM/YYYY
   * Resolves glitches with raw ISO timestamps and manual string slicing
   */
  function formatDisplayDate(rawDate) {
    if (!rawDate) return 'N/A';
    try {
      const str = String(rawDate).trim();
      if (!str || str === 'N/A' || str === '—' || str === 'undefined' || str === 'null') return 'N/A';

      // Already in DD/MM/YYYY format
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
        return str;
      }

      // Handle ISO strings directly: extract YYYY-MM-DD regardless of trailing timezone
      const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (isoMatch) {
        const [, year, month, day] = isoMatch;
        return `${day}/${month}/${year}`;
      }

      // Fallback to Date object parsing
      const parsed = new Date(str);
      if (!isNaN(parsed.getTime())) {
        const day = String(parsed.getDate()).padStart(2, '0');
        const month = String(parsed.getMonth() + 1).padStart(2, '0');
        const year = parsed.getFullYear();
        return `${day}/${month}/${year}`;
      }

      return str;
    } catch {
      return String(rawDate).split('T')[0] || 'N/A';
    }
  }

  /**
   * Normalizes any date or ISO string to standard HTML5 input value (YYYY-MM-DD)
   */
  function formatInputDate(rawDate) {
    if (!rawDate) return '';
    const str = String(rawDate).trim();
    const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
    try {
      const d = new Date(str);
      if (!isNaN(d.getTime())) {
        return d.toISOString().substring(0, 10);
      }
    } catch (e) {}
    return '';
  }

  /**
   * Accurately calculates elapsed days/business days starting from Day 1 on kickoff date.
   * Rolls over to Day 2, Day 3, etc. immediately after 12:00 AM (midnight) UAE calendar time.
   * Business days count Monday through Friday (skipping Saturday and Sunday).
   * Calendar days count every consecutive day.
   */
  function calculateUaeElapsedDays(kickoffDate, now, targetText) {
    if (!kickoffDate) return 1;
    const start = getUaeYMD(kickoffDate);
    const current = getUaeYMD(now || new Date());
    if (!start || !current) return 1;

    // If current calendar date is before start date in UAE, it's Day 1
    if (current.ymdStr < start.ymdStr) return 1;
    if (current.ymdStr === start.ymdStr) return 1;

    const isBusinessDays = !/calendar\s+days/i.test(targetText || '21 Business Days');

    let elapsed = 1; // Kickoff day itself counts as Day 1
    let curUtc = new Date(Date.UTC(start.year, start.month - 1, start.day));
    const endUtc = new Date(Date.UTC(current.year, current.month - 1, current.day));

    while (curUtc < endUtc) {
      curUtc.setUTCDate(curUtc.getUTCDate() + 1);
      const dayOfWeek = curUtc.getUTCDay(); // 0 = Sun, 6 = Sat
      if (isBusinessDays) {
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
          elapsed++;
        }
      } else {
        elapsed++;
      }
    }
    return Math.max(1, elapsed);
  }

  return {
    UAE_TIMEZONE,
    getUaeNow,
    getUaeIsoString,
    getUaeDateString,
    getUaeYMD,
    formatUaeDate,
    formatUaeDateTime,
    formatDisplayDate,
    formatInputDate,
    addUaeDays,
    calculateUaeElapsedDays
  };
}));
