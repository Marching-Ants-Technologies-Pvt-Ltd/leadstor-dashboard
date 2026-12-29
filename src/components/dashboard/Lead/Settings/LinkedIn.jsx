"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RefreshCw, Pencil, Plus, Search, Link2, Unlink } from "lucide-react";
import { xFetch } from "@/utility/xFetch";

/* ---------- API endpoints ---------- */
const API = {
  getConfig: "/services/linkedin/getConfig",
  getForms: "/services/linkedin/getForms",
  getAccessibleForms: "/services/linkedin/getAccessibleForms",
  getLeadstorFields: "/services/linkedin/getLeadstorFields",
  addForm: "/services/linkedin/addForm",
  updateForm: "/services/linkedin/updateForm",
  disconnect: "/services/linkedin/disconnect",
};

const PAGE_SIZE = 10;

/* ---------- Add Lead Form modal ---------- */
function AddFormModal({ isOpen, onClose, leadstorFields, onSaved }) {
  const [accessibleForms, setAccessibleForms] = useState([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [selectedUrn, setSelectedUrn] = useState("");
  const [label, setLabel] = useState("");
  const [mapping, setMapping] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedUrn("");
    setLabel("");
    setMapping({});
    setLoadingForms(true);

    xFetch({ path: API.getAccessibleForms, method: "GET" })
      .then((res) => {
        setAccessibleForms(Array.isArray(res?.forms) ? res.forms : []);
      })
      .catch(() => {
        toast.error("Failed to load LinkedIn forms");
        setAccessibleForms([]);
      })
      .finally(() => setLoadingForms(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const selected = accessibleForms.find((f) => f.formUrn === selectedUrn) || null;
  const columns = selected?.columns && typeof selected.columns === "object" ? selected.columns : {};
  const columnIds = Object.keys(columns);

  const save = async () => {
    if (!selected) {
      toast.error("Please select a LinkedIn form");
      return;
    }

    setSaving(true);
    try {
      const res = await xFetch({
        path: API.addForm,
        method: "POST",
        payload: {
          formId: selected.formId,
          formUrn: selected.formUrn,
          ownerUrn: selected.ownerUrn,
          ownerType: selected.ownerType || "ORGANIZATION",
          label: label.trim() || selected.name,
          columns,
          field_mapping: mapping,
        },
      });

      if (res?.status === "success") {
        if (res?.subscriptionCreated === false) {
          toast.warn("Form saved, but the LinkedIn notification subscription could not be created. Please retry.");
        } else {
          toast.success("LinkedIn form added");
        }
        onSaved?.();
        onClose();
      } else {
        toast.error(res?.msg || "Failed to add form");
      }
    } catch {
      toast.error("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-xl p-6 max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-5">
          <div>
            <h3 className="text-xl font-semibold text-gray-800">Add Lead Form</h3>
            <p className="text-sm text-gray-500 mt-1">
              Select a LinkedIn Lead Gen Form and map its questions to Leadstor fields.
            </p>
          </div>
          <button onClick={onClose} className="text-3xl leading-none text-gray-400 hover:text-gray-600">
            ×
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn Form</label>
            <select
              value={selectedUrn}
              onChange={(e) => {
                setSelectedUrn(e.target.value);
                setMapping({});
                const f = accessibleForms.find((x) => x.formUrn === e.target.value);
                setLabel(f?.name || "");
              }}
              disabled={loadingForms}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="">{loadingForms ? "Loading forms..." : "Select a form"}</option>
              {accessibleForms.map((f) => (
                <option key={f.formUrn} value={f.formUrn}>
                  {f.name}
                </option>
              ))}
            </select>
            {selected ? (
              <p className="text-xs text-gray-500 mt-1 font-mono">
                {selected.name} · {selected.formId}
              </p>
            ) : null}
          </div>

          {selected ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. MBA Admissions — July"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-2">Field Mapping</h4>
                <div className="border border-gray-200 rounded-lg bg-gray-50 max-h-72 overflow-auto">
                  {columnIds.length === 0 ? (
                    <div className="text-center py-8 text-amber-700 bg-amber-50 rounded-lg text-sm">
                      This form has no questions to map.
                    </div>
                  ) : (
                    <table className="w-full text-sm">
                      <thead className="bg-gray-100 sticky top-0">
                        <tr>
                          <th className="text-left py-2 px-3 font-medium">LinkedIn Field</th>
                          <th className="text-left py-2 px-3 font-medium">Leadstor Field</th>
                        </tr>
                      </thead>
                      <tbody>
                        {columnIds.map((columnId) => (
                          <tr key={columnId} className="border-t border-gray-200">
                            <td className="py-2.5 px-3">
                              <div className="font-medium text-gray-800">{columns[columnId]}</div>
                              <div className="text-xs text-gray-400 font-mono">{columnId}</div>
                            </td>
                            <td className="py-2.5 px-3">
                              <select
                                value={mapping[columnId] || ""}
                                onChange={(e) =>
                                  setMapping((prev) => ({ ...prev, [columnId]: e.target.value }))
                                }
                                className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="">— Not mapped —</option>
                                {leadstorFields.map((field) => (
                                  <option key={field.dataField} value={field.dataField}>
                                    {field.name}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={onClose} className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              Cancel
            </button>
            <button
              onClick={save}
              disabled={saving || !selected}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Edit Form modal ---------- */
function EditFormModal({ isOpen, onClose, form, leadstorFields, onSaved }) {
  const [label, setLabel] = useState("");
  const [status, setStatus] = useState(0);
  const [mapping, setMapping] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen || !form) return;
    setLabel(form.label || "");
    setStatus(Number(form.status) === 1 ? 1 : 0);
    setMapping(form.fieldMapping && typeof form.fieldMapping === "object" ? { ...form.fieldMapping } : {});
  }, [isOpen, form]);

  if (!isOpen || !form) return null;

  const columns = form.leadFormColumns && typeof form.leadFormColumns === "object" ? form.leadFormColumns : {};
  const columnIds = Object.keys(columns);

  const save = async () => {
    if (!label.trim()) {
      toast.error("Please enter a form label");
      return;
    }

    setSaving(true);
    try {
      const res = await xFetch({
        path: API.updateForm,
        method: "POST",
        payload: {
          id: form.id,
          label: label.trim(),
          status,
          field_mapping: mapping,
        },
      });

      if (res?.status === "success") {
        toast.success("Form updated");
        onSaved?.();
        onClose();
      } else {
        toast.error(res?.msg || "Failed to update form");
      }
    } catch {
      toast.error("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-xl p-6 max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-5">
          <h3 className="text-xl font-semibold text-gray-800">Edit Form</h3>
          <button onClick={onClose} className="text-3xl leading-none text-gray-400 hover:text-gray-600">
            ×
          </button>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Form ID</label>
              <input
                readOnly
                value={form.formId || ""}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-600 font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
              <input
                readOnly
                value={form.ownerUrn || ""}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-600 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. MBA Admissions — July"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-2">Field Mapping</h4>
            <div className="border border-gray-200 rounded-lg bg-gray-50 max-h-72 overflow-auto">
              {columnIds.length === 0 ? (
                <div className="text-center py-8 text-amber-700 bg-amber-50 rounded-lg text-sm">
                  No LinkedIn fields discovered for this form.
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 sticky top-0">
                    <tr>
                      <th className="text-left py-2 px-3 font-medium">LinkedIn Field</th>
                      <th className="text-left py-2 px-3 font-medium">Leadstor Field</th>
                    </tr>
                  </thead>
                  <tbody>
                    {columnIds.map((columnId) => (
                      <tr key={columnId} className="border-t border-gray-200">
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-gray-800">{columns[columnId]}</div>
                          <div className="text-xs text-gray-400 font-mono">{columnId}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={mapping[columnId] || ""}
                            onChange={(e) =>
                              setMapping((prev) => ({ ...prev, [columnId]: e.target.value }))
                            }
                            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">— Not mapped —</option>
                            {leadstorFields.map((field) => (
                              <option key={field.dataField} value={field.dataField}>
                                {field.name}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-800">Accept Submissions</p>
              <p className="text-xs text-gray-500">
                When off, incoming LinkedIn leads for this form are ignored.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatus(status === 1 ? 0 : 1)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                status === 1 ? "bg-green-600" : "bg-gray-300"
              }`}
              aria-pressed={status === 1}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  status === 1 ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={onClose} className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              Cancel
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Main component ---------- */
export default function LinkedIn() {
  const [config, setConfig] = useState(null);
  const [forms, setForms] = useState([]);
  const [leadstorFields, setLeadstorFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const loadConfig = useCallback(async () => {
    try {
      const returnUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/leads/settings?menu=linkedin`
          : "";
      const res = await xFetch({
        path: API.getConfig,
        method: "GET",
        payload: returnUrl ? { returnUrl } : null,
      });
      if (res?.status === "success") setConfig(res);
    } catch {
      toast.error("Failed to load LinkedIn configuration");
    }
  }, []);

  const loadForms = useCallback(async () => {
    try {
      const res = await xFetch({ path: API.getForms, method: "GET" });
      setForms(Array.isArray(res?.forms) ? res.forms : []);
    } catch {
      toast.error("Failed to load forms");
      setForms([]);
    }
  }, []);

  const loadFields = useCallback(async () => {
    try {
      const res = await xFetch({ path: API.getLeadstorFields, method: "GET" });
      setLeadstorFields(Array.isArray(res?.fields) ? res.fields : []);
    } catch {
      setLeadstorFields([]);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([loadConfig(), loadForms(), loadFields()]);
    setLoading(false);
  }, [loadConfig, loadForms, loadFields]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleConnect = () => {
    if (config?.authUrl) {
      window.location.href = config.authUrl;
    } else {
      toast.error("Authorize URL unavailable");
    }
  };

  const handleDisconnect = async () => {
    try {
      const res = await xFetch({ path: API.disconnect, method: "POST" });
      if (res?.status === "success") {
        toast.success("LinkedIn disconnected");
        await refreshAll();
      } else {
        toast.error(res?.msg || "Failed to disconnect");
      }
    } catch {
      toast.error("Network error while disconnecting");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return forms;
    return forms.filter(
      (f) =>
        (f.label || "").toLowerCase().includes(q) ||
        String(f.formId || "").toLowerCase().includes(q) ||
        String(f.ownerUrn || "").toLowerCase().includes(q)
    );
  }, [forms, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDone = async () => {
    setAddOpen(false);
    await loadForms();
    toast.info("Form list refreshed");
  };

  const connected = config?.connected === true;

  return (
    <div className="p-4">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">LinkedIn Leads</h2>
          <p className="text-sm text-gray-500 mt-1">
            Connect LinkedIn Lead Gen Forms to capture enquiries directly into Leadstor.
          </p>
        </div>
        {connected ? (
          <button
            onClick={handleDisconnect}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 transition flex items-center gap-1.5 text-sm"
          >
            <Unlink size={15} />
            Disconnect
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Loading...</div>
      ) : !connected ? (
        <div className="border border-gray-200 rounded-lg p-10 text-center">
          <p className="text-gray-700 mb-4">To get started, connect your LinkedIn account.</p>
          <button
            onClick={handleConnect}
            className="px-5 py-2 bg-[#0A66C2] text-white rounded-lg hover:bg-[#004182] font-medium inline-flex items-center gap-2"
          >
            <Link2 size={16} />
            Connect LinkedIn
          </button>
        </div>
      ) : (
        <>
          {/* Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setAddOpen(true)}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition flex items-center gap-1.5 text-sm"
              >
                <Plus size={16} />
                Add Lead Form
              </button>
              <button
                onClick={refreshAll}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 transition flex items-center gap-1.5 text-sm disabled:opacity-50"
              >
                <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>

            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search forms..."
                className="pl-9 pr-3 py-2 border border-gray-300 rounded text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Table */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Form Label</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Form ID</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Owner</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-500">
                      {forms.length === 0
                        ? "No forms yet. Click Add Lead Form to connect a LinkedIn form."
                        : "No forms match your search."}
                    </td>
                  </tr>
                ) : (
                  pageItems.map((form) => (
                    <tr key={form.id} className="border-t border-gray-200 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-800">{form.label}</td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-600">{form.formId}</td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-600">{form.ownerUrn}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            Number(form.status) === 1
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {Number(form.status) === 1 ? "Enabled" : "Disabled"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setEditForm(form)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-100 text-xs"
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-3 text-sm text-gray-600">
              <span>
                Page {page} of {totalPages} · {filtered.length} form{filtered.length === 1 ? "" : "s"}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <AddFormModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        leadstorFields={leadstorFields}
        onSaved={handleDone}
      />

      <EditFormModal
        isOpen={editForm !== null}
        onClose={() => setEditForm(null)}
        form={editForm}
        leadstorFields={leadstorFields}
        onSaved={loadForms}
      />
    </div>
  );
}
