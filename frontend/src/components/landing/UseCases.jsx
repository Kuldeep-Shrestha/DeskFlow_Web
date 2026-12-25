import Container from "../layout/Container";

const useCases = [
  {
    title: "Companies & IT Teams",
    description:
      "Manage employee hardware requests, software access, and internal IT incidents in one organized queue.",
  },
  {
    title: "Hospitals & Clinics",
    description:
      "Route equipment maintenance, ward requests, and urgent staff support tickets with clear priority levels.",
  },
  {
    title: "Schools & Campuses",
    description:
      "Handle student inquiries, lab equipment issues, and administrative tickets without scattered email threads.",
  },
  {
    title: "Customer Support Teams",
    description:
      "Centralize customer questions, assign team leaders, and track updates until resolved.",
  },
];

export default function UseCases() {
  return (
    <section
      id="use-cases"
      className="scroll-mt-16 border-b border-slate-200 bg-slate-50/70 py-16 sm:py-20"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Built for every organization
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Whether you run an office IT desk, hospital operations, campus
              helpdesk, or customer support team, DeskFlow adapts to your
              workflow.
            </p>
          </div>

          <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {useCases.map((item) => (
              <div key={item.title} className="border-l-2 border-slate-300 pl-4">
                <h3 className="text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
