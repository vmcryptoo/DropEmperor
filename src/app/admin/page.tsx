
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const supabase = getSupabase();

  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    logo_url: "",
    status: "Active",
  });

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
      name: form.name.trim(),
      slug: form.slug.trim(),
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
    await loadProjects();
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

  // LOAD LINKS AND NOTES

  async function openManager(project: any) {
    if (selectedProject?.id === project.id) {
      setSelectedProject(null);
      return;
    }

    setSelectedProject(project);
    setResourceEditing(null);
    setNoteEditing(null);

    setResourceForm({
      title: "",
      url: "",
      description: "",
    });

    setNoteForm({
      title: "",
      content: "",
      category: "Guide",
    });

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

  // ADD OR UPDATE LINK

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

    setResourceForm({
      title: "",
      url: "",
      description: "",
    });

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

  // ADD OR UPDATE NOTE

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

    setNoteForm({
      title: "",
      content: "",
      category: "Guide",
    });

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

      {/* PROJECT STATISTICS */}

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

      {/* PROJECT MANAGEMENT */}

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
                {saving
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

        <div className="project-list">

          {projects.length === 0 ? (
            <p className="empty-projects">
              No projects added yet.
            </p>
          ) : (
            projects.map((project) => (
              <div key={project.id}>

                <div className="admin-project-card">

                  <div className="project-info">

                    {project.logo_url && (
                      <img src={project.logo_url} alt={project.name} />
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
                      onClick={() => openManager(project)}
                    >
                      {selectedProject?.id === project.id
                        ? "Close Manager"
                        : "Manage Content"}
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteProject(project.id)}
                    >
                      Delete
                    </button>

                  </div>
                </div>

                {/* CONTENT MANAGER */}

                {selectedProject?.id === project.id && (
                  <div className="admin-form">

                    <h2>Manage: {project.name}</h2>

                    {/* IMPORTANT LINKS */}

                    <div className="content-section">

                      <h3>Important Links</h3>

                      <p>
                        Add as many links as you need. They will appear
                        in the order you add them.
                      </p>

                      {resources.map((resource, index) => (
                        <div className="admin-row" key={resource.id}>

                          <div>
                            <strong>
                              {String(index + 1).padStart(2, "0")}.{" "}
                              {resource.title}
                            </strong>

                            <p>{resource.url}</p>

                            {resource.description && (
                              <small>{resource.description}</small>
                            )}
                          </div>

                          <div className="admin-actions">

                            <button
                              onClick={() => editResource(resource)}
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => deleteResource(resource.id)}
                            >
                              Delete
                            </button>

                          </div>

                        </div>
                      ))}

                      {resources.length === 0 && (
                        <p className="empty-projects">
                          No links added yet.
                        </p>
                      )}

                      <h4>
                        {resourceEditing ? "Edit Link" : "Add New Link"}
                      </h4>

                      <label>Link Name</label>
                      <input
                        value={resourceForm.title}
                        onChange={(e) =>
                          setResourceForm({
                            ...resourceForm,
                            title: e.target.value,
                          })
                        }
                        placeholder="Example: Official X / Telegram / Website"
                      />

                      <label>Link URL</label>
                      <input
                        value={resourceForm.url}
                        onChange={(e) =>
                          setResourceForm({
                            ...resourceForm,
                            url: e.target.value,
                          })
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

                        <button
                          onClick={saveResource}
                          disabled={saving}
                        >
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

                    {/* NOTES AND GUIDES */}

                    <div className="content-section">

                      <h3>Notes, Guides & Updates</h3>

                      {notes.map((note, index) => (
                        <div className="admin-row" key={note.id}>

                          <div>
                            <strong>
                              {String(index + 1).padStart(2, "0")}.{" "}
                              {note.title}
                            </strong>

                            <p>{note.category}</p>
                          </div>

                          <div className="admin-actions">

                            <button onClick={() => editNote(note)}>
                              Edit
                            </button>

                            <button onClick={() => deleteNote(note.id)}>
                              Delete
                            </button>

                          </div>

                        </div>
                      ))}

                      {notes.length === 0 && (
                        <p className="empty-projects">
                          No notes or guides added yet.
                        </p>
                      )}

                      <h4>
                        {noteEditing ? "Edit Content" : "Add New Content"}
                      </h4>

                      <label>Title</label>
                      <input
                        value={noteForm.title}
                        onChange={(e) =>
                          setNoteForm({
                            ...noteForm,
                            title: e.target.value,
                          })
                        }
                        placeholder="Enter title"
                      />

                      <label>Category</label>
                      <select
                        value={noteForm.category}
                        onChange={(e) =>
                          setNoteForm({
                            ...noteForm,
                            category: e.target.value,
                          })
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
                          setNoteForm({
                            ...noteForm,
                            content: e.target.value,
                          })
                        }
                        placeholder="Write your guide, note or update..."
                        rows={7}
                      />

                      <div className="form-actions">

                        <button
                          onClick={saveNote}
                          disabled={saving}
                        >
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
