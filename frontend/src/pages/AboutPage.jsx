import Card from '../components/ui/Card';
import LayoutHeading from '../components/LayoutHeading';

const points = [
  'Patients can register, book appointments, track queue position, cancel bookings, and view history.',
  'Doctors can review the day’s queue, approve or reject appointments, call the next token, and mark visits complete.',
  'JWT-based protected routes keep patient and doctor portals isolated from each other.',
  'Tailwind-powered responsive layouts make the application usable on mobile and desktop screens.',
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <LayoutHeading
        eyebrow="About the project"
        title="QConnect turns physical hospital queues into a digital flow."
        description="This project is designed to be beginner-friendly but still follows a production-style structure with role-based access, reusable React components, and a modular Node/Express backend."
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-8">
          <h2 className="text-2xl font-bold text-slate-900">What it solves</h2>
          <ul className="mt-6 space-y-4">
            {points.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-6 text-slate-600">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-hospital-600" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-8">
          <h2 className="text-2xl font-bold text-slate-900">Built with</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {['React', 'Tailwind CSS', 'React Router', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT'].map((item) => (
              <div key={item} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </main>
  );
}
