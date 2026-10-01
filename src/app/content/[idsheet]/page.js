export default function ContentPage({ searchParams }) {
  return (
    <div>
      <h1>Content</h1>
      <p>ID: {searchParams.idsheet}</p>
    </div>
  );
}