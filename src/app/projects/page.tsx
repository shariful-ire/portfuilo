import { requirePublicPage } from "@/lib/settings/pages";
import Link from "next/link";
import { publicMetadata } from "@/lib/seo/metadata";
import { PageContainer } from "@/components/layout/page-container";
import { AdminToolbar } from "@/components/auth/admin-toolbar";
import { ProjectCard } from "@/components/projects/project-card";
import { getPublicProjects, projectQuerySchema } from "@/lib/projects/public";
import { projectCategories } from "@/lib/projects/schema";
import { fieldStyles } from "@/components/ui/input";
import { buttonStyles } from "@/components/ui/button";
export async function generateMetadata() { return publicMetadata("/projects", "Projects", "Published web, IoT, and robotics projects by Md. Shariful Islam."); }
export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
 const pageSettings = await requirePublicPage("/projects");
 const params = await searchParams;
 const parsed = projectQuerySchema.safeParse({ q: typeof params.q === "string" ? params.q : "", category: typeof params.category === "string" ? params.category : "", page: params.page ? Number(params.page) : 1 });
 let result; if (parsed.success) { try { result = await getPublicProjects(parsed.data); } catch { /* Display unavailable state. */ } }
 const pageLink = (page: number) => `/projects?${new URLSearchParams({ q: parsed.success ? parsed.data.q : "", category: parsed.success ? parsed.data.category : "", page: String(page) })}`;
 return <><AdminToolbar /><PageContainer className="public-index py-16"><h1 className="text-4xl font-semibold">{pageSettings.title}</h1><p className="mt-4 text-muted">{pageSettings.introduction || "Explore published work across web development and intelligent devices."}</p><form action="/projects" className="my-8 flex min-w-0 flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-end"><div className="min-w-0 flex-1"><label htmlFor="project-search" className="mb-2 block text-sm">Search projects</label><input id="project-search" name="q" maxLength={100} defaultValue={typeof params.q === "string" ? params.q : ""} className={fieldStyles} /></div><div className="min-w-0 sm:min-w-[12rem]"><label htmlFor="project-category" className="mb-2 block text-sm">Category</label><select id="project-category" name="category" defaultValue={typeof params.category === "string" ? params.category : ""} className={fieldStyles}><option value="">All categories</option>{projectCategories.map((category) => <option key={category}>{category}</option>)}</select></div><button className={buttonStyles()}>Apply filters</button><Link href="/projects" className={buttonStyles("secondary")}>Reset</Link></form>{!parsed.success ? <p role="alert">Invalid filters. Reset the filters to continue.</p> : !result ? <p role="status">Projects are temporarily unavailable. Please try again later.</p> : <><p className="mb-6 text-sm text-muted">{result.total} published {result.total === 1 ? "project" : "projects"}</p>{result.items.length ? <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{result.items.map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <p className="rounded-xl border border-dashed border-border p-8 text-muted">{parsed.data.q || parsed.data.category || parsed.data.page > 1 ? "No published projects match this page and these filters." : "No projects published yet."}</p>}<nav aria-label="Project pages" className="mt-8 flex flex-wrap gap-6">{result.page > 1 && <Link href={pageLink(result.page - 1)} className="text-accent">Previous page</Link>}{result.page * result.limit < result.total && result.page < 1000 && <Link href={pageLink(result.page + 1)} className="text-accent">Next page</Link>}</nav></>}</PageContainer></>;
}
