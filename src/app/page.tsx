
import Link from "next/link";
import { ArrowUpRight, Send } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Project = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  status: string | null;
  section: string | null;
  rank_order: number | null;
};

const demoProjects: Project[] = [
  {
    id: "demo-1",
    name: "Giwa Network",
    slug: "giwa-network",
    description: "Project workspace",
    logo_url: null,
    status: "Active",
    section: "top",
    rank_order: 1,
  },
  {
    id: "demo-2",
    name: "Monad",
    slug: "monad",
    description: "Project workspace",
    logo_url: null,
    status: "Research",
    section: "top",
    rank_order: 2,
  },
  {
    id: "demo-3",
    name: "MegaETH",
    slug: "megaeth",
    description: "Project workspace",
    logo_url: null,
    status: "Testing",
    section: "less",
    rank_order: 1,
  },
];

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 15,
        padding: 17,
        borderRadius: 17,
        background: "#fffdf8",
        border: "1px solid #e6d9c1",
        boxShadow: "0 4px 12px #71552b0d",
        textDecoration: "none",
        color: "#302719",
        marginBottom: 13,
      }}
    >
      <div
        style={{
          width: 58,
          height: 58,
          flexShrink: 0,
          borderRadius: 14,
          background: "#eee3cf",
          border: "1px solid #dfc99f",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          fontSize: 25,
          fontWeight: 900,
          color: "#98702f",
        }}
      >
        {project.logo_url ? (
          <img
            src={project.logo_url}
            alt={`${project.name} logo`}
            loading="lazy"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          project.name.slice(0, 1).toUpperCase()
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <h3
          style={{
            margin: "0 0 5px",
            fontSize: 17,
            fontWeight: 850,
          }}
        >
          {project.name}
        </h3>
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: "#81715a",
            lineHeight: 1.5,
          }}
        >
          {project.description || "Project workspace"}
        </p>
        <span
          style={{
            display: "inline-block",
            marginTop: 8,
            padding: "4px 9px",
            borderRadius: 20,
            background: "#f1e6d1",
            color: "#89672f",
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          {project.status || "Active"}
        </span>
      </div>

      <ArrowUpRight size={21} color="#a77a32" />
    </Link>
  );
}

