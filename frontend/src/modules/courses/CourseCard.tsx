import Link from "next/link";
import { ArrowUpRight, Globe2, Ship, Boxes } from "lucide-react";
import type { Course } from "@/modules/demo/demo.types";
import { Badge } from "@/components/ui/primitives";
export function CourseCard({ course }: { course: Course }) {
  const Icon = course.cover === "ship" ? Ship : course.cover === "boxes" ? Boxes : Globe2;
  return (
    <article className="course-card">
      <Link className={`course-cover cover-${course.cover}`} href={`/cursos/${course.slug}`}>
        <span>{course.category}</span>
        <Icon size={95} strokeWidth={0.8} />
        <span className="cover-word">COMEX / FORMACIÓN DEMO</span>
      </Link>
      <div className="course-body">
        <div className="card-top">
          <Badge>{course.level}</Badge>
          <Badge tone={course.status === "Publicado" ? "green" : "yellow"}>
            {course.status === "Publicado" ? "Ejemplo disponible" : course.status}
          </Badge>
        </div>
        <h3>
          <Link href={`/cursos/${course.slug}`}>{course.title}</Link>
        </h3>
        <p>{course.summary}</p>
        <div className="course-facts">
          <span>{course.modality}</span>
          <span>{course.weeks} semanas · demo</span>
        </div>
        <small>Precio comercial por confirmar</small>
        <Link className="course-link" href={`/cursos/${course.slug}`}>
          Ver formación <ArrowUpRight size={18} />
        </Link>
      </div>
    </article>
  );
}
