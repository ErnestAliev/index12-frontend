/**
 * Shared utilities for graph tooltips (desktop and mobile)
 */
import { copyText } from '@/utils/clipboard';

// Keep clicks inside the card and on its own canvas for their local handlers.
// A different canvas dismisses this instance while opening that chart's day.
export const shouldDismissGraphTooltip = (target, canvas, tooltip) =>
    !!tooltip && !tooltip.contains(target) && !canvas?.contains(target);

// Only tooltip rows are reordered; chart datasets retain their calculation order.
export const sortTooltipOperationsByCell = (operations) => {
    const position = (op) => Number.isInteger(op?.cellIndex) && op.cellIndex >= 0 ? op.cellIndex : Infinity;
    return [...operations].sort((a, b) => position(a) - position(b));
};

export const formatNumber = (num) => {
    if (num == null || isNaN(num)) return '0';
    const abs = Math.abs(Number(num));
    return abs.toLocaleString('ru-RU', { maximumFractionDigits: 0 });
};

export const downloadTextFile = (text, filename = 'chart-tooltip.txt') => {
    try {
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    } catch (e) {
        console.warn('[useGraphTooltip] export failed', e);
    }
};

export const copyToClipboard = async (text, options) => {
    try {
        await copyText(text, options);
        return true;
    } catch (e) {
        return false;
    }
};

export const escapeHtml = (s) => {
    if (!s) return '';
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
};

export const ICON_COPY =
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

export const ICON_EXPORT =
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';

export const ICON_CHECK =
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

const TOOLTIP_ACCOUNT_BALANCE_PREFIX = '__tooltip_account_balance__:';

const normalizeTooltipMarkers = (markers) => {
    const safe = Array.isArray(markers) ? markers : [];
    return Array.from(new Set(
        safe
            .map((marker) => String(marker || '').trim().toLowerCase())
            .filter((marker) => marker === 'income' || marker === 'expense')
    ));
};

const getTooltipMarkerMeta = (marker) => {
    if (marker === 'income') return { color: 'var(--day-summary-income)', label: 'Доход' };
    if (marker === 'expense') return { color: 'var(--day-summary-expense)', label: 'Расход' };
    return null;
};

export const buildTooltipAccountBalanceLine = ({ name = 'Счет', balance = 0, balanceText = '', markers = [] } = {}) => {
    const payload = {
        name: String(name || 'Счет'),
        balance: Number.isFinite(Number(balance)) ? Number(balance) : 0,
        balanceText: String(balanceText || ''),
        markers: normalizeTooltipMarkers(markers)
    };
    return `${TOOLTIP_ACCOUNT_BALANCE_PREFIX}${JSON.stringify(payload)}`;
};

export const parseTooltipAccountBalanceLine = (line) => {
    if (line && typeof line === 'object') {
        return {
            name: String(line?.name || 'Счет'),
            balance: Number.isFinite(Number(line?.balance)) ? Number(line.balance) : 0,
            balanceText: String(line?.balanceText || ''),
            markers: normalizeTooltipMarkers(line?.markers)
        };
    }

    const raw = String(line || '');
    if (!raw.startsWith(TOOLTIP_ACCOUNT_BALANCE_PREFIX)) return null;
    try {
        const payload = JSON.parse(raw.slice(TOOLTIP_ACCOUNT_BALANCE_PREFIX.length));
        return {
            name: String(payload?.name || 'Счет'),
            balance: Number.isFinite(Number(payload?.balance)) ? Number(payload.balance) : 0,
            balanceText: String(payload?.balanceText || ''),
            markers: normalizeTooltipMarkers(payload?.markers)
        };
    } catch (error) {
        return null;
    }
};

export const formatTooltipAccountBalanceExportLine = (payload) => {
    const accountLine = parseTooltipAccountBalanceLine(payload);
    if (!accountLine) return String(payload || '');
    const markerText = accountLine.markers
        .map((marker) => (marker === 'income' ? '[+]' : '[-]'))
        .join(' ');
    const balanceText = accountLine.balanceText || `${formatNumber(accountLine.balance)} т`;
    return `${markerText ? `${markerText} ` : ''}${accountLine.name} — ${balanceText}`;
};