export default async function Home() {
  const supabase = getSupabase();
  let projects = demoProjects;

  if (supabase) {
    const { data, error } = await supabase
      .from("projects")
      .select(
        "id,name,slug,description,logo_url,status,section,rank_order"
      )
      .order("rank_order", { ascending: true });

    if (!error && data) {
      projects = data as Project[];
    }
  }

  const topProjects = projects
    .filter((project) => project.section !== "less")
    .sort(
      (a, b) =>
        (a.rank_order ?? 999) - (b.rank_order ?? 999)
    );

  const lessProjects = projects
    .filter((project) => project.section === "less")
    .sort(
      (a, b) =>
        (a.rank_order ?? 999) - (b.rank_order ?? 999)
    );

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#F5F0E6",
        color: "#302719",
        padding: "0 16px",
      }}
    >
      <div
        style={{
          maxWidth: 1000,
          margin: "0 auto",
        }}
      >
        {/* PROJECTS BANNER */}
        <section
          style={{
            textAlign: "center",
            padding: "38px 0 32px",
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "17px 28px",
              borderRadius: 19,
              background:
                "linear-gradient(145deg,#fffdf6,#ead9b9)",
              border: "1px solid #d7bd8b",
              boxShadow:
                "0 6px 0 #c5a46b,0 12px 25px #80602b20",
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: "clamp(32px,7vw,55px)",
                lineHeight: 1.1,
                fontWeight: 950,
                letterSpacing: "-2px",
                background:
                  "linear-gradient(135deg,#5d3b12,#c29443,#79501c)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              DropEmperor
              <br />
              Projects
            </h1>
          </div>

          <p
            style={{
              maxWidth: 530,
              margin: "22px auto 0",
              color: "#796b56",
              fontSize: 14,
              lineHeight: 1.8,
            }}
          >
            Discover promising projects, explore opportunities
            and stay connected with the DropEmperor ecosystem.
          </p>
        </section>

        {/* TOP PROJECTS */}
        <section style={{ marginTop: 20 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 20,
            }}
          >
            <div>
              <span
                style={{
                  color: "#a77a32",
                  fontSize: 10,
                  fontWeight: 900,
                  letterSpacing: 2,
                }}
              >
                PRIORITY DIRECTORY
              </span>
              <h2 style={{ margin: "5px 0 0", fontSize: 25 }}>
                Top Projects
              </h2>
            </div>
            <span style={{ color: "#98702f", fontSize: 12 }}>
              {topProjects.length} PROJECTS
            </span>
          </div>

          {topProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}

          {topProjects.length === 0 && (
            <p style={{ color: "#81715a" }}>
              No top projects added yet.
            </p>
          )}
        </section>

        {/* LESS IMPORTANT */}
        <section style={{ marginTop: 48 }}>
          <div style={{ marginBottom: 20 }}>
            <span
              style={{
                color: "#a77a32",
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 2,
              }}
            >
              MORE PROJECTS
            </span>
            <h2 style={{ margin: "5px 0 0", fontSize: 25 }}>
              Less Important
            </h2>
          </div>

          {lessProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}

          {lessProjects.length === 0 && (
            <p style={{ color: "#81715a" }}>
              No additional projects added yet.
            </p>
          )}
        </section>

        {/* PAYMENT INFORMATION */}
        <section style={{ marginTop: 50 }}>
          <div style={{ marginBottom: 20 }}>
            <span
              style={{
                color: "#a77a32",
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 2,
              }}
            >
              PAYMENT RECORD
            </span>
            <h2 style={{ margin: "5px 0 0", fontSize: 25 }}>
              Payment Information
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit,minmax(230px,1fr))",
              gap: 15,
            }}
          >
            <div
              style={{
                padding: 20,
                borderRadius: 19,
                background: "#fffdf8",
                border: "1px solid #e3d4b8",
              }}
            >
              <h3 style={{ margin: "0 0 14px", fontSize: 17 }}>
                Last Payment
              </h3>
              <div
                style={{
                  height: 130,
                  borderRadius: 13,
                  background: "#f0e7d7",
                  display: "grid",
                  placeItems: "center",
                  color: "#98702f",
                  border: "1px dashed #cbb68f",
                  textAlign: "center",
                  padding: 12,
                  fontSize: 13,
                }}
              >
                Payment image and details will appear here.
              </div>
            </div>

            <div
              style={{
                padding: 23,
                borderRadius: 19,
                background:
                  "linear-gradient(145deg,#49351c,#241b10)",
                color: "#fff5df",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                minHeight: 190,
              }}
            >
              <span
                style={{
                  color: "#e7c982",
                  fontSize: 11,
                  fontWeight: 900,
                  letterSpacing: 2,
                }}
              >
                TOTAL PAYMENT
              </span>
              <strong
                style={{
                  fontSize: 30,
                  marginTop: 12,
                  color: "#ffffff",
                }}
              >
                Not set
              </strong>
              <span
                style={{
                  fontSize: 12,
                  color: "#dfc99f",
                  marginTop: 8,
                }}
              >
                Cumulative payment amount
              </span>
            </div>
          </div>
        </section>

        {/* FOUNDER SECTION */}
        <section
          style={{
            maxWidth: 610,
            margin: "55px auto 35px",
            padding: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
            flexWrap: "wrap",
            border: "1px solid #dfc99f",
            borderRadius: 23,
            background:
              "linear-gradient(145deg,#fffdf8,#eee3cf)",
            boxShadow: "0 7px 0 #d5c19b,0 14px 30px #80602b15",
          }}
        >
          <div
            style={{
              width: 125,
              height: 125,
              flexShrink: 0,
              padding: 5,
              borderRadius: "50%",
              background:
                "linear-gradient(145deg,#fff0b8,#d69b32,#805014)",
              boxShadow: "0 5px 0 #8b6125",
            }}
          >
            <img
              src="/founder.png"
              alt="DropEmperor Founder"
              loading="lazy"
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                objectFit: "cover",
                borderRadius: "50%",
                border: "3px solid #fff0c9",
              }}
            />
          </div>

          <div
            style={{
              flex: "1 1 210px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                color: "#a77a32",
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 3,
                marginBottom: 7,
              }}
            >
              FOUNDER
            </div>

            <h2
              style={{
                margin: "0 0 10px",
                fontSize: 25,
                fontWeight: 950,
                color: "#49351c",
              }}
            >
              DropEmperor
            </h2>

            <p
              style={{
                color: "#81715a",
                fontSize: 12,
                lineHeight: 1.7,
                margin: "0 0 14px",
              }}
            >
              Follow on X for more project updates and opportunities.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 12,
              }}
            >
              <a
                href="https://x.com/DropEmperor"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DropEmperor on X"
                style={{
                  width: 42,
                  height: 42,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 13,
                  color: "#fff",
                  background: "#111",
                  boxShadow: "0 4px 0 #000",
                }}
              >
                <svg viewBox="0 0 24 24" width="20" height="20">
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
                  width: 42,
                  height: 42,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 13,
                  color: "#fff",
                  background: "#1684bb",
                  boxShadow: "0 4px 0 #11658e",
                }}
              >
                <Send size={19} />
              </a>
            </div>
          </div>
        </section>

        <footer
          style={{
            marginTop: 35,
            padding: "22px 0",
            borderTop: "1px solid #dfd1b9",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
            color: "#81715a",
            fontSize: 12,
          }}
        >
          <span>© DropEmperor Projects</span>
          <Link
            href="/admin/login"
            style={{
              color: "#98702f",
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            Admin Login
          </Link>
        </footer>
      </div>
    </main>
  );
}
