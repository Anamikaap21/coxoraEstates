export default function Loader({ fullScreen = false, label = "Loading..." }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-beige border-t-gold" />
      {label && <p className="text-sm font-medium text-bronze">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-ivory">
        {spinner}
      </div>
    );
  }

  return spinner;
}
