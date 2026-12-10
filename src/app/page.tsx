
import Link from "next/link";
import { ArrowUpRight, FolderKanban, Layers3, Sparkles } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Project = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  status: string | null;
};

const demoProjects: Project[] = [
  { id: "demo-1", name: "Giwa Network", slug: "giwa-network", description: "Project workspace", logo_url: null, status: "Active" },
  { id: "demo-2", name: "Monad", slug: "monad", description: "Project workspace", logo_url: null, status: "Research" },
  { id: "demo-3", name: "MegaETH", slug: "megaeth", description: "Project workspace", logo_url: null, status: "Testing" },
];

export default async function Home() {
  const supabase = getSupabase();
  let projects = demoProjects;

  if (supabase) {
    const { data } = await supabase
      .from("projects")
      .select("id,name,slug,description,logo_url,status")
      .order("created_at", { ascending: false });

    if (data) projects = data as Project[];
  }

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><Layers3 size={19}/></span>
          PROJECT HUB
        </Link>
        <Link className="admin-link" href="/admin/login">
          Admin Login <ArrowUpRight size={15}/>
        </Link>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <Sparkles size={14}/> YOUR PROJECT WORKSPACE
        </div>
        <h1>
          All your projects.<br/>
          <span>One organized place.</span>
        </h1>
        <p>Choose a project to open its links, guides, notes and updates.</p>
        <div className="stats">
          <span><b>{projects.length}</b> PROJECTS</span>
          <span><b>24/7</b> ACCESS</span>
        </div>
      </section>

      <section className="project-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">DIRECTORY</div>
            <h2>Projects</h2>
          </div>
          <span className="count">{projects.length} TOTAL</span>
        </div>

        <div className="project-list">
          {projects.map((project) => (
            <Link
              className="project-card"
              href={`/projects/${project.slug}`}
              key={project.id}
            >
              <div className="project-logo">
                {project.logo_url ? (
                  <img src={project.logo_url} alt={`${project.name} logo`}/>
                ) : (
                  <span>{project.name.slice(0, 1).toUpperCase()}</span>
                )}
              </div>

              <div className="project-info">
                <h3>{project.name}</h3>
                <p>{project.description || "Project workspace"}</p>
              </div>

              <span className="project-status">
                {project.status || "Active"}
              </span>

              <span className="card-arrow">
                <ArrowUpRight size={20}/>
              </span>
            </Link>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="empty">No projects added yet.</div>
        )}
      </section>

      <footer>
        PROJECT HUB
        <span>Built for your workflow</span>
      </footer>
    </main>
  );
}
