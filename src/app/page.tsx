
import Link from "next/link";
import {
  ArrowUpRight,
  Send,
  FolderKanban,
  Sparkles,
} from "lucide-react";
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
  {
    id: "demo-1",
    name: "Giwa Network",
    slug: "giwa-network",
    description: "Project workspace",
    logo_url: null,
    status: "Active",
  },
  {
    id: "demo-2",
    name: "Monad",
    slug: "monad",
    description: "Project workspace",
    logo_url: null,
    status: "Research",
  },
  {
    id: "demo-3",
    name: "MegaETH",
    slug: "megaeth",
    description: "Project workspace",
    logo_url: null,
    status: "Testing",
  },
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
    <main
      style={{
        minHeight: "100vh",
        background: "#F5F0E6",
        color: "#302719",
      }}
    >
      <div
        className="shell"
        style={{ maxWidth: "1050px", margin: "0 auto" }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "20px 0",
            borderBottom: "1px solid #dfd1b9",
          }}
        >
          <span
            style={{
              fontSize: "13px",
              fontWeight: 900,
              letterSpacing: "2px",
              color: "#98702f",
            }}
          >
            DROP EMPEROR
          </span>

          <Link
            href="/admin/login"
            style={{
              color: "#72572f",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            Admin Login ↗
          </Link>
        </header>

        <section
          style={{
            textAlign: "center",
            padding: "48px 0 35px",
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "15px 28px",
              borderRadius: "18px",
              background:
                "linear-gradient(145deg, #fffdf6, #ead9b9)",
              border: "1px solid #d7bd8b",
              boxShadow:
                "0 7px 0 #c5a46b, 0 12px 25px #80602b25, inset 0 2px 4px #ffffff",
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: "clamp(34px, 7vw, 58px)",
                lineHeight: 1.1,
                fontWeight: 950,
                letterSpacing: "-2px",
                background:
                  "linear-gradient(135deg, #5d3b12, #c29443, #79501c)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
                textShadow: "0 2px 1px #ffffff80",
              }}
            >
              DropEmperor
              <br />
              Projects
            </h1>
          </div>

          <p
            style={{
              maxWidth: "550px",
              margin: "24px auto 0",
              color: "#796b56",
              lineHeight: 1.8,
              fontSize: "15px",
            }}
          >
            Discover promising projects, explore opportunities
            and stay connected with the DropEmperor ecosystem.
          </p>
        </section>

        <section
          style={{
            maxWidth: "760px",
            margin: "20px auto 55px",
            padding: "22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "25px",
            flexWrap: "wrap",
            border: "1px solid #dfc99f",
            borderRadius: "24px",
            background:
              "linear-gradient(145deg, #fffdf8, #eee3cf)",
            boxShadow:
              "0 7px 0 #d5c19b, 0 14px 30px #80602b20, inset 0 1px 3px white",
          }}
        >
          <div
            style={{
              width: "190px",
              height: "190px",
              flexShrink: 0,
              padding: "6px",
              borderRadius: "50%",
              background:
                "linear-gradient(145deg, #fff0b8, #d69b32, #805014)",
              boxShadow:
                "0 6px 0 #8b6125, 0 12px 25px #77501f35, inset 0 2px 5px white",
            }}
          >
            <img
              src="/founder.png"
              alt="DropEmperor Founder"
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                objectFit: "cover",
                objectPosition: "center",
                borderRadius: "50%",
                border: "3px solid #fff0c9",
              }}
            />
          </div>

          <div style={{ flex: "1 1 220px", textAlign: "center" }}>
            <div
              style={{
                color: "#a77a32",
                fontSize: "11px",
                fontWeight: 900,
                letterSpacing: "3px",
                marginBottom: "9px",
              }}
            >
              FOUNDER
            </div>

            <h2
              style={{
                margin: "0 0 10px",
                fontSize: "28px",
                fontWeight: 950,
                color: "#49351c",
              }}
            >
              DropEmperor
            </h2>

            <p
              style={{
                color: "#81715a",
                fontSize: "13px",
                lineHeight: 1.7,
                margin: "0 0 18px",
              }}
            >
              Follow for promising projects and new opportunities.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "13px",
              }}
            >
              <a
                href="https://x.com/DropEmperor"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DropEmperor on X"
                style={{
                  width: "46px",
                  height: "46px",
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "14px",
                  color: "#fff",
                  background: "linear-gradient(145deg, #393939, #090909)",
                  boxShadow: "0 4px 0 #000",
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="21"
                  height="21"
                  style={{ display: "block" }}
                >
                  <path
                    fill="currentColor"
                    d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.6 22H2.4l7.3-8.4L1.8 2h6.5l4.4 6.8L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z"
                  />
                </svg>
              </a>

              <a
                href="https://t.me/DropEmperor"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DropEmperor on Telegram"
                style={{
                  width: "46px",
                  height: "46px",
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "14px",
                  color: "#fff",
                  background:
                    "linear-gradient(145deg, #43b9e8, #1684bb)",
                  boxShadow: "0 4px 0 #11658e",
                }}
              >
                <Send size={21} />
              </a>
            </div>
          </div>
        </section>

        <section>
          <div className="section-heading">
            <div>
              <div className="eyebrow">PROJECT DIRECTORY</div>
              <h2>Explore Projects</h2>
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
                    <img
                      src={project.logo_url}
                      alt={`${project.name} logo`}
                    />
                  ) : (
                    <span>
                      {project.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="project-info">
                  <h3>{project.name}</h3>
                  <p>
                    {project.description || "Project workspace"}
                  </p>
                </div>

                <span className="project-status">
                  {project.status || "Active"}
                </span>

                <span className="card-arrow">
                  <ArrowUpRight size={20} />
                </span>
              </Link>
            ))}
          </div>

          {projects.length === 0 && (
            <div className="empty">
              No projects added yet.
            </div>
          )}
        </section>

        <footer>
          <span>© DropEmperor Projects</span>
          <span>Founder: DropEmperor</span>
        </footer>
      </div>
    </main>
  );
}
