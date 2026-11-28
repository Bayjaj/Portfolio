import { site } from "@/content/site";

export default function Home() {
  return (
    <main>
      <section id="top" aria-labelledby="top-title">
        <h1 id="top-title">{site.identity.name}</h1>
      </section>
      <section id="work" aria-labelledby="work-title">
        <h2 id="work-title">{site.sections.work}</h2>
      </section>
      <section id="projects" aria-labelledby="projects-title">
        <h2 id="projects-title">{site.sections.projects}</h2>
      </section>
      <section id="about" aria-labelledby="about-title">
        <h2 id="about-title">{site.sections.about}</h2>
      </section>
      <section id="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">{site.sections.contact}</h2>
      </section>
    </main>
  );
}
