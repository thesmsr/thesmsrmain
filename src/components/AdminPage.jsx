import React, { useEffect, useState } from "react";
import { supabase, isSuperAdminEmail } from "../lib/supabase";
import { getAuthErrorMessage, verifyEmailOtp } from "../lib/authMessages";
import { canonicalServices } from "../data";
import { getAlbumImages, defaultAlbums } from "../lib/gallery.js";

const h = React.createElement;

const collections = {
  site_content: {
    label: "Pages",
    key: "slug",
    required: ["slug"],
    fields: [["slug", "Slug", "text"], ["title", "Title", "text"], ["eyebrow", "Eyebrow", "text"], ["body", "Content", "textarea"], ["active", "Published", "checkbox"]]
  },
  services: {
    label: "Services",
    key: "slug",
    order: "sort_order",
    required: ["slug", "title"],
    fields: [["slug", "Slug", "text"], ["title", "Title", "text"], ["summary", "Summary", "textarea"], ["body", "Full content", "textarea"], ["image_url", "Image URL", "text"], ["sort_order", "Order", "number"], ["active", "Published", "checkbox"]]
  },
  gallery_items: {
    label: "Gallery",
    key: "id",
    order: "sort_order",
    required: ["title"],
    fields: [["title", "Title", "text"], ["description", "Description", "textarea"], ["image_url", "Image URL", "text"], ["sort_order", "Order", "number"], ["active", "Published", "checkbox"]]
  },
  reviews: {
    label: "Reviews / Person Feedback",
    key: "id",
    order: "sort_order",
    required: ["name"],
    fields: [["name", "Name", "text"], ["role", "Role", "text"], ["organization", "Organization", "text"], ["service", "Service", "text"], ["quote", "Review/Feedback", "textarea"], ["photo_url", "Photo URL", "text"], ["sort_order", "Order", "number"], ["active", "Published", "checkbox"]]
  },
  notifications: {
    label: "News / Notifications",
    key: "id",
    required: ["title"],
    fields: [["title", "Title", "text"], ["body", "Notification/News", "textarea"], ["published_at", "Published at", "datetime-local"], ["active", "Published", "checkbox"]]
  },
  page_sections: {
    label: "All Pages & Sections",
    key: "id",
    order: "sort_order",
    required: ["page_slug", "section_key"],
    fields: [["page_slug", "Page slug", "text"], ["section_key", "Section key", "text"], ["eyebrow", "Eyebrow", "text"], ["title", "Title", "text"], ["body", "Content", "textarea"], ["secondary_body", "Additional content", "textarea"], ["image_url", "Image URL", "text"], ["link_label", "Link label", "text"], ["link_url", "Link URL", "text"], ["sort_order", "Order", "number"], ["active", "Published", "checkbox"]]
  },
  site_settings: {
    label: "Site Settings / Texts",
    key: "key",
    required: ["key"],
    fields: [["key", "Key", "text"], ["label", "Label", "text"], ["value", "Value", "textarea"], ["active", "Published", "checkbox"]]
  },
  menu_items: {
    label: "Header Menu (All Options)",
    key: "id",
    order: "sort_order",
    required: ["label", "href"],
    fields: [["label", "Label", "text"], ["href", "Link/Href", "text"], ["sort_order", "Order", "number"], ["active", "Active", "checkbox"], ["visible_when_logged_in", "Visible when logged in", "checkbox"], ["visible_when_logged_out", "Visible when logged out", "checkbox"]]
  },
  membership_plans: {
    label: "Membership Plans & Duration",
    key: "id",
    order: "sort_order",
    required: ["name"],
    fields: [["name", "Plan Name", "text"], ["duration_months", "Duration (Months)", "number"], ["price", "Price", "number"], ["sort_order", "Order", "number"], ["active", "Active", "checkbox"]]
  },
  feedback: {
    label: "Feedback",
    key: "id",
    required: ["message"],
    fields: [["name", "Name", "text"], ["email", "Email", "email"], ["phone", "Phone", "text"], ["subject", "Subject", "text"], ["message", "Message", "textarea"], ["status", "Status", "text"], ["admin_note", "Admin Note", "textarea"]]
  },
  comments: {
    label: "Comments",
    key: "id",
    required: ["message"],
    fields: [["post_type", "Post Type", "text"], ["post_slug", "Post/Page Slug", "text"], ["name", "Name", "text"], ["email", "Email", "email"], ["message", "Comment", "textarea"], ["status", "Status", "text"]]
  }
};

const blank = definition => definition.fields.reduce((record, field) => {
  record[field[0]] = field[2] === "checkbox" ? true : field[2] === "number" ? 0 : "";
  return record;
}, {});

const toDateTimeInput = value => value ? String(value).slice(0, 16) : "";

