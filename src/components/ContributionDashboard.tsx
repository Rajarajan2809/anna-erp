import { useState, FormEvent } from "react";
import { MernUser, ContributionRecord } from "../types";
import { Users, Plus, CreditCard, DollarSign, Wallet, Calendar, Award, ArrowUpRight, ArrowDownRight, UserPlus, Info, Check } from "lucide-react";

interface ContributionDashboardProps {
  users: MernUser[];
  records: ContributionRecord[];
  loading: boolean;
  onAddUser: (name: string, email: string, role: string, avatar: string) => Promise<void>;
  onAddRecord: (userId: string, type: "credit" | "debit", amount: number, description: string) => Promise<void>;
}

export default function ContributionDashboard({
  users,
  records,
  loading,
  onAddUser,
  onAddRecord
}: ContributionDashboardProps) {
  // Tabs and forms toggles
  const [activeTab, setActiveTab] = useState<"week" | "month">("week");
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddRecordModal, setShowAddRecordModal] = useState(false);

  // New User Form State
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("Software Engineer");
  const [newUserAvatar, setNewUserAvatar] = useState("");
  const [userSubmitting, setUserSubmitting] = useState(false);
  const [userError, setUserError] = useState("");

  // New Record Form State
  const [selectedUserId, setSelectedUserId] = useState("");
  const [recordType, setRecordType] = useState<"credit" | "debit">("credit");
  const [recordAmount, setRecordAmount] = useState("");
  const [recordDesc, setRecordDesc] = useState("");
  const [recordSubmitting, setRecordSubmitting] = useState(false);
  const [recordError, setRecordError] = useState("");

  // Parse Contribution aggregates
  const today = new Date("2026-05-31T15:13:39Z"); // Reference current system time
  const msInDay = 24 * 60 * 60 * 1000;

  // Filter records based on selected time window
  const filteredRecords = records.filter(r => {
    const recordDate = new Date(r.date);
    const diffDays = Math.floor((today.getTime() - recordDate.getTime()) / msInDay);
    if (activeTab === "week") {
      return diffDays <= 7;
    } else {
      return diffDays <= 30;
    }
  });

  // Calculate aggregates per user
  const userStats = users.map(u => {
    let creditTotal = 0;
    let debitTotal = 0;

    filteredRecords.forEach(r => {
      if (r.userId === u.id) {
        if (r.type === "credit") {
          creditTotal += r.amount;
        } else {
          debitTotal += r.amount;
        }
      }
    });

    return {
      user: u,
      credit: creditTotal,
      debit: debitTotal,
      net: creditTotal - debitTotal
    };
  });

  // SVG Chart Dimensions & Configuration
  const maxContribution = Math.max(...userStats.map(s => Math.max(s.credit, s.debit, 50)), 100);
  const chartHeight = 220;
  const chartWidth = 540;
  const paddingLeft = 40;
  const paddingRight = 10;
  const paddingTop = 20;
  const paddingBottom = 40;

  const handleAddUserSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      setUserError("Name and email are required.");
      return;
    }
    try {
      setUserSubmitting(true);
      setUserError("");
      const generatedAvatar = newUserAvatar.trim() || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?w=150&auto=format&fit=crop&q=80`;
      await onAddUser(newUserName.trim(), newUserEmail.trim(), newUserRole, generatedAvatar);
      // Reset & exit
      setNewUserName("");
      setNewUserEmail("");
      setNewUserRole("Software Engineer");
      setNewUserAvatar("");
      setShowAddUserModal(false);
    } catch (err: any) {
      setUserError(err.message || "Failed to create user");
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleAddRecordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      setRecordError("Please select a target user.");
      return;
    }
    const parsedAmount = parseFloat(recordAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setRecordError("Please enter a positive numeric contribution amount.");
      return;
    }
    if (!recordDesc.trim()) {
      setRecordError("Please describe the transaction contribution.");
      return;
    }

    try {
      setRecordSubmitting(true);
      setRecordError("");
      await onAddRecord(selectedUserId, recordType, parsedAmount, recordDesc.trim());
      // Reset & exit
      setRecordAmount("");
      setRecordDesc("");
      setShowAddRecordModal(false);
    } catch (err: any) {
      setRecordError(err.message || "Failed to register record");
    } finally {
      setRecordSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col h-full">
      {/* Title block with trigger buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Contribution Dashboard
          </h2>
          <p className="text-xs text-slate-400">
            Audit and inspect credit-debit performance metrics of team members inside MERN space.
          </p>
        </div>

        {/* Create Actions */}
        <div className="flex items-center gap-2">
          {/* Create User Button */}
          <button
            onClick={() => setShowAddUserModal(true)}
            className="flex items-center gap-1.5 text-2xs bg-slate-800 hover:bg-slate-700 active:bg-slate-650 text-slate-200 font-bold py-2 px-3 rounded-lg transition-all border border-slate-750 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5 text-indigo-400" />
            Create User
          </button>

          {/* Create Transaction record */}
          <button
            onClick={() => {
              if (users.length > 0) {
                setSelectedUserId(users[0].id);
              }
              setShowAddRecordModal(true);
            }}
            className="flex items-center gap-1.5 text-2xs bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold py-2 px-3.5 rounded-lg transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Ledger Record
          </button>
        </div>
      </div>

      {/* Grid: Graph visualizer and ledger summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-stretch">
        
        {/* SVG Graph visualizer (Left portion) */}
        <div className="lg:col-span-7 bg-slate-950/60 rounded-xl p-4 border border-slate-850 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <Award className="w-4 h-4 text-emerald-400" />
              Member Credit vs Debit Balance
            </span>

            {/* Week / Month toggles */}
            <div className="bg-slate-900 border border-slate-800 p-0.5 rounded-lg flex">
              <button
                onClick={() => setActiveTab("week")}
                className={`px-3 py-1 text-2xs font-semibold rounded-md transition-all ${activeTab === "week" ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                This Week
              </button>
              <button
                onClick={() => setActiveTab("month")}
                className={`px-3 py-1 text-2xs font-semibold rounded-md transition-all ${activeTab === "month" ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                This Month
              </button>
            </div>
          </div>

          {/* SVG Canvas drawing */}
          <div className="relative w-full flex-1 flex items-center justify-center p-2 min-h-[220px]">
            {loading ? (
              <span className="text-xs font-mono text-slate-600">Drawing timeline chart...</span>
            ) : users.length === 0 ? (
              <div className="text-center text-slate-600 text-2xs py-8">
                No ledger statistics. Create a user and contribution to graph activity.
              </div>
            ) : (
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full font-mono text-[9px] text-slate-500">
                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = paddingTop + (1 - ratio) * (chartHeight - paddingTop - paddingBottom);
                  const labelValue = Math.round(ratio * maxContribution);
                  return (
                    <g key={i}>
                      <line
                        x1={paddingLeft}
                        y1={y}
                        x2={chartWidth - paddingRight}
                        y2={y}
                        stroke="#1e293b"
                        strokeDasharray="3 3"
                      />
                      <text x={paddingLeft - 8} y={y + 3} textAnchor="end" fill="#64748b" className="font-mono">
                        {labelValue}
                      </text>
                    </g>
                  );
                })}

                {/* Draw side by side bars for each user */}
                {userStats.map((stat, idx) => {
                  const columnsCount = userStats.length;
                  const availableWidth = chartWidth - paddingLeft - paddingRight;
                  const sectionWidth = availableWidth / columnsCount;
                  const xCenter = paddingLeft + idx * sectionWidth + sectionWidth / 2;

                  // Bar width
                  const barWidth = Math.max(12, Math.min(24, sectionWidth * 0.35));

                  // Heights
                  const heightCredit = (stat.credit / maxContribution) * (chartHeight - paddingTop - paddingBottom);
                  const heightDebit = (stat.debit / maxContribution) * (chartHeight - paddingTop - paddingBottom);

                  const yBaseline = chartHeight - paddingBottom;

                  // X Coordinates
                  const xCredit = xCenter - barWidth - 1;
                  const xDebit = xCenter + 1;

                  return (
                    <g key={stat.user.id} className="group cursor-pointer">
                      {/* Credit Bar (Emerald Gradient emulation) */}
                      <rect
                        x={xCredit}
                        y={yBaseline - heightCredit}
                        width={barWidth}
                        height={Math.max(1, heightCredit)}
                        rx={3}
                        fill="#10b981"
                        className="opacity-80 hover:opacity-100 transition-opacity"
                      />
                      {/* Debit Bar (Rose Gradient emulation) */}
                      <rect
                        x={xDebit}
                        y={yBaseline - heightDebit}
                        width={barWidth}
                        height={Math.max(1, heightDebit)}
                        rx={3}
                        fill="#f43f5e"
                        className="opacity-80 hover:opacity-100 transition-opacity"
                      />

                      {/* Tooltip text showing on graph hover */}
                      <text
                        x={xCenter}
                        y={paddingTop - 4}
                        textAnchor="middle"
                        fill="#10b981"
                        className="font-bold font-sans text-[8px] opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 pointer-events-none"
                      >
                        +{stat.credit} / -{stat.debit}
                      </text>

                      {/* User Name label on X-axis */}
                      <text
                        x={xCenter}
                        y={chartHeight - paddingBottom + 16}
                        textAnchor="middle"
                        fill="#94a3b8"
                        className="font-semibold"
                      >
                        {stat.user.name.length > 8 ? `${stat.user.name.slice(0, 7)}.` : stat.user.name}
                      </text>
                      <text
                        x={xCenter}
                        y={chartHeight - paddingBottom + 26}
                        textAnchor="middle"
                        fill={stat.net >= 0 ? '#34d399' : '#f87171'}
                        className="font-mono text-[8px]"
                      >
                        Net: {stat.net >= 0 ? `+${stat.net}` : stat.net}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          {/* Legend indicator bar */}
          <div className="flex items-center justify-center gap-5 text-2xs text-slate-400 mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-emerald-500 rounded" />
              <span>Credits (+ Contributions)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-rose-500 rounded" />
              <span>Debits (- Expenses/Drafts)</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono italic">
              *Hover columns for total rates
            </div>
          </div>
        </div>

        {/* Member leaderboard ledger (Right portion) */}
        <div className="lg:col-span-5 bg-slate-950/60 rounded-xl p-4 border border-slate-850 flex flex-col justify-between overflow-hidden">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-widest flex items-center gap-1 mb-3">
            <Wallet className="w-3.5 h-3.5 text-indigo-400" />
            Team Member Contribution Table
          </span>

          <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[220px] pr-1">
            {userStats.map(stat => (
              <div
                key={stat.user.id}
                className="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-850 rounded-xl"
              >
                <div className="flex items-center gap-2.5">
                  <img
                    referrerPolicy="no-referrer"
                    src={stat.user.avatar}
                    alt={stat.user.name}
                    className="w-8 h-8 rounded-full border border-slate-700 bg-slate-950 object-cover"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white font-mono">{stat.user.name}</h4>
                    <span className="text-[10px] text-slate-500">{stat.user.role}</span>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="flex items-center gap-1.5 justify-end">
                    <span className="text-emerald-400 text-xs font-bold">+{stat.credit}</span>
                    <span className="text-slate-600">/</span>
                    <span className="text-rose-400 text-xs font-bold">-{stat.debit}</span>
                  </div>
                  <span className={`text-[10px] font-semibold ${stat.net >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    Net: {stat.net >= 0 ? `+${stat.net}` : stat.net}
                  </span>
                </div>
              </div>
            ))}

            {users.length === 0 && (
              <div className="text-center py-10 text-slate-600 text-xs font-medium">
                No users loaded in workspace. Add a team member using the prompt button above.
              </div>
            )}
          </div>

          <div className="border-t border-slate-900 pt-3 mt-3 text-2xs text-slate-500 flex items-center gap-1.5 leading-relaxed bg-slate-900/40 p-2 rounded-lg">
            <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>Contributions logs are parsed dynamically from transactional ledger queries on server.</span>
          </div>
        </div>

      </div>

      {/* MODAL 1: Create User Form */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-indigo-400" />
                Register New MERN User
              </h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-slate-500 hover:text-slate-300 text-xs p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="space-y-4">
              {userError && (
                <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-2xs rounded">
                  {userError}
                </div>
              )}

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Full Name / Username
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rajarajan"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-slate-100 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-slate-100 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Workspace Role
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-slate-300"
                >
                  <option value="Lead Architect">Lead Architect</option>
                  <option value="Senior Developer">Senior Developer</option>
                  <option value="Backend Engineer">Backend Engineer</option>
                  <option value="Frontend Specialist">Frontend Specialist</option>
                  <option value="Contributor">Contributor</option>
                </select>
              </div>

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Custom Avatar URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Unsplash thumbnail reference link..."
                  value={newUserAvatar}
                  onChange={(e) => setNewUserAvatar(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-700"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="bg-slate-950 hover:bg-slate-850 px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200 text-xs transition-all border border-slate-850"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={userSubmitting}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-lg text-xs transition-all disabled:opacity-50"
                >
                  {userSubmitting ? "Creating..." : "Save Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Create Credit / Debit Transaction Record */}
      {showAddRecordModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-indigo-100" />
                Add Ledger Credit / Debit Record
              </h3>
              <button
                onClick={() => setShowAddRecordModal(false)}
                className="text-slate-500 hover:text-slate-300 text-xs p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddRecordSubmit} className="space-y-4">
              {recordError && (
                <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-2xs rounded">
                  {recordError}
                </div>
              )}

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Target Team Member
                </label>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-slate-300"
                >
                  <option value="">-- Select Member --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">
                  Record Ledger Type
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRecordType("credit")}
                    className={`p-3 rounded-lg border font-mono font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${recordType === "credit" ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    CREDIT
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecordType("debit")}
                    className={`p-3 rounded-lg border font-mono font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${recordType === "debit" ? 'bg-rose-500/10 border-rose-500 text-rose-400' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                  >
                    <ArrowDownRight className="w-4 h-4" />
                    DEBIT
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Amount (Contribution Points / Currency)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-xs font-mono">
                    $
                  </span>
                  <input
                    type="number"
                    placeholder="e.g. 150"
                    value={recordAmount}
                    onChange={(e) => setRecordAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg pl-8 pr-3 py-2 text-xs text-slate-100 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-2xs uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Description of Contribution Activity
                </label>
                <input
                  type="text"
                  placeholder="e.g. Configured Redis cache modules"
                  value={recordDesc}
                  onChange={(e) => setRecordDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-slate-100"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddRecordModal(false)}
                  className="bg-slate-950 hover:bg-slate-850 px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200 text-xs transition-all border border-slate-850"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordSubmitting}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-lg text-xs transition-all disabled:opacity-50 hover:scale-[1.02]"
                >
                  {recordSubmitting ? "Submitting..." : "Add Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