export const buildTooltipCopySections = (lines) => {
    const headings = new Map(), sections = new Map();
    const summary = lines.map((line,index) => ({ line,index })).filter(({line}) => /^\s*(Доход|Расход):/iu.test(String(line || '')));
    const text = rows => [lines[0], ...rows].filter(line => line && line !== '---').map(formatTooltipAccountBalanceExportLine).join('\n');
    const summaryIndex = summary[0]?.index ?? -1;
    if (summary.length) {
        sections.set('totals', { title:'Копировать итоги доходов и расходов', text:text(summary.map(row => row.line)) });
        for (const row of summary) {
            const key = String(row.index);
            sections.set(key, { title:/^\s*Доход:/iu.test(row.line) ? 'Копировать итог доходов' : 'Копировать итог расходов', text:text([row.line]) });
            headings.set(row.index, key);
        }
    }
    lines.forEach((line,index) => {
        const label = String(line || '').trim();
        if (!/^Остатки на .*счетах(?:\s*\([^)]*\))?:?$/iu.test(label) && !['ДОХОДЫ','РАСХОДЫ','ПЕРЕВОДЫ'].includes(label)) return;
        let end = index + 1;
        while (end < lines.length && lines[end] !== '---') end++;
        const subtotal = label === 'ДОХОДЫ' ? summary.find(row => /^\s*Доход:/iu.test(row.line))?.line : label === 'РАСХОДЫ' ? summary.find(row => /^\s*Расход:/iu.test(row.line))?.line : null;
        const key = String(index);
        sections.set(key, { title:'Копировать: ' + label.replace(/:$/, ''), text:text([subtotal, ...lines.slice(index,end)]) });
        headings.set(index,key);
    });
    return { headings, sections, summaryIndex };
};

export const renderTooltipCopyHeading = (label, key, title, { color='var(--tooltip-text-main)', weight=400 } = {}) => `
    <div class="tt-copy-heading">
        <span class="tt-copy-heading-text" title="${escapeHtml(label)}" style="color:${color};font-weight:${weight};">${escapeHtml(label)}</span>
        <button type="button" class="tt-btn tt-btn--copy tt-section-copy" data-tooltip-copy-section="${escapeHtml(key)}" aria-label="${escapeHtml(title)}" title="${escapeHtml(title)}" style="all:unset;cursor:pointer;width:26px;height:26px;display:flex;align-items:center;justify-content:center;flex:none;border:1px solid rgba(135,189,233,0.3);border-radius:6px;color:var(--tooltip-text-main);background:rgba(135,189,233,0.08);"><span class="tt-ico tt-ico-copy">${ICON_COPY}</span><span class="tt-ico tt-ico-check">${ICON_CHECK}</span></button>
    </div>`;

export const tooltipSectionCopyStyles = id => `
    #${id} .tt-copy-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;margin-bottom:2px;}
    #${id} .tt-copy-heading-text{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    #${id} .tt-btn--copy[data-copy-status="ok"] .tt-ico-copy{display:none;}
    #${id} .tt-btn--copy[data-copy-status="ok"] .tt-ico-check{display:flex;}
    #${id} .tt-btn.tt-btn--copy[data-copy-status="ok"]{border-color:rgba(52,199,89,1)!important;background:rgba(52,199,89,.25)!important;}
    #${id} .tt-btn.tt-btn--copy[data-copy-status="fail"]{border-color:rgba(255,59,48,1)!important;background:rgba(255,59,48,.14)!important;}
    #${id} .tt-btn:focus-visible{outline:2px solid var(--tooltip-text-main);outline-offset:2px;}
    @media(any-pointer:coarse){#${id} .tt-btn.tt-section-copy{width:44px!important;height:44px!important;}}
`;

export const renderTooltipAccountBalanceHtml = (payload) => {
    const accountLine = parseTooltipAccountBalanceLine(payload);
    if (!accountLine) return '';

    const markersHtml = accountLine.markers
        .map((marker) => {
            const meta = getTooltipMarkerMeta(marker);
            if (!meta) return '';
            return `<span title="${escapeHtml(meta.label)}" aria-label="${escapeHtml(meta.label)}" style="width:8px; height:8px; border-radius:999px; background:${meta.color}; display:inline-block; flex:0 0 auto;"></span>`;
        })
        .join('');

    const balanceText = accountLine.balanceText || `${formatNumber(accountLine.balance)} т`;

    return `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom: 2px;">
            <div style="display:flex; align-items:center; gap:8px; min-width:0; flex:1 1 auto;">
                ${markersHtml ? `<span style="display:inline-flex; align-items:center; gap:4px; flex:0 0 auto;">${markersHtml}</span>` : ''}
                <span style="color:var(--tooltip-text-main); font-weight:400; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(accountLine.name || 'Счет')}</span>
            </div>
            <span style="color:var(--tooltip-text-main); font-weight:500; white-space:nowrap; flex:0 0 auto;">${escapeHtml(balanceText)}</span>
        </div>
    `;
};
