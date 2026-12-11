
import Link from "next/link";
import { ArrowUpRight, Send, Crown, Layers } from "lucide-react";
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

type SitePayment = {
  last_payment_text: string | null;
  receipt_image_url: string | null;
  total_payment: number | null;
};

const demoProjects: Project[] = [
  {
    id: "demo-1",
    name: "Giwa Network",
    slug: "giwa-network",
    description: "Project workspace",
    logo_url: null,
    status: "Farming",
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
    section: "top",
    rank_order: 3,
  },
];

function ProjectCard({
  project,
  rank,
}: {
  project: Project;
  rank: number;
}) {
  return (
    <Link href={`/projects/${project.slug}`} className="de-project-card">
      <div className="de-rank">
        <Crown size={17} />
        <span>{String(rank).padStart(2, "0")}</span>
      </div>

      <div className="de-project-logo">
        {project.logo_url ? (
          <img src={project.logo_url} alt={project.name} />
        ) : (
          project.name.slice(0, 1).toUpperCase()
        )}
      </div>

      <div className="de-project-info">
        <h3>{project.name}</h3>
        <p>{project.description || "Project workspace"}</p>
      </div>

      <span className="de-status">{project.status || "Active"}</span>
      <ArrowUpRight className="de-project-arrow" size={23} />
    </Link>
  );
}

export default async function Home() {
  const supabase = getSupabase();

  let projects = demoProjects;
  let payment: SitePayment | null = null;

  if (supabase) {
    const { data: projectData, error: projectError } = await supabase
      .from("projects")
      .select(
        "id,name,slug,description,logo_url,status,section,rank_order"
      )
      .order("rank_order", { ascending: true });

    if (!projectError && projectData) {
      projects = projectData as Project[];
    }

    const { data: paymentData, error: paymentError } = await supabase
      .from("site_payment")
      .select("last_payment_text,receipt_image_url,total_payment")
      .eq("id", 1)
      .maybeSingle();

    if (!paymentError && paymentData) {
      payment = paymentData as SitePayment;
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

  const totalPayment =
    payment?.total_payment !== null &&
    payment?.total_payment !== undefined
      ? `$${Number(payment.total_payment).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : "Not set";

  return (
    <main className="de-home">
      <div className="de-container">

        {/* PROJECTS BANNER */}
        <section className="de-banner">
          <div className="de-banner-crown">♛</div>
          <div className="de-banner-laurel">❧</div>
          <h1>DropEmperor</h1>
          <div className="de-banner-ribbon">PROJECTS</div>
        </section>

        {/* TOP PROJECTS */}
        <section className="de-section">
          <div className="de-section-title">
            <span className="de-title-line" />
            <h2>Top Projects I'm Actively Working On</h2>
            <span className="de-title-line" />
          </div>

          <div className="de-project-list">
            {topProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                rank={index + 1}
              />
            ))}
          </div>

          {topProjects.length === 0 && (
            <p className="de-empty">No top projects added yet.</p>
          )}
        </section>

        {/* LESS IMPORTANT */}
        <section className="de-section de-less-section">
          <div className="de-section-title">
            <span className="de-title-line" />
            <h2>
              <Layers size={21} />
              Less Important
            </h2>
            <span className="de-title-line" />
          </div>

          <div className="de-project-list">
            {lessProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                rank={index + 1}
              />
            ))}
          </div>

          {lessProjects.length === 0 && (
            <p className="de-empty">
              No additional projects added yet.
            </p>
          )}
        </section>

        {/* PAYMENT INFORMATION */}
        <section className="de-payment">
          <div className="de-payment-heading">
            <span>▣</span>
            Last Payment by the Project
          </div>

          <div className="de-payment-content">
            <div className="de-last-payment">
              <div className="de-payment-image">
                {payment?.receipt_image_url ? (
                  <img
                    src={payment.receipt_image_url}
                    alt="Last payment receipt"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "inherit",
                    }}
                  />
                ) : (
                  "Payment Receipt"
                )}
              </div>

              <p>
                {payment?.last_payment_text ||
                  "Payment details will appear here."}
              </p>
            </div>

            <div className="de-payment-total">
              <span>Total Payment</span>
              <strong>{totalPayment}</strong>
            </div>
          </div>
        </section>

        {/* FOUNDER SECTION */}
        <section className="de-founder">
          <div className="de-founder-avatar">
            <img
              src="/founder.png"
              alt="DropEmperor Founder"
            />
          </div>

          <span className="de-founder-label">FOUNDER</span>

          <h2>DropEmperor</h2>

          <p>
            Follow me on X for more project updates and opportunities.
          </p>

          <div className="de-founder-links">
            <a
              href="https://x.com/DropEmperor"
              target="_blank"
              rel="noopener noreferrer"
              className="de-x-button"
            >
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path
                  fill="currentColor"
                  d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.6 22H2.4l7.3-8.4L1.8 2h6.5l4.4 6.8L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z"
                />
              </svg>
              Follow on X
            </a>

            <a
              href="https://t.me/DropEmperor"
              target="_blank"
              rel="noopener noreferrer"
              className="de-telegram-button"
            >
              <Send size={21} />
              Join Telegram
            </a>
          </div>
        </section>

        <footer className="de-footer">
          <span>© DropEmperor Projects</span>
          <Link href="/admin/login">Admin Login</Link>
        </footer>

      </div>
    </main>
  );
}
