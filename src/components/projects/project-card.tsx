import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { ProjectView } from "@/lib/projects/schema";
export function ProjectCard({ project, preview = false }: { project: ProjectView; preview?: boolean }) {
 return <Card className="flex h-full min-w-0 flex-col"><div className="min-w-0">{project.thumbnail && <Image sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1023px) 45vw, 350px" src={project.thumbnail.url} alt={project.thumbnail.alt} width={800} height={500} className="mb-6 aspect-video w-full rounded-lg object-cover" />}<p className="mb-3 break-words text-xs uppercase tracking-widest text-accent">{project.category}</p><h2 className="break-words text-2xl font-semibold">{preview ? project.title : <Link href={`/projects/${project.slug}`} className="break-words hover:text-accent">{project.title}</Link>}</h2><p className="mt-4 break-words leading-7 text-muted">{project.summary}</p></div><ul aria-label="Technologies" className="mt-5 flex min-w-0 flex-wrap gap-2">{project.technologies.map((tag, index) => <li key={`${tag}-${index}`} className="max-w-full break-words rounded border border-border px-2 py-1 text-xs text-muted">{tag}</li>)}</ul>{!preview && <Link href={`/projects/${project.slug}`} className="section-action mt-6" aria-label={`Explore ${project.title}`}>Explore project</Link>}</Card>;
}
