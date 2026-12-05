
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FilePlus2,
  Filter,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  Droplets,
  Construction,
  Trash2,
  Lightbulb,
  Waves,
  CircleHelp,
} from "lucide-react";

import {
  getCurrentUser,
  getMyIssues,
  createIssue,
  logoutUser,
} from "../lib/api";

import "./Dashboard.css";

const CATEGORIES = [
  { value: "roads", label: "Roads & infrastructure", icon: Construction },
  { value: "water", label: "Water supply", icon: Droplets },
  { value: "sanitation", label: "Sanitation & waste", icon: Trash2 },
  { value: "streetlights", label: "Streetlights", icon: Lightbulb },
  { value: "drainage", label: "Drainage", icon: Waves },
  { value: "other", label: "Other issue", icon: CircleHelp },
];

const STATUSES = [
  { value: "all", label: "All reports" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
];

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "roads",
  location: "",
  latitude: "",
  longitude: "",
};

function normalizeIssues(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.issues)) return data.issues;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function readable(value = "") {
  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getCategoryIcon(category) {
  return CATEGORIES.find((item) => item.value === category)?.icon || CircleHelp;
}

function StatusBadge({ status }) {
  return (
    <span className={`ct-status ct-status-${status || "submitted"}`}>
      <span className="ct-status-dot" />
      {readable(status || "submitted")}
    </span>
  );
}

function Dashboard() {
  const [user, setUser] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadDashboard = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setPageError("");

    try {
      const [userData, issueData] = await Promise.all([
        getCurrentUser(),
        getMyIssues(),
      ]);

      setUser(userData);
      setIssues(normalizeIssues(issueData));
    } catch (error) {
      console.error("Dashboard loading failed:", error);
      setPageError(error.message || "Unable to load your dashboard.");

      if (error.status === 401) {
        await logoutUser();
        window.location.assign("/login");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const total = issues.length;
    const resolved = issues.filter((issue) => issue.status === "resolved").length;
    const active = issues.filter(
      (issue) =>
        issue.status !== "resolved" && issue.status !== "rejected"
    ).length;

    return { total, active, resolved };
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const term = search.trim().toLowerCase();

    return issues.filter((issue) => {
      const matchesSearch =
        !term ||
        issue.title?.toLowerCase().includes(term) ||
        issue.description?.toLowerCase().includes(term) ||
        issue.location?.toLowerCase().includes(term) ||
        String(issue.id).includes(term);

      const matchesStatus =
        statusFilter === "all" || issue.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" || issue.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [issues, search, statusFilter, categoryFilter]);

  function updateForm(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function openReportForm() {
    setForm(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  }

  async function handleCreateIssue(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    setSuccessMessage("");

    const latitude =
      form.latitude.trim() === "" ? null : Number(form.latitude);

    const longitude =
      form.longitude.trim() === "" ? null : Number(form.longitude);

    if (
      (latitude !== null && !Number.isFinite(latitude)) ||
      (longitude !== null && !Number.isFinite(longitude))
    ) {
      setFormError("Please enter valid coordinates.");
      setSubmitting(false);
      return;
    }

    if (
      (latitude === null) !== (longitude === null)
    ) {
      setFormError("Enter both latitude and longitude, or leave both empty.");
      setSubmitting(false);
      return;
    }

    if (
      latitude !== null &&
      (latitude < -90 || latitude > 90)
    ) {
      setFormError("Latitude must be between -90 and 90.");
      setSubmitting(false);
      return;
    }

    if (
      longitude !== null &&
      (longitude < -180 || longitude > 180)
    ) {
      setFormError("Longitude must be between -180 and 180.");
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        location: form.location.trim() || null,
        latitude,
        longitude,
      };

      const created = await createIssue(payload);

      setIssues((previous) => [
        created,
        ...previous.filter((issue) => issue.id !== created.id),
      ]);

      setShowForm(false);
      setForm(EMPTY_FORM);
      setSuccessMessage(
        `Report CT-${created.id} has been submitted successfully.`
      );

      await loadDashboard(true);
    } catch (error) {
      console.error("Issue submission failed:", error);
      setFormError(error.message || "Your report could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await logoutUser();
    window.location.assign("/");
  }

  if (loading) {
    return (
      <main className="ct-loading-screen">
        <div className="ct-loading-brand">
          <span className="ct-brand-symbol"><ShieldCheck size={22} /></span>
          <span>CivicTrack</span>
        </div>
        <div className="ct-loading-bar"><span /></div>
        <p>Preparing your dashboard</p>
      </main>
    );
  }

  return (
    <main className="ct-dashboard">
      <aside className={`ct-sidebar ${mobileMenuOpen ? "ct-sidebar-open" : ""}`}>
        <a href="/" className="ct-sidebar-brand">
          <span className="ct-brand-symbol"><ShieldCheck size={22} /></span>
          <span>CivicTrack<span className="ct-brand-period">.</span></span>
        </a>

        <div className="ct-sidebar-label">WORKSPACE</div>

        <nav className="ct-sidebar-nav">
          <a href="/dashboard" className="ct-side-link ct-side-link-active">
            <LayoutDashboard size={18} />
            Overview
          </a>
          <button
            type="button"
            className="ct-side-link"
            onClick={() => {
              setStatusFilter("all");
              setMobileMenuOpen(false);
              document.getElementById("ct-reports")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
          >
            <FilePlus2 size={18} />
            My reports
            <span className="ct-nav-count">{issues.length}</span>
          </button>
        </nav>

        <div className="ct-sidebar-bottom">
          <div className="ct-help-card">
            <div className="ct-help-icon"><ShieldCheck size={18} /></div>
            <strong>Your voice matters.</strong>
            <p>Every clear report helps make public spaces better.</p>
            <button type="button" onClick={openReportForm}>
              Submit a report <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="ct-sidebar-user">
            <div className="ct-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="ct-sidebar-user-copy">
              <strong>{user?.name || "Citizen"}</strong>
              <span>{user?.email || "CivicTrack member"}</span>
            </div>
            <button
              type="button"
              className="ct-logout"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          className="ct-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <section className="ct-main">
        <header className="ct-topbar">
          <button
            type="button"
            className="ct-mobile-menu"
            onClick={() => setMobileMenuOpen((value) => !value)}
            aria-label="Toggle navigation"
          >
            <Menu size={21} />
          </button>

          <div className="ct-breadcrumb">
            Workspace <span>/</span> <strong>Overview</strong>
          </div>

          <div className="ct-topbar-right">
            <span className="ct-secure-label">
              <span /> Secure citizen portal
            </span>
            <div className="ct-topbar-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="ct-content">
          <motion.section
            className="ct-welcome"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div>
              <div className="ct-overline">YOUR CIVIC WORKSPACE</div>
              <h1>
                Good to see you,{" "}
                <span>{user?.name?.trim().split(/\s+/)[0] || "Citizen"}.</span>
              </h1>
              <p>
                Keep track of the issues you've reported and the progress
                being made in your neighbourhood.
              </p>
            </div>

            <button
              type="button"
              className="ct-primary-button"
              onClick={openReportForm}
            >
              <Plus size={18} />
              Report an issue
              <ArrowUpRight size={16} />
            </button>
          </motion.section>

          <AnimatePresence>
            {successMessage && (
              <motion.div
                className="ct-toast ct-toast-success"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <span className="ct-toast-icon"><Check size={17} /></span>
                <span>{successMessage}</span>
                <button
                  type="button"
                  onClick={() => setSuccessMessage("")}
                  aria-label="Dismiss notification"
                >
                  <X size={17} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {pageError && (
            <div className="ct-inline-error">
              <AlertCircle size={18} />
              <span>{pageError}</span>
              <button type="button" onClick={() => loadDashboard()}>
                Retry
              </button>
            </div>
          )}

          <motion.section
            className="ct-stat-grid"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
          >
            <article className="ct-stat-card">
              <div className="ct-stat-top">
                <span className="ct-stat-icon ct-stat-icon-dark">
                  <FilePlus2 size={19} />
                </span>
                <span className="ct-stat-caption">ALL TIME</span>
              </div>
              <div className="ct-stat-value">{stats.total}</div>
              <div className="ct-stat-label">Total reports</div>
              <div className="ct-stat-foot">Reports submitted by you</div>
            </article>

            <article className="ct-stat-card">
              <div className="ct-stat-top">
                <span className="ct-stat-icon ct-stat-icon-amber">
                  <Clock3 size={19} />
                </span>
                <span className="ct-stat-caption">IN PROGRESS</span>
              </div>
              <div className="ct-stat-value">{stats.active}</div>
              <div className="ct-stat-label">Active reports</div>
              <div className="ct-stat-foot">Awaiting further action</div>
            </article>

            <article className="ct-stat-card">
              <div className="ct-stat-top">
                <span className="ct-stat-icon ct-stat-icon-green">
                  <CheckCircle2 size={19} />
                </span>
                <span className="ct-stat-caption">COMPLETED</span>
              </div>
              <div className="ct-stat-value">{stats.resolved}</div>
              <div className="ct-stat-label">Resolved reports</div>
              <div className="ct-stat-foot">Marked as resolved</div>
            </article>
          </motion.section>

          <section className="ct-reports-section" id="ct-reports">
            <div className="ct-section-heading">
              <div>
                <div className="ct-overline">YOUR CONTRIBUTION</div>
                <h2>My reports</h2>
                <p>Review the status and details of your submissions.</p>
              </div>

              <button
                type="button"
                className={`ct-refresh-button ${refreshing ? "ct-is-refreshing" : ""}`}
                onClick={() => loadDashboard(true)}
                disabled={refreshing}
                title="Refresh reports"
              >
                <RefreshCw size={17} />
                <span>{refreshing ? "Refreshing" : "Refresh"}</span>
              </button>
            </div>

            <div className="ct-toolbar">
              <label className="ct-search">
                <Search size={18} />
                <input
                  type="search"
                  placeholder="Search by title, location or report ID..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </label>

              <label className="ct-filter-select">
                <Filter size={16} />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter by status"
                >
                  {STATUSES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </label>

              <label className="ct-filter-select ct-category-filter">
                <ArrowDownUp size={15} />
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="all">All categories</option>
                  {CATEGORIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </label>
            </div>

            <div className="ct-report-count">
              Showing <strong>{filteredIssues.length}</strong> of{" "}
              <strong>{issues.length}</strong> reports
            </div>

            {filteredIssues.length === 0 ? (
              <motion.div
                className="ct-empty-state"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="ct-empty-illustration">
                  {issues.length === 0 ? (
                    <FilePlus2 size={30} />
                  ) : (
                    <Search size={30} />
                  )}
                </div>

                <h3>
                  {issues.length === 0
                    ? "Your reports start here."
                    : "No matching reports."}
                </h3>

                <p>
                  {issues.length === 0
                    ? "Notice something that needs attention? Submit a report and follow its progress here."
                    : "Try changing your search or filters to find what you're looking for."}
                </p>

                {issues.length === 0 ? (
                  <button
                    type="button"
                    className="ct-primary-button"
                    onClick={openReportForm}
                  >
                    <Plus size={17} /> Create your first report
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ct-secondary-button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                      setCategoryFilter("all");
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div className="ct-report-list" layout>
                <AnimatePresence mode="popLayout">
                  {filteredIssues.map((issue, index) => {
                    const CategoryIcon = getCategoryIcon(issue.category);

                    return (
                      <motion.article
                        className="ct-report-row"
                        key={issue.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{
                          duration: 0.25,
                          delay: Math.min(index * 0.035, 0.2),
                        }}
                      >
                        <div className="ct-report-category-icon">
                          <CategoryIcon size={20} />
                        </div>

                        <div className="ct-report-info">
                          <div className="ct-report-topline">
                            <span className="ct-report-id">
                              CT-{String(issue.id).padStart(4, "0")}
                            </span>
                            <span className="ct-report-date">
                              {formatDate(issue.created_at)}
                            </span>
                          </div>

                          <h3>{issue.title}</h3>
                          <p>{issue.description}</p>

                          <div className="ct-report-location">
                            <MapPin size={14} />
                            {issue.location || "Location not provided"}
                            <span className="ct-report-category-name">
                              {readable(issue.category)}
                            </span>
                          </div>
                        </div>

                        <div className="ct-report-status">
                          <StatusBadge status={issue.status} />
                          <span className="ct-report-status-caption">
                            Current status
                          </span>
                        </div>

                        <ArrowRight className="ct-report-arrow" size={18} />
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

          <footer className="ct-dashboard-footer">
            <span>© 2026 CivicTrack</span>
            <span><ShieldCheck size={14} /> Community first. Progress transparent.</span>
          </footer>
        </div>
      </section>

      <AnimatePresence>
        {showForm && (
          <motion.div
            className="ct-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !submitting) {
                setShowForm(false);
              }
            }}
          >
            <motion.section
              className="ct-report-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ct-modal-title"
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <div className="ct-modal-header">
                <div>
                  <div className="ct-overline">COMMUNITY REPORTING</div>
                  <h2 id="ct-modal-title">Report an issue</h2>
                  <p>Give us the details so the right team can take a look.</p>
                </div>

                <button
                  type="button"
                  className="ct-modal-close"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                  aria-label="Close report form"
                >
                  <X size={19} />
                </button>
              </div>

              <form className="ct-report-form" onSubmit={handleCreateIssue}>
                <label className="ct-form-field">
                  <span>Issue title <b>*</b></span>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(event) => updateForm("title", event.target.value)}
                    placeholder="e.g. Streetlight not working near the park"
                    minLength={5}
                    maxLength={150}
                    required
                  />
                  <small>Use a short, clear title (5–150 characters).</small>
                </label>

                <label className="ct-form-field">
                  <span>Category <b>*</b></span>
                  <select
                    value={form.category}
                    onChange={(event) => updateForm("category", event.target.value)}
                    required
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="ct-form-field">
                  <span>Description <b>*</b></span>
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Explain what happened, where it is, and any details that may help..."
                    minLength={10}
                    maxLength={5000}
                    rows={4}
                    required
                  />
                  <small>
                    {form.description.length}/5000 characters · Minimum 10
                  </small>
                </label>

                <label className="ct-form-field">
                  <span>Location</span>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(event) => updateForm("location", event.target.value)}
                    placeholder="Street, area, sector or nearby landmark"
                    maxLength={255}
                  />
                  <small>A nearby landmark helps identify the issue.</small>
                </label>

                <div className="ct-coordinate-heading">
                  <div>
                    <strong>Map coordinates</strong>
                    <span>Optional · Add these if you know the exact location.</span>
                  </div>
                  <MapPin size={18} />
                </div>

                <div className="ct-coordinate-grid">
                  <label className="ct-form-field">
                    <span>Latitude</span>
                    <input
                      type="number"
                      step="any"
                      min="-90"
                      max="90"
                      value={form.latitude}
                      onChange={(event) =>
                        updateForm("latitude", event.target.value)
                      }
                      placeholder="e.g. 28.6139"
                    />
                  </label>

                  <label className="ct-form-field">
                    <span>Longitude</span>
                    <input
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      value={form.longitude}
                      onChange={(event) =>
                        updateForm("longitude", event.target.value)
                      }
                      placeholder="e.g. 77.2090"
                    />
                  </label>
                </div>

                {formError && (
                  <div className="ct-form-error" role="alert">
                    <AlertCircle size={17} />
                    {formError}
                  </div>
                )}

                <div className="ct-form-note">
                  <ShieldCheck size={16} />
                  Your report will be linked to your account. Its initial
                  status will be Submitted.
                </div>

                <div className="ct-modal-actions">
                  <button
                    type="button"
                    className="ct-secondary-button"
                    onClick={() => setShowForm(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="ct-primary-button"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <RefreshCw size={16} className="ct-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit report <ArrowUpRight size={17} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default Dashboard;
