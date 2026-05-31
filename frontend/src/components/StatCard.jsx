export default function StatCard({ label, value }) {
  return (
    <div className="surface surface-hover relative overflow-hidden p-5">
      <div className="absolute right-4 top-4 h-12 w-12 rounded-full bg-blue-100/70 blur-xl dark:bg-teal-400/20" />
      <p className="relative text-sm font-semibold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="relative mt-2 text-3xl font-black text-slate-950 dark:text-white">{value}</p>
    </div>
  );
}
