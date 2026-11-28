export function TopBar() {
  return (
    <header className="flex items-center justify-between bg-primary px-4 py-2 text-white">
      <h1 className="font-semibold">ModMapper (placeholder)</h1>
      <nav className="flex gap-4 text-sm">
        <a href="#" onClick={(e) => e.preventDefault()}>
          Login
        </a>
      </nav>
    </header>
  );
}
