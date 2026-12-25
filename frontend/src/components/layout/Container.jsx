export default function Container({ children, className = "" }) {
  return (
    <div
      className={`mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10 xl:px-12 ${className}`}
    >
      {children}
    </div>
  );
}
