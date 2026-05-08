export default function LoadingSpinner({ className = '' }) {
  return (
    <div className={`flex items-center justify-center w-full py-12 ${className}`}>
      <div className="h-10 w-10 rounded-full border-4 border-navy-3 border-t-cyan animate-spin" />
    </div>
  );
}
