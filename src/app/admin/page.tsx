
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

type ProjectForm = {
  name: string;
  slug: string;
  description: string;
  logo_url: string;
  status: string;
  section: string;
  rank_order: string;
};

const emptyProjectForm: ProjectForm = {
  name: "",
  slug: "",
  description: "",
  logo_url: "",
  status: "Active",
  section: "top",
  rank_order: "1",
};

async function convertToWebP(
  file: File,
  maxSize = 512,
  quality = 0.82
): Promise<Blob> {
  const imageUrl = URL.createObjectURL(file);

  try {
    const image = new Image();
    image.src = imageUrl;
    await image.decode();

    const scale = Math.min(
      1,
      maxSize / Math.max(image.width, image.height)
    );

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image processing failed.");

    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Could not convert image."));
        },
        "image/webp",
        quality
      );
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export default function AdminDashboard() {
  const router = useRouter();
  const supabase = getSupabase();

  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [resources, setResources] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);

  const [resourceEditing, setResourceEditing] = useState<string | null>(null);
  const [noteEditing, setNoteEditing] = useState<string | null>(null);

  const [resourceForm, setResourceForm] = useState({
    title: "",
    url: "",
    description: "",
  });

  const [noteForm, setNoteForm] = useState({
    title: "",
    content: "",
    category: "Guide",
  });

  const [form, setForm] = useState<ProjectForm>(emptyProjectForm);

  // PAYMENT MANAGEMENT
  const [paymentText, setPaymentText] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [totalPayment, setTotalPayment] = useState("0");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [receiptUploading, setReceiptUploading] = useState(false);

  useEffect(() => {
    async function init() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      await Promise.all([
        loadProjects(),
        loadPayment(),
      ]);
    }

    init();
  }, []);

  function sortProjects(items: any[]) {
    return [...items].sort((a, b) => {
      const sectionA = a.section === "less" ? 1 : 0;
      const sectionB = b.section === "less" ? 1 : 0;

      if (sectionA !== sectionB) return sectionA - sectionB;

      return (
        (Number(a.rank_order) || 999) -
        (Number(b.rank_order) || 999)
      );
    });
  }

  async function loadProjects() {
    if (!supabase) return;

    const { data, error } = await supabase
      .from("projects")
      .select("*");

    if (error) {
      alert(error.message);
    } else {
      setProjects(sortProjects(data || []));
    }

    setLoading(false);
  }

  // LOAD PAYMENT
  async function loadPayment() {
    if (!supabase) return;

    const { data, error } = await supabase
      .from("site_payment")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      alert("Payment loading failed: " + error.message);
      return;
    }

    if (data) {
      setPaymentText(data.last_payment_text || "");
      setReceiptUrl(data.receipt_image_url || "");
      setTotalPayment(String(data.total_payment ?? 0));
    }
  }

  // UPLOAD PAYMENT RECEIPT
  async function uploadReceipt(file: File) {
    if (!supabase) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    setReceiptUploading(true);

    try {
      const webpBlob = await convertToWebP(file, 1400, 0.88);

      if (webpBlob.size > 2 * 1024 * 1024) {
        throw new Error("Receipt image is larger than 2 MB.");
      }

      const filePath = `receipts/${crypto.randomUUID()}.webp`;

      const { error } = await supabase.storage
        .from("project-images")
        .upload(filePath, webpBlob, {
          contentType: "image/webp",
          upsert: false,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("project-images")
        .getPublicUrl(filePath);

      setReceiptUrl(data.publicUrl);

      alert("Payment receipt uploaded successfully!");
    } catch (error: any) {
      alert("Receipt upload failed: " + error.message);
    } finally {
      setReceiptUploading(false);
    }
  }

  // SAVE PAYMENT
  async function savePayment() {
    if (!supabase) return;

    if (receiptUploading) {
      alert("Please wait for receipt upload to finish.");
      return;
    }

    const amount = Number(totalPayment);

    if (!Number.isFinite(amount) || amount < 0) {
      alert("Please enter a valid USD amount.");
      return;
    }

    setPaymentLoading(true);

    const { error } = await supabase
      .from("site_payment")
      .upsert(
        {
          id: 1,
          last_payment_text: paymentText.trim(),
          receipt_image_url: receiptUrl.trim(),
          total_payment: amount,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    setPaymentLoading(false);

    if (error) {
      alert("Payment save failed: " + error.message);
      return;
    }

    alert("Payment information saved successfully!");
    await loadPayment();
  }

  function updateForm(key: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "name" && !editing
        ? {
            slug: value
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          }
        : {}),
    }));
  }

  function resetForm() {
    setForm(emptyProjectForm);
    setEditing(null);
    setShowForm(false);
  }

  async function uploadProjectImage(file: File) {
    if (!supabase) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    setUploadingImage(true);

    try {
      const webpBlob = await convertToWebP(file);

      if (webpBlob.size > 2 * 1024 * 1024) {
        throw new Error("Image is larger than the 2 MB upload limit.");
      }

      const filePath = `${crypto.randomUUID()}.webp`;

      const { error } = await supabase.storage
        .from("project-images")
        .upload(filePath, webpBlob, {
          contentType: "image/webp",
          upsert: false,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("project-images")
        .getPublicUrl(filePath);

      setForm((prev) => ({
        ...prev,
        logo_url: data.publicUrl,
      }));

      alert("Project image uploaded successfully!");
    } catch (error: any) {
      alert("Image upload failed: " + error.message);
    } finally {
      setUploadingImage(false);
    }
  }

  async function saveProject() {
    if (!supabase) return;

    if (!form.name.trim() || !form.slug.trim()) {
      alert("Project name and slug are required.");
      return;
    }

    if (uploadingImage) {
      alert("Please wait for the image upload to finish.");
      return;
    }

    const rank = Number(form.rank_order);

    if (!Number.isInteger(rank) || rank < 1) {
      alert("Rank must be a positive whole number.");
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      logo_url: form.logo_url.trim(),
      status: form.status,
      section: form.section,
      rank_order: rank,
    };

    const { error } = editing
      ? await supabase
          .from("projects")
          .update(payload)
          .eq("id", editing)
      : await supabase
          .from("projects")
          .insert([payload]);

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Project saved successfully!");
    resetForm();
    await loadProjects();
  }

  function editProject(project: any) {
    setForm({
      name: project.name || "",
      slug: project.slug || "",
      description: project.description || "",
      logo_url: project.logo_url || "",
      status: project.status || "Active",
      section: project.section || "top",
      rank_order: String(project.rank_order || 1),
    });

    setEditing(project.id);
    setShowForm(true);
    setSelectedProject(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProject(id: string) {
    if (!supabase) return;

    if (!confirm("Are you sure you want to delete this project?")) {
      return;
    }

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    if (selectedProject?.id === id) {
      setSelectedProject(null);
    }

    await loadProjects();
  }

  async function openManager(project: any) {
    if (selectedProject?.id === project.id) {
      setSelectedProject(null);
      return;
    }

    setSelectedProject(project);
    setResourceEditing(null);
    setNoteEditing(null);

    setResourceForm({ title: "", url: "", description: "" });
    setNoteForm({ title: "", content: "", category: "Guide" });

    await loadResources(project.id);
    await loadNotes(project.id);
  }

  async function loadResources(projectId: string) {
    if (!supabase) return;

    const { data, error } = await supabase
      .from("project_resources")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    if (error) {
      alert("Links: " + error.message);
      return;
    }

    setResources(data || []);
  }

  async function loadNotes(projectId: string) {
    if (!supabase) return;

    const { data, error } = await supabase
      .from("project_notes")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    if (error) {
      alert("Notes: " + error.message);
      return;
    }

    setNotes(data || []);
  }

  async function saveResource() {
    if (!supabase || !selectedProject) return;

    if (!resourceForm.title.trim() || !resourceForm.url.trim()) {
      alert("Link name and URL are required.");
      return;
    }

    try {
      new URL(resourceForm.url.trim());
    } catch {
      alert("Please enter a valid URL starting with https://");
      return;
    }

    setSaving(true);

    const payload = {
      project_id: selectedProject.id,
      title: resourceForm.title.trim(),
      url: resourceForm.url.trim(),
      description: resourceForm.description.trim(),
    };

    const { error } = resourceEditing
      ? await supabase
          .from("project_resources")
          .update(payload)
          .eq("id", resourceEditing)
      : await supabase
          .from("project_resources")
          .insert([payload]);

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    setResourceForm({ title: "", url: "", description: "" });
    setResourceEditing(null);
    await loadResources(selectedProject.id);
  }

  function editResource(resource: any) {
    setResourceForm({
      title: resource.title || "",
      url: resource.url || "",
      description: resource.description || "",
    });

    setResourceEditing(resource.id);
  }

  async function deleteResource(id: string) {
    if (!supabase || !selectedProject) return;
    if (!confirm("Delete this link?")) return;

    const { error } = await supabase
      .from("project_resources")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    await loadResources(selectedProject.id);
  }

  async function saveNote() {
    if (!supabase || !selectedProject) return;

    if (!noteForm.title.trim() || !noteForm.content.trim()) {
      alert("Note title and content are required.");
      return;
    }

    setSaving(true);

    const payload = {
      project_id: selectedProject.id,
      title: noteForm.title.trim(),
      content: noteForm.content.trim(),
      category: noteForm.category,
    };

    const { error } = noteEditing
      ? await supabase
          .from("project_notes")
          .update(payload)
          .eq("id", noteEditing)
      : await supabase
          .from("project_notes")
          .insert([payload]);

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    setNoteForm({ title: "", content: "", category: "Guide" });
    setNoteEditing(null);
    await loadNotes(selectedProject.id);
  }

  function editNote(note: any) {
    setNoteForm({
      title: note.title || "",
      content: note.content || "",
      category: note.category || "Guide",
    });

    setNoteEditing(note.id);
  }

  async function deleteNote(id: string) {
    if (!supabase || !selectedProject) return;
    if (!confirm("Delete this note?")) return;

    const { error } = await supabase
      .from("project_notes")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    await loadNotes(selectedProject.id);
  }

  async function logout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (loading) {
    return <main className="admin-loading">Loading Dashboard...</main>;
  }

  if (!supabase) {
    return <main className="admin-loading">Supabase is not configured.</main>;
  }

  const topProjects = projects.filter((p) => p.section !== "less");
  const lessProjects = projects.filter((p) => p.section === "less");

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>DropEmperor</h1>
          <p>Project Management Dashboard</p>
        </div>

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </header>

      <section className="admin-stats">
        <div className="stat-card">
          <span>Total Projects</span>
          <strong>{projects.length}</strong>
        </div>

        <div className="stat-card">
          <span>Top Projects</span>
          <strong>{topProjects.length}</strong>
        </div>

        <div className="stat-card">
          <span>Less Important</span>
          <strong>{lessProjects.length}</strong>
        </div>
      </section>

      {/* PAYMENT MANAGEMENT */}
      <section className="admin-projects">
        <div className="section-heading">
          <div>
            <h2>Payment Management</h2>
            <p>Manage homepage payment information.</p>
          </div>
        </div>

        <div className="project-form">
          <h2>Last Payment</h2>

          <label>Last Payment Description</label>
          <textarea
            value={paymentText}
            onChange={(e) => setPaymentText(e.target.value)}
            placeholder="Enter last payment details..."
            rows={4}
          />

          <label>Payment Receipt Image</label>
          <p className="form-help">
            Upload a receipt image. It will be optimized before upload.
          </p>

          <input
            type="file"
            accept="image/*"
            disabled={receiptUploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadReceipt(file);
              e.currentTarget.value = "";
            }}
          />

          {receiptUploading && <p>Uploading receipt...</p>}

          {receiptUrl && (
            <div style={{ margin: "12px 0" }}>
              <img
                src={receiptUrl}
                alt="Payment receipt preview"
                style={{
                  maxWidth: "100%",
                  width: 220,
                  maxHeight: 220,
                  objectFit: "contain",
                  borderRadius: 12,
                  border: "1px solid #c8a75b",
                  padding: 5,
                }}
              />

              <button
                type="button"
                className="cancel-btn"
                onClick={() => setReceiptUrl("")}
                style={{ display: "block", marginTop: 8 }}
              >
                Remove Receipt Image
              </button>
            </div>
          )}

          <label>Total Payment (USD)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={totalPayment}
            onChange={(e) => setTotalPayment(e.target.value)}
            placeholder="0.00"
          />

          <div className="form-actions">
            <button
              onClick={savePayment}
              disabled={paymentLoading || receiptUploading}
            >
              {receiptUploading
                ? "Uploading Receipt..."
                : paymentLoading
                ? "Saving Payment..."
                : "Save Payment"}
            </button>
          </div>
        </div>
      </section>

      <section className="admin-projects">
        <div className="section-heading">
          <div>
            <h2>Manage Projects</h2>
            <p>Control project category, rank and status.</p>
          </div>

          <button
            className="add-project-btn"
            onClick={() => {
              resetForm();
              setShowForm(true);
              setSelectedProject(null);
            }}
          >
            + Add Project
          </button>
        </div>

        {showForm && (
          <div className="project-form">
            <h2>{editing ? "Edit Project" : "Add New Project"}</h2>

            <label>Project Name</label>
            <input
              value={form.name}
              onChange={(e) => updateForm("name", e.target.value)}
              placeholder="Enter project name"
            />

            <label>Project Slug</label>
            <input
              value={form.slug}
              onChange={(e) => updateForm("slug", e.target.value)}
              placeholder="project-name"
            />

            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => updateForm("description", e.target.value)}
              placeholder="Project description"
              rows={4}
            />

            <label>Project Image</label>
            <p className="form-help">
              Choose an image from your phone. It will be converted to WebP.
            </p>

            <input
              type="file"
              accept="image/*"
              disabled={uploadingImage}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadProjectImage(file);
                e.currentTarget.value = "";
              }}
            />

            {uploadingImage && <p>Uploading and optimizing image...</p>}

            {form.logo_url && (
              <div style={{ margin: "12px 0" }}>
                <img
                  src={form.logo_url}
                  alt="Project image preview"
                  style={{
                    width: 110,
                    height: 110,
                    objectFit: "contain",
                    borderRadius: 12,
                    border: "1px solid #c8a75b",
                    padding: 5,
                  }}
                />
              </div>
            )}

            <label>Or Logo Image URL</label>
            <input
              value={form.logo_url}
              onChange={(e) => updateForm("logo_url", e.target.value)}
              placeholder="Paste logo image URL"
            />

            <label>Project Category</label>
            <select
              value={form.section}
              onChange={(e) => updateForm("section", e.target.value)}
            >
              <option value="top">Top Projects</option>
              <option value="less">Less Important</option>
            </select>

            <label>Project Rank</label>
            <input
              type="number"
              min="1"
              step="1"
              value={form.rank_order}
              onChange={(e) => updateForm("rank_order", e.target.value)}
              placeholder="1"
            />

            <p className="form-help">
              Example: 1 = first, 2 = second, 3 = third.
              Rank is sorted separately inside each category.
            </p>

            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) => updateForm("status", e.target.value)}
            >
              <option value="Farming">Farming</option>
              <option value="Research">Research</option>
              <option value="Testing">Testing</option>
              <option value="Active">Active</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Ended">Ended</option>
            </select>

            <div className="form-actions">
              <button onClick={saveProject} disabled={saving || uploadingImage}>
                {uploadingImage
                  ? "Uploading Image..."
                  : saving
                  ? "Saving..."
                  : editing
                  ? "Update Project"
                  : "Save Project"}
              </button>

              <button className="cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <h2>Top Projects</h2>
        <div className="project-list">
          {topProjects.length === 0 && (
            <p className="empty-projects">No top projects added yet.</p>
          )}

          {topProjects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              selected={selectedProject?.id === project.id}
              onEdit={() => editProject(project)}
              onManage={() => openManager(project)}
              onDelete={() => deleteProject(project.id)}
            />
          ))}
        </div>

        <h2 style={{ marginTop: 35 }}>Less Important</h2>
        <div className="project-list">
          {lessProjects.length === 0 && (
            <p className="empty-projects">
              No less important projects added yet.
            </p>
          )}

          {lessProjects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              selected={selectedProject?.id === project.id}
              onEdit={() => editProject(project)}
              onManage={() => openManager(project)}
              onDelete={() => deleteProject(project.id)}
            />
          ))}
        </div>

        {selectedProject && (
          <div className="admin-form">
            <h2>Manage: {selectedProject.name}</h2>

            <div className="content-section">
              <h3>Important Links</h3>
              <p>Add links in the order you want them displayed.</p>

              {resources.map((resource, index) => (
                <div className="admin-row" key={resource.id}>
                  <div>
                    <strong>
                      {String(index + 1).padStart(2, "0")}. {resource.title}
                    </strong>
                    <p>{resource.url}</p>
                    {resource.description && (
                      <small>{resource.description}</small>
                    )}
                  </div>

                  <div className="admin-actions">
                    <button onClick={() => editResource(resource)}>Edit</button>
                    <button onClick={() => deleteResource(resource.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {resources.length === 0 && (
                <p className="empty-projects">No links added yet.</p>
              )}

              <h4>{resourceEditing ? "Edit Link" : "Add New Link"}</h4>

              <label>Link Name</label>
              <input
                value={resourceForm.title}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, title: e.target.value })
                }
                placeholder="Official X / Telegram / Website"
              />

              <label>Link URL</label>
              <input
                value={resourceForm.url}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, url: e.target.value })
                }
                placeholder="https://..."
              />

              <label>Description (Optional)</label>
              <input
                value={resourceForm.description}
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    description: e.target.value,
                  })
                }
                placeholder="Short description"
              />

              <div className="form-actions">
                <button onClick={saveResource} disabled={saving}>
                  {saving
                    ? "Saving..."
                    : resourceEditing
                    ? "Update Link"
                    : "+ Add Link"}
                </button>

                {resourceEditing && (
                  <button
                    className="cancel-btn"
                    onClick={() => {
                      setResourceEditing(null);
                      setResourceForm({
                        title: "",
                        url: "",
                        description: "",
                      });
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>

            <div className="content-section">
              <h3>Notes, Guides & Updates</h3>

              {notes.map((note, index) => (
                <div className="admin-row" key={note.id}>
                  <div>
                    <strong>
                      {String(index + 1).padStart(2, "0")}. {note.title}
                    </strong>
                    <p>{note.category}</p>
                  </div>

                  <div className="admin-actions">
                    <button onClick={() => editNote(note)}>Edit</button>
                    <button onClick={() => deleteNote(note.id)}>Delete</button>
                  </div>
                </div>
              ))}

              {notes.length === 0 && (
                <p className="empty-projects">
                  No notes or guides added yet.
                </p>
              )}

              <h4>{noteEditing ? "Edit Content" : "Add New Content"}</h4>

              <label>Title</label>
              <input
                value={noteForm.title}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, title: e.target.value })
                }
                placeholder="Enter title"
              />

              <label>Category</label>
              <select
                value={noteForm.category}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, category: e.target.value })
                }
              >
                <option value="Guide">Guide</option>
                <option value="Note">Note</option>
                <option value="Update">Update</option>
                <option value="Announcement">Announcement</option>
                <option value="Tutorial">Tutorial</option>
              </select>

              <label>Content</label>
              <textarea
                value={noteForm.content}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, content: e.target.value })
                }
                placeholder="Write your guide, note or update..."
                rows={7}
              />

              <div className="form-actions">
                <button onClick={saveNote} disabled={saving}>
                  {saving
                    ? "Saving..."
                    : noteEditing
                    ? "Update Content"
                    : "+ Add Content"}
                </button>

                {noteEditing && (
                  <button
                    className="cancel-btn"
                    onClick={() => {
                      setNoteEditing(null);
                      setNoteForm({
                        title: "",
                        content: "",
                        category: "Guide",
                      });
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      <footer className="admin-footer">
        DropEmperor Admin Panel © 2026
      </footer>
    </main>
  );
}

function ProjectRow({
  project,
  selected,
  onEdit,
  onManage,
  onDelete,
}: {
  project: any;
  selected: boolean;
  onEdit: () => void;
  onManage: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="admin-project-card">
      <div className="project-info">
        {project.logo_url && (
          <img src={project.logo_url} alt={project.name} />
        )}

        <div>
          <h3>
            #{project.rank_order || 999} · {project.name}
          </h3>
          <span>
            {project.section === "less" ? "Less Important" : "Top Projects"}
            {" · "}
            {project.status || "Active"}
          </span>
        </div>
      </div>

      <div className="project-actions">
        <button onClick={onEdit}>Edit</button>
        <button onClick={onManage}>
          {selected ? "Close Manager" : "Manage Content"}
        </button>
        <button className="delete-btn" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
