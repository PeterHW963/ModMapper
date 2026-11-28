const footerLinks = ["Feedback", "FAQs", "Contribute to ModMapper!"];

export function Footer() {
  return (
    <footer className="bg-primary px-4 py-3 text-sm text-white">
      <nav className="flex flex-wrap gap-5">
        {footerLinks.map((label) => (
          <a key={label} href="#" onClick={(e) => e.preventDefault()}>
            {label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
