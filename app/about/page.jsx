export const metadata = {
  title: "About",
  description: "Learn about the Alien Signal Blog and my journey into programming, web development, and the digital universe.",
  openGraph: {
    title: "About | Alien Signal Blog",
    description: "Learn about my journey into programming and web development",
  },
};

export default function AboutPage() {
  return (
    <section className="sg-page sg-wrap">
      <div className="sg-page-head">
        <h1>About Me</h1>
      </div>

      <div className="sg-page-text">
        <p>
          This is the start of my exploration into the digital unknown.
        </p>
        <p>
          Guided by curiosity and a fascination with how systems communicate and evolve,
          I am diving into the world of coding—a universe built on logic, creativity,
          and infinite possibility. Programming is more than a technical skill to me;
          it is a language that shapes reality in the digital age.
        </p>
        <p>
          Each line of code is a signal, each project a new discovery. As I continue to learn
          and experiment, my goal is to grow into a skilled programmer capable of building
          meaningful systems. The process itself—learning, failing, improving—is what drives me forward.
        </p>
        <p className="sg-meta">Learning in public, projects + notes</p>
      </div>
    </section>
  );
}
