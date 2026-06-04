import { ArrowRight, CalendarDays, ShieldCheck, Stethoscope, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const features = [
  {
    icon: CalendarDays,
    title: 'Fast appointment booking',
    description: 'Patients can select a doctor, choose a date, and get an auto-generated token in seconds.',
  },
  {
    icon: Stethoscope,
    title: 'Doctor queue control',
    description: 'Doctors can approve appointments, call the next token, and mark consultations complete.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    description: 'Patient and doctor portals stay separate with JWT-protected routes and secure API checks.',
  },
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:pb-24 lg:pt-16">
        <div className="flex flex-col justify-center">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-hospital-100 bg-white px-4 py-2 text-sm font-semibold text-hospital-700 shadow-soft">
            <Users size={16} />
            Built for Tier-2 and Tier-3 hospital queues
          </div>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Modern queue management for patients and doctors.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            QConnect replaces paper tokens with a lightweight digital workflow that helps patients book visits,
            track queue position, and stay updated while doctors manage appointments from one dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/patient/register">
              <Button className="gap-2 px-5 py-3 text-base">
                Get Started
                <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="outline" className="px-5 py-3 text-base">
                About QConnect
              </Button>
            </Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              ['Auto tokens', 'Queue numbers generated automatically'],
              ['Live status', 'Refresh-safe appointment tracking'],
              ['Simple setup', 'Beginner-friendly project structure'],
            ].map(([title, text]) => (
              <Card key={title} className="p-5">
                <p className="text-sm font-bold text-slate-900">{title}</p>
                <p className="mt-2 text-sm text-slate-500">{text}</p>
              </Card>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-0 -z-10 rounded-[2rem] bg-gradient-to-br from-hospital-100/70 to-white blur-3xl" />
          <Card className="overflow-hidden p-0">
            <div className="subtle-grid border-b border-slate-100 px-6 py-5">
              <p className="text-sm font-semibold text-slate-500">Live preview</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">QConnect dashboard snapshot</h2>
            </div>
            <div className="space-y-4 p-6">
              {[
                ['Patient token', '#A-012', 'blue'],
                ['Queue position', '03', 'amber'],
                ['Doctor status', 'Available', 'green'],
              ].map(([label, value, tone]) => (
                <div key={label} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">{value}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone === 'blue' ? 'bg-hospital-100 text-hospital-700' : tone === 'green' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    Active
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hospital-100 text-hospital-700">
                  <Icon size={22} />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </section>
    </main>
  );
}
