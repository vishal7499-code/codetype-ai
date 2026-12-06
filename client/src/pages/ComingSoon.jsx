export default function ComingSoon({ title, week }) {
  return (
    <section>
      <h1>{title}</h1>
      <div className="card">
        <p>
          This section is being built. Planned for <b>{week}</b> of the project roadmap.
        </p>
      </div>
    </section>
  );
}
