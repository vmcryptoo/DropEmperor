
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = getSupabase();

  if (!supabase) {
    return (
      <main className="shell">
        <Link href="/">← Back to Projects</Link>
        <h1>Supabase Not Connected</h1>
      </main>
    );
  }

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!project) notFound();

  const { data: resources } = await supabase
    .from("project_resources")
    .select("*")
    .eq("project_id", project.id);

  const { data: notes } = await supabase
    .from("project_notes")
    .select("*")
    .eq("project_id", project.id);

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/">
          PROJECT HUB
        </Link>
        <Link className="admin-link" href="/">
          All Projects
        </Link>
      </header>

      <Link href="/" className="back">
        ← Back to Projects
      </Link>

      <section className="detail-hero">
        <div className="project-logo big">
          {project.logo_url ? (
            <img src={project.logo_url} alt={project.name} />
          ) : (
            project.name.charAt(0)
          )}
        </div>

        <div>
          <div className="eyebrow">PROJECT WORKSPACE</div>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
          <span className="project-status">
            {project.status || "Active"}
          </span>
        </div>
      </section>

      <section className="detail-section">
        <div className="eyebrow">PROJECT RESOURCES</div>
        <h2>Important Links</h2>

        <div className="resource-grid">
          {(resources || []).map((item: any) => (
            <a
              className="resource-card"
              href={item.url}
              target="_blank"
              rel="noreferrer"
              key={item.id}
            >
              <span>🔗</span>
              <span>
                <b>{item.title}</b>
                <small>{item.category || "Resource"}</small>
              </span>
              ↗
            </a>
          ))}
        </div>

        {!resources?.length && (
          <div className="empty">No links added yet.</div>
        )}
      </section>

      <section className="detail-section">
        <div className="eyebrow">PROJECT KNOWLEDGE</div>
        <h2>Notes & Guides</h2>

        <div className="notes-list">
          {(notes || []).map((note: any) => (
            <article className="note-card" key={note.id}>
              <h3>📄 {note.title}</h3>
              <p>{note.content}</p>
            </article>
          ))}
        </div>

        {!notes?.length && (
          <div className="empty">No notes added yet.</div>
        )}
      </section>
    </main>
  );
}