function AdminIcon({ name, size = 18, className = "admin-icon" }) {
  const icons = {
    home: h("path", { d: "M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1h-5a1 1 0 01-1-1v-5h-4v5a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" }),
    about: h(React.Fragment, null,
      h("circle", { cx: "12", cy: "12", r: "10" }),
      h("line", { x1: "12", y1: "16", x2: "12", y2: "12" }),
      h("line", { x1: "12", y1: "8", x2: "12.01", y2: "8" })
    ),
    services: h(React.Fragment, null,
      h("rect", { x: "2", y: "7", width: "20", height: "14", rx: "2", ry: "2" }),
      h("path", { d: "M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" })
    ),
    notifications: h(React.Fragment, null,
      h("path", { d: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" }),
      h("path", { d: "M13.73 21a2 2 0 01-3.46 0" })
    ),
    reviews: h("polygon", { points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" }),
    gallery: h(React.Fragment, null,
      h("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", ry: "2" }),
      h("circle", { cx: "8.5", cy: "8.5", r: "1.5" }),
      h("polyline", { points: "21 15 16 10 5 21" })
    ),
    donate: h("path", { d: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" }),
    contact: h("path", { d: "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" }),
    menu: h(React.Fragment, null,
      h("circle", { cx: "12", cy: "12", r: "10" }),
      h("polygon", { points: "16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" })
    ),
    settings: h(React.Fragment, null,
      h("circle", { cx: "12", cy: "12", r: "3" }),
      h("path", { d: "M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" })
    ),
    plans: h(React.Fragment, null,
      h("rect", { x: "1", y: "4", width: "22", height: "16", rx: "2", ry: "2" }),
      h("line", { x1: "1", y1: "10", x2: "23", y2: "10" })
    ),
    users: h(React.Fragment, null,
      h("path", { d: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" }),
      h("circle", { cx: "9", cy: "7", r: "4" }),
      h("path", { d: "M23 21v-2a4 4 0 00-3-3.87" }),
      h("path", { d: "M16 3.13a4 4 0 010 7.75" })
    ),
    applications: h(React.Fragment, null,
      h("path", { d: "M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" }),
      h("rect", { x: "8", y: "2", width: "8", height: "4", rx: "1", ry: "1" }),
      h("path", { d: "M9 14l2 2 4-4" })
    ),
    feedback: h("path", { d: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" }),
    audit: h(React.Fragment, null,
      h("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }),
      h("path", { d: "M9 12l2 2 4-4" })
    ),
    external: h(React.Fragment, null,
      h("path", { d: "M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" }),
      h("polyline", { points: "15 3 21 3 21 9" }),
      h("line", { x1: "10", y1: "14", x2: "21", y2: "3" })
    ),
    user: h(React.Fragment, null,
      h("path", { d: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" }),
      h("circle", { cx: "12", cy: "7", r: "4" })
    ),
    logout: h(React.Fragment, null,
      h("path", { d: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" }),
      h("polyline", { points: "16 17 21 12 16 7" }),
      h("line", { x1: "21", y1: "12", x2: "9", y2: "12" })
    ),
    shield: h("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }),
    mail: h(React.Fragment, null,
      h("path", { d: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" }),
      h("polyline", { points: "22,6 12,13 2,6" })
    ),
    key: h(React.Fragment, null,
      h("path", { d: "M21 2l-2 2m-1.5 1.5L14 9l2 2 2-2 2 2 2-2-4.5-4.5z" }),
      h("circle", { cx: "7.5", cy: "16.5", r: "4.5" })
    ),
    lock: h(React.Fragment, null,
      h("rect", { x: "3", y: "11", width: "18", height: "11", rx: "2", ry: "2" }),
      h("path", { d: "M7 11V7a5 5 0 0110 0v4" })
    )
  };

  return h("svg", {
    className,
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, icons[name] || icons.home);
}

function GoogleSvg({ size = 18 }) {
  return h("svg", { width: size, height: size, viewBox: "0 0 24 24", className: "google-icon", "aria-hidden": "true" },
    h("path", { fill: "#4285F4", d: "M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" }),
    h("path", { fill: "#34A853", d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z" }),
    h("path", { fill: "#FBBC05", d: "M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.97 0 12s.45 3.82 1.25 5.42l4.03-3.15z" }),
    h("path", { fill: "#EA4335", d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" })
  );
}

function AdminLogin({ onAuthenticated }) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const signInWithGoogle = async () => {
    if (!supabase) return setStatus("Supabase is not configured.");
    setBusy(true);
    localStorage.setItem("smsr_auth_target", "admin");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${window.location.pathname}?auth_target=admin` }
    });
    if (error) {
      setStatus(error.message);
      setBusy(false);
    }
  };

  const send = async () => {
    if (!supabase) return setStatus("Supabase is not configured.");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return setStatus("Please enter your admin email address.");
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email: cleanEmail, options: { shouldCreateUser: true } });
    setStatus(error ? getAuthErrorMessage(error) : "A fresh verification code was sent to your email. Check your Inbox (and Spam/Junk folder). Enter the code below.");
    if (!error) setSent(true);
    setBusy(false);
  };

  const verify = async event => {
    event.preventDefault();
    if (!supabase) return setStatus("Supabase is not configured.");
    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();
    if (!cleanEmail) return setStatus("Please enter your admin email address.");
    if (!cleanOtp) return setStatus("Please enter the verification code received by email.");
    setBusy(true);
    const { data, error } = await verifyEmailOtp(supabase, cleanEmail, cleanOtp);
    if (error) {
      setStatus(getAuthErrorMessage(error));
      setBusy(false);
      return;
    }

    const isSuper = isSuperAdminEmail(cleanEmail);
    if (!isSuper) {
      const { data: prof } = await supabase.from("profiles").select("role, category").eq("id", data.session?.user?.id).maybeSingle();
      if (prof?.role !== "admin") {
        await supabase.auth.signOut();
        const cat = prof?.category || "regular member";
        setStatus(`Access restricted: This account is registered as ${cat} and does not have administrator privileges. Please log in through the ${cat} portal.`);
        setBusy(false);
        return;
      }
    }

    onAuthenticated(data.session);
  };

  return h("div", { className: "admin-login-wrap" },
    h("div", { className: "admin-login-card admin-glass-panel" },
      h("div", { className: "admin-login-header" },
        h("div", { className: "admin-login-badge" },
          h(AdminIcon, { name: "shield", size: 14 }),
          "Secure Access"
        ),
        h("h1", null, "Admin Portal"),
        h("p", null, "Sign in with an approved administrator account to manage THE SMSR content, services and members.")
      ),
      h("button", { className: "admin-google-btn", type: "button", onClick: signInWithGoogle, disabled: busy },
        h(GoogleSvg, { size: 20 }),
        h("span", null, busy ? "Connecting to Google…" : "Continue with Google")
      ),
      h("div", { className: "admin-login-divider" },
        h("span", null, "or authenticate with email OTP")
      ),
      h("label", { className: "admin-glass-label" },
        h("span", null, "Admin email address"),
        h("div", { className: "admin-input-wrap" },
          h(AdminIcon, { name: "mail", size: 18, className: "admin-input-icon" }),
          h("input", { type: "email", required: true, value: email, placeholder: "admin@example.com", onChange: event => setEmail(event.target.value) })
        )
      ),
      h("button", { className: "btn alt admin-otp-btn", type: "button", onClick: send, disabled: busy },
        busy ? "Sending…" : sent ? "Resend OTP code" : "Send admin login code"
      ),
      h("form", { onSubmit: verify, className: "admin-otp-form" },
        h("label", { className: "admin-glass-label" },
          h("span", null, "Verification code"),
          h("div", { className: "admin-input-wrap" },
            h(AdminIcon, { name: "key", size: 18, className: "admin-input-icon" }),
            h("input", { type: "text", required: true, value: otp, inputMode: "numeric", autoComplete: "one-time-code", maxLength: 10, placeholder: "Enter code from email", onChange: event => setOtp(event.target.value.replace(/\D/g, "").slice(0, 10)) })
          )
        ),
        h("button", { className: "btn admin-submit-btn", type: "submit" },
          h(AdminIcon, { name: "lock", size: 16 }),
          h("span", null, "Verify & Enter Dashboard")
        )
      ),
      status && h("p", { className: "admin-status", "aria-live": "polite" }, status)
    )
  );
}

function AdminCollection({ table, definition, user }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(() => blank(definition));
  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const load = async () => {
    const { data, error } = await supabase.from(table).select("*").order(definition.order || (definition.key === "id" ? "created_at" : definition.key), { ascending: true });
    if (error) setStatus(error.message); else setRows(data || []);
  };
  useEffect(() => { load(); }, [table]);
  const update = (field, value) => setForm(current => ({ ...current, [field]: value }));
  const uploadImage = async (field, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus("");
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
    const path = `${table}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from("site-media").upload(path, file, { upsert: false, contentType: file.type });
    if (error) {
      setStatus(`Image upload failed: ${error.message}`);
    } else {
      const { data } = supabase.storage.from("site-media").getPublicUrl(path);
      update(field, data.publicUrl);
      setStatus("Image uploaded. Save changes to publish it.");
    }
    setUploading(false);
    event.target.value = "";
  };
  const renderField = field => {
    if (field[2] === "checkbox") {
      return h("label", { className: "admin-check", key: field[0] }, h("input", { type: "checkbox", checked: Boolean(form[field[0]]), onChange: event => update(field[0], event.target.checked) }), field[1]);
    }
    if (field[0] === "status" && (table === "feedback" || table === "comments")) {
      const options = table === "feedback" ? ["new", "read", "replied", "archived"] : ["pending", "approved", "rejected"];
      return h("label", { key: field[0] }, field[1], h("select", { value: form[field[0]] || options[0], onChange: event => update(field[0], event.target.value) }, options.map(v => h("option", { key: v, value: v }, v))));
    }
    const input = field[2] === "textarea"
      ? h("textarea", { value: form[field[0]] || "", onChange: event => update(field[0], event.target.value) })
      : h("input", { type: field[2], value: form[field[0]] || "", required: definition.required?.includes(field[0]), onChange: event => update(field[0], field[2] === "number" ? Number(event.target.value) : event.target.value) });
    return h("label", { key: field[0] }, field[1], input,
      (field[0] === "image_url" || field[0] === "photo_url") && h("span", { className: "admin-upload" },
        h("input", { type: "file", accept: "image/*", disabled: uploading, onChange: event => uploadImage(field[0], event) }),
        uploading && "Uploading…"
      ));
  };
  const edit = row => {
    setEditing(row[definition.key]);
    setForm(Object.fromEntries(definition.fields.map(field => [field[0], field[2] === "datetime-local" ? toDateTimeInput(row[field[0]]) : row[field[0]] ?? (field[2] === "checkbox" ? false : "")])));
    setStatus("");
  };
  const reset = () => { setEditing(null); setForm(blank(definition)); };
  const save = async event => {
    event.preventDefault();
    setStatus("");
    const payload = { ...form };
    if (definition.key === "id") {
      if (editing) payload.id = editing;
      else delete payload.id;
    }
    if (payload.published_at) payload.published_at = new Date(payload.published_at).toISOString();
    else if (Object.prototype.hasOwnProperty.call(payload, "published_at")) delete payload.published_at;
    const { error } = await supabase.from(table).upsert(payload);
    if (error) return setStatus(error.message);
    setStatus("Saved."); reset(); load();
  };
  const remove = async key => {
    if (!window.confirm("Delete this record?")) return;
    const { error } = await supabase.from(table).delete().eq(definition.key, key);
    if (error) setStatus(error.message); else { setStatus("Deleted."); load(); }
  };
  return h("div", { className: "admin-collection" },
    h("div", { className: "admin-collection-list" }, h("div", { className: "admin-collection-heading" }, h("h2", null, definition.label), h("button", { className: "btn alt", type: "button", onClick: reset }, "New")),
      rows.map(row => h("div", { className: "admin-record", key: row[definition.key] }, h("div", null, h("b", null, row.title || row.name || row.slug || "Untitled"), h("small", null, row.active === false ? "Draft" : "Published")), h("div", { className: "admin-record-actions" }, h("button", { type: "button", onClick: () => edit(row) }, "Edit"), h("button", { type: "button", onClick: () => remove(row[definition.key]) }, "Delete"))))),
    h("form", { className: "admin-editor", onSubmit: save }, h("p", { className: "eyebrow" }, editing ? "Edit record" : "New record"), definition.fields.map(renderField), h("div", { className: "admin-editor-actions" }, h("button", { className: "btn", type: "submit" }, "Save changes"), editing && h("button", { className: "btn alt", type: "button", onClick: reset }, "Cancel")), status && h("p", { className: "admin-status" }, status))
  );
}

// Media upload helper
async function uploadMediaFile(file, folder = "uploads") {
  if (!file) return "";
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
  const path = `${folder}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  const { data } = supabase.storage.from("site-media").getPublicUrl(path);
  return data.publicUrl;
}

// Page & Section Manager (Home, About, Donate, Contact)
function AdminPageManager({ pageSlug, pageTitle, isContact }) {
  const [header, setHeader] = useState({ title: "", eyebrow: "", body: "", image_url: "" });
  const [sections, setSections] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ section_key: "", eyebrow: "", title: "", body: "", secondary_body: "", image_url: "", link_label: "", link_url: "", sort_order: 0, active: true });
  const [uploading, setUploading] = useState(false);
  const [headerStatus, setHeaderStatus] = useState("");
  const [sectionStatus, setSectionStatus] = useState("");

  const load = async () => {
    const { data: pageData } = await supabase.from("site_content").select("*").eq("slug", pageSlug).maybeSingle();
    if (pageData) {
      setHeader({ title: pageData.title || "", eyebrow: pageData.eyebrow || "", body: pageData.body || "", image_url: pageData.image_url || "" });
    }
    const { data: secData } = await supabase.from("page_sections").select("*").eq("page_slug", pageSlug).order("sort_order");
    setSections(secData || []);
  };

  useEffect(() => { load(); }, [pageSlug]);

  const handleHeaderUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setHeaderStatus("Uploading picture...");
    try {
      const url = await uploadMediaFile(file, pageSlug);
      setHeader(h => ({ ...h, image_url: url }));
      setHeaderStatus("Picture uploaded! Click 'Save Header' below to apply.");
    } catch (err) {
      setHeaderStatus(err.message);
    }
    setUploading(false);
    e.target.value = "";
  };

  const handleSectionUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setSectionStatus("Uploading picture...");
    try {
      const url = await uploadMediaFile(file, pageSlug);
      setForm(f => ({ ...f, image_url: url }));
      setSectionStatus("Picture uploaded!");
    } catch (err) {
      setSectionStatus(err.message);
    }
    setUploading(false);
    e.target.value = "";
  };

  const saveHeader = async (e) => {
    e.preventDefault();
    setHeaderStatus("Saving...");
    const { error } = await supabase.from("site_content").upsert({
      slug: pageSlug,
      title: header.title,
      eyebrow: header.eyebrow,
      body: header.body,
      image_url: header.image_url,
      active: true,
      updated_at: new Date().toISOString()
    });
    if (error) setHeaderStatus(`Error: ${error.message}`);
    else {
      setHeaderStatus("Page header saved successfully!");
      setTimeout(() => setHeaderStatus(""), 3000);
    }
  };

  const editSection = (sec) => {
    setEditingId(sec.id || sec.section_key);
    setIsAdding(true);
    setForm({
      id: sec.id,
      section_key: sec.section_key || "",
      eyebrow: sec.eyebrow || "",
      title: sec.title || "",
      body: sec.body || "",
      secondary_body: sec.secondary_body || "",
      image_url: sec.image_url || "",
      link_label: sec.link_label || "",
      link_url: sec.link_url || "",
      sort_order: sec.sort_order ?? 0,
      active: sec.active !== false
    });
    setSectionStatus("");
  };

  const startNew = () => {
    setEditingId(null);
    setIsAdding(true);
    setForm({
      section_key: `${pageSlug}-${Date.now().toString(36)}`,
      eyebrow: "",
      title: "",
      body: "",
      secondary_body: "",
      image_url: "",
      link_label: "",
      link_url: "",
      sort_order: sections.length + 1,
      active: true
    });
    setSectionStatus("");
  };

  const saveSection = async (e) => {
    e.preventDefault();
    setSectionStatus("Saving section...");
    const payload = {
      page_slug: pageSlug,
      section_key: form.section_key || `${pageSlug}-${Date.now().toString(36)}`,
      eyebrow: form.eyebrow || "",
      title: form.title || "",
      body: form.body || "",
      secondary_body: form.secondary_body || "",
      image_url: form.image_url || "",
      link_label: form.link_label || "",
      link_url: form.link_url || "",
      sort_order: Number(form.sort_order) || 0,
      active: Boolean(form.active),
      updated_at: new Date().toISOString()
    };
    if (form.id) payload.id = form.id;
    const { error } = await supabase.from("page_sections").upsert(payload);
    if (error) setSectionStatus(`Error: ${error.message}`);
    else {
      setSectionStatus("Section saved successfully!");
      setIsAdding(false);
      setEditingId(null);
      load();
    }
  };

  const deleteSection = async (sec) => {
    if (!window.confirm(`Delete section "${sec.title || sec.section_key}"?`)) return;
    const { error } = sec.id
      ? await supabase.from("page_sections").delete().eq("id", sec.id)
      : await supabase.from("page_sections").delete().eq("page_slug", pageSlug).eq("section_key", sec.section_key);
    if (error) alert(`Error: ${error.message}`);
    else load();
  };

  return h("div", null,
    // Page Header Card
    h("form", { className: "admin-card-box", onSubmit: saveHeader },
      h("p", { className: "eyebrow" }, "Page Intro & Header"),
      h("h2", null, pageTitle),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("label", null, "Eyebrow tag", h("input", { type: "text", value: header.eyebrow, placeholder: "e.g. A public charitable Organization", onChange: e => setHeader({ ...header, eyebrow: e.target.value }) })),
        h("label", null, "Main Heading / Title", h("input", { type: "text", required: true, value: header.title, placeholder: "Main heading", onChange: e => setHeader({ ...header, title: e.target.value }) })),
        h("label", null, "Introductory text", h("textarea", { value: header.body, rows: 3, placeholder: "Description", onChange: e => setHeader({ ...header, body: e.target.value }) })),
        h("div", null,
          h("label", null, "Banner / Picture URL", h("input", { type: "text", value: header.image_url, placeholder: "https://... or upload below", onChange: e => setHeader({ ...header, image_url: e.target.value }) })),
          h("div", { className: "admin-upload-row" },
            h("input", { type: "file", accept: "image/*", disabled: uploading, onChange: handleHeaderUpload }),
            header.image_url && h("img", { src: header.image_url, className: "admin-img-preview-mini", alt: "Preview" })
          )
        )
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "16px" } },
        h("button", { className: "btn", type: "submit" }, "Save Header"),
        headerStatus && h("span", { className: "admin-status" }, headerStatus)
      )
    ),

    // Sections List Card
    h("div", { className: "admin-card-box" },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" } },
        h("div", null,
          h("p", { className: "eyebrow" }, "Custom & Built-in"),
          h("h2", { style: { margin: 0 } }, `${pageTitle} Sections (${sections.length})`)
        ),
        h("button", { className: "btn", type: "button", onClick: startNew }, "+ Add New Section")
      ),
      h("div", { className: "admin-grid-cards" }, sections.map(sec =>
        h("div", { className: "admin-item-card", key: sec.id || sec.section_key },
          h("div", null,
            sec.image_url && h("img", { src: sec.image_url, className: "admin-item-thumb", alt: sec.title || "" }),
            sec.eyebrow && h("span", { className: "eyebrow" }, sec.eyebrow),
            h("h3", { style: { margin: "4px 0 6px" } }, sec.title || sec.section_key),
            sec.body && h("p", { style: { fontSize: "0.88rem", color: "var(--muted)", margin: "0 0 8px" } }, sec.body.slice(0, 100) + (sec.body.length > 100 ? "..." : "")),
            sec.link_label && h("span", { className: "admin-status-pill approved", style: { fontSize: "0.75rem" } }, `Button: ${sec.link_label}`),
            h("div", { className: "admin-item-meta" },
              h("span", { className: "admin-status-pill " + (sec.active !== false ? "active" : "rejected") }, sec.active !== false ? "Active" : "Hidden"),
              h("span", { style: { fontSize: "0.78rem", color: "var(--muted)" } }, `Order: ${sec.sort_order ?? 0}`)
            )
          ),
          h("div", { className: "admin-record-actions", style: { marginTop: "12px" } },
            h("button", { type: "button", onClick: () => editSection(sec) }, "Edit"),
            h("button", { type: "button", onClick: () => deleteSection(sec) }, "Delete")
          )
        )
      ))
    ),

    // Add / Edit Section Form
    isAdding && h("form", { className: "admin-card-box", onSubmit: saveSection, style: { border: "2px solid var(--accent)" } },
      h("p", { className: "eyebrow" }, editingId ? "Edit Section" : "New Section"),
      h("h2", null, editingId ? "Edit Section Details" : `Add Section to ${pageTitle}`),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
          h("label", null, "Section Key (Unique code)", h("input", { type: "text", required: true, value: form.section_key, placeholder: "e.g. history, mission, custom-1", onChange: e => setForm({ ...form, section_key: e.target.value }) })),
          h("label", null, "Eyebrow tag", h("input", { type: "text", value: form.eyebrow, placeholder: "e.g. Overview", onChange: e => setForm({ ...form, eyebrow: e.target.value }) }))
        ),
        h("label", null, "Section Title / Heading", h("input", { type: "text", value: form.title, placeholder: "Section title", onChange: e => setForm({ ...form, title: e.target.value }) })),
        h("label", null, "Main Content / Text", h("textarea", { rows: 3, value: form.body, placeholder: "Primary paragraph", onChange: e => setForm({ ...form, body: e.target.value }) })),
        h("label", null, "Additional / Secondary Content", h("textarea", { rows: 2, value: form.secondary_body, placeholder: "Extra details or paragraph 2", onChange: e => setForm({ ...form, secondary_body: e.target.value }) })),
        h("div", null,
          h("label", null, "Picture / Image URL", h("input", { type: "text", value: form.image_url, placeholder: "https://... or upload below", onChange: e => setForm({ ...form, image_url: e.target.value }) })),
          h("div", { className: "admin-upload-row" },
            h("input", { type: "file", accept: "image/*", disabled: uploading, onChange: handleSectionUpload }),
            form.image_url && h("img", { src: form.image_url, className: "admin-img-preview-mini", alt: "Preview" })
          )
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
          h("label", null, "Button Text (Optional)", h("input", { type: "text", value: form.link_label, placeholder: "e.g. Learn more", onChange: e => setForm({ ...form, link_label: e.target.value }) })),
          h("label", null, "Button Link (URL / #hash)", h("input", { type: "text", value: form.link_url, placeholder: "e.g. #/services", onChange: e => setForm({ ...form, link_url: e.target.value }) }))
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "center" } },
          h("label", null, "Display Order", h("input", { type: "number", value: form.sort_order, onChange: e => setForm({ ...form, sort_order: e.target.value }) })),
          h("label", { className: "admin-check", style: { marginTop: "24px" } },
            h("input", { type: "checkbox", checked: form.active, onChange: e => setForm({ ...form, active: e.target.checked }) }),
            "Published / Visible on page"
          )
        )
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "18px" } },
        h("button", { className: "btn", type: "submit" }, editingId ? "Update Section" : "Save Section"),
        h("button", { className: "btn alt", type: "button", onClick: () => { setIsAdding(false); setEditingId(null); } }, "Cancel"),
        sectionStatus && h("span", { className: "admin-status" }, sectionStatus)
      )
    )
  );
}

// Services Manager
function AdminServicesManager() {
  const [servicesList, setServicesList] = useState([]);
  const [editingSlug, setEditingSlug] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ slug: "", title: "", summary: "", body: "", image_url: "", sort_order: 0, active: true });
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [intro, setIntro] = useState({ eyebrow: "", title: "", body: "" });
  const [introStatus, setIntroStatus] = useState("");

  const load = async () => {
    // Proactively clean up deprecated legacy slugs
    for (const slug of ["coaching_institute", "teachers_bureau", "faculty_development_programme", "faculty_development", "career-counseling"]) {
      supabase.from("services").delete().eq("slug", slug).then(() => {});
    }
    supabase.from("services").update({ title: "Internship, Training & Placement" }).eq("slug", "training_placement").then(() => {});

    const { data } = await supabase.from("services").select("*").order("sort_order");
    const deprecated = new Set(["coaching_institute", "teachers_bureau", "faculty_development_programme", "faculty_development", "career-counseling"]);
    setServicesList((data || []).filter(item => !deprecated.has(item.slug)));
  };

  const loadIntro = async () => {
    const { data } = await supabase.from("page_sections").select("*").eq("section_key", "services-intro").limit(1).maybeSingle();
    if (data) {
      setIntro({ eyebrow: data.eyebrow || "", title: data.title || "", body: data.body || "" });
    }
  };

  useEffect(() => {
    load();
    loadIntro();
  }, []);

  const saveIntro = async (e) => {
    e.preventDefault();
    setIntroStatus("Saving services header...");
    const payloadHome = {
      page_slug: "home",
      section_key: "services-intro",
      eyebrow: intro.eyebrow,
      title: intro.title,
      body: intro.body,
      active: true,
      updated_at: new Date().toISOString()
    };
    const payloadServices = {
      page_slug: "services",
      section_key: "services-intro",
      eyebrow: intro.eyebrow,
      title: intro.title,
      body: intro.body,
      active: true,
      updated_at: new Date().toISOString()
    };
    const { error: e1 } = await supabase.from("page_sections").upsert(payloadHome);
    const { error: e2 } = await supabase.from("page_sections").upsert(payloadServices);
    if (e1 || e2) setIntroStatus(`Error: ${(e1 || e2).message}`);
    else {
      setIntroStatus("Services header saved successfully!");
      setTimeout(() => setIntroStatus(""), 3000);
    }
  };

  const uploadServiceImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus("Uploading service picture/icon...");
    try {
      const url = await uploadMediaFile(file, "services");
      setForm(f => ({ ...f, image_url: url }));
      setStatus("Picture uploaded!");
    } catch (err) {
      setStatus(err.message);
    }
    setUploading(false);
    e.target.value = "";
  };

  const startNew = () => {
    setEditingSlug(null);
    setIsAdding(true);
    setForm({ slug: "", title: "", summary: "", body: "", image_url: "", sort_order: servicesList.length + 1, active: true });
    setStatus("");
  };

  const editService = (item) => {
    setEditingSlug(item.slug);
    setIsAdding(true);
    setForm({
      slug: item.slug,
      title: item.title || "",
      summary: item.summary || "",
      body: item.body || "",
      image_url: item.image_url || "",
      sort_order: item.sort_order ?? 0,
      active: item.active !== false
    });
    setStatus("");
  };

  const saveService = async (e) => {
    e.preventDefault();
    setStatus("Saving service...");
    const slug = (form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "");
    const { error } = await supabase.from("services").upsert({
      slug,
      title: form.title,
      summary: form.summary || "",
      body: form.body || "",
      image_url: form.image_url || "",
      sort_order: Number(form.sort_order) || 0,
      active: Boolean(form.active),
      updated_at: new Date().toISOString()
    });
    if (error) setStatus(`Error: ${error.message}`);
    else {
      setStatus("Service saved!");
      setIsAdding(false);
      setEditingSlug(null);
      load();
    }
  };

  const deleteService = async (slug, title) => {
    if (!window.confirm(`Delete service "${title}" (${slug})?`)) return;
    const { error } = await supabase.from("services").delete().eq("slug", slug);
    if (error) alert(`Error: ${error.message}`);
    else load();
  };

  const syncOfficialServices = async () => {
    if (!window.confirm("Sync official services with official chronology to database? This will update the official services and remove deprecated items.")) return;
    setStatus("Syncing official services to database...");
    try {
      for (const item of canonicalServices) {
        await supabase.from("services").upsert({
          slug: item.slug,
          title: item.title,
          summary: item.summary,
          sort_order: item.sort_order,
          active: true,
          updated_at: new Date().toISOString()
        });
      }
      for (const slug of [
        "coaching_institute",
        "teachers_bureau",
        "faculty_development_programme",
        "faculty_development",
        "career-counseling",
        "career-counselling",
        "career_counselling"
      ]) {
        await supabase.from("services").delete().eq("slug", slug);
      }
      setStatus("Official services synchronized successfully!");
      load();
    } catch (err) {
      setStatus(`Sync error: ${err.message}`);
    }
  };

  return h("div", null,
    // Services Section Header Form
    h("form", { className: "admin-card-box", onSubmit: saveIntro },
      h("p", { className: "eyebrow" }, "Services Section Heading & Introduction"),
      h("h2", null, "Services Heading & Text"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("label", null, "Eyebrow tag", h("input", { type: "text", value: intro.eyebrow, placeholder: "e.g. The society is engaged to render", onChange: e => setIntro({ ...intro, eyebrow: e.target.value }) })),
        h("label", null, "Main Heading / Title", h("input", { type: "text", value: intro.title, placeholder: "e.g. Services", onChange: e => setIntro({ ...intro, title: e.target.value }) })),
        h("label", null, "Introductory description", h("textarea", { rows: 2, value: intro.body, placeholder: "e.g. From publishing your research to preparing for your first job...", onChange: e => setIntro({ ...intro, body: e.target.value }) }))
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "14px" } },
        h("button", { className: "btn", type: "submit" }, "Save Services Header"),
        introStatus && h("span", { className: "admin-status" }, introStatus)
      )
    ),

    h("div", { className: "admin-card-box" },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" } },
        h("div", null,
          h("p", { className: "eyebrow" }, "Services Catalog"),
          h("h2", { style: { margin: 0 } }, `Services Management (${servicesList.length})`)
        ),
        h("div", { style: { display: "flex", gap: "10px", alignItems: "center" } },
          h("button", { className: "btn alt", type: "button", onClick: syncOfficialServices }, "✨ Sync Official 20 Services"),
          h("button", { className: "btn", type: "button", onClick: startNew }, "+ Add New Service")
        )
      )
    ),
    h("div", { className: "admin-grid-cards" }, servicesList.map(item =>
      h("div", { className: "admin-item-card", key: item.slug },
        h("div", null,
          item.image_url && h("img", { src: item.image_url, className: "admin-item-thumb", alt: item.title }),
          h("h3", { style: { margin: "4px 0 6px" } }, item.title),
          h("span", { className: "eyebrow", style: { fontSize: "0.75rem" } }, item.slug),
          item.summary && h("p", { style: { fontSize: "0.85rem", color: "var(--muted)", margin: "6px 0 10px" } }, item.summary),
          h("div", { className: "admin-item-meta" },
            h("span", { className: "admin-status-pill " + (item.active !== false ? "active" : "rejected") }, item.active !== false ? "Published" : "Hidden"),
            h("span", { style: { fontSize: "0.78rem", color: "var(--muted)" } }, `Order: ${item.sort_order ?? 0}`)
          )
        ),
        h("div", { className: "admin-record-actions", style: { marginTop: "12px" } },
          h("button", { type: "button", onClick: () => editService(item) }, "Edit"),
          h("button", { type: "button", onClick: () => deleteService(item.slug, item.title) }, "Delete")
        )
      )
    )),
    isAdding && h("form", { className: "admin-card-box", onSubmit: saveService, style: { border: "2px solid var(--accent)" } },
      h("p", { className: "eyebrow" }, editingSlug ? "Edit Service" : "New Service"),
      h("h2", null, editingSlug ? `Edit "${form.title}"` : "Create New Service"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
          h("label", null, "Service Title", h("input", { type: "text", required: true, value: form.title, placeholder: "e.g. Research Journal", onChange: e => setForm({ ...form, title: e.target.value }) })),
          h("label", null, "URL Slug", h("input", { type: "text", required: true, value: form.slug, placeholder: "e.g. research-journal", readOnly: Boolean(editingSlug), onChange: e => setForm({ ...form, slug: e.target.value }) }))
        ),
        h("label", null, "Short Summary", h("textarea", { rows: 2, required: true, value: form.summary, placeholder: "Short summary shown on service card", onChange: e => setForm({ ...form, summary: e.target.value }) })),
        h("label", null, "Full Detail Page Content", h("textarea", { rows: 4, value: form.body, placeholder: "Detailed description shown on service detail page", onChange: e => setForm({ ...form, body: e.target.value }) })),
        h("div", null,
          h("label", null, "Icon / Picture URL", h("input", { type: "text", value: form.image_url, placeholder: "https://... or upload below", onChange: e => setForm({ ...form, image_url: e.target.value }) })),
          h("div", { className: "admin-upload-row" },
            h("input", { type: "file", accept: "image/*", disabled: uploading, onChange: uploadServiceImage }),
            form.image_url && h("img", { src: form.image_url, className: "admin-img-preview-mini", alt: "Preview" })
          )
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "center" } },
          h("label", null, "Sort Order", h("input", { type: "number", value: form.sort_order, onChange: e => setForm({ ...form, sort_order: e.target.value }) })),
          h("label", { className: "admin-check", style: { marginTop: "24px" } },
            h("input", { type: "checkbox", checked: form.active, onChange: e => setForm({ ...form, active: e.target.checked }) }),
            "Published / Active"
          )
        )
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "18px" } },
        h("button", { className: "btn", type: "submit" }, editingSlug ? "Update Service" : "Save Service"),
        h("button", { className: "btn alt", type: "button", onClick: () => { setIsAdding(false); setEditingSlug(null); } }, "Cancel"),
        status && h("span", { className: "admin-status" }, status)
      )
    )
  );
}

// Notifications Manager
function AdminNotificationsManager() {
  const [notices, setNotices] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", published_at: "", active: true });
  const [status, setStatus] = useState("");
  const [header, setHeader] = useState({ eyebrow: "", title: "", body: "" });
  const [headerStatus, setHeaderStatus] = useState("");

  const load = async () => {
    const { data } = await supabase.from("notifications").select("*").order("published_at", { ascending: false });
    setNotices(data || []);
  };

  const loadHeader = async () => {
    const { data } = await supabase.from("site_content").select("*").eq("slug", "notifications").maybeSingle();
    if (data) {
      setHeader({ eyebrow: data.eyebrow || "", title: data.title || "", body: data.body || "" });
    }
  };

  useEffect(() => {
    load();
    loadHeader();
  }, []);

  const saveHeader = async (e) => {
    e.preventDefault();
    setHeaderStatus("Saving notifications header...");
    const { error } = await supabase.from("site_content").upsert({
      slug: "notifications",
      eyebrow: header.eyebrow,
      title: header.title,
      body: header.body,
      active: true,
      updated_at: new Date().toISOString()
    });
    if (error) setHeaderStatus(`Error: ${error.message}`);
    else {
      setHeaderStatus("Notifications header saved successfully!");
      setTimeout(() => setHeaderStatus(""), 3000);
    }
  };

  const startNew = () => {
    setEditingId(null);
    setIsAdding(true);
    setForm({ title: "", body: "", published_at: new Date().toISOString().slice(0, 16), active: true });
    setStatus("");
  };

  const editNotice = (item) => {
    setEditingId(item.id);
    setIsAdding(true);
    setForm({
      title: item.title || "",
      body: item.body || "",
      published_at: item.published_at ? item.published_at.slice(0, 16) : "",
      active: item.active !== false
    });
    setStatus("");
  };

  const saveNotice = async (e) => {
    e.preventDefault();
    setStatus("Saving...");
    const payload = {
      title: form.title,
      body: form.body || "",
      published_at: form.published_at ? new Date(form.published_at).toISOString() : new Date().toISOString(),
      active: Boolean(form.active),
      updated_at: new Date().toISOString()
    };
    if (editingId) payload.id = editingId;
    const { error } = await supabase.from("notifications").upsert(payload);
    if (error) setStatus(`Error: ${error.message}`);
    else {
      setStatus("Notification saved!");
      setIsAdding(false);
      setEditingId(null);
      load();
    }
  };

  const deleteNotice = async (id, title) => {
    if (!window.confirm(`Delete notification "${title}"?`)) return;
    const { error } = await supabase.from("notifications").delete().eq("id", id);
    if (error) alert(`Error: ${error.message}`);
    else load();
  };

  return h("div", null,
    // Notifications Page Header Form
    h("form", { className: "admin-card-box", onSubmit: saveHeader },
      h("p", { className: "eyebrow" }, "Notifications Page Heading & Introduction"),
      h("h2", null, "Notifications Page Text"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("label", null, "Eyebrow tag", h("input", { type: "text", value: header.eyebrow, placeholder: "e.g. Notifications", onChange: e => setHeader({ ...header, eyebrow: e.target.value }) })),
        h("label", null, "Main Heading / Title", h("input", { type: "text", value: header.title, placeholder: "e.g. Updates from THE SMSR community", onChange: e => setHeader({ ...header, title: e.target.value }) })),
        h("label", null, "Introductory description", h("textarea", { rows: 2, value: header.body, placeholder: "e.g. Important announcements about programmes, registrations, scholarships...", onChange: e => setHeader({ ...header, body: e.target.value }) }))
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "14px" } },
        h("button", { className: "btn", type: "submit" }, "Save Notifications Header"),
        headerStatus && h("span", { className: "admin-status" }, headerStatus)
      )
    ),

    h("div", { className: "admin-card-box" },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
        h("div", null,
          h("p", { className: "eyebrow" }, "News & Updates"),
          h("h2", { style: { margin: 0 } }, `Notifications List (${notices.length})`)
        ),
        h("button", { className: "btn", type: "button", onClick: startNew }, "+ Add Notification")
      )
    ),
    h("div", { className: "admin-grid-cards" }, notices.map(item =>
      h("div", { className: "admin-item-card", key: item.id },
        h("div", null,
          h("h3", { style: { margin: "0 0 6px" } }, item.title),
          h("p", { style: { fontSize: "0.85rem", color: "var(--muted)", margin: "0 0 10px" } }, item.body),
          h("div", { className: "admin-item-meta" },
            h("span", { className: "admin-status-pill " + (item.active !== false ? "active" : "rejected") }, item.active !== false ? "Published" : "Draft"),
            h("span", { style: { fontSize: "0.78rem", color: "var(--muted)" } }, new Date(item.published_at).toLocaleDateString())
          )
        ),
        h("div", { className: "admin-record-actions", style: { marginTop: "12px" } },
          h("button", { type: "button", onClick: () => editNotice(item) }, "Edit"),
          h("button", { type: "button", onClick: () => deleteNotice(item.id, item.title) }, "Delete")
        )
      )
    )),
    isAdding && h("form", { className: "admin-card-box", onSubmit: saveNotice, style: { border: "2px solid var(--accent)" } },
      h("p", { className: "eyebrow" }, editingId ? "Edit Notification" : "New Notification"),
      h("h2", null, editingId ? "Edit Notification" : "Publish New Notification"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("label", null, "Notification Title", h("input", { type: "text", required: true, value: form.title, placeholder: "e.g. Membership registration open", onChange: e => setForm({ ...form, title: e.target.value }) })),
        h("label", null, "Notice Content / Body", h("textarea", { rows: 3, required: true, value: form.body, placeholder: "Details of announcement", onChange: e => setForm({ ...form, body: e.target.value }) })),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "center" } },
          h("label", null, "Published Date & Time", h("input", { type: "datetime-local", value: form.published_at, onChange: e => setForm({ ...form, published_at: e.target.value }) })),
          h("label", { className: "admin-check", style: { marginTop: "24px" } },
            h("input", { type: "checkbox", checked: form.active, onChange: e => setForm({ ...form, active: e.target.checked }) }),
            "Published / Active"
          )
        )
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "18px" } },
        h("button", { className: "btn", type: "submit" }, editingId ? "Update Notice" : "Publish Notice"),
        h("button", { className: "btn alt", type: "button", onClick: () => { setIsAdding(false); setEditingId(null); } }, "Cancel"),
        status && h("span", { className: "admin-status" }, status)
      )
    )
  );
}

// Reviews Manager
function AdminReviewsManager() {
  const [reviewsList, setReviewsList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", organization: "", service: "", quote: "", photo_url: "", sort_order: 0, active: true });
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [intro, setIntro] = useState({ eyebrow: "", title: "", body: "" });
  const [introStatus, setIntroStatus] = useState("");

  const load = async () => {
    const { data } = await supabase.from("reviews").select("*").order("sort_order");
    setReviewsList(data || []);
  };

  const loadIntro = async () => {
    const { data } = await supabase.from("page_sections").select("*").eq("section_key", "reviews-intro").limit(1).maybeSingle();
    if (data) {
      setIntro({ eyebrow: data.eyebrow || "", title: data.title || "", body: data.body || "" });
    }
  };

  useEffect(() => {
    load();
    loadIntro();
  }, []);

  const saveIntro = async (e) => {
    e.preventDefault();
    setIntroStatus("Saving reviews header...");
    const payloadHome = {
      page_slug: "home",
      section_key: "reviews-intro",
      eyebrow: intro.eyebrow,
      title: intro.title,
      body: intro.body,
      active: true,
      updated_at: new Date().toISOString()
    };
    const payloadReviews = {
      page_slug: "reviews",
      section_key: "reviews-intro",
      eyebrow: intro.eyebrow,
      title: intro.title,
      body: intro.body,
      active: true,
      updated_at: new Date().toISOString()
    };
    const { error: e1 } = await supabase.from("page_sections").upsert(payloadHome);
    const { error: e2 } = await supabase.from("page_sections").upsert(payloadReviews);
    if (e1 || e2) setIntroStatus(`Error: ${(e1 || e2).message}`);
    else {
      setIntroStatus("Reviews header saved successfully!");
      setTimeout(() => setIntroStatus(""), 3000);
    }
  };

  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus("Uploading photo...");
    try {
      const url = await uploadMediaFile(file, "reviews");
      setForm(f => ({ ...f, photo_url: url }));
      setStatus("Photo uploaded!");
    } catch (err) {
      setStatus(err.message);
    }
    setUploading(false);
    e.target.value = "";
  };

  const startNew = () => {
    setEditingId(null);
    setIsAdding(true);
    setForm({ name: "", role: "", organization: "", service: "", quote: "", photo_url: "", sort_order: reviewsList.length + 1, active: true });
    setStatus("");
  };

  const editReview = (item) => {
    setEditingId(item.id);
    setIsAdding(true);
    setForm({
      name: item.name || "",
      role: item.role || "",
      organization: item.organization || "",
      service: item.service || "",
      quote: item.quote || "",
      photo_url: item.photo_url || "",
      sort_order: item.sort_order ?? 0,
      active: item.active !== false
    });
    setStatus("");
  };

  const saveReview = async (e) => {
    e.preventDefault();
    setStatus("Saving review...");
    const payload = {
      name: form.name,
      role: form.role || "",
      organization: form.organization || "",
      service: form.service || "",
      quote: form.quote || "",
      photo_url: form.photo_url || "",
      sort_order: Number(form.sort_order) || 0,
      active: Boolean(form.active),
      updated_at: new Date().toISOString()
    };
    if (editingId) payload.id = editingId;
    const { error } = await supabase.from("reviews").upsert(payload);
    if (error) setStatus(`Error: ${error.message}`);
    else {
      setStatus("Review saved!");
      setIsAdding(false);
      setEditingId(null);
      load();
    }
  };

  const deleteReview = async (id, name) => {
    if (!window.confirm(`Delete review from "${name}"?`)) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) alert(`Error: ${error.message}`);
    else load();
  };

  return h("div", null,
    // Reviews Section Header Form
    h("form", { className: "admin-card-box", onSubmit: saveIntro },
      h("p", { className: "eyebrow" }, "Reviews Section Heading & Introduction"),
      h("h2", null, "Reviews Heading & Text"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("label", null, "Eyebrow tag", h("input", { type: "text", value: intro.eyebrow, placeholder: "e.g. Our community", onChange: e => setIntro({ ...intro, eyebrow: e.target.value }) })),
        h("label", null, "Main Heading / Title", h("input", { type: "text", value: intro.title, placeholder: "e.g. People who have worked with us", onChange: e => setIntro({ ...intro, title: e.target.value }) })),
        h("label", null, "Introductory description", h("textarea", { rows: 2, value: intro.body, placeholder: "e.g. Educators and professionals from colleges, universities and companies...", onChange: e => setIntro({ ...intro, body: e.target.value }) }))
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "14px" } },
        h("button", { className: "btn", type: "submit" }, "Save Reviews Header"),
        introStatus && h("span", { className: "admin-status" }, introStatus)
      )
    ),

    h("div", { className: "admin-card-box" },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
        h("div", null,
          h("p", { className: "eyebrow" }, "Testimonials & Community"),
          h("h2", { style: { margin: 0 } }, `Reviews (${reviewsList.length})`)
        ),
        h("button", { className: "btn", type: "button", onClick: startNew }, "+ Add New Review")
      )
    ),
    h("div", { className: "admin-grid-cards" }, reviewsList.map(item =>
      h("div", { className: "admin-item-card", key: item.id },
        h("div", null,
          item.photo_url && h("img", { src: item.photo_url, className: "admin-item-thumb", style: { height: "100px", objectFit: "cover" }, alt: item.name }),
          h("h3", { style: { margin: "4px 0 2px" } }, item.name),
          h("p", { style: { fontSize: "0.82rem", color: "var(--muted)", margin: "0 0 6px" } }, `${item.role || ""} · ${item.organization || ""}`),
          h("p", { style: { fontSize: "0.85rem", fontStyle: "italic", margin: "6px 0 10px" } }, `“${(item.quote || "").slice(0, 110)}...”`),
          item.service && h("span", { className: "admin-status-pill approved", style: { fontSize: "0.75rem" } }, item.service),
          h("div", { className: "admin-item-meta" },
            h("span", { className: "admin-status-pill " + (item.active !== false ? "active" : "rejected") }, item.active !== false ? "Active" : "Hidden"),
            h("span", { style: { fontSize: "0.78rem", color: "var(--muted)" } }, `Order: ${item.sort_order ?? 0}`)
          )
        ),
        h("div", { className: "admin-record-actions", style: { marginTop: "12px" } },
          h("button", { type: "button", onClick: () => editReview(item) }, "Edit"),
          h("button", { type: "button", onClick: () => deleteReview(item.id, item.name) }, "Delete")
        )
      )
    )),
    isAdding && h("form", { className: "admin-card-box", onSubmit: saveReview, style: { border: "2px solid var(--accent)" } },
      h("p", { className: "eyebrow" }, editingId ? "Edit Review" : "New Review"),
      h("h2", null, editingId ? `Edit Review from "${form.name}"` : "Add Community Review"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
          h("label", null, "Reviewer Name", h("input", { type: "text", required: true, value: form.name, placeholder: "e.g. Dr. Ayan Shee", onChange: e => setForm({ ...form, name: e.target.value }) })),
          h("label", null, "Role / Title", h("input", { type: "text", value: form.role, placeholder: "e.g. Assistant Professor", onChange: e => setForm({ ...form, role: e.target.value }) }))
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
          h("label", null, "Organization / University", h("input", { type: "text", value: form.organization, placeholder: "e.g. University of Algarve", onChange: e => setForm({ ...form, organization: e.target.value }) })),
          h("label", null, "Service Tag", h("input", { type: "text", value: form.service, placeholder: "e.g. Journal publication", onChange: e => setForm({ ...form, service: e.target.value }) }))
        ),
        h("label", null, "Review / Testimonial Quote", h("textarea", { rows: 3, required: true, value: form.quote, placeholder: "Feedback text", onChange: e => setForm({ ...form, quote: e.target.value }) })),
        h("div", null,
          h("label", null, "Reviewer Photo URL", h("input", { type: "text", value: form.photo_url, placeholder: "https://... or upload below", onChange: e => setForm({ ...form, photo_url: e.target.value }) })),
          h("div", { className: "admin-upload-row" },
            h("input", { type: "file", accept: "image/*", disabled: uploading, onChange: uploadPhoto }),
            form.photo_url && h("img", { src: form.photo_url, className: "admin-img-preview-mini", alt: "Preview" })
          )
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "center" } },
          h("label", null, "Sort Order", h("input", { type: "number", value: form.sort_order, onChange: e => setForm({ ...form, sort_order: e.target.value }) })),
          h("label", { className: "admin-check", style: { marginTop: "24px" } },
            h("input", { type: "checkbox", checked: form.active, onChange: e => setForm({ ...form, active: e.target.checked }) }),
            "Published / Visible in carousel"
          )
        )
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "18px" } },
        h("button", { className: "btn", type: "submit" }, editingId ? "Update Review" : "Save Review"),
        h("button", { className: "btn alt", type: "button", onClick: () => { setIsAdding(false); setEditingId(null); } }, "Cancel"),
        status && h("span", { className: "admin-status" }, status)
      )
    )
  );
}

// Gallery Manager
function AdminGalleryManager() {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", image_url: "", images: [], sort_order: 0, active: true });
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [intro, setIntro] = useState({ eyebrow: "", title: "", body: "" });
  const [introStatus, setIntroStatus] = useState("");

  const load = async () => {
    const { data } = await supabase.from("gallery_items").select("*").order("sort_order");
    setItems(data || []);
  };

  const loadIntro = async () => {
    const { data } = await supabase.from("page_sections").select("*").eq("section_key", "gallery-intro").limit(1).maybeSingle();
    if (data) {
      setIntro({ eyebrow: data.eyebrow || "", title: data.title || "", body: data.body || "" });
    }
  };

  useEffect(() => {
    load();
    loadIntro();
  }, []);

  const saveIntro = async (e) => {
    e.preventDefault();
    setIntroStatus("Saving gallery header...");
    const payloadHome = {
      page_slug: "home",
      section_key: "gallery-intro",
      eyebrow: intro.eyebrow,
      title: intro.title,
      body: intro.body,
      active: true,
      updated_at: new Date().toISOString()
    };
    const payloadGallery = {
      page_slug: "gallery",
      section_key: "gallery-intro",
      eyebrow: intro.eyebrow,
      title: intro.title,
      body: intro.body,
      active: true,
      updated_at: new Date().toISOString()
    };
    const { error: e1 } = await supabase.from("page_sections").upsert(payloadHome);
    const { error: e2 } = await supabase.from("page_sections").upsert(payloadGallery);
    if (e1 || e2) setIntroStatus(`Error: ${(e1 || e2).message}`);
    else {
      setIntroStatus("Gallery header saved successfully!");
      setTimeout(() => setIntroStatus(""), 3000);
    }
  };

  const uploadGalleryImages = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setStatus(`Uploading ${files.length} photo${files.length > 1 ? "s" : ""}...`);
    try {
      const uploaded = [];
      for (let i = 0; i < files.length; i++) {
        setStatus(`Uploading photo ${i + 1} of ${files.length}...`);
        const url = await uploadMediaFile(files[i], "gallery");
        if (url) uploaded.push(url);
      }
      setForm(f => {
        const nextImgs = [...(f.images || []), ...uploaded];
        return {
          ...f,
          images: nextImgs,
          image_url: f.image_url || nextImgs[0] || ""
        };
      });
      setStatus(`Successfully added ${files.length} photo${files.length > 1 ? "s" : ""} to album!`);
    } catch (err) {
      setStatus(`Upload error: ${err.message}`);
    }
    setUploading(false);
    e.target.value = "";
  };

  const addImageUrl = () => {
    const url = window.prompt("Enter or paste photo URL:");
    if (!url || !url.trim()) return;
    setForm(f => {
      const nextImgs = [...(f.images || []), url.trim()];
      return {
        ...f,
        images: nextImgs,
        image_url: f.image_url || nextImgs[0] || ""
      };
    });
  };

  const makeCover = (imgUrl) => {
    setForm(f => {
      const nextImgs = [imgUrl, ...(f.images || []).filter(u => u !== imgUrl)];
      return {
        ...f,
        image_url: imgUrl,
        images: nextImgs
      };
    });
  };

  const removePhoto = (idx) => {
    setForm(f => {
      const target = f.images[idx];
      const nextImgs = f.images.filter((_, i) => i !== idx);
      return {
        ...f,
        images: nextImgs,
        image_url: f.image_url === target ? (nextImgs[0] || "") : f.image_url
      };
    });
  };

  const startNew = () => {
    setEditingId(null);
    setIsAdding(true);
    setForm({ title: "", description: "", image_url: "", images: [], sort_order: items.length + 1, active: true });
    setStatus("");
  };

  const editItem = (item) => {
    setEditingId(item.id);
    setIsAdding(true);
    const imgs = getAlbumImages(item);
    setForm({
      title: item.title || "",
      description: item.description || "",
      image_url: imgs[0] || item.image_url || "",
      images: imgs,
      sort_order: item.sort_order ?? 0,
      active: item.active !== false
    });
    setStatus("");
  };

  const saveItem = async (e) => {
    e.preventDefault();
    setStatus("Saving album...");
    const imgs = form.images && form.images.length > 0 ? form.images : (form.image_url ? [form.image_url] : []);
    const coverUrl = form.image_url || imgs[0] || "";
    const storedImageUrl = imgs.length > 1 ? JSON.stringify(imgs) : coverUrl;
    const payload = {
      title: form.title,
      description: form.description || "",
      image_url: storedImageUrl,
      sort_order: Number(form.sort_order) || 0,
      active: Boolean(form.active),
      updated_at: new Date().toISOString()
    };
    if (editingId) payload.id = editingId;
    const { error } = await supabase.from("gallery_items").upsert(payload);
    if (error) setStatus(`Error: ${error.message}`);
    else {
      setStatus("Gallery album saved successfully!");
      setIsAdding(false);
      setEditingId(null);
      load();
    }
  };

  const deleteItem = async (id, title) => {
    if (!window.confirm(`Delete gallery album "${title}"?`)) return;
    const { error } = await supabase.from("gallery_items").delete().eq("id", id);
    if (error) alert(`Error: ${error.message}`);
    else load();
  };

  const syncDefaultAlbumsToDb = async () => {
    if (!window.confirm("Sync all 6 curated default albums with photography to Supabase?")) return;
    setStatus("Syncing albums to database...");
    try {
      for (const album of defaultAlbums) {
        await supabase.from("gallery_items").upsert({
          title: album.title,
          description: album.description,
          image_url: JSON.stringify(album.images),
          sort_order: album.sort_order,
          active: true,
          updated_at: new Date().toISOString()
        });
      }
      setStatus("Default albums synchronized successfully!");
      load();
    } catch (err) {
      setStatus(`Sync error: ${err.message}`);
    }
  };

  return h("div", null,
    // Gallery Section Header Form
    h("form", { className: "admin-card-box", onSubmit: saveIntro },
      h("p", { className: "eyebrow" }, "Gallery Section Heading & Introduction"),
      h("h2", null, "Gallery Heading & Text"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("label", null, "Eyebrow tag", h("input", { type: "text", value: intro.eyebrow, placeholder: "e.g. Gallery", onChange: e => setIntro({ ...intro, eyebrow: e.target.value }) })),
        h("label", null, "Main Heading / Title", h("input", { type: "text", value: intro.title, placeholder: "e.g. A record of learning in motion", onChange: e => setIntro({ ...intro, title: e.target.value }) })),
        h("label", null, "Introductory description", h("textarea", { rows: 2, value: intro.body, placeholder: "e.g. Explore the work, gatherings and people that make THE SMSR community active...", onChange: e => setIntro({ ...intro, body: e.target.value }) }))
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "14px" } },
        h("button", { className: "btn", type: "submit" }, "Save Gallery Header"),
        introStatus && h("span", { className: "admin-status" }, introStatus)
      )
    ),

    h("div", { className: "admin-card-box" },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" } },
        h("div", null,
          h("p", { className: "eyebrow" }, "Visual Memories & Photo Albums"),
          h("h2", { style: { margin: 0 } }, `Gallery Albums (${items.length})`)
        ),
        h("div", { style: { display: "flex", gap: "10px", alignItems: "center" } },
          h("button", { className: "btn alt", type: "button", onClick: syncDefaultAlbumsToDb }, "✨ Sync Default Albums"),
          h("button", { className: "btn", type: "button", onClick: startNew }, "+ Create New Album")
        )
      )
    ),

    h("div", { className: "admin-grid-cards" }, items.map(item => {
      const albumImgs = getAlbumImages(item);
      const coverUrl = albumImgs[0] || item.image_url;

      return h("div", { className: "admin-item-card", key: item.id },
        h("div", null,
          coverUrl ? h("img", { src: coverUrl, className: "admin-item-thumb", alt: item.title }) : h("div", { className: "admin-item-thumb", style: { display: "grid", placeItems: "center", color: "var(--muted)", fontSize: "0.82rem" } }, "No Cover Photo"),
          h("h3", { style: { margin: "4px 0 4px" } }, item.title),
          item.description && h("p", { style: { fontSize: "0.85rem", color: "var(--muted)", margin: "0 0 10px" } }, item.description),
          h("div", { className: "admin-item-meta" },
            h("span", { className: "admin-status-pill " + (item.active !== false ? "active" : "rejected") }, item.active !== false ? "Published" : "Hidden"),
            h("span", { className: "admin-status-pill", style: { background: "rgba(59,130,246,0.15)", color: "#3B82F6", borderColor: "rgba(59,130,246,0.3)" } }, `📸 ${albumImgs.length} photo${albumImgs.length === 1 ? "" : "s"}`),
            h("span", { style: { fontSize: "0.78rem", color: "var(--muted)", marginLeft: "auto" } }, `Order: ${item.sort_order ?? 0}`)
          ),
          albumImgs.length > 1 && h("div", { style: { display: "flex", gap: "6px", marginTop: "8px", overflowX: "auto" } },
            albumImgs.slice(0, 5).map((u, i) => h("img", { key: i, src: u, style: { width: "36px", height: "36px", objectFit: "cover", borderRadius: "6px", border: "1px solid var(--line)" } })),
            albumImgs.length > 5 && h("span", { style: { fontSize: "0.75rem", alignSelf: "center", color: "var(--muted)" } }, `+${albumImgs.length - 5}`)
          )
        ),
        h("div", { className: "admin-record-actions", style: { marginTop: "14px" } },
          h("button", { type: "button", onClick: () => editItem(item) }, "Edit Album"),
          h("button", { type: "button", onClick: () => deleteItem(item.id, item.title) }, "Delete")
        )
      );
    })),

    isAdding && h("form", { className: "admin-card-box", onSubmit: saveItem, style: { border: "2px solid var(--accent)" } },
      h("p", { className: "eyebrow" }, editingId ? "Edit Album" : "New Photo Album"),
      h("h2", null, editingId ? `Edit "${form.title}"` : "Create New Photo Album"),
      h("div", { style: { display: "grid", gap: "16px" } },
        h("label", null, "Album Title / Event Name", h("input", { type: "text", required: true, value: form.title, placeholder: "e.g. Annual Academic Conference 2024", onChange: e => setForm({ ...form, title: e.target.value }) })),
        h("label", null, "Album Description / Story", h("textarea", { rows: 2, value: form.description, placeholder: "Brief summary of the moments, scholars or activity...", onChange: e => setForm({ ...form, description: e.target.value }) })),

        // Multi-image Album Photos Manager
        h("div", { style: { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "14px", padding: "16px" } },
          h("div", { className: "admin-album-photos-header" },
            h("div", null,
              h("b", { style: { fontSize: "1rem" } }, `Album Photos (${form.images?.length || 0})`),
              h("p", { style: { fontSize: "0.82rem", color: "var(--muted)", margin: "2px 0 0" } }, "Upload as many pictures as you want for this album. Hover a photo to set it as Cover or Delete.")
            ),
            h("button", { className: "btn alt", type: "button", style: { padding: "6px 14px", fontSize: "0.82rem" }, onClick: addImageUrl }, "+ Add by URL")
          ),
          h("div", { className: "admin-upload-row", style: { margin: "10px 0" } },
            h("label", { className: "btn", style: { cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.88rem" } },
              uploading ? "⏳ Uploading..." : "📁 Upload Multiple Photos",
              h("input", { type: "file", multiple: true, accept: "image/*", disabled: uploading, style: { display: "none" }, onChange: uploadGalleryImages })
            ),
            uploading && h("span", { className: "admin-status", style: { marginLeft: "10px" } }, status)
          ),
          form.images && form.images.length > 0 ? h("div", { className: "admin-album-photos-grid" },
            form.images.map((imgUrl, idx) => {
              const isCover = (form.image_url === imgUrl) || (!form.image_url && idx === 0);
              return h("div", { key: idx, className: "admin-album-photo-card" + (isCover ? " is-cover" : "") },
                isCover && h("span", { className: "admin-photo-cover-tag" }, "⭐ COVER"),
                h("img", { src: imgUrl, alt: `Photo ${idx + 1}` }),
                h("div", { className: "admin-album-photo-overlay" },
                  h("button", {
                    type: "button",
                    className: "admin-photo-btn-delete",
                    title: "Delete photo from album",
                    onClick: () => removePhoto(idx)
                  }, "×"),
                  !isCover && h("button", {
                    type: "button",
                    className: "admin-photo-btn-make-cover",
                    onClick: () => makeCover(imgUrl)
                  }, "Make Cover")
                )
              );
            })
          ) : h("p", { style: { color: "var(--muted)", fontSize: "0.85rem", fontStyle: "italic", margin: "10px 0 0" } }, "No photos added to this album yet. Click \"Upload Multiple Photos\" above to add images!")
        ),

        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "center" } },
          h("label", null, "Display Order", h("input", { type: "number", value: form.sort_order, onChange: e => setForm({ ...form, sort_order: e.target.value }) })),
          h("label", { className: "admin-check", style: { marginTop: "24px" } },
            h("input", { type: "checkbox", checked: form.active, onChange: e => setForm({ ...form, active: e.target.checked }) }),
            "Published / Visible in Gallery"
          )
        )
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "20px" } },
        h("button", { className: "btn", type: "submit" }, editingId ? "Update Album" : "Save Album"),
        h("button", { className: "btn alt", type: "button", onClick: () => { setIsAdding(false); setEditingId(null); } }, "Cancel"),
        status && h("span", { className: "admin-status" }, status)
      )
    )
  );
}

// Menu Manager
function AdminMenuManager() {
  const [menu, setMenu] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ label: "", href: "", sort_order: 0, active: true });
  const [status, setStatus] = useState("");

  const load = async () => {
    const { data } = await supabase.from("menu_items").select("*").order("sort_order");
    setMenu(data || []);
  };

  useEffect(() => { load(); }, []);

  const startNew = () => {
    setEditingId(null);
    setIsAdding(true);
    setForm({ label: "", href: "", sort_order: menu.length, active: true });
    setStatus("");
  };

  const editItem = (item) => {
    setEditingId(item.id);
    setIsAdding(true);
    setForm({
      label: item.label || "",
      href: item.href || "",
      sort_order: item.sort_order ?? 0,
      active: item.active !== false
    });
    setStatus("");
  };

  const saveMenu = async (e) => {
    e.preventDefault();
    setStatus("Saving...");
    const payload = {
      label: form.label,
      href: form.href,
      sort_order: Number(form.sort_order) || 0,
      active: Boolean(form.active),
      updated_at: new Date().toISOString()
    };
    if (editingId) payload.id = editingId;
    const { error } = await supabase.from("menu_items").upsert(payload);
    if (error) setStatus(`Error: ${error.message}`);
    else {
      setStatus("Menu option saved!");
      setIsAdding(false);
      setEditingId(null);
      load();
    }
  };

  const deleteMenu = async (id, label) => {
    if (!window.confirm(`Delete menu option "${label}"?`)) return;
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) alert(`Error: ${error.message}`);
    else load();
  };

  return h("div", null,
    h("div", { className: "admin-card-box" },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
        h("div", null,
          h("p", { className: "eyebrow" }, "Navigation"),
          h("h2", { style: { margin: 0 } }, `Header Menu Options (${menu.length})`)
        ),
        h("button", { className: "btn", type: "button", onClick: startNew }, "+ Add Menu Option")
      )
    ),
    h("div", { className: "admin-grid-cards" }, menu.map(item =>
      h("div", { className: "admin-item-card", key: item.id },
        h("div", null,
          h("h3", { style: { margin: "0 0 4px" } }, item.label),
          h("span", { style: { fontSize: "0.82rem", color: "var(--accent)", wordBreak: "break-all" } }, item.href),
          h("div", { className: "admin-item-meta", style: { marginTop: "10px" } },
            h("span", { className: "admin-status-pill " + (item.active !== false ? "active" : "rejected") }, item.active !== false ? "Visible" : "Hidden"),
            h("span", { style: { fontSize: "0.78rem", color: "var(--muted)" } }, `Order: ${item.sort_order ?? 0}`)
          )
        ),
        h("div", { className: "admin-record-actions", style: { marginTop: "12px" } },
          h("button", { type: "button", onClick: () => editItem(item) }, "Edit"),
          h("button", { type: "button", onClick: () => deleteMenu(item.id, item.label) }, "Delete")
        )
      )
    )),
    isAdding && h("form", { className: "admin-card-box", onSubmit: saveMenu, style: { border: "2px solid var(--accent)" } },
      h("p", { className: "eyebrow" }, editingId ? "Edit Menu Option" : "New Menu Option"),
      h("h2", null, editingId ? `Edit Option "${form.label}"` : "Add Menu Option"),
      h("div", { style: { display: "grid", gap: "14px" } },
        h("label", null, "Option Label", h("input", { type: "text", required: true, value: form.label, placeholder: "e.g. Services, About, Publications", onChange: e => setForm({ ...form, label: e.target.value }) })),
        h("label", null, "Target URL / Link", h("input", { type: "text", required: true, value: form.href, placeholder: "e.g. #/services, #/about, https://...", onChange: e => setForm({ ...form, href: e.target.value }) })),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "center" } },
          h("label", null, "Sort Order", h("input", { type: "number", value: form.sort_order, onChange: e => setForm({ ...form, sort_order: e.target.value }) })),
          h("label", { className: "admin-check", style: { marginTop: "24px" } },
            h("input", { type: "checkbox", checked: form.active, onChange: e => setForm({ ...form, active: e.target.checked }) }),
            "Active in header"
          )
        )
      ),
      h("div", { className: "admin-editor-actions", style: { marginTop: "18px" } },
        h("button", { className: "btn", type: "submit" }, editingId ? "Update Option" : "Save Option"),
        h("button", { className: "btn alt", type: "button", onClick: () => { setIsAdding(false); setEditingId(null); } }, "Cancel"),
        status && h("span", { className: "admin-status" }, status)
      )
    )
  );
}

// Settings Manager
function AdminSettingsManager() {
  const [form, setForm] = useState({
    footer_eyebrow: "Contact Us",
    footer_title: "Let’s build access to learning together.",
    footer_phone: "+91 9674666666",
    footer_email: "thesmsr18@gmail.com",
    footer_address: "8/1/2 Dr. U.N. Brahmachari Street (Loudon Street), Kolkata 700017",
    footer_copyright: "THE SMSR · Since 2018",
    site_logo: ""
  });
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("site_settings").select("*");
    if (data && data.length) {
      const map = {};
      data.forEach(s => { map[s.key] = s.value; });
      setForm(prev => ({ ...prev, ...map }));
    }
  };

  useEffect(() => { load(); }, []);

  const uploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus("Uploading logo...");
    try {
      const url = await uploadMediaFile(file, "branding");
      setForm(f => ({ ...f, site_logo: url }));
      setStatus("Logo uploaded! Click 'Save Settings' to apply.");
    } catch (err) {
      setStatus(err.message);
    }
    setUploading(false);
    e.target.value = "";
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setStatus("Saving...");
    try {
      for (const [key, value] of Object.entries(form)) {
        await supabase.from("site_settings").upsert({
          key,
          label: key.replace(/_/g, " "),
          value: value || "",
          active: true,
          updated_at: new Date().toISOString()
        });
      }
      setStatus("Site settings saved successfully!");
      setTimeout(() => setStatus(""), 3000);
      load();
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  return h("form", { className: "admin-card-box", onSubmit: saveSettings },
    h("p", { className: "eyebrow" }, "Global Settings"),
    h("h2", null, "Site Settings & Footer"),
    h("div", { style: { display: "grid", gap: "14px" } },
      h("div", null,
        h("label", null, "Site Logo / Crest URL", h("input", { type: "text", value: form.site_logo, placeholder: "https://... or upload below", onChange: e => setForm({ ...form, site_logo: e.target.value }) })),
        h("div", { className: "admin-upload-row" },
          h("input", { type: "file", accept: "image/*", disabled: uploading, onChange: uploadLogo }),
          form.site_logo && h("img", { src: form.site_logo, className: "admin-img-preview-mini", alt: "Logo Preview" })
        )
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
        h("label", null, "Footer Eyebrow", h("input", { type: "text", value: form.footer_eyebrow, onChange: e => setForm({ ...form, footer_eyebrow: e.target.value }) })),
        h("label", null, "Footer Main Title", h("input", { type: "text", value: form.footer_title, onChange: e => setForm({ ...form, footer_title: e.target.value }) }))
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
        h("label", null, "Footer Phone Number", h("input", { type: "text", value: form.footer_phone, onChange: e => setForm({ ...form, footer_phone: e.target.value }) })),
        h("label", null, "Footer Email Address", h("input", { type: "email", value: form.footer_email, onChange: e => setForm({ ...form, footer_email: e.target.value }) }))
      ),
      h("label", null, "Head Office Address", h("textarea", { rows: 2, value: form.footer_address, onChange: e => setForm({ ...form, footer_address: e.target.value }) })),
      h("label", null, "Footer Copyright Notice", h("input", { type: "text", value: form.footer_copyright, onChange: e => setForm({ ...form, footer_copyright: e.target.value }) }))
    ),
    h("div", { className: "admin-editor-actions", style: { marginTop: "18px" } },
      h("button", { className: "btn", type: "submit" }, "Save Settings"),
      status && h("span", { className: "admin-status" }, status)
    )
  );
}

const userFields = [
  ["full_name", "Full name", "text"],
  ["email", "Email", "email"],
  ["category", "User category", "text"],
  ["user_category", "Membership category", "text"],
  ["role", "Role", "text"],
  ["status", "Access status", "text"],
  ["phone", "Contact number", "text"],
  ["whatsapp", "WhatsApp number", "text"],
  ["affiliation", "Affiliation", "text"],
  ["address", "Address", "textarea"],
  ["membership_start_date", "Membership Start", "date"],
  ["membership_end_date", "Membership End", "date"]
];

function AdminUsers() {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const load = async () => {
    const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (error) setStatus(error.message);
    else setRows(data || []);
  };
  useEffect(() => { load(); }, []);
  const update = (field, value) => setForm(current => ({ ...current, [field]: value }));
  const edit = row => { setSelected(row.id); setForm({ ...row }); setStatus(""); };
  const resetForm = () => { setSelected(null); setCreating(false); setForm({}); setStatus(""); };
  const save = async event => {
    event.preventDefault();
    const { error } = await supabase.from("profiles").update({
      full_name: form.full_name || "",
      category: form.category || "Member",
      user_category: form.user_category || form.category || "Member",
      status: form.status || "active",
      phone: form.phone || "",
      whatsapp: form.whatsapp || "",
      affiliation: form.affiliation || "",
      address: form.address || "",
      role: form.role === "admin" ? "admin" : "member",
      membership_start_date: form.membership_start_date || null,
      membership_end_date: form.membership_end_date || null,
      updated_at: new Date().toISOString()
    }).eq("id", selected);
    if (error) return setStatus(error.message);
    setStatus("User details saved.");
    resetForm();
    load();
  };
  const create = async event => {
    event.preventDefault();
    if (!form.email) return setStatus("Email is required.");
    setBusy(true);
    setStatus("");
    try {
      const { data, error } = await supabase.functions.invoke("admin-create-user", {
        body: {
          email: form.email,
          full_name: form.full_name || "",
          category: form.category || "Member",
          role: form.role || "member",
          phone: form.phone || "",
          whatsapp: form.whatsapp || "",
          affiliation: form.affiliation || "",
          address: form.address || "",
          sendEmail: true
        }
      });
      if (error) throw new Error(error.message || "Failed to create user.");
      setStatus(`User created. User ID: ${data.user.id}. Login email sent.`);
      resetForm();
      load();
    } catch (error) {
      setStatus(error.message);
    }
    setBusy(false);
  };
  const setAccess = async (id, nextStatus) => {
    const { error } = await supabase.from("profiles").update({ status: nextStatus, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) setStatus(error.message);
    else { setStatus(`Access ${nextStatus}.`); load(); }
  };
  const sendReset = async email => {
    if (!email) return setStatus("This user has no email address.");
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${window.location.pathname}#/membership` });
    setStatus(error ? error.message : "Password reset email sent.");
  };
  const resend = async email => {
    if (!email) return setStatus("This user has no email address.");
    const { error } = await supabase.auth.resend({ type: "email", email });
    setStatus(error ? error.message : "Login email resent.");
  };
  return h("div", { className: "admin-management" },
    h("div", { className: "admin-collection-heading" }, h("div", null, h("p", { className: "eyebrow" }, "Accounts"), h("h2", null, "Users & access"), h("p", null, "Passwords are never visible. Use reset email instead.")), h("button", { type: "button", className: "btn alt", onClick: () => { setCreating(true); setForm({}); setStatus(""); } }, "New user")),
    h("div", { className: "admin-user-list" }, rows.map(row =>
      h("article", { className: "admin-user-card", key: row.id },
        h("div", null, h("b", null, row.full_name || "Unnamed user"), h("small", null, row.email || "Email unavailable"), h("small", null, `User ID: ${row.id}`)),
        h("div", { className: "admin-user-meta" }, h("span", null, row.user_category || row.category || "Member"), h("span", { className: "admin-status-pill " + (row.status || "active") }, row.status || "active"), h("span", null, row.role || "member"), row.membership_end_date && h("span", null, `Expires: ${row.membership_end_date}`)),
        h("div", { className: "admin-record-actions" },
          h("button", { type: "button", onClick: () => edit(row) }, "Edit details"),
          h("button", { type: "button", onClick: () => sendReset(row.email) }, "Reset password"),
          h("button", { type: "button", onClick: () => resend(row.email) }, "Resend email"),
          row.status === "active" ? h("button", { type: "button", onClick: () => setAccess(row.id, "revoked") }, "Revoke") : h("button", { type: "button", onClick: () => setAccess(row.id, "active") }, "Accept"),
          row.status !== "deleted" && h("button", { type: "button", onClick: () => setAccess(row.id, "deleted") }, "Remove")
        )
      )
    )),
    (selected || creating) && h("form", { className: "admin-editor admin-user-editor", onSubmit: selected ? save : create },
      h("p", { className: "eyebrow" }, creating ? "New user" : "Edit user details"),
      creating && h("label", null, "Email address", h("input", { type: "email", value: form.email || "", required: true, placeholder: "user@example.com", onChange: event => update("email", event.target.value) })),
  userFields.map(field => h("label", { key: field[0] }, field[1], field[2] === "textarea"
    ? h("textarea", { value: form[field[0]] || "", onChange: event => update(field[0], event.target.value) })
    : h("input", { type: field[2], value: form[field[0]] || "", onChange: event => update(field[0], event.target.value), readOnly: field[0] === "email" && selected }))),
      h("label", null, "Role", h("select", { value: form.role || "member", onChange: event => update("role", event.target.value) }, h("option", { value: "member" }, "Member"), h("option", { value: "admin" }, "Admin"))),
      h("label", null, "Membership Category (Admin only)", h("select", { value: form.user_category || form.category || "Life Member", onChange: event => update("user_category", event.target.value) }, ["Life Member", "Executive", "Elite", "Premium", "Member", "Student", "Faculty", "Alumni", "Associate", "Other"].map(v => h("option", { key: v, value: v }, v)))),
      h("div", { className: "admin-editor-actions" }, h("button", { className: "btn", type: "submit" }, creating ? "Create user" : "Save user"), h("button", { className: "btn alt", type: "button", onClick: resetForm }, "Cancel")),
      status && h("p", { className: "admin-status", "aria-live": "polite" }, status)
    )
  );
}

const applicationFields = [
  ["email", "Email", "email"],
  ["name", "Name", "text"],
  ["father_name", "Father's name", "text"],
  ["mother_name", "Mother's name", "text"],
  ["gender", "Gender", "text"],
  ["date_of_birth", "Date of birth", "date"],
  ["aadhaar_no", "Aadhaar number", "text"],
  ["designation", "Designation", "text"],
  ["affiliation", "Affiliation", "text"],
  ["research_interest", "Area of research interest", "text"],
  ["address", "Address", "textarea"],
  ["contact_no", "Contact number", "text"],
  ["whatsapp_no", "WhatsApp number", "text"],
  ["alternate_email", "E-mail ID", "email"],
  ["highest_qualification", "Highest qualification", "text"],
  ["admin_note", "Admin note", "textarea"]
];

function AdminApplications() {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [status, setStatus] = useState("");
  const load = async () => {
    const { data, error } = await supabase.from("membership_applications").select("*").order("created_at", { ascending: false });
    if (error) setStatus(error.message);
    else setRows(data || []);
  };
  useEffect(() => { load(); }, []);
  const update = (field, value) => setForm(current => ({ ...current, [field]: value }));
  const edit = row => { setSelected(row.id); setForm({ ...row }); setStatus(""); };
  const save = async event => {
    event.preventDefault();
    const payload = Object.fromEntries(applicationFields.map(([key]) => [key, form[key] || ""]));
    payload.date_of_birth = form.date_of_birth || null;
    payload.status = form.status || "approved";
    payload.category = form.category || "Member";
    payload.membership_plan_id = form.membership_plan_id || null;
    payload.membership_duration_months = form.membership_duration_months ? Number(form.membership_duration_months) : null;
    payload.membership_start_date = form.membership_start_date || null;
    payload.membership_end_date = form.membership_end_date || null;
    payload.updated_at = new Date().toISOString();
    const { error } = await supabase.from("membership_applications").update(payload).eq("id", selected);
    if (error) return setStatus(error.message);
    setStatus("Application saved.");
    setSelected(null);
    load();
  };
  const updateStatus = async (id, nextStatus) => {
    const { error } = await supabase.from("membership_applications").update({ status: nextStatus, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) setStatus(error.message);
    else { setStatus(`Application ${nextStatus}.`); load(); }
  };
  const openDocument = async path => {
    if (!path) return setStatus("No document has been uploaded.");
    const { data, error } = await supabase.storage.from("membership-documents").createSignedUrl(path, 300);
    if (error) setStatus(error.message);
    else window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };
  const downloadCopy = row => {
    if (!row.registration_copy) return setStatus("This application has no saved form copy.");
    const blob = new Blob([row.registration_copy], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smsr-registration-${row.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return h("div", { className: "admin-management" },
    h("div", { className: "admin-collection-heading" }, h("div", null, h("p", { className: "eyebrow" }, "Life membership"), h("h2", null, "Registration applications"), h("p", null, "Review submitted details and uploaded documents.")), h("button", { type: "button", className: "btn alt", onClick: load }, "Refresh")),
    h("div", { className: "admin-user-list" }, rows.map(row =>
      h("article", { className: "admin-user-card", key: row.id },
        h("div", null, h("b", null, row.name), h("small", null, row.email), h("small", null, `Application ID: ${row.id}`), h("small", null, `Linked user ID: ${row.user_id || "Not verified yet"}`)),
        h("div", { className: "admin-user-meta" }, h("span", null, row.category), h("span", { className: "admin-status-pill " + row.status }, row.status), h("span", null, new Date(row.created_at).toLocaleDateString())),
        h("div", { className: "admin-record-actions" },
          h("button", { type: "button", onClick: () => edit(row) }, "Edit details"),
          h("button", { type: "button", onClick: () => updateStatus(row.id, "approved") }, "Accept"),
          h("button", { type: "button", onClick: () => updateStatus(row.id, "revoked") }, "Revoke"),
          h("button", { type: "button", onClick: () => updateStatus(row.id, "deleted") }, "Remove"),
          h("button", { type: "button", onClick: () => openDocument(row.qualification_document_path) }, "Qualification"),
          h("button", { type: "button", onClick: () => openDocument(row.signature_document_path) }, "Signature"),
          h("button", { type: "button", onClick: () => openDocument(row.photo_document_path) }, "Photo"),
          h("button", { type: "button", onClick: () => downloadCopy(row) }, "Download form copy")
        )
      )
    )),
    selected && h("form", { className: "admin-editor admin-user-editor", onSubmit: save }, h("p", { className: "eyebrow" }, "Edit application"),
      applicationFields.map(field => h("label", { key: field[0] }, field[1], field[2] === "textarea"
        ? h("textarea", { value: form[field[0]] || "", onChange: event => update(field[0], event.target.value) })
        : h("input", { type: field[2], value: form[field[0]] || "", onChange: event => update(field[0], event.target.value), readOnly: field[0] === "email" })),
      h("label", null, "User category", h("input", { value: form.category || "Member", onChange: event => update("category", event.target.value) })),
      h("label", null, "Application status", h("select", { value: form.status || "approved", onChange: event => update("status", event.target.value) }, ["pending", "approved", "rejected", "revoked", "deleted"].map(value => h("option", { key: value, value }, value)))),
      h("label", null, "Membership duration (months)", h("input", { type: "number", value: form.membership_duration_months || "", onChange: event => update("membership_duration_months", event.target.value) })),
      h("label", null, "Membership start date", h("input", { type: "date", value: form.membership_start_date || "", onChange: event => update("membership_start_date", event.target.value) })),
      h("label", null, "Membership end date", h("input", { type: "date", value: form.membership_end_date || "", onChange: event => update("membership_end_date", event.target.value) })),
      h("label", null, "Saved form copy", h("textarea", { value: form.registration_copy || "", readOnly: true })),
      h("div", { className: "admin-editor-actions" }, h("button", { className: "btn", type: "submit" }, "Save application"), h("button", { className: "btn alt", type: "button", onClick: () => setSelected(null) }, "Cancel")))
    ),
    status && h("p", { className: "admin-status", "aria-live": "polite" }, status)
  );
}

function AdminApplicationAudit() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("");
  const load = async () => {
    const { data, error } = await supabase
      .from("membership_application_audit")
      .select("id, application_id, event_type, actor_user_id, before_data, after_data, created_at")
      .order("created_at", { ascending: false });
    if (error) setStatus(error.message);
    else setRows(data || []);
  };
  useEffect(() => { load(); }, []);
  return h("div", { className: "admin-management" },
    h("div", { className: "admin-collection-heading" },
      h("div", null, h("p", { className: "eyebrow" }, "Database history"), h("h2", null, "Registration audit trail"), h("p", null, "Every submission, edit, status change, and deletion is recorded by the database.")),
      h("button", { type: "button", className: "btn alt", onClick: load }, "Refresh")
    ),
    h("div", { className: "admin-audit-list" }, rows.map(row =>
      h("article", { className: "admin-user-card", key: row.id },
        h("div", null,
          h("b", null, row.event_type.replace("_", " ")),
          h("small", null, `Application ID: ${row.application_id || "Unavailable"}`),
          h("small", null, `Actor user ID: ${row.actor_user_id || "Public submission"}`),
          h("small", null, new Date(row.created_at).toLocaleString())
        ),
        h("details", null,
          h("summary", null, "View saved record snapshot"),
          h("pre", { className: "admin-audit-json" }, JSON.stringify(row.after_data, null, 2))
        )
      )
    )),
    status && h("p", { className: "admin-status", "aria-live": "polite" }, status)
  );
}

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("home");
  const [status, setStatus] = useState("");
  useEffect(() => {
    let mounted = true;
    if (!supabase) {
      setStatus("Supabase is not configured.");
      return () => { mounted = false; };
    }
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (mounted) setSession(data.session);
    };
    checkSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (mounted) setSession(newSession);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    if (!session || !supabase) {
      setProfile(null);
      return () => { mounted = false; };
    }
    const loadProfile = async () => {
      const email = session.user.email?.toLowerCase();
      if (isSuperAdminEmail(email)) {
        if (mounted) setProfile({ role: "admin", full_name: session.user.user_metadata?.full_name || "Super Admin" });
        return;
      }
      const { data, error } = await supabase.from("profiles").select("role, full_name").eq("id", session.user.id).maybeSingle();
      if (!mounted) return;
      if (error) {
        setStatus(error.message);
        return;
      }
      if (data?.role === "admin") {
        setProfile(data);
      } else {
        setStatus("This account is not an administrator.");
      }
    };
    loadProfile();
    return () => { mounted = false; };
  }, [session]);
  if (!session || !profile) {
    return h("div", { className: "admin-page" },
      h(AdminLogin, { onAuthenticated: setSession }),
      status && h("p", { className: "admin-status", style: { textAlign: "center", marginTop: "16px" } }, status)
    );
  }

  const navItem = (id, icon, label) => {
    const isActive = tab === id;
    return h("button", {
      type: "button",
      className: "admin-nav-item" + (isActive ? " active" : ""),
      onClick: () => setTab(id)
    },
      h(AdminIcon, { name: icon, size: 19 }),
      h("span", null, label),
      isActive && h("span", { className: "admin-nav-pill-indicator" })
    );
  };

  return h("div", { className: "admin-page" },
    h("div", { className: "wrap admin-wrap admin-wrap-modern" },
      h("div", { className: "admin-header admin-header-modern" },
        h("div", { className: "admin-header-title-box" },
          h("div", { className: "admin-header-badge" },
            h("span", { className: "admin-live-dot" }),
            "THE SMSR Control Center"
          ),
          h("h1", null, "Admin Dashboard")
        ),
        h("div", { className: "admin-header-actions" },
          h("a", { className: "admin-btn-glass", href: "#/home" },
            h(AdminIcon, { name: "external", size: 16 }),
            h("span", null, "View Live Site")
          ),
          h("div", { className: "admin-user-chip" },
            h(AdminIcon, { name: "user", size: 16 }),
            h("span", null, profile?.full_name || session.user.email)
          ),
          h("button", { className: "admin-btn-glass admin-btn-danger", type: "button", onClick: () => supabase.auth.signOut() },
            h(AdminIcon, { name: "logout", size: 16 }),
            h("span", null, "Sign out")
          )
        )
      ),
      h("div", { className: "admin-layout" },
        h("nav", { className: "admin-sidebar" },
          h("p", { className: "admin-sidebar-title" }, "Content & Pages"),
          navItem("home", "home", "Home"),
          navItem("about", "about", "About"),
          navItem("services", "services", "Services"),
          navItem("notifications", "notifications", "Notifications"),
          navItem("reviews", "reviews", "Reviews"),
          navItem("gallery", "gallery", "Gallery"),
          navItem("donate", "donate", "Donate"),
          navItem("contact", "contact", "Contact"),

          h("p", { className: "admin-sidebar-title" }, "Navigation & Site"),
          navItem("menu_items", "menu", "Header Menu Options"),
          navItem("site_settings", "settings", "Footer & Site Settings"),
          navItem("membership_plans", "plans", "Membership Plans"),

          h("p", { className: "admin-sidebar-title" }, "Members & Submissions"),
          navItem("users", "users", "Users / Categories"),
          navItem("applications", "applications", "Registrations & Duration"),
          navItem("feedback", "feedback", "Inquiries & Feedback"),
          navItem("audit", "audit", "Audit Trail")
        ),
        h("main", { className: "admin-main" },
          tab === "home" ? h(AdminPageManager, { pageSlug: "home", pageTitle: "Home Page" }) :
          tab === "about" ? h(AdminPageManager, { pageSlug: "about", pageTitle: "About Page" }) :
          tab === "services" ? h(AdminServicesManager) :
          tab === "notifications" ? h(AdminNotificationsManager) :
          tab === "reviews" ? h(AdminReviewsManager) :
          tab === "gallery" ? h(AdminGalleryManager) :
          tab === "donate" ? h(AdminPageManager, { pageSlug: "donate", pageTitle: "Donate Page" }) :
          tab === "contact" ? h(AdminPageManager, { pageSlug: "contact", pageTitle: "Contact Page", isContact: true }) :
          tab === "menu_items" ? h(AdminMenuManager) :
          tab === "site_settings" ? h(AdminSettingsManager) :
          tab === "users" ? h(AdminUsers) :
          tab === "applications" ? h(AdminApplications) :
          tab === "audit" ? h(AdminApplicationAudit) :
          tab === "feedback" ? h(AdminCollection, { table: "feedback", definition: collections.feedback, user: session.user }) :
          tab === "membership_plans" ? h(AdminCollection, { table: "membership_plans", definition: collections.membership_plans, user: session.user }) :
          h(AdminCollection, { table: tab, definition: collections[tab], user: session.user })
        )
      )
    )
  );
}
