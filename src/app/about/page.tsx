export const metadata = {
  title: "About, Terms & Contact — Hustler Tools",
  description: "About Hustler Tools, terms of service, and customer support.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
      <h1 className="text-2xl font-extrabold text-slate-900">About Hustler Tools</h1>
      <p>Hustler Tools (&ldquo;Solve everyday hustle in 1 click&rdquo;) provides 49+ fast, mobile-first utilities for creators, small businesses, students, and everyday users worldwide.</p>
      <h2 className="pt-2 text-lg font-bold text-slate-900">Terms of Use</h2>
      <p>Tools are provided &ldquo;as is&rdquo;. Always confirm financial transfers inside your banking app before sending money. Free users receive 5 daily conversions; Hustler Pro offers unlimited usage and ad-free access.</p>
      <h2 className="pt-2 text-lg font-bold text-slate-900">Contact Support</h2>
      <p>Need help or billing support? Email us at: <strong>support@hustlertools.com</strong></p>
    </div>
  );
}