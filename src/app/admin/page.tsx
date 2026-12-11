
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();

  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    logo_url: "",
    status: "Active",
  });

  const supabase = getSupabase();

  useEffect(() => {
    async function init() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      await loadProjects();
    }

    init();
  }, []);

  async function loadProjects() {
    if (!supabase) return;

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
    } else {
      setProjects(data || []);
    }

    setLoading(false);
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
    setForm({
      name: "",
      slug: "",
      description: "",
      logo_url: "",
      status: "Active",
    });
    setEditing(null);
    setShowForm(false);
  }

  async function saveProject() {
    if (!supabase) return;

    if (!form.name.trim() || !form.slug.trim()) {
      alert("Project name and slug are required.");
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name,
      slug: form.slug,
      description: form.description,
      logo_url: form.logo_url,
      status: form.status,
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
    loadProjects();
  }

  function editProject(project: any) {
    setForm({
      name: project.name || "",
      slug: project.slug || "",
      description: project.description || "",
      logo_url: project.logo_url || "",
      status: project.status || "Active",
    });

    setEditing(project.id);
    setShowForm(true);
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

    loadProjects();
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
          <span>Active Projects</span>
          <strong>
            {projects.filter((p) => p.status === "Active").length}
          </strong>
        </div>
        <div className="stat-card">
          <span>Upcoming Projects</span>
          <strong>
            {projects.filter((p) => p.status === "Upcoming").length}
          </strong>
        </div>
      </section>

      <section className="admin-projects">
        <div className="section-heading">
          <div>
            <h2>Manage Projects</h2>
            <p>Add, edit and manage your projects.</p>
          </div>

          <button
            className="add-project-btn"
            onClick={() => {
              resetForm();
              setShowForm(true);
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

            <label>Logo Image URL</label>
            <input
              value={form.logo_url}
              onChange={(e) => updateForm("logo_url", e.target.value)}
              placeholder="Paste logo image URL"
            />

            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) => updateForm("status", e.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Ended">Ended</option>
            </select>

            <div className="form-actions">
              <button onClick={saveProject} disabled={saving}>
                {saving ? "Saving..." : editing ? "Update Project" : "Save Project"}
              </button>

              <button className="cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="project-list">
          {projects.length === 0 ? (
            <p className="empty-projects">No projects added yet.</p>
          ) : (
            projects.map((project) => (
              <div className="admin-project-card" key={project.id}>
                <div className="project-info">
                  {project.logo_url && (
                    <img
                      src={project.logo_url}
                      alt={project.name}
                    />
                  )}

                  <div>
                    <h3>{project.name}</h3>
                    <span>{project.status}</span>
                  </div>
                </div>

                <div className="project-actions">
                  <button onClick={() => editProject(project)}>
                    Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteProject(project.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <footer className="admin-footer">
        DropEmperor Admin Panel © 2026
      </footer>
    </main>
  );
}
