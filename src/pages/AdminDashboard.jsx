import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Building2,
  FileText,
  Receipt,
  StickyNote,
  Clock,
  Activity,
  TrendingUp,
} from 'lucide-react';
import '../styles/AdminDashboard.css';

const formatCurrencyShort = (val) => {
  if (!val) return '₹0';
  if (val >= 1000) {
    const k = val / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `₹${Math.round(val)}`;
};

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalCompanies: 0,
    activeCompanies: 0,
    totalDocuments: 0,
    visibleDocuments: 0,
    hiddenDocuments: 0,
    totalNotes: 0,
    totalInvoices: 0,
    paidInvoices: 0,
    dueInvoices: 0,
    overdueInvoices: 0,
  });
  const [monthlyData, setMonthlyData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/overview')
      .then(res => {
        if (res.data.success && res.data.stats) {
          const s = res.data.stats;
          setStats({
            totalCompanies: s.totalCompanies || 0,
            activeCompanies: s.activeCompanies || 0,
            totalDocuments: s.totalDocuments || 0,
            visibleDocuments: s.visibleDocuments || 0,
            hiddenDocuments: s.hiddenDocuments || 0,
            totalNotes: s.totalNotes || 0,
            totalInvoices: s.totalInvoices || 0,
            paidInvoices: s.countPaid || 0,
            dueInvoices: s.dueInvoices || 0,
            overdueInvoices: s.overdueInvoices || 0,
          });
          if (res.data.monthlyInvoices) setMonthlyData(res.data.monthlyInvoices);
          if (res.data.recentActivity) setRecentActivity(res.data.recentActivity);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Admin';
  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Compute 3-month chart series
  const now = new Date();
  const months = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('default', { month: 'short' });
    const found = monthlyData.find(m => m._id === key);
    months.push({
      label,
      paid: found?.paid || 0,
      due: found?.due || 0,
      overdue: found?.overdue || 0,
    });
  }

  const totalThreeMonthRevenue = months.reduce(
    (acc, m) => acc + m.paid + m.due + m.overdue,
    0
  );

  // Invoice donut calculations
  const invoiceRawTotal = stats.paidInvoices + stats.dueInvoices + stats.overdueInvoices;
  const invoiceDenom = invoiceRawTotal || 1;
  const circ = 2 * Math.PI * 36;
  const paidDash = (stats.paidInvoices / invoiceDenom) * circ;
  const dueDash = (stats.dueInvoices / invoiceDenom) * circ;
  const overdueDash = (stats.overdueInvoices / invoiceDenom) * circ;

  // Document visibility calculations
  const docRawTotal = stats.visibleDocuments + stats.hiddenDocuments;
  const docDenom = docRawTotal || 1;
  const visPct = docRawTotal === 0 ? 0 : Math.round((stats.visibleDocuments / docDenom) * 100);
  const hidPct = docRawTotal === 0 ? 0 : 100 - visPct;

  return (
    <div className="dashboard-viewport">
      {/* Top Executive Welcome Bar */}
      <div className="dash-hero-bar">
        <div className="dash-hero-text">
          <h1 className="dash-hero-title">Welcome back, {firstName}</h1>
          <p className="dash-hero-subtitle">{todayLabel}</p>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="kpi-grid">
        <button type="button" className="kpi-card kpi-card-emerald" onClick={() => navigate('/companies')}>
          <div className="kpi-card-top">
            <div className="kpi-icon-badge kpi-icon-emerald">
              <Building2 size={18} />
            </div>
            <span className="kpi-meta-pill kpi-pill-emerald">
              {stats.activeCompanies} Active
            </span>
          </div>
          <div className="kpi-card-body">
            <span className="kpi-value">{loading ? '—' : stats.totalCompanies}</span>
            <span className="kpi-label">Customer Accounts</span>
          </div>
        </button>

        <button type="button" className="kpi-card kpi-card-purple" onClick={() => navigate('/invoices')}>
          <div className="kpi-card-top">
            <div className="kpi-icon-badge kpi-icon-purple">
              <Receipt size={18} />
            </div>
            <span className="kpi-meta-pill kpi-pill-purple">
              {stats.dueInvoices + stats.overdueInvoices} Pending
            </span>
          </div>
          <div className="kpi-card-body">
            <span className="kpi-value">{loading ? '—' : stats.totalInvoices}</span>
            <span className="kpi-label">Total Invoices</span>
          </div>
        </button>

        <button type="button" className="kpi-card kpi-card-cyan" onClick={() => navigate('/documents')}>
          <div className="kpi-card-top">
            <div className="kpi-icon-badge kpi-icon-cyan">
              <FileText size={18} />
            </div>
            <span className="kpi-meta-pill kpi-pill-cyan">
              {stats.visibleDocuments} Visible
            </span>
          </div>
          <div className="kpi-card-body">
            <span className="kpi-value">{loading ? '—' : stats.totalDocuments}</span>
            <span className="kpi-label">Customer Documents</span>
          </div>
        </button>

        <button type="button" className="kpi-card kpi-card-orange" onClick={() => navigate('/notes')}>
          <div className="kpi-card-top">
            <div className="kpi-icon-badge kpi-icon-orange">
              <StickyNote size={18} />
            </div>
          </div>
          <div className="kpi-card-body">
            <span className="kpi-value">{loading ? '—' : stats.totalNotes}</span>
            <span className="kpi-label">Internal Notes</span>
          </div>
        </button>
      </div>

      {/* Middle Row: Revenue Trend Chart (Left) + Invoice Breakdown (Right) */}
      <div className="dash-middle-grid">
        <div className="dash-card chart-card-wrapper">
          <div className="chart-header-row">
            <div>
              <div className="dash-card-title-row">
                <span className="dash-card-title">Invoice Amount — Last 3 Months</span>
                <span className="chart-total-badge">
                  <TrendingUp size={12} />
                  {formatCurrencyShort(totalThreeMonthRevenue)} total
                </span>
              </div>
              <p className="dash-card-subtitle">Monthly billed breakdown across Paid, Due and Overdue</p>
            </div>
            <div className="chart-legend-group">
              <span className="chart-legend-item chart-legend-item-paid">
                <span className="chart-legend-dot chart-legend-dot-paid" />Paid
              </span>
              <span className="chart-legend-item chart-legend-item-due">
                <span className="chart-legend-dot chart-legend-dot-due" />Due
              </span>
              <span className="chart-legend-item chart-legend-item-overdue">
                <span className="chart-legend-dot chart-legend-dot-overdue" />Overdue
              </span>
            </div>
          </div>

          <div className="chart-svg-container">
            {(() => {
              const W = 640, H = 200, padL = 58, padB = 28, padT = 16, padR = 24;
              const chartW = W - padL - padR;
              const chartH = H - padB - padT;
              const maxAmt = Math.max(...months.map(m => Math.max(m.paid, m.due, m.overdue)), 100);
              const yTicks = 4;

              const getPoints = (key) => months.map((m, i) => ({
                x: padL + (i / (months.length - 1)) * chartW,
                y: padT + chartH - (m[key] / maxAmt) * chartH,
                val: m[key],
                label: months[i].label,
              }));

              const makePath = (pts) => pts.map((p, i) => {
                if (i === 0) return `M ${p.x} ${p.y}`;
                const prev = pts[i - 1];
                const cpx = (prev.x + p.x) / 2;
                return `C ${cpx} ${prev.y}, ${cpx} ${p.y}, ${p.x} ${p.y}`;
              }).join(' ');

              const makeArea = (pts) => {
                const line = makePath(pts);
                return `${line} L ${pts[pts.length - 1].x} ${padT + chartH} L ${pts[0].x} ${padT + chartH} Z`;
              };

              const paidPts = getPoints('paid');
              const duePts = getPoints('due');
              const overduePts = getPoints('overdue');

              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="dash-line-svg" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <linearGradient id="paidGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="dueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="overdueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {Array.from({ length: yTicks + 1 }).map((_, i) => {
                    const y = padT + (i / yTicks) * chartH;
                    const val = Math.round(maxAmt * (1 - i / yTicks));
                    const lbl = formatCurrencyShort(val);
                    return (
                      <g key={i}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={W - padR}
                          y2={y}
                          stroke={i === yTicks ? '#E2E8F0' : 'rgba(109, 44, 249, 0.08)'}
                          strokeDasharray={i === yTicks ? undefined : '4 4'}
                        />
                        <text x={padL - 10} y={y + 4} fill="#64748B" fontSize="11" textAnchor="end" fontWeight="500">
                          {lbl}
                        </text>
                      </g>
                    );
                  })}

                  <path d={makeArea(paidPts)} fill="url(#paidGrad)" />
                  <path d={makeArea(duePts)} fill="url(#dueGrad)" />
                  <path d={makeArea(overduePts)} fill="url(#overdueGrad)" />

                  <path d={makePath(paidPts)} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                  <path d={makePath(duePts)} fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
                  <path d={makePath(overduePts)} fill="none" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />

                  {paidPts.map((p, i) => (
                    <g key={i}>
                      <circle cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke="#10B981" strokeWidth="2" />
                      <circle cx={duePts[i].x} cy={duePts[i].y} r="4" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
                      <circle cx={overduePts[i].x} cy={overduePts[i].y} r="4" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2" />
                      <text x={p.x} y={H - 6} fill="#64748B" fontSize="11" fontWeight="600" textAnchor="middle">
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>
              );
            })()}
          </div>
        </div>

        {/* Invoice Breakdown */}
        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <span className="dash-card-title">Invoice Breakdown</span>
              <p className="dash-card-subtitle">Status distribution</p>
            </div>
          </div>
          <div className="donut-card-content">
            <div className="donut-svg-wrapper">
              <svg viewBox="0 0 100 100" width="100%" height="100%">
                {invoiceRawTotal === 0 ? (
                  <circle cx="50" cy="50" r="36" fill="transparent" stroke="#E2E8F0" strokeWidth="14" />
                ) : (
                  <>
                    <circle cx="50" cy="50" r="36" fill="transparent" stroke="#F1F5F9" strokeWidth="14" />
                    {stats.paidInvoices > 0 && (
                      <circle cx="50" cy="50" r="36" fill="transparent" stroke="#10B981" strokeWidth="14" strokeDasharray={`${paidDash} ${circ}`} strokeDashoffset={0} transform="rotate(-90 50 50)" />
                    )}
                    {stats.dueInvoices > 0 && (
                      <circle cx="50" cy="50" r="36" fill="transparent" stroke="#F59E0B" strokeWidth="14" strokeDasharray={`${dueDash} ${circ}`} strokeDashoffset={-paidDash} transform="rotate(-90 50 50)" />
                    )}
                    {stats.overdueInvoices > 0 && (
                      <circle cx="50" cy="50" r="36" fill="transparent" stroke="#EF4444" strokeWidth="14" strokeDasharray={`${overdueDash} ${circ}`} strokeDashoffset={-(paidDash + dueDash)} transform="rotate(-90 50 50)" />
                    )}
                  </>
                )}
                <text x="50" y="48" fill="#0F071D" fontSize="14" fontWeight="800" textAnchor="middle">{stats.totalInvoices}</text>
                <text x="50" y="60" fill="#64748B" fontSize="8" fontWeight="600" textAnchor="middle">Invoices</text>
              </svg>
            </div>
            <div className="donut-legend">
              <div className="legend-item">
                <div className="legend-left">
                  <div className="legend-color-box legend-color-paid" />
                  <span className="legend-text">Paid</span>
                </div>
                <span className="legend-count">{stats.paidInvoices}</span>
              </div>
              <div className="legend-item">
                <div className="legend-left">
                  <div className="legend-color-box legend-color-due" />
                  <span className="legend-text">Due</span>
                </div>
                <span className="legend-count">{stats.dueInvoices}</span>
              </div>
              <div className="legend-item">
                <div className="legend-left">
                  <div className="legend-color-box legend-color-overdue" />
                  <span className="legend-text">Overdue</span>
                </div>
                <span className="legend-count">{stats.overdueInvoices}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Row: Document Visibility, Recent Activity */}
      <div className="dash-bottom-grid">
        {/* Document Visibility */}
        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <span className="dash-card-title">Document Visibility</span>
              <p className="dash-card-subtitle">Customer portal access</p>
            </div>
            <span className="docvis-total-pill">{visPct}% Visible</span>
          </div>

          <div className="docvis-chart-wrap">
            {(() => {
              const W = 380, H = 135, padL = 32, padR = 16, padT = 22, padB = 26;
              const chartH = H - padT - padB;
              const maxVal = Math.max(stats.totalDocuments, stats.visibleDocuments, stats.hiddenDocuments, 1);
              const bars = [
                { label: 'Total', value: stats.totalDocuments, fill: 'url(#docTotalGrad)' },
                { label: 'Visible', value: stats.visibleDocuments, fill: 'url(#docVisGrad)' },
                { label: 'Hidden', value: stats.hiddenDocuments, fill: 'url(#docHidGrad)' },
              ];
              const slotW = (W - padL - padR) / bars.length;
              const barW = 42;

              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="docvis-bar-svg" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <linearGradient id="docTotalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0EA5E9" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                    <linearGradient id="docVisGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6D2CF9" />
                      <stop offset="100%" stopColor="#A78BFA" />
                    </linearGradient>
                    <linearGradient id="docHidGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#94A3B8" />
                      <stop offset="100%" stopColor="#CBD5E1" />
                    </linearGradient>
                  </defs>

                  {[0, 0.5, 1].map((t, i) => {
                    const y = padT + (1 - t) * chartH;
                    const tickVal = Math.round(maxVal * t);
                    return (
                      <g key={i}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={W - padR}
                          y2={y}
                          stroke={t === 0 ? '#E2E8F0' : 'rgba(109, 44, 249, 0.08)'}
                          strokeDasharray={t === 0 ? undefined : '4 4'}
                        />
                        <text x={padL - 8} y={y + 4} fill="#94A3B8" fontSize="10" textAnchor="end">
                          {tickVal}
                        </text>
                      </g>
                    );
                  })}

                  {bars.map((b, idx) => {
                    const h = b.value === 0 ? 4 : Math.max((b.value / maxVal) * chartH, 6);
                    const x = padL + idx * slotW + (slotW - barW) / 2;
                    const y = padT + chartH - h;
                    return (
                      <g key={b.label}>
                        <rect x={x} y={y} width={barW} height={h} rx="7" fill={b.fill} />
                        <text
                          x={x + barW / 2}
                          y={y - 6}
                          fill="#0F172A"
                          fontSize="11"
                          fontWeight="700"
                          textAnchor="middle"
                        >
                          {b.value}
                        </text>
                        <text
                          x={x + barW / 2}
                          y={H - 6}
                          fill="#64748B"
                          fontSize="11"
                          fontWeight="600"
                          textAnchor="middle"
                        >
                          {b.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              );
            })()}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <span className="dash-card-title">Recent Activity</span>
              <p className="dash-card-subtitle">Latest portal events</p>
            </div>
            <Activity size={15} className="dash-header-icon" />
          </div>
          <div className="dash-activity-list">
            {recentActivity.length === 0 ? (
              <div className="stores-empty-state">No recent activity</div>
            ) : (
              recentActivity.slice(0, 4).map((act, idx) => (
                <div key={act._id || idx} className="dash-activity-item">
                  <span className="dash-activity-dot" />
                  <div className="dash-activity-body">
                    <div className="dash-activity-title" title={act.title}>
                      {act.title}
                    </div>
                    <div className="dash-activity-meta">
                      <span>{act.company?.companyName || 'System'}</span>
                      <span className="dash-activity-time">
                        <Clock size={10} />
                        {formatRelativeTime(act.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
