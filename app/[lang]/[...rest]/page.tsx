import { notFound } from "next/navigation";

/* Any path under a language that no route claims lands here, so it gets the
   site's own 404 (app/[lang]/not-found.tsx, inside the header and footer)
   instead of the framework's bare white page. A wrong robot name already did;
   /th/anything-else did not. */
export default function UnknownPage() {
  notFound();
}
