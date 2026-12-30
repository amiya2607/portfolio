export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer>
      <span>© {year} Amiya Soni</span>
    </footer>
  );
}
